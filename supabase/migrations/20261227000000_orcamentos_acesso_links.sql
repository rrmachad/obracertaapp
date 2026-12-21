-- Links de acesso duradouros dos Orçamentos por voz (/orcamentos/acesso?t=…).
-- Só o servidor (service_role) lê e escreve: RLS ligado e sem políticas para anon/authenticated.
-- Guarda-se só o SHA-256 do token. Idempotente.

create table if not exists public.acesso_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  email text not null,
  token_hash text not null unique,
  criado_em timestamptz not null default now(),
  -- Validade atual: 30 dias depois de criado ou do último uso.
  expira_em timestamptz not null,
  -- Máximo absoluto: 90 dias depois de criado.
  limite_em timestamptz not null,
  usado_em timestamptz
);

create index if not exists acesso_links_user_id_idx on public.acesso_links (user_id);

alter table public.acesso_links enable row level security;

revoke all on table public.acesso_links from public, anon, authenticated;
grant select, insert, update, delete on table public.acesso_links to service_role;

comment on table public.acesso_links is
  'Links de acesso por email (Orçamentos por voz). Só o hash do token; só o servidor usa.';
