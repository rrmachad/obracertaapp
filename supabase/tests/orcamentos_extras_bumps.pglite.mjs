// Teste da migração 20261225000000 (pasta privada dos extras) em Postgres local (PGlite), sem tocar no Supabase.
// Como correr: numa pasta temporária, `npm i @electric-sql/pglite@0.3`, copiar este ficheiro para lá e
//   node orcamentos_extras_bumps.pglite.mjs <caminho>/supabase/migrations
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";

const migracao = fs.readFileSync(`${process.argv[2]}/20261225000000_orcamentos_extras_bumps.sql`, "utf8");
const db = new PGlite();

// Stubs do Supabase (auth, storage, has_entitlement)
await db.exec(`
create role anon; create role authenticated;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to authenticated, anon;
create table public.entitlements (user_id uuid, product_key text, status text);
create function public.has_entitlement(uid uuid, key text) returns boolean
  language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.entitlements where user_id=uid and product_key=key and status='active') $$;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean default false);
create table storage.objects (id serial, bucket_id text, name text);
create function storage.foldername(name text) returns text[] language sql immutable as $$
  select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
alter table storage.objects enable row level security;
grant usage on schema storage to authenticated, anon;
grant select on storage.objects to authenticated, anon;
insert into storage.objects (bucket_id, name) values
  ('extras', 'clientes/kit-clientes-diretos.pdf'), ('extras', 'materiais/x.pdf'), ('outro', 'clientes/y.pdf');
`);
await db.exec(migracao);
await db.exec(migracao); // idempotente

let falhas = 0;
const conferir = (nome, ok, extra = "") => {
  console.log(`${ok ? "OK " : "FALHA"} ${nome} ${extra}`);
  if (!ok) falhas++;
};
const A = "11111111-1111-1111-1111-111111111111"; // tem «clientes»
const B = "22222222-2222-2222-2222-222222222222"; // só a app
const C = "33333333-3333-3333-3333-333333333333"; // «clientes» reembolsado
await db.exec(`insert into public.entitlements values
  ('${A}','orcamento_voz','active'), ('${A}','clientes','active'),
  ('${B}','orcamento_voz','active'), ('${C}','clientes','refunded');`);
async function ve(uid) {
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${uid}', false);`);
  try { return (await db.query("select bucket_id || ':' || name as n from storage.objects order by n")).rows.map((r) => r.n); }
  finally { await db.exec("reset role;"); }
}
const b = (await db.query("select public from storage.buckets where id='extras'")).rows[0];
conferir("pasta extras privada", b && b.public === false);
const va = await ve(A);
conferir("com o direito: vê o kit", JSON.stringify(va) === JSON.stringify(["extras:clientes/kit-clientes-diretos.pdf"]), JSON.stringify(va));
conferir("sem o direito «materiais»: não vê os materiais", !va.includes("extras:materiais/x.pdf"));
conferir("só a app: não vê nada", (await ve(B)).length === 0);
conferir("reembolsado: deixa de ver", (await ve(C)).length === 0);
conferir("outra pasta (bucket) não é aberta por esta política", !va.includes("outro:clientes/y.pdf"));
console.log(falhas ? `${falhas} falha(s)` : "tudo OK");
process.exit(falhas ? 1 : 0);
