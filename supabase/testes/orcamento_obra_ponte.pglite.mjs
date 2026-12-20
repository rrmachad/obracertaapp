// Teste da migração 20261222000000_orcamento_obra_ponte.sql em PGlite (igual a diario_trava_acesso.pglite.mjs).
//   node orcamento_obra_ponte.pglite.mjs <caminho>/supabase/migrations/20261222000000_orcamento_obra_ponte.sql
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
const db = new PGlite();
await db.exec(`
create table public.obras (id uuid primary key default gen_random_uuid(), user_id uuid not null, nome text);
create table public.orcamentos (id uuid primary key default gen_random_uuid(), user_id uuid not null, numero int);
`);
const mig = fs.readFileSync(process.argv[2], "utf8");
await db.exec(mig);
await db.exec(mig); // pode correr-se de novo
const A = "00000000-0000-0000-0000-0000000000a1", B = "00000000-0000-0000-0000-0000000000b1";
let falhas = 0;
const conf = (n, c, x = "") => { console.log(`${c ? "OK " : "FALHA"} ${n} ${x}`); if (!c) falhas++; };
const tenta = async (sql) => { try { return { ok: true, rows: (await db.query(sql)).rows }; } catch (e) { return { ok: false, erro: e.message }; } };
const oa = (await db.query(`insert into public.obras (user_id, nome) values ('${A}','a') returning id`)).rows[0].id;
const ob = (await db.query(`insert into public.obras (user_id, nome) values ('${B}','b') returning id`)).rows[0].id;
const orc = (await db.query(`insert into public.orcamentos (user_id, numero) values ('${A}', 1) returning id`)).rows[0].id;
conf("liga à obra da própria conta", (await tenta(`update public.orcamentos set obra_id='${oa}' where id='${orc}'`)).ok);
const r = await tenta(`update public.orcamentos set obra_id='${ob}' where id='${orc}'`);
conf("recusa obra de outra conta", !r.ok && /obra_de_outra_conta/.test(r.erro), r.erro);
conf("orçamento sem obra continua válido", (await tenta(`insert into public.orcamentos (user_id, numero) values ('${A}', 2)`)).ok);
await db.query(`delete from public.obras where id='${oa}'`);
conf("apagar a obra deixa o orçamento sem ligação", (await db.query(`select obra_id from public.orcamentos where id='${orc}'`)).rows[0].obra_id === null);
console.log(falhas ? `${falhas} FALHA(S)` : "tudo OK");
process.exit(falhas ? 1 : 0);
