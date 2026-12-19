-- FASE 4 (Orçamentos por voz): catálogo de preços de referência + orçamentos.
-- ⚠️  NÃO APLICADA. Aplicar no SQL Editor do Supabase (pkqizjqrvwwdpjhtkocd) só com o ok do dono.
--     Pode correr-se mais de uma vez (if not exists / on conflict).
--
-- Tabelas novas:
--   servicos_ref     catálogo de serviços (pt-PT, sinónimos, unidade, mínimo de deslocação)
--   precos_ref       três preços de referência por serviço (só mão de obra, sem IVA)
--   orcamentos       cabeçalho do orçamento (um por cliente/obra)
--   orcamento_itens  linhas do orçamento
-- Colunas novas e opcionais em user_settings: nif, email_contacto, morada, localidade,
--   iva_regime_padrao, validade_padrao_dias (nome, telefone e logótipo já existem:
--   empresa_nome, whatsapp, empresa_logo_url).
--
-- Regras de acesso:
--   catálogo  -> leitura só por quem tem o direito 'orcamento_voz' ativo (ou admin);
--                os preços só saem quando mostrar_precos = true (confiança alta ou média).
--                Escrita: só pelo SQL Editor / service_role.
--   orcamentos e itens -> cada utilizador só vê e altera os seus.
-- Carga: os 93 serviços da tabela v2 (docs/precos/tabela-referencia-v2.csv), 33 marcados
--   como lancamento. Gerada por scripts/gerar_seed_precos.py.

