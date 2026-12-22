import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { criarManipulador } from "../src/app.js";
import { Limitador } from "../src/limitador.js";
import { processarEvento } from "../src/compras/nucleo.js";
import { DIA_MS, hashToken, LIMITE_LINK_MS, VALIDADE_LINK_MS } from "../src/linkAcesso.js";
import { EmailMemoria, RepoMemoria, evento } from "./fakes.js";

let agora = 1_800_000_000_000;
const repo = new RepoMemoria();
const email = new EmailMemoria();
const logs: string[] = [];
let servidor: http.Server;
let base = "";

function darAcesso(e: string, status = "active", productKey = "orcamento_voz") {
  const u = repo.adicionarUtilizadorExistente(e);
  repo.acessos.push({ userId: u.id, email: e, productKey, plataforma: "hotmart", pedido: `P-${e}`, status });
}

before(async () => {
  const log = (l: string) => logs.push(l);
  const manipular = criarManipulador({
    acesso: { repo, email, limitador: new Limitador(), agora: () => agora, log },
    nucleo: { repo, email, agora: () => new Date(agora), log },
    hottok: "h",
    hotmartApi: { obterEstadoTransacao: async () => "APPROVED" },
    agora: () => agora,
    log,
  });
  servidor = http.createServer((q, s) => void manipular(q, s));
  await new Promise<void>((r) => servidor.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
  repo.mapear("hotmart", "123");
  darAcesso("ana@exemplo.pt");
  darAcesso("reembolsada@exemplo.pt", "refunded");
});
after(() => servidor.close());

const post = (caminho: string, corpo: unknown, ip = "1.1.1.1") =>
  fetch(base + caminho, {
    method: "POST",
    body: JSON.stringify(corpo),
    headers: { "Content-Type": "application/json", "X-Forwarded-For": ip },
  });
const esperar = () => new Promise((r) => setTimeout(r, 50));

async function pedirLink(e: string): Promise<string> {
  const r = await post("/api/orcamentos/acesso/enviar-link", { email: e });
  assert.equal(r.status, 200);
  await esperar();
  const ultimo = email.linksEnviados.at(-1);
  assert.ok(ultimo && ultimo.para === e);
  return ultimo.linkToken;
}

test("enviar-link: resposta neutra; só quem tem acesso ativo recebe o email", async () => {
  const antes = email.linksEnviados.length;
  const a = await post("/api/orcamentos/acesso/enviar-link", { email: "ana@exemplo.pt" });
  const b = await post("/api/orcamentos/acesso/enviar-link", { email: "ninguem@exemplo.pt" });
  const c = await post("/api/orcamentos/acesso/enviar-link", { email: "reembolsada@exemplo.pt" });
  assert.deepEqual([a.status, b.status, c.status], [200, 200, 200]);
  const textos = await Promise.all([a.text(), b.text(), c.text()]);
  assert.equal(new Set(textos).size, 1);
  await esperar();
  assert.deepEqual(email.linksEnviados.slice(antes).map((l) => l.para), ["ana@exemplo.pt"]);
  // Na base de dados fica só o hash, nunca o token.
  const token = email.linksEnviados.at(-1)!.linkToken;
  assert.match(token, /^[A-Za-z0-9_-]{43}$/);
  assert.ok(repo.links.has(hashToken(token)));
  assert.ok(![...repo.links.keys()].includes(token));
});

test("enviar-link: email inválido 400; limite de 3 por email", async () => {
  assert.equal((await post("/api/orcamentos/acesso/enviar-link", { email: "x" })).status, 400);
  const estados: number[] = [];
  for (let i = 0; i < 4; i++) estados.push((await post("/api/orcamentos/acesso/enviar-link", { email: "limite@exemplo.pt" }, "2.2.2.2")).status);
  assert.deepEqual(estados, [200, 200, 200, 429]);
});

test("abrir o link (GET) não gasta nada: a rota só aceita POST", async () => {
  const token = await pedirLink("ana@exemplo.pt");
  const g = await fetch(`${base}/api/orcamentos/acesso/link?t=${token}`);
  assert.equal(g.status, 405);
  assert.equal(repo.links.get(hashToken(token))!.usadoEm, undefined);
});

test("link: POST com token válido devolve a sessão; pode ser usado várias vezes e renova 30 dias", async () => {
  const token = await pedirLink("ana@exemplo.pt");
  const criado = agora;
  const r1 = await post("/api/orcamentos/acesso/link", { token });
  assert.equal(r1.status, 200);
  const j1 = (await r1.json()) as { ok: boolean; sessao: { access_token: string; refresh_token: string } };
  assert.equal(j1.ok, true);
  assert.equal(j1.sessao.access_token, "at-ana@exemplo.pt");
  assert.equal(j1.sessao.refresh_token, "rt-ana@exemplo.pt");

  agora += 20 * DIA_MS;
  const r2 = await post("/api/orcamentos/acesso/link", { token });
  assert.equal(r2.status, 200);
  assert.equal(repo.links.get(hashToken(token))!.expiraEm.getTime(), agora + VALIDADE_LINK_MS);

  // Usado a cada 25 dias, mantém-se vivo até ao limite de 90 dias depois de criado.
  agora += 25 * DIA_MS;
  assert.equal((await post("/api/orcamentos/acesso/link", { token })).status, 200);
  agora += 25 * DIA_MS;
  assert.equal((await post("/api/orcamentos/acesso/link", { token })).status, 200);
  assert.equal(repo.links.get(hashToken(token))!.expiraEm.getTime(), criado + LIMITE_LINK_MS);
  agora = criado + LIMITE_LINK_MS + 1;
  const r = await post("/api/orcamentos/acesso/link", { token });
  assert.equal(r.status, 401);
  assert.deepEqual(await r.json(), { ok: false, erro: "link_expirado" });
});

test("link: expira 30 dias depois sem uso", async () => {
  const token = await pedirLink("ana@exemplo.pt");
  agora += VALIDADE_LINK_MS + 1000;
  const r = await post("/api/orcamentos/acesso/link", { token });
  assert.equal(r.status, 401);
  assert.equal(((await r.json()) as { erro: string }).erro, "link_expirado");
});

test("link: pedir um link novo não anula o anterior", async () => {
  const t1 = await pedirLink("ana@exemplo.pt");
  agora += 11 * 60 * 1000;
  const t2 = await pedirLink("ana@exemplo.pt");
  assert.notEqual(t1, t2);
  assert.equal((await post("/api/orcamentos/acesso/link", { token: t1 })).status, 200);
  assert.equal((await post("/api/orcamentos/acesso/link", { token: t2 })).status, 200);
});

test("link: token desconhecido ou mal formado é recusado", async () => {
  const a = await post("/api/orcamentos/acesso/link", { token: "B".repeat(43) });
  assert.equal(a.status, 401);
  assert.equal(((await a.json()) as { erro: string }).erro, "link_invalido");
  const b = await post("/api/orcamentos/acesso/link", { token: "curto" });
  assert.equal(b.status, 400);
  assert.equal((await post("/api/orcamentos/acesso/link", {})).status, 400);
});

test("link: depois de um reembolso o link deixa de dar entrada", async () => {
  darAcesso("vai-reembolsar@exemplo.pt");
  agora += 11 * 60 * 1000;
  const token = await pedirLink("vai-reembolsar@exemplo.pt");
  repo.acessos.find((a) => a.email === "vai-reembolsar@exemplo.pt")!.status = "refunded";
  const r = await post("/api/orcamentos/acesso/link", { token });
  assert.equal(r.status, 403);
  assert.equal(((await r.json()) as { erro: string }).erro, "sem_acesso");
});

test("link: limite de 10 tentativas por link e 30 por IP em 10 minutos", async () => {
  agora += 11 * 60 * 1000;
  const token = await pedirLink("ana@exemplo.pt");
  const estados: number[] = [];
  for (let i = 0; i < 11; i++) estados.push((await post("/api/orcamentos/acesso/link", { token }, `7.7.7.${i}`)).status);
  assert.deepEqual(estados.slice(0, 10), Array(10).fill(200));
  assert.equal(estados[10], 429);
  const porIp: number[] = [];
  for (let i = 0; i < 31; i++) porIp.push((await post("/api/orcamentos/acesso/link", { token: String(i).padStart(43, "C") }, "8.8.8.8")).status);
  assert.deepEqual(porIp.slice(0, 30), Array(30).fill(401));
  assert.equal(porIp[30], 429);
});

test("link: falha ao criar a sessão devolve 500 sem gastar o link", async () => {
  agora += 11 * 60 * 1000;
  const token = await pedirLink("ana@exemplo.pt");
  repo.falharEm = "criarSessao";
  const r = await post("/api/orcamentos/acesso/link", { token }, "3.3.3.3");
  repo.falharEm = undefined;
  assert.equal(r.status, 500);
  assert.equal(repo.links.get(hashToken(token))!.usadoEm, undefined);
});

test("o email do código também leva um link que funciona", async () => {
  agora += 11 * 60 * 1000;
  assert.equal((await post("/api/orcamentos/acesso/codigo", { email: "ana@exemplo.pt" })).status, 200);
  await esperar();
  const ultimo = email.codigos.at(-1)!;
  assert.equal(ultimo.para, "ana@exemplo.pt");
  assert.equal((await post("/api/orcamentos/acesso/link", { token: ultimo.linkToken }, "4.4.4.4")).status, 200);
});

test("o email de boas-vindas da compra leva um link que funciona", async () => {
  const r = await processarEvento(evento({ event_id: "ev-link", pedido: "HP-LINK", email: "compra@exemplo.pt" }), {
    repo,
    email,
    agora: () => new Date(agora),
    log: () => {},
  });
  assert.equal(r.resultado, "concedido");
  const bv = email.boasVindas.at(-1)!;
  assert.equal(bv.para, "compra@exemplo.pt");
  assert.equal((await post("/api/orcamentos/acesso/link", { token: bv.linkToken }, "5.5.5.5")).status, 200);
});

test("logs do link não revelam o token nem o email completo", () => {
  const todo = logs.join("\n");
  assert.ok(todo.includes("acesso/link a***@exemplo.pt entrou"));
  assert.ok(!todo.includes("ana@exemplo.pt"));
  for (const t of email.linksEnviados) assert.ok(!todo.includes(t.linkToken));
});

test("script dos clientes antigos: só quem tem acesso e nunca entrou, uma vez por conta", async () => {
  const { listarPendentes } = await import("../src/ferramentas/linksAntigos.js");
  const entradas: Record<string, string | null> = { u1: null, u2: "2026-12-20T10:00:00Z", u3: null };
  const p = await listarPendentes(
    async () => [
      { user_id: "u1", email: "nunca@exemplo.pt" },
      { user_id: "u1", email: "nunca@exemplo.pt" }, // produto + extra
      { user_id: "u2", email: "ja-entrou@exemplo.pt" },
      { user_id: "u3", email: "outro@exemplo.pt" },
    ],
    async (id) => entradas[id],
  );
  assert.deepEqual(p.map((x) => x.email), ["nunca@exemplo.pt", "outro@exemplo.pt"]);
});

test("script dos clientes antigos: só envia a quem está na lista aprovada e ainda pendente", async () => {
  const { filtrarAprovados } = await import("../src/ferramentas/linksAntigos.js");
  const pendentes = [
    { userId: "u1", email: "Ana@Exemplo.pt" },
    { userId: "u2", email: "bruno@exemplo.pt" },
  ];
  const r = filtrarAprovados(pendentes, ["ana@exemplo.pt ", "carla@exemplo.pt", ""]);
  assert.deepEqual(r.enviar.map((p) => p.userId), ["u1"]);
  assert.deepEqual(r.foraDaLista, ["carla@exemplo.pt"]);
  assert.deepEqual(filtrarAprovados(pendentes, []).enviar, []);
});

test("sem a tabela dos links, a compra e o pedido de código continuam a enviar o email (só com o código)", async () => {
  repo.falharEm = "guardarLinkAcesso";
  try {
    const r = await processarEvento(evento({ event_id: "ev-sem-tabela", pedido: "HP-ST", email: "semtabela@exemplo.pt" }), {
      repo,
      email,
      agora: () => new Date(agora),
      log: (l) => logs.push(l),
    });
    assert.equal(r.resultado, "concedido");
    const bv = email.boasVindas.at(-1)!;
    assert.equal(bv.para, "semtabela@exemplo.pt");
    assert.equal(bv.linkToken, undefined);
    agora += 11 * 60 * 1000;
    assert.equal((await post("/api/orcamentos/acesso/codigo", { email: "semtabela@exemplo.pt" }, "6.6.6.6")).status, 200);
    await esperar();
    const c = email.codigos.at(-1)!;
    assert.equal(c.para, "semtabela@exemplo.pt");
    assert.equal(c.linkToken, undefined);
    assert.ok(logs.some((l) => l.startsWith("link de acesso indisponível")));
  } finally {
    repo.falharEm = undefined;
  }
});
