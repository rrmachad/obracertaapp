// Teste da revisão de preços 20261231000000 e do seu retorno em Postgres local (PGlite), sem tocar no Supabase.
// Como correr: ver orcamentos_catalogo.pglite.mjs. node precos_revisao_dezembro.pglite.mjs <caminho>/supabase [saida.json]
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
const RAIZ = process.argv[2];
const ler = (f) => fs.readFileSync(`${RAIZ}/${f}`, "utf8");
const nova = ler("migrations/20261231000000_precos_revisao_dezembro.sql");
const retorno = ler("reverter/20261231000000_precos_revisao_dezembro.sql");
const db = new PGlite();
const A = "11111111-1111-1111-1111-111111111111";
await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth, public to authenticated, anon;
create type public.app_role as enum ('admin','user');
create function public.has_role(_user_id uuid, _role app_role) returns boolean language sql as $$ select false $$;
create function public.has_entitlement(uid uuid, key text) returns boolean language sql as $$ select true $$;
create function public.update_updated_at_column() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
create table public.user_settings (id uuid primary key default gen_random_uuid(), user_id uuid);
insert into auth.users values ('${A}');`);
for (const f of ["20261219000000_orcamentos_catalogo_e_orcamentos", "20261220000000_servicos_ref_nomes_limpos", "20261230000000_orcamento_itens_incluido"]) await db.exec(ler(`migrations/${f}.sql`));

let falhas = 0;
const ok = (n, c, extra = "") => { console.log(c ? "OK   " : "FALHA", n, extra); if (!c) falhas++; };
const linhas = async (q) => (await db.query(q)).rows;
// Tudo o que há no catálogo, menos as datas de alteração automáticas.
const catalogo = () => linhas(`select s.chave, s.nome, s.sinonimos, s.categoria, s.unidade_padrao, s.lancamento, s.ativo, s.ordem, s.nota, s.preco_minimo_deslocacao,
  p.preco_min::float8 a, p.preco_justo::float8 b, p.preco_premium::float8 c, p.confianca, p.mostrar_precos m, p.n_fontes, p.fontes, p.data_referencia::text d
  from servicos_ref s join precos_ref p on p.servico_id = s.id order by s.ordem`);
const orcamentos = async () => JSON.stringify([await linhas("select * from orcamentos order by numero"), await linhas("select * from orcamento_itens order by ordem")]);

// Um orçamento gravado com os 49 serviços aos preços de hoje, um nível diferente em cada linha.
await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${A}', false);
insert into orcamentos (cliente_nome) values ('Cliente antigo');
insert into orcamento_itens (orcamento_id, ordem, servico_id, servico_chave, descricao, quantidade, unidade, preco_unitario, nivel_preco, preco_min_ref, preco_justo_ref, preco_premium_ref, total_linha)
select (select id from orcamentos), s.ordem, s.id, s.chave, s.nome, 10, s.unidade_padrao, v.p, v.n, p.preco_min, p.preco_justo, p.preco_premium, 10 * v.p
from servicos_ref s join precos_ref p on p.servico_id = s.id
cross join lateral (select case s.ordem % 3 when 0 then p.preco_min when 1 then p.preco_justo else p.preco_premium end p, case s.ordem % 3 when 0 then 'minimo' when 1 then 'justo' else 'premium' end n) v;
update orcamentos set subtotal = (select sum(total_linha) from orcamento_itens), total = (select sum(total_linha) from orcamento_itens); reset role;`);
const orcAntes = await orcamentos(), antes = await catalogo();
ok("orçamento de teste com os 49 serviços", (await linhas("select 1 from orcamento_itens")).length === 49);

await db.exec(nova); await db.exec(nova);
const depois = await catalogo(), D = Object.fromEntries(depois.map((r) => [r.chave, r])), H = Object.fromEntries(antes.map((r) => [r.chave, r]));
const preco = (r) => [r.a, r.b, r.c].join("/");
ok("pladur 9,50/13/16,50", preco(D.gesso_cartonado_parede_simples) === "9.5/13/16.5");
ok("demolição 17,50/24/34", preco(D.demolicao_parede_tijolo) === "17.5/24/34");
ok("lavatório 53/84/120", preco(D.instalacao_lavatorio) === "53/84/120");
ok("janela fica 65/85/100 com as 4 fontes e a data de novembro; só a confiança passa a média", preco(D.substituicao_janela) === "65/85/100" && D.substituicao_janela.d === "2026-11-30" && JSON.stringify(D.substituicao_janela) === JSON.stringify({ ...H.substituicao_janela, confianca: "media" }));
ok("rodapé 2,50/3/3,50 com nome novo", preco(D.rodape_mdf) === "2.5/3/3.5" && D.rodape_mdf.nome === "Rodapé colocado com o flutuante" && D.rodape_mdf.m);
const sem = "base_duche cozinha_montagem estuque_projetado instalacao_bide pintura_porta ponto_luz reboco_exterior reparacao_telhado soalho_afagar_envernizar troca_mecanismo_tomada".split(" ");
ok("deixam de mostrar preço exatamente os 10", antes.filter((r) => r.m && !D[r.chave].m).map((r) => r.chave).sort().join() === sem.join());
ok("nos 10, só muda o mostrar (valores guardados, serviço ativo)", sem.every((k) => JSON.stringify({ ...D[k], m: true }) === JSON.stringify(H[k])));
const mexidos = new Set([...sem, "gesso_cartonado_parede_simples", "demolicao_parede_tijolo", "instalacao_lavatorio", "substituicao_janela", "rodape_mdf"]);
const iguais = antes.filter((r) => r.m && !mexidos.has(r.chave));
ok("34 serviços com preço ficam iguais", iguais.length === 34 && iguais.every((r) => JSON.stringify(D[r.chave]) === JSON.stringify(r)));
ok("os 44 sem preço ficam iguais", antes.filter((r) => !r.m).every((r) => JSON.stringify(D[r.chave]) === JSON.stringify(r)));
ok("orçamentos gravados iguais, byte a byte", (await orcamentos()) === orcAntes);

await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${A}', false);`);
const app = { servicos: await linhas("select id, chave, nome, sinonimos, categoria, unidade_padrao, lancamento, ordem, nota, preco_minimo_deslocacao from servicos_ref where ativo order by ordem"),
  precos: await linhas("select servico_id, preco_min::float8, preco_justo::float8, preco_premium::float8, n_fontes, fontes, data_referencia::text, confianca from precos_ref where mostrar_precos") };
ok("a app lê 93 serviços e 39 preços", app.servicos.length === 93 && app.precos.length === 39);
ok("o cliente não consegue ler os preços escondidos", (await linhas("select 1 from precos_ref")).length === 39);
await db.exec("reset role;");
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify({ antes, depois, app }));

await db.exec(retorno); await db.exec(retorno);
ok("o retorno repõe o catálogo tal como estava", JSON.stringify(await catalogo()) === JSON.stringify(antes));
ok("orçamentos iguais depois do retorno", (await orcamentos()) === orcAntes);

// Se alguém tiver mexido num preço à mão, a migração para e não muda nada.
await db.exec("update precos_ref set preco_justo = 12 where servico_id = (select id from servicos_ref where chave = 'gesso_cartonado_parede_simples')");
const mexido = JSON.stringify(await catalogo());
let erro = ""; try { await db.exec(nova); } catch (e) { erro = e.message; await db.exec("rollback"); }
ok("valor inesperado: para sem mudar nada", /gesso_cartonado_parede_simples/.test(erro) && JSON.stringify(await catalogo()) === mexido, erro);
console.log("falhas:", falhas); process.exit(falhas ? 1 : 0);