-- ---------------------------------------------------------------------------
-- Perfil do profissional (user_settings)
-- ---------------------------------------------------------------------------
alter table public.user_settings
  add column if not exists nif text,
  add column if not exists email_contacto text,
  add column if not exists morada text,
  add column if not exists localidade text,
  add column if not exists iva_regime_padrao text not null default '23',
  add column if not exists validade_padrao_dias integer not null default 30;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'user_settings_iva_regime_padrao_check') then
    alter table public.user_settings
      add constraint user_settings_iva_regime_padrao_check
      check (iva_regime_padrao in ('23', '6', 'isento'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'user_settings_validade_padrao_dias_check') then
    alter table public.user_settings
      add constraint user_settings_validade_padrao_dias_check
      check (validade_padrao_dias between 1 and 365);
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- servicos_ref
-- ---------------------------------------------------------------------------
create table if not exists public.servicos_ref (
  id uuid primary key default gen_random_uuid(),
  chave text not null unique,
  nome text not null,
  sinonimos text[] not null default '{}',
  categoria text not null,
  unidade_padrao text not null check (unidade_padrao in ('m²', 'm', 'un', 'hora', 'dia', 'vg')),
  pais text not null default 'PT',
  lancamento boolean not null default false,
  ativo boolean not null default true,
  ordem integer not null default 0,
  nota text,
  preco_minimo_deslocacao numeric(10, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.servicos_ref enable row level security;

drop policy if exists "servicos_ref_select_com_acesso" on public.servicos_ref;
create policy "servicos_ref_select_com_acesso"
  on public.servicos_ref for select
  to authenticated
  using (
    public.has_entitlement(auth.uid(), 'orcamento_voz')
    or public.has_role(auth.uid(), 'admin')
  );

revoke insert, update, delete on public.servicos_ref from anon, authenticated;
revoke select on public.servicos_ref from anon;

drop trigger if exists update_servicos_ref_updated_at on public.servicos_ref;
create trigger update_servicos_ref_updated_at
  before update on public.servicos_ref
  for each row execute function public.update_updated_at_column();

-- ---------------------------------------------------------------------------
-- precos_ref (uma linha vigente por serviço e região)
-- ---------------------------------------------------------------------------
create table if not exists public.precos_ref (
  id uuid primary key default gen_random_uuid(),
  servico_id uuid not null references public.servicos_ref(id) on delete cascade,
  regiao text not null default 'PT',
  preco_min numeric(10, 2),
  preco_justo numeric(10, 2),
  preco_premium numeric(10, 2),
  moeda text not null default 'EUR',
  confianca text not null check (confianca in ('alta', 'media', 'baixa', 'sem fonte')),
  mostrar_precos boolean not null default false,
  n_fontes integer,
  fontes text,
  data_referencia date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint precos_ref_servico_regiao_unico unique (servico_id, regiao),
  constraint precos_ref_ordem check (
    preco_min is null or preco_justo is null or preco_premium is null
    or (preco_min <= preco_justo and preco_justo <= preco_premium)
  ),
  -- Só se mostram preços quando os três existem.
  constraint precos_ref_mostrar_exige_precos check (
    not mostrar_precos
    or (preco_min is not null and preco_justo is not null and preco_premium is not null)
  )
);

alter table public.precos_ref enable row level security;

drop policy if exists "precos_ref_select_com_acesso" on public.precos_ref;
create policy "precos_ref_select_com_acesso"
  on public.precos_ref for select
  to authenticated
  using (
    (mostrar_precos and public.has_entitlement(auth.uid(), 'orcamento_voz'))
    or public.has_role(auth.uid(), 'admin')
  );

revoke insert, update, delete on public.precos_ref from anon, authenticated;
revoke select on public.precos_ref from anon;

drop trigger if exists update_precos_ref_updated_at on public.precos_ref;
create trigger update_precos_ref_updated_at
  before update on public.precos_ref
  for each row execute function public.update_updated_at_column();

-- ---------------------------------------------------------------------------
-- orcamentos
-- ---------------------------------------------------------------------------
create table if not exists public.orcamentos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  numero integer not null,
  cliente_nome text not null default '',
  cliente_telefone text,
  cliente_email text,
  local_obra text,
  estado text not null default 'rascunho'
    check (estado in ('rascunho', 'enviado', 'aprovado', 'recusado')),
  validade_dias integer not null default 30 check (validade_dias between 1 and 365),
  valido_ate date,
  inclui_material boolean not null default false,
  iva_regime text not null default '23' check (iva_regime in ('23', '6', 'isento')),
  iva_taxa numeric(5, 2) not null default 23,
  iva_mencao text,
  subtotal numeric(12, 2) not null default 0,
  iva_valor numeric(12, 2) not null default 0,
  total numeric(12, 2) not null default 0,
  moeda text not null default 'EUR',
  observacoes text,
  snapshot_profissional jsonb,
  enviado_em timestamptz,
  decidido_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orcamentos_numero_unico unique (user_id, numero)
);

create index if not exists orcamentos_user_id_idx on public.orcamentos (user_id, created_at desc);

-- Número sequencial por utilizador (1, 2, 3…), atribuído no servidor.
create or replace function public.orcamentos_atribuir_numero()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.numero is null or new.numero <= 0 then
    perform pg_advisory_xact_lock(hashtext('orcamentos_numero:' || new.user_id::text));
    select coalesce(max(numero), 0) + 1 into new.numero
    from public.orcamentos
    where user_id = new.user_id;
  end if;
  return new;
end;
$$;

revoke execute on function public.orcamentos_atribuir_numero() from public, anon, authenticated;

drop trigger if exists orcamentos_numero on public.orcamentos;
create trigger orcamentos_numero
  before insert on public.orcamentos
  for each row execute function public.orcamentos_atribuir_numero();

drop trigger if exists update_orcamentos_updated_at on public.orcamentos;
create trigger update_orcamentos_updated_at
  before update on public.orcamentos
  for each row execute function public.update_updated_at_column();

alter table public.orcamentos enable row level security;

drop policy if exists "orcamentos_select_own" on public.orcamentos;
create policy "orcamentos_select_own"
  on public.orcamentos for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "orcamentos_insert_own" on public.orcamentos;
create policy "orcamentos_insert_own"
  on public.orcamentos for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "orcamentos_update_own" on public.orcamentos;
create policy "orcamentos_update_own"
  on public.orcamentos for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "orcamentos_delete_own" on public.orcamentos;
create policy "orcamentos_delete_own"
  on public.orcamentos for delete to authenticated
  using (user_id = auth.uid());

revoke all on public.orcamentos from anon;

-- ---------------------------------------------------------------------------
-- orcamento_itens
-- ---------------------------------------------------------------------------
create table if not exists public.orcamento_itens (
  id uuid primary key default gen_random_uuid(),
  orcamento_id uuid not null references public.orcamentos(id) on delete cascade,
  ordem integer not null default 0,
  servico_id uuid references public.servicos_ref(id) on delete set null,
  servico_chave text,
  descricao text not null,
  quantidade numeric(12, 3) not null default 1 check (quantidade >= 0),
  unidade text not null default 'un',
  preco_unitario numeric(10, 2) not null default 0 check (preco_unitario >= 0),
  nivel_preco text not null default 'proprio'
    check (nivel_preco in ('minimo', 'justo', 'premium', 'proprio')),
  preco_min_ref numeric(10, 2),
  preco_justo_ref numeric(10, 2),
  preco_premium_ref numeric(10, 2),
  total_linha numeric(12, 2) not null default 0,
  origem text not null default 'manual' check (origem in ('manual', 'voz')),
  transcricao_original text,
  created_at timestamptz not null default now()
);

create index if not exists orcamento_itens_orcamento_idx on public.orcamento_itens (orcamento_id, ordem);

alter table public.orcamento_itens enable row level security;

drop policy if exists "orcamento_itens_own" on public.orcamento_itens;
create policy "orcamento_itens_own"
  on public.orcamento_itens for all to authenticated
  using (exists (
    select 1 from public.orcamentos o
    where o.id = orcamento_id and o.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.orcamentos o
    where o.id = orcamento_id and o.user_id = auth.uid()
  ));

revoke all on public.orcamento_itens from anon;

grant select, insert, update, delete on public.orcamentos to authenticated;
grant select, insert, update, delete on public.orcamento_itens to authenticated;
grant select on public.servicos_ref, public.precos_ref to authenticated;

-- ---------------------------------------------------------------------------
-- Carga da tabela v2 (gerada; não editar à mão: alterar o CSV e voltar a gerar)
-- ---------------------------------------------------------------------------
