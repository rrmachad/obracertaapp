-- FASE 3 (Orçamentos por voz): da compra ao acesso.
-- Tabelas: entitlements (direitos de acesso), purchase_events (registo bruto dos webhooks),
-- checkout_products (produto da plataforma -> chave interna).
-- Escreve-se só pelo servidor (chave secreta / service_role); o cliente só lê os seus próprios direitos.
-- NÃO altera o trigger on_auth_user_created_subscription.

-- ---------------------------------------------------------------------------
-- entitlements
-- ---------------------------------------------------------------------------
create table if not exists public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  product_key text not null,
  status text not null default 'active'
    check (status in ('active', 'refunded', 'chargeback', 'cancelled')),
  source_platform text not null,
  source_order_id text not null,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  constraint entitlements_origem_unica unique (source_platform, source_order_id, product_key)
);

create index if not exists entitlements_user_id_idx on public.entitlements (user_id);
create index if not exists entitlements_email_idx on public.entitlements (email);

alter table public.entitlements enable row level security;

drop policy if exists "entitlements_select_own" on public.entitlements;
create policy "entitlements_select_own"
  on public.entitlements for select
  to authenticated
  using (user_id = auth.uid());

-- Sem políticas de escrita: o cliente nunca escreve. Retira também os privilégios de tabela.
revoke insert, update, delete on public.entitlements from anon, authenticated;
revoke select on public.entitlements from anon;

-- ---------------------------------------------------------------------------
-- purchase_events (só servidor)
-- ---------------------------------------------------------------------------
create table if not exists public.purchase_events (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  event_id text not null,
  type text not null,
  payload jsonb not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  error text,
  constraint purchase_events_plataforma_evento_unico unique (platform, event_id)
);

alter table public.purchase_events enable row level security;
revoke all on public.purchase_events from anon, authenticated;

-- ---------------------------------------------------------------------------
-- checkout_products
-- ---------------------------------------------------------------------------
create table if not exists public.checkout_products (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  external_product_id text not null,
  product_key text not null,
  created_at timestamptz not null default now(),
  constraint checkout_products_par_unico unique (platform, external_product_id)
);

alter table public.checkout_products enable row level security;

drop policy if exists "checkout_products_admin_select" on public.checkout_products;
create policy "checkout_products_admin_select"
  on public.checkout_products for select
  to authenticated
  using (public.has_role(auth.uid(), 'admin'));

revoke insert, update, delete on public.checkout_products from anon, authenticated;
revoke select on public.checkout_products from anon;

-- Mapear o produto da Hotmart (não há seed: o id do produto só existe depois de o criar).
-- Correr no SQL Editor do Supabase, trocando o id pelo "ID do produto" mostrado na Hotmart:
--
--   insert into public.checkout_products (platform, external_product_id, product_key)
--   values ('hotmart', '1234567', 'orcamento_voz')
--   on conflict (platform, external_product_id) do update set product_key = excluded.product_key;

-- ---------------------------------------------------------------------------
-- has_entitlement(uid, key), no estilo de has_role
-- ---------------------------------------------------------------------------
create or replace function public.has_entitlement(uid uuid, key text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.entitlements
    where user_id = uid
      and product_key = key
      and status = 'active'
  )
$$;

revoke execute on function public.has_entitlement(uuid, text) from public, anon;
grant execute on function public.has_entitlement(uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Funções só para o servidor (service_role)
-- ---------------------------------------------------------------------------

-- Procura o utilizador por email sem listar todos os utilizadores.
create or replace function public.orcamentos_user_id_por_email(p_email text)
returns uuid
language sql
stable
security definer
set search_path = public, auth
as $$
  select id from auth.users where lower(email) = lower(p_email) limit 1
$$;

revoke execute on function public.orcamentos_user_id_por_email(text) from public, anon, authenticated;
grant execute on function public.orcamentos_user_id_por_email(text) to service_role;

-- Prepara a conta criada por uma compra: perfil + subscrição 'free' sem trial.
-- (O trigger on_auth_user_created_subscription já criou a subscrição com trial; aqui corrige-se a linha.)
-- Só atua em contas com escopo 'orcamentos', para nunca tocar em clientes existentes.
create or replace function public.orcamentos_preparar_conta(
  p_user_id uuid,
  p_nome text,
  p_email text,
  p_telefone text default null
)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not exists (
    select 1 from auth.users
    where id = p_user_id and raw_app_meta_data ->> 'escopo' = 'orcamentos'
  ) then
    raise exception 'conta sem escopo orcamentos';
  end if;

  insert into public.profiles (user_id, nome, telefone, email)
  values (p_user_id, p_nome, p_telefone, p_email)
  on conflict (user_id) do nothing;

  insert into public.subscriptions (user_id, plan, max_users, trial_ends_at)
  values (p_user_id, 'free', 1, null)
  on conflict (user_id) do update
    set plan = 'free', max_users = 1, trial_ends_at = null, updated_at = now();
end;
$$;

revoke execute on function public.orcamentos_preparar_conta(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.orcamentos_preparar_conta(uuid, text, text, text) to service_role;
