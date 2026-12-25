-- U4 (upsell Diário de Obra): trava de acesso ao Diário para as contas do módulo /orcamentos.
--
-- Quem é afetado: só contas com escopo 'orcamentos' (raw_app_meta_data ->> 'escopo').
-- Os clientes do app do Brasil (sem esse escopo) ficam exatamente como estão: pode_usar_diario() = true
-- e diario_plano() = 'completo' para eles, por isso as políticas restritivas e o gatilho não os tocam.
--
-- Produtos (chaves em entitlements.product_key):
--   diario_obra       Diário de Obra (upsell): obras ilimitadas.
--   diario_obra_lite  Diário Essencial (downsell): uma obra ativa de cada vez.
-- «Ativa» = qualquer estado que não 'concluida' ('planejamento', 'em_andamento' e 'pausada' contam).
--
-- Reembolso: o direito passa a 'refunded'; os dados ficam guardados mas deixam de estar acessíveis.
-- Idempotente: pode correr-se mais de uma vez. Reverter: ver o fim do ficheiro.

-- ---------------------------------------------------------------------------
-- Funções
-- ---------------------------------------------------------------------------
create or replace function public.diario_plano(uid uuid)
returns text
language sql
stable
security definer
set search_path = public, auth
as $$
  select case
    when uid is null then null
    when coalesce((select u.raw_app_meta_data ->> 'escopo' from auth.users u where u.id = uid), '') <> 'orcamentos'
      then 'completo'
    when exists (
      select 1 from public.entitlements e
      where e.user_id = uid and e.status = 'active' and e.product_key = 'diario_obra'
    ) then 'completo'
    when exists (
      select 1 from public.entitlements e
      where e.user_id = uid and e.status = 'active' and e.product_key = 'diario_obra_lite'
    ) then 'essencial'
    else null
  end
$$;

create or replace function public.pode_usar_diario(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select public.diario_plano(uid) is not null
$$;

revoke execute on function public.diario_plano(uuid) from public, anon;
revoke execute on function public.pode_usar_diario(uuid) from public, anon;
grant execute on function public.diario_plano(uuid) to authenticated, service_role;
grant execute on function public.pode_usar_diario(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Regra do Essencial: uma obra ativa de cada vez (gatilho, para dar um erro claro ao cliente)
-- ---------------------------------------------------------------------------
create or replace function public.diario_limite_essencial()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if new.status = 'concluida' then
    return new;
  end if;
  -- Só interessa quando a obra passa a contar como ativa (nova, reaberta ou mudada de dono).
  if tg_op = 'UPDATE' and old.status <> 'concluida' and old.user_id = new.user_id then
    return new;
  end if;
  if public.diario_plano(new.user_id) is distinct from 'essencial' then
    return new;
  end if;
  -- Serializa por utilizador, para duas criações ao mesmo tempo não passarem as duas.
  perform pg_advisory_xact_lock(hashtext('diario_limite_essencial:' || new.user_id::text));
  if exists (
    select 1 from public.obras o
    where o.user_id = new.user_id and o.status <> 'concluida' and o.id <> new.id
  ) then
    raise exception 'limite_essencial'
      using errcode = 'P0001',
            detail = 'O Diário Essencial permite uma obra ativa de cada vez.',
            hint = 'Conclua a obra ativa ou passe para o Diário de Obra.';
  end if;
  return new;
end;
$$;

drop trigger if exists diario_limite_essencial on public.obras;
create trigger diario_limite_essencial
  before insert or update of status, user_id on public.obras
  for each row execute function public.diario_limite_essencial();

-- ---------------------------------------------------------------------------
-- Políticas restritivas (somam-se, com E, às políticas que já existem)
-- (select …) para o Postgres avaliar a função uma vez por consulta e não por linha.
-- Só 'authenticated': o portal do cliente (anon) não muda.
-- ---------------------------------------------------------------------------
drop policy if exists "diario_trava_obras" on public.obras;
create policy "diario_trava_obras"
  on public.obras as restrictive for all to authenticated
  using ((select public.pode_usar_diario(auth.uid())))
  with check ((select public.pode_usar_diario(auth.uid())));

drop policy if exists "diario_trava_diario_log" on public.diario_log;
create policy "diario_trava_diario_log"
  on public.diario_log as restrictive for all to authenticated
  using ((select public.pode_usar_diario(auth.uid())))
  with check ((select public.pode_usar_diario(auth.uid())));

drop policy if exists "diario_trava_diario_log_alteracoes" on public.diario_log_alteracoes;
create policy "diario_trava_diario_log_alteracoes"
  on public.diario_log_alteracoes as restrictive for all to authenticated
  using ((select public.pode_usar_diario(auth.uid())))
  with check ((select public.pode_usar_diario(auth.uid())));

-- Fotos do Diário: escrever no bucket 'diario-fotos' exige o Diário.
-- O bucket 'obras-fotos' fica de fora: também guarda o logótipo do perfil do Orçamentos.
-- A leitura pública dos ficheiros não muda (o bucket é público).
drop policy if exists "diario_trava_fotos_insert" on storage.objects;
create policy "diario_trava_fotos_insert"
  on storage.objects as restrictive for insert to authenticated
  with check (bucket_id <> 'diario-fotos' or (select public.pode_usar_diario(auth.uid())));

drop policy if exists "diario_trava_fotos_update" on storage.objects;
create policy "diario_trava_fotos_update"
  on storage.objects as restrictive for update to authenticated
  using (bucket_id <> 'diario-fotos' or (select public.pode_usar_diario(auth.uid())))
  with check (bucket_id <> 'diario-fotos' or (select public.pode_usar_diario(auth.uid())));

drop policy if exists "diario_trava_fotos_delete" on storage.objects;
create policy "diario_trava_fotos_delete"
  on storage.objects as restrictive for delete to authenticated
  using (bucket_id <> 'diario-fotos' or (select public.pode_usar_diario(auth.uid())));

-- ---------------------------------------------------------------------------
-- Verificação (correr depois, à parte):
--   select public.diario_plano('<uuid de um cliente do Brasil>');      -- 'completo'
--   select public.diario_plano('<uuid da conta de teste orcamentos>'); -- null sem Diário
--   select polname, polpermissive from pg_policy where polname like 'diario_trava_%'; -- 6 linhas, f
--
-- Reverter:
--   drop policy if exists "diario_trava_obras" on public.obras;
--   drop policy if exists "diario_trava_diario_log" on public.diario_log;
--   drop policy if exists "diario_trava_diario_log_alteracoes" on public.diario_log_alteracoes;
--   drop policy if exists "diario_trava_fotos_insert" on storage.objects;
--   drop policy if exists "diario_trava_fotos_update" on storage.objects;
--   drop policy if exists "diario_trava_fotos_delete" on storage.objects;
--   drop trigger if exists diario_limite_essencial on public.obras;
-- ---------------------------------------------------------------------------
