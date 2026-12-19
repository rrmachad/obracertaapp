// Teste da migração 20261219000000 (catálogo + orçamentos) em Postgres local (PGlite, WASM), sem tocar no Supabase.
// Como correr: numa pasta temporária, `npm i @electric-sql/pglite@0.3`, copiar este ficheiro para lá e
//   node orcamentos_catalogo.pglite.mjs <caminho>/supabase/migrations/20261219000000_orcamentos_catalogo_e_orcamentos.sql
// Cria stubs de auth.uid(), has_role, has_entitlement, entitlements e user_settings; testa carga, idempotência e RLS.
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";

const migracao = fs.readFileSync(process.argv[2], "utf8");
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

await db.exec(migracao);
await db.exec(migracao); // idempotente

let falhas = 0;
const conferir = (nome, ok, extra = "") => {
  console.log(`${ok ? "OK " : "FALHA"} ${nome} ${extra}`);
  if (!ok) falhas++;
};
const um = async (sql) => (await db.query(sql)).rows[0];

conferir("93 serviços", (await um("select count(*)::int n from servicos_ref")).n === 93);
conferir("33 lançamento", (await um("select count(*)::int n from servicos_ref where lancamento")).n === 33);
conferir("93 preços", (await um("select count(*)::int n from precos_ref")).n === 93);
conferir("49 mostrar", (await um("select count(*)::int n from precos_ref where mostrar_precos")).n === 49);
conferir("deslocação 25 em ponto_luz",
  Number((await um("select preco_minimo_deslocacao v from servicos_ref where chave='ponto_luz'")).v) === 25);
conferir("BR: retirado dos sinónimos",
  (await um("select count(*)::int n from servicos_ref, unnest(sinonimos) s where s ilike 'BR:%'")).n === 0);

async function como(uid, fn) {
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${uid}', false);`);
  try { return await fn(); } finally { await db.exec("reset role;"); }
}
const A = "11111111-1111-1111-1111-111111111111";
const B = "22222222-2222-2222-2222-222222222222";

await como(A, async () => {
  conferir("A lê catálogo", (await um("select count(*)::int n from servicos_ref")).n === 93);
  conferir("A só lê preços mostráveis", (await um("select count(*)::int n from precos_ref")).n === 49);
  const o1 = await um("insert into orcamentos (cliente_nome) values ('Cliente 1') returning id, numero");
  const o2 = await um("insert into orcamentos (cliente_nome) values ('Cliente 2') returning id, numero");
  conferir("numeração 1,2", o1.numero === 1 && o2.numero === 2);
  await db.query("insert into orcamento_itens (orcamento_id, descricao, quantidade, unidade, preco_unitario, total_linha) values ($1,'Reboco',40,'m²',13.5,540)", [o1.id]);
  conferir("A vê o seu item", (await um("select count(*)::int n from orcamento_itens")).n === 1);
  let erro = null;
  try { await db.exec("insert into servicos_ref (chave,nome,categoria,unidade_padrao) values ('x','x','x','un')"); } catch (e) { erro = e; }
  conferir("A não escreve catálogo", !!erro);
});

await como(B, async () => {
  conferir("B sem direito não lê catálogo", (await um("select count(*)::int n from servicos_ref")).n === 0);
  conferir("B não lê preços", (await um("select count(*)::int n from precos_ref")).n === 0);
  conferir("B não vê orçamentos de A", (await um("select count(*)::int n from orcamentos")).n === 0);
  conferir("B não vê itens de A", (await um("select count(*)::int n from orcamento_itens")).n === 0);
  const o = await um("insert into orcamentos (cliente_nome) values ('Do B') returning numero, user_id");
  conferir("B numera a partir de 1", o.numero === 1 && o.user_id === B);
  let erro = null;
  try { await db.exec(`insert into orcamentos (user_id, cliente_nome) values ('${A}', 'intruso')`); } catch (e) { erro = e; }
  conferir("B não cria em nome de A", !!erro);
  const r = await db.query("update orcamentos set cliente_nome='x' where user_id=$1", [A]);
  conferir("B não altera A", r.affectedRows === 0);
  const idA = (await db.query("select id from orcamentos")).rows; // só os seus
  erro = null;
  try {
    // tenta pendurar item num orçamento de A (id obtido sem RLS abaixo)
    await db.exec("reset role;");
    const alvo = await um(`select id from orcamentos where user_id='${A}' limit 1`);
    await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${B}', false);`);
    await db.query("insert into orcamento_itens (orcamento_id, descricao) values ($1,'x')", [alvo.id]);
  } catch (e) { erro = e; }
  conferir("B não insere item em orçamento de A", !!erro, idA.length);
});

// perfil: colunas novas e check
await db.exec(`insert into user_settings (user_id, nif, iva_regime_padrao) values ('${A}', '123456789', 'isento')`);
let erro = null;
try { await db.exec(`insert into user_settings (user_id, iva_regime_padrao) values ('${A}', '13')`); } catch (e) { erro = e; }
conferir("regime de IVA inválido recusado", !!erro);

console.log(falhas ? `${falhas} FALHA(S)` : "TUDO OK");
process.exit(falhas ? 1 : 0);
