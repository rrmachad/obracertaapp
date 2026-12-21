// Teste da migração 20261226000000 (materiais_ref) e do seed de teste em Postgres local (PGlite), sem tocar no Supabase.
// Como correr: numa pasta temporária, `npm i @electric-sql/pglite@0.3`, copiar este ficheiro para lá e
//   node orcamentos_materiais_ref.pglite.mjs <caminho>/supabase
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";

const raiz = process.argv[2];
const migracao = fs.readFileSync(`${raiz}/migrations/20261226000000_orcamentos_materiais_ref.sql`, "utf8");
const seed = fs.readFileSync(`${raiz}/seeds/materiais_ref_TESTE.sql`, "utf8");
const db = new PGlite();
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
grant usage on schema public to authenticated, anon;
`);
await db.exec(migracao);
await db.exec(migracao); // idempotente
await db.exec("grant select on public.materiais_ref to authenticated;");
await db.exec(seed);
await db.exec(seed); // sem duplicados

let falhas = 0;
const conferir = (nome, ok, extra = "") => {
  console.log(`${ok ? "OK " : "FALHA"} ${nome} ${extra}`);
  if (!ok) falhas++;
};
const A = "11111111-1111-1111-1111-111111111111"; // tem «materiais»
const B = "22222222-2222-2222-2222-222222222222"; // só a app
const C = "33333333-3333-3333-3333-333333333333"; // «materiais» reembolsado
await db.exec(`insert into public.entitlements values ('${A}','materiais','active'), ('${B}','orcamento_voz','active'), ('${C}','materiais','refunded');`);
async function conta(uid) {
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${uid}', false);`);
  try { return Number((await db.query("select count(*)::int as n from public.materiais_ref")).rows[0].n); }
  finally { await db.exec("reset role;"); }
}
const total = Number((await db.query("select count(*)::int as n from public.materiais_ref")).rows[0].n);
conferir("seed de teste: 20 linhas, sem duplicar", total === 20, `(${total})`);
const trab = (await db.query("select count(distinct trabalho)::int as n from public.materiais_ref")).rows[0].n;
conferir("8 trabalhos", trab === 8, `(${trab})`);
conferir("com o direito: lê tudo", (await conta(A)) === 20);
conferir("só a app: não lê nada", (await conta(B)) === 0);
conferir("reembolsado: não lê nada", (await conta(C)) === 0);
const erro = await db.query("insert into public.materiais_ref (trabalho, chave, nome, calculo, consumo, unidade, fonte, data_referencia) values ('x','y','z','inventado',1,'kg','f','2026-01-01')").then(() => null, (e) => e);
conferir("cálculo desconhecido é recusado", !!erro);
const escrita = await (async () => {
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${A}', false);`);
  try { await db.query("delete from public.materiais_ref"); return null; } catch (e) { return e; } finally { await db.exec("reset role;"); }
})();
conferir("o cliente não apaga", !!escrita);
console.log(falhas ? `${falhas} falha(s)` : "tudo OK");
process.exit(falhas ? 1 : 0);
