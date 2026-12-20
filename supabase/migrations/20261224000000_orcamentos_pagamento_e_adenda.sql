-- Pacote 3 (Orçamentos por voz): dados de pagamento no perfil e adenda ligada ao orçamento original.
-- ⚠️  NÃO APLICADA. Aplicar no SQL Editor do Supabase (pkqizjqrvwwdpjhtkocd) só com o ok do dono.
--     Pode correr-se mais de uma vez (if not exists). Compatível: a app funciona sem estas colunas
--     (esconde os campos de pagamento e o botão de adenda até a migração correr).
--
-- user_settings
--   pagamento_iban      IBAN para transferência (texto livre; a app valida o formato antes de gravar)
--   pagamento_mbway     telemóvel do MB WAY
--   sinal_percentagem   % de sinal pedida na adjudicação (0 = não pede sinal)
-- orcamentos
--   adenda_de           orçamento original de que esta adenda é trabalho a mais (null = orçamento normal)

alter table public.user_settings
  add column if not exists pagamento_iban text,
  add column if not exists pagamento_mbway text,
  add column if not exists sinal_percentagem integer not null default 0;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'user_settings_sinal_percentagem_check') then
    alter table public.user_settings
      add constraint user_settings_sinal_percentagem_check
      check (sinal_percentagem between 0 and 100);
  end if;
end $$;

alter table public.orcamentos
  add column if not exists adenda_de uuid references public.orcamentos(id) on delete set null;

create index if not exists orcamentos_adenda_de_idx on public.orcamentos (adenda_de) where adenda_de is not null;

-- Uma adenda só pode apontar para um orçamento do mesmo utilizador.
create or replace function public.orcamentos_adenda_mesmo_dono()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.adenda_de is not null and not exists (
    select 1 from public.orcamentos o where o.id = new.adenda_de and o.user_id = new.user_id
  ) then
    raise exception 'adenda_de tem de ser um orçamento do mesmo utilizador';
  end if;
  if new.adenda_de = new.id then
    raise exception 'um orçamento não pode ser adenda de si próprio';
  end if;
  return new;
end;
$$;

revoke execute on function public.orcamentos_adenda_mesmo_dono() from public, anon, authenticated;

drop trigger if exists orcamentos_adenda_dono on public.orcamentos;
create trigger orcamentos_adenda_dono
  before insert or update of adenda_de on public.orcamentos
  for each row execute function public.orcamentos_adenda_mesmo_dono();
