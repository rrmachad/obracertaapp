-- U8 · Ponte «Começar a obra»: um orçamento aprovado fica ligado à obra do Diário que gerou.
-- Correr no SQL Editor do projeto pkqizjqrvwwdpjhtkocd DEPOIS de 20261221000000_diario_trava_acesso.sql.
-- Pode correr-se mais de uma vez.

alter table public.orcamentos
  add column if not exists obra_id uuid references public.obras(id) on delete set null;

create index if not exists orcamentos_obra_id_idx on public.orcamentos(obra_id) where obra_id is not null;

-- Só se liga a uma obra da própria conta (a chave estrangeira sozinha não olha ao dono).
create or replace function public.orcamento_obra_do_dono()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.obra_id is not null
     and not exists (select 1 from public.obras o where o.id = new.obra_id and o.user_id = new.user_id) then
    raise exception 'obra_de_outra_conta' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists orcamento_obra_do_dono on public.orcamentos;
create trigger orcamento_obra_do_dono
  before insert or update of obra_id, user_id on public.orcamentos
  for each row execute function public.orcamento_obra_do_dono();

-- Verificar (deve devolver 1 linha):
--   select column_name from information_schema.columns
--    where table_schema = 'public' and table_name = 'orcamentos' and column_name = 'obra_id';
-- Reverter:
--   drop trigger if exists orcamento_obra_do_dono on public.orcamentos;
--   drop function if exists public.orcamento_obra_do_dono();
--   alter table public.orcamentos drop column if exists obra_id;
