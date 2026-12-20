// Teste da migração 20261224000000 (pagamento no perfil + adenda) em Postgres local (PGlite, WASM), sem tocar no Supabase.
// Como correr: numa pasta temporária, `npm i @electric-sql/pglite@0.3`, copiar este ficheiro para lá e
//   node orcamentos_pagamento_adenda.pglite.mjs <caminho>/supabase/migrations
// Aplica antes a 20261219000000 (catálogo + orçamentos), com os mesmos stubs do Supabase.
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";

const pasta = process.argv[2];
const ler = (n) => fs.readFileSync(`${pasta}/${n}`, "utf8");
const base = ler("20261219000000_orcamentos_catalogo_e_orcamentos.sql");
const migracao = ler("20261224000000_orcamentos_pagamento_e_adenda.sql");
const db = new PGlite();

// Stubs do que já existe no Supabase
await db.exec(`
create role anon; create role authenticated; create role service_role;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to authenticated, anon;
grant execute on function auth.uid() to authenticated, anon;
create type public.app_role as enum ('admin','user');
create table public.user_roles (user_id uuid, role app_role);
create function public.has_role(_user_id uuid, _role app_role) returns boolean
  language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
create table public.entitlements (id uuid primary key default gen_random_uuid(), user_id uuid, product_key text, status text);
create function public.has_entitlement(uid uuid, key text) returns boolean
  language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.entitlements where user_id=uid and product_key=key and status='active') $$;
create function public.update_updated_at_column() returns trigger language plpgsql as $$
  begin new.updated_at = now(); return new; end $$;
create table public.user_settings (id uuid primary key default gen_random_uuid(), user_id uuid, empresa_nome text,
  empresa_logo_url text, whatsapp text, created_at timestamptz default now(), updated_at timestamptz default now());
grant usage on schema public to authenticated, anon;
grant select, insert, update, delete on all tables in schema public to authenticated, anon;
insert into auth.users values ('11111111-1111-1111-1111-111111111111'), ('22222222-2222-2222-2222-222222222222');
insert into public.entitlements (user_id, product_key, status) values ('11111111-1111-1111-1111-111111111111','orcamento_voz','active');
`);

await db.exec(base);
// Perfil e orçamento já existentes antes da migração continuam a funcionar.
await db.exec("insert into user_settings (user_id, empresa_nome) values ('11111111-1111-1111-1111-111111111111', 'Antigo')");
await db.exec(migracao);
await db.exec(migracao); // idempotente

let falhas = 0;
const conferir = (nome, ok, extra = "") => {
  console.log(`${ok ? "OK " : "FALHA"} ${nome} ${extra}`);
  if (!ok) falhas++;
};
const um = async (sql, p = []) => (await db.query(sql, p)).rows[0];
async function como(uid, fn) {
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${uid}', false);`);
  try { return await fn(); } finally { await db.exec("reset role;"); }
}
const tenta = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };
const A = "11111111-1111-1111-1111-111111111111";
const B = "22222222-2222-2222-2222-222222222222";

const antigo = await um("select pagamento_iban, pagamento_mbway, sinal_percentagem from user_settings where user_id = $1", [A]);
conferir("perfil antigo: sinal 0 e dados vazios", antigo.sinal_percentagem === 0 && antigo.pagamento_iban === null && antigo.pagamento_mbway === null);

let origemA;
await como(A, async () => {
  await db.query("update user_settings set pagamento_iban = 'PT50000201231234567890154', pagamento_mbway = '912345678', sinal_percentagem = 30 where user_id = $1", [A]);
  conferir("A grava os dados de pagamento", (await um("select sinal_percentagem s from user_settings where user_id = $1", [A])).s === 30);
  conferir("sinal acima de 100 é recusado", !!(await tenta(() => db.query("update user_settings set sinal_percentagem = 150 where user_id = $1", [A]))));
  origemA = (await um("insert into orcamentos (cliente_nome, estado) values ('Ana', 'aprovado') returning id, numero")).id;
  const ad = await um("insert into orcamentos (cliente_nome, adenda_de) values ('Ana', $1) returning id, numero, adenda_de", [origemA]);
  conferir("adenda ligada ao original, com número próprio", ad.adenda_de === origemA && ad.numero === 2);
  conferir("não pode ser adenda de si própria", !!(await tenta(() => db.query("update orcamentos set adenda_de = id where id = $1", [ad.id]))));
});

await como(B, async () => {
  const e = await tenta(() => db.query("insert into orcamentos (cliente_nome, adenda_de) values ('X', $1)", [origemA]));
  conferir("B não liga uma adenda a orçamento de A", !!e, e ? `(${e.message})` : "");
  const normal = await um("insert into orcamentos (cliente_nome) values ('Y') returning adenda_de");
  conferir("orçamento normal fica sem adenda_de", normal.adenda_de === null);
});

await como(A, async () => {
  await db.query("delete from orcamentos where id = $1", [origemA]);
  conferir("apagar o original deixa a adenda solta (adenda_de = null)", (await um("select count(*)::int n from orcamentos where adenda_de is not null")).n === 0
    && (await um("select count(*)::int n from orcamentos")).n === 1);
});

console.log(falhas ? `${falhas} FALHA(S)` : "TUDO OK");
process.exit(falhas ? 1 : 0);
