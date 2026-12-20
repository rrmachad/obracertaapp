// Teste da migração 20261221000000_diario_trava_acesso.sql num Postgres em memória (PGlite), sem tocar no Supabase.
// Correr: numa pasta temporária `npm i @electric-sql/pglite@0.2`, copiar este ficheiro para lá e
//   node diario_trava_acesso.pglite.mjs <caminho>/supabase/migrations/20261221000000_diario_trava_acesso.sql
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
const MIG = process.argv[2];
const db = new PGlite();
const base = `
create role anon; create role authenticated; create role service_role;
create schema auth;
create table auth.users (id uuid primary key, email text, raw_app_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to authenticated, anon; grant execute on function auth.uid() to authenticated, anon;
create table public.entitlements (id uuid primary key default gen_random_uuid(), user_id uuid not null, email text, product_key text, status text default 'active');
create type public.obra_status as enum ('planejamento','em_andamento','concluida','pausada');
create table public.obras (id uuid primary key default gen_random_uuid(), user_id uuid not null, nome text, status public.obra_status not null default 'planejamento');
create table public.diario_log (id uuid primary key default gen_random_uuid(), obra_id uuid references public.obras(id));
create table public.diario_log_alteracoes (id uuid primary key default gen_random_uuid(), diario_log_id uuid);
alter table public.obras enable row level security; alter table public.diario_log enable row level security; alter table public.diario_log_alteracoes enable row level security;
create policy o_sel on public.obras for select using (auth.uid() = user_id);
create policy o_ins on public.obras for insert with check (auth.uid() = user_id);
create policy o_upd on public.obras for update using (auth.uid() = user_id);
create policy d_all on public.diario_log for all using (exists (select 1 from public.obras o where o.id = obra_id and o.user_id = auth.uid())) with check (exists (select 1 from public.obras o where o.id = obra_id and o.user_id = auth.uid()));
create policy a_all on public.diario_log_alteracoes for all using (true) with check (true);
create schema storage; create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;
create policy s_all on storage.objects for all to authenticated using (true) with check (true);
grant usage on schema public, storage to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select, insert, update, delete on storage.objects to authenticated;
`;
await db.exec(base);
await db.exec(fs.readFileSync(MIG, "utf8"));
await db.exec(fs.readFileSync(MIG, "utf8")); // idempotente
const U = { br: "00000000-0000-0000-0000-0000000000b1", sem: "00000000-0000-0000-0000-0000000000a1", lite: "00000000-0000-0000-0000-0000000000a2", full: "00000000-0000-0000-0000-0000000000a3" };
await db.exec(`insert into auth.users values ('${U.br}','br@x','{}'), ('${U.sem}','s@x','{"escopo":"orcamentos"}'), ('${U.lite}','l@x','{"escopo":"orcamentos"}'), ('${U.full}','f@x','{"escopo":"orcamentos"}');
insert into public.entitlements (user_id, product_key) values ('${U.sem}','orcamento_voz'), ('${U.lite}','orcamento_voz'), ('${U.lite}','diario_obra_lite'), ('${U.full}','diario_obra');`);
let falhas = 0;
async function como(uid, sql) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${uid}', false); set role authenticated;`);
  try { const r = await db.query(sql); return { ok: true, rows: r.rows }; } catch (e) { return { ok: false, erro: e.message }; } finally { await db.exec("reset role"); }
}
function conf(nome, cond, extra = "") { console.log(`${cond ? "OK " : "FALHA"} ${nome} ${extra}`); if (!cond) falhas++; }
const ins = (u, st = "planejamento") => como(u, `insert into public.obras (user_id, nome, status) values ('${u}', 'x', '${st}') returning id`);
const planos = await db.query(`select public.diario_plano('${U.br}') br, public.diario_plano('${U.sem}') sem, public.diario_plano('${U.lite}') lite, public.diario_plano('${U.full}') full, public.diario_plano(null) nulo`);
console.log(JSON.stringify(planos.rows[0]));
conf("planos", JSON.stringify(planos.rows[0]) === '{"br":"completo","sem":null,"lite":"essencial","full":"completo","nulo":null}');
for (let i = 0; i < 3; i++) conf("BR cria obra " + i, (await ins(U.br)).ok);
const r0 = await ins(U.sem); conf("sem Diário não cria obra", !r0.ok, r0.erro);
conf("sem Diário não lê obras", (await como(U.sem, "select count(*)::int n from public.obras")).rows[0].n === 0);
const a = await ins(U.lite); conf("Essencial cria 1.ª", a.ok);
const b = await ins(U.lite); conf("Essencial não cria 2.ª ativa", !b.ok && /limite_essencial/.test(b.erro), b.erro);
const bc = await ins(U.lite, "concluida"); conf("Essencial pode registar uma concluída", bc.ok);
const idA = a.rows[0].id;
conf("pausar a ativa continua ok", (await como(U.lite, `update public.obras set status='pausada' where id='${idA}'`)).ok);
const c = await ins(U.lite); conf("pausada conta como ativa", !c.ok && /limite_essencial/.test(c.erro));
conf("concluir a 1.ª", (await como(U.lite, `update public.obras set status='concluida' where id='${idA}'`)).ok);
const d = await ins(U.lite); conf("depois de concluir cria outra", d.ok);
const re = await como(U.lite, `update public.obras set status='em_andamento' where id='${idA}'`); conf("reabrir a concluída é recusado", !re.ok && /limite_essencial/.test(re.erro));
conf("diario_log do Essencial", (await como(U.lite, `insert into public.diario_log (obra_id) values ('${d.rows[0].id}')`)).ok);
for (let i = 0; i < 3; i++) conf("Completo cria obra " + i, (await ins(U.full)).ok);
conf("storage diario-fotos sem Diário recusado", !(await como(U.sem, `insert into storage.objects (bucket_id, name) values ('diario-fotos','a')`)).ok);
conf("storage obras-fotos (logótipo) sem Diário ok", (await como(U.sem, `insert into storage.objects (bucket_id, name) values ('obras-fotos','logo')`)).ok);
conf("storage diario-fotos Essencial ok", (await como(U.lite, `insert into storage.objects (bucket_id, name) values ('diario-fotos','b')`)).ok);
conf("storage diario-fotos BR ok", (await como(U.br, `insert into storage.objects (bucket_id, name) values ('diario-fotos','c')`)).ok);
await db.exec(`update public.entitlements set status='refunded' where user_id='${U.lite}' and product_key='diario_obra_lite'`);
conf("reembolsado não lê obras", (await como(U.lite, "select count(*)::int n from public.obras")).rows[0].n === 0);
conf("dados preservados", (await db.query(`select count(*)::int n from public.obras where user_id='${U.lite}'`)).rows[0].n === 3);
conf("reembolsado não lê diário", (await como(U.lite, "select count(*)::int n from public.diario_log")).rows[0].n === 0);
console.log(falhas ? `${falhas} FALHA(S)` : "TUDO OK");
process.exit(falhas ? 1 : 0);
