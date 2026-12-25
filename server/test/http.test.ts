import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { criarManipulador } from "../src/app.js";
import { Limitador } from "../src/limitador.js";
import { assinar } from "../src/compras/adaptadores/generico.js";
import { lerConfig } from "../src/config.js";
import { criarEnviadorCompraAntiga, criarEnviadorResend, modeloBoasVindas, modeloCodigo, modeloCompraAntiga, modeloLink } from "../src/email.js";
import { hashToken } from "../src/linkAcesso.js";
import { lerReferencia } from "../src/compras/referencia.js";
import { EmailMemoria, RepoMemoria } from "./fakes.js";

const HOTTOK = "hottok-teste";
const SEGREDO = "segredo-generico";
let agora = 1_800_000_000_000;
let estadoApi: string | null = "APPROVED";

const repo = new RepoMemoria();
const email = new EmailMemoria();
const logs: string[] = [];
const limitador = new Limitador();
repo.mapear("hotmart", "98765");
repo.mapear("n8n", "p1");

let servidor: http.Server;
let base = "";

before(async () => {
  const log = (l: string) => logs.push(l);
  const manipular = criarManipulador({
    acesso: { repo, email, limitador, agora: () => agora, log },
    nucleo: { repo, email, agora: () => new Date(agora), log },
    hottok: HOTTOK,
    hotmartApi: { obterEstadoTransacao: async () => estadoApi },
    genericoSegredo: SEGREDO,
    referencia: {
      utilizadorDoToken: async (t) => (t === "token-bom" ? "6c28f95b-e1ab-434e-a777-9dbbf352b15c" : null),
      segredo: "segredo-ref",
    },
    agora: () => agora,
    log,
  });
  servidor = http.createServer((q, s) => void manipular(q, s));
  await new Promise<void>((r) => servidor.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});
after(() => servidor.close());

const post = (caminho: string, corpo: string, cab: Record<string, string> = {}) =>
  fetch(base + caminho, { method: "POST", body: corpo, headers: { "Content-Type": "application/json", ...cab } });

function webhookHotmart(id: string, event: string, tx = "HP1", emailComprador = "novo@exemplo.pt") {
  return JSON.stringify({
    id,
    creation_date: agora,
    event,
    version: "2.0.0",
    data: {
      product: { id: 98765, name: "Orçamentos" },
      buyer: { email: emailComprador, name: "Novo" },
      purchase: { transaction: tx, status: "APPROVED", price: { value: 10 }, approved_date: agora },
    },
  });
}

test("saúde, 404, 405", async () => {
  assert.deepEqual(await (await fetch(base + "/api/orcamentos/saude")).json(), { ok: true, voz: false, diario: false });
  assert.equal((await fetch(base + "/api/nada")).status, 404);
  assert.equal((await fetch(base + "/api/orcamentos/saude", { method: "POST" })).status, 405);
  assert.equal((await fetch(base + "/api/orcamentos/compra/hotmart")).status, 405);
});

test("hotmart: sem hottok 401; com hottok processa e concede", async () => {
  assert.equal((await post("/api/orcamentos/compra/hotmart", webhookHotmart("a1", "PURCHASE_APPROVED"))).status, 401);
  assert.equal(repo.acessos.length, 0);
  const r = await post("/api/orcamentos/compra/hotmart", webhookHotmart("a1", "PURCHASE_APPROVED"), {
    "X-HOTMART-HOTTOK": HOTTOK,
  });
  assert.equal(r.status, 200);
  assert.equal((await r.json() as { resultado: string }).resultado, "concedido");
  assert.equal(repo.acessos.length, 1);
  assert.equal(email.boasVindas.length, 1);
});

test("hotmart: evento forjado (API não confirma) não concede e devolve 503", async () => {
  estadoApi = "WAITING_PAYMENT";
  const r = await post("/api/orcamentos/compra/hotmart", webhookHotmart("f1", "PURCHASE_APPROVED", "HPF", "falso@exemplo.pt"), {
    "X-HOTMART-HOTTOK": HOTTOK,
  });
  estadoApi = "APPROVED";
  assert.equal(r.status, 503);
  assert.equal(repo.acessos.some((a) => a.email === "falso@exemplo.pt"), false);
});

test("hotmart: evento ignorado devolve 200; JSON inválido 400", async () => {
  const r = await post("/api/orcamentos/compra/hotmart", JSON.stringify({ event: "SWITCH_PLAN", id: "x" }), {
    "X-HOTMART-HOTTOK": HOTTOK,
  });
  assert.equal(r.status, 200);
  assert.equal(((await r.json()) as { ignorado?: boolean }).ignorado, true);
  assert.equal((await post("/api/orcamentos/compra/hotmart", "{nao json", { "X-HOTMART-HOTTOK": HOTTOK })).status, 400);
});

test("corpo acima de 256 KB devolve 413", async () => {
  const grande = JSON.stringify({ lixo: "x".repeat(300 * 1024) });
  const status = (await post("/api/orcamentos/compra/hotmart", grande, { "X-HOTMART-HOTTOK": HOTTOK })).status;
  assert.equal(status, 413);
});

test("genérico: assinatura válida concede; inválida 401", async () => {
  const corpo = JSON.stringify({
    plataforma: "n8n",
    event_id: "g1",
    pedido: "P-G1",
    tipo: "aprovado",
    email: "gen@exemplo.pt",
    produtos: [{ id: "p1" }],
    data: new Date(agora).toISOString(),
  });
  const t = Math.floor(agora / 1000);
  const mau = await post("/api/orcamentos/compra/generico", corpo, { "X-Assinatura": `t=${t},v1=${"0".repeat(64)}` });
  assert.equal(mau.status, 401);
  const bom = await post("/api/orcamentos/compra/generico", corpo, {
    "X-Assinatura": `t=${t},v1=${assinar(SEGREDO, t, corpo)}`,
  });
  assert.equal(bom.status, 200);
  assert.equal(repo.acessos.some((a) => a.email === "gen@exemplo.pt"), true);
  const velho = t - 1000;
  const r = await post("/api/orcamentos/compra/generico", corpo, {
    "X-Assinatura": `t=${velho},v1=${assinar(SEGREDO, velho, corpo)}`,
  });
  assert.equal(r.status, 401);
});

test("acesso/codigo: resposta idêntica para email conhecido e desconhecido; só o conhecido recebe email", async () => {
  const antes = email.codigos.length;
  const a = await post("/api/orcamentos/acesso/codigo", JSON.stringify({ email: "novo@exemplo.pt" }));
  const b = await post("/api/orcamentos/acesso/codigo", JSON.stringify({ email: "ninguem@exemplo.pt" }));
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.equal(await a.text(), await b.text());
  // o trabalho é feito depois da resposta; dar tempo ao ciclo de eventos
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(email.codigos.length, antes + 1);
  assert.equal(email.codigos.at(-1)!.para, "novo@exemplo.pt");
});

test("acesso/codigo: quem só tem um extra (materiais ou clientes) também recebe o código; reembolsado não", async () => {
  const base = { userId: "u", plataforma: "hotmart", pedido: "x" };
  for (const e of ["so-calc@exemplo.pt", "so-kit@exemplo.pt", "reembolsado@exemplo.pt"]) repo.adicionarUtilizadorExistente(e);
  repo.acessos.push({ ...base, email: "so-calc@exemplo.pt", productKey: "materiais", status: "active" });
  repo.acessos.push({ ...base, email: "so-kit@exemplo.pt", productKey: "clientes", status: "active" });
  repo.acessos.push({ ...base, email: "reembolsado@exemplo.pt", productKey: "materiais", status: "revoked" });
  const antes = email.codigos.length;
  for (const e of ["so-calc@exemplo.pt", "so-kit@exemplo.pt", "reembolsado@exemplo.pt"]) {
    assert.equal((await post("/api/orcamentos/acesso/codigo", JSON.stringify({ email: e }))).status, 200);
  }
  await new Promise((r) => setTimeout(r, 50));
  assert.deepEqual(email.codigos.slice(antes).map((c) => c.para), ["so-calc@exemplo.pt", "so-kit@exemplo.pt"]);
});

test("acesso/codigo: quem só tem o Diário (front ainda por Multibanco) também recebe o código", async () => {
  repo.adicionarUtilizadorExistente("so-diario@exemplo.pt");
  repo.acessos.push({ userId: "u", plataforma: "hotmart", pedido: "d", email: "so-diario@exemplo.pt", productKey: "diario_obra", status: "active" });
  const antes = email.codigos.length;
  assert.equal((await post("/api/orcamentos/acesso/codigo", JSON.stringify({ email: "so-diario@exemplo.pt" }))).status, 200);
  await new Promise((r) => setTimeout(r, 50));
  assert.deepEqual(email.codigos.slice(antes).map((c) => c.para), ["so-diario@exemplo.pt"]);
});

test("acesso/codigo: email inválido 400; limite por email (3) devolve 429", async () => {
  assert.equal((await post("/api/orcamentos/acesso/codigo", JSON.stringify({ email: "x" }))).status, 400);
  const e = JSON.stringify({ email: "limite@exemplo.pt" });
  const estados: number[] = [];
  for (let i = 0; i < 4; i++) estados.push((await post("/api/orcamentos/acesso/codigo", e)).status);
  assert.deepEqual(estados, [200, 200, 200, 429]);
  agora += 11 * 60 * 1000; // a janela passou
  assert.equal((await post("/api/orcamentos/acesso/codigo", e)).status, 200);
});

test("acesso/codigo: limite por IP (20)", async () => {
  const estados: number[] = [];
  for (let i = 0; i < 22; i++) {
    estados.push(
      (await post("/api/orcamentos/acesso/codigo", JSON.stringify({ email: `ip${i}@exemplo.pt` }), {
        "X-Forwarded-For": "9.9.9.9",
      })).status,
    );
  }
  assert.equal(estados.filter((s) => s === 200).length, 20);
  assert.equal(estados.filter((s) => s === 429).length, 2);
});

test("logs não revelam emails completos nem o hottok", () => {
  const todo = logs.join("\n");
  assert.ok(!todo.includes("novo@exemplo.pt"));
  assert.ok(!todo.includes(HOTTOK));
});

test("email de boas-vindas escapa o nome e mostra o código", () => {
  const m = modeloBoasVindas({ para: "a+b@exemplo.pt", nome: '<script>alert("x")</script>', codigo: "123456", linkToken: TOKEN, siteUrl: "https://obracerta.pro" });
  assert.ok(!m.html.includes("<script>"));
  assert.ok(m.html.includes("&lt;script&gt;"));
  assert.ok(m.html.includes("123456"));
  assert.ok(m.html.includes("/orcamentos/entrar?email=a%2Bb%40exemplo.pt&amp;codigo=1"));
  assert.ok(m.html.includes("https://obracerta.pro/orcamentos/entrar"));
  assert.ok(m.html.includes("mailto:apoio.obracerta@gmail.com"));
  assert.ok(m.texto.includes("Dúvidas: apoio.obracerta@gmail.com"));
});

test("email de boas-vindas ensina o primeiro orçamento e a pôr a app no ecrã principal", () => {
  const m = modeloBoasVindas({ para: "a@exemplo.pt", codigo: "123456", linkToken: TOKEN, siteUrl: "https://obracerta.pro" });
  for (const corpo of [m.html, m.texto]) {
    assert.ok(corpo.includes("Falar o trabalho"));
    assert.ok(corpo.includes("Gerar PDF"));
    assert.ok(corpo.includes("Adicionar ao ecrã principal"));
    assert.ok(corpo.includes("Instalar app"));
    assert.ok(corpo.includes("ecrã principal do iPhone, entre lá com a sua senha ou com um código"));
    assert.ok(corpo.includes("https://obracerta.pro/orcamentos/"));
  }
  assert.match(m.texto, /^1\. Toque em «Novo orçamento»\.$/m);
});

const PROIBIDO = ["action_link", "/auth/v1/verify", "token=", "supabase.co"];
const TOKEN = "A".repeat(43);

test("emails sem link (falhou a criação): o botão volta a ser «Introduzir o código»", () => {
  const b = modeloBoasVindas({ para: "a@exemplo.pt", codigo: "123456", siteUrl: "https://obracerta.pro" });
  const c = modeloCodigo({ para: "a@exemplo.pt", codigo: "123456", siteUrl: "https://obracerta.pro" });
  for (const m of [b, c]) {
    assert.ok(!m.html.includes("/orcamentos/acesso?t="));
    assert.ok(!m.html.includes("Entrar na app"));
    assert.ok(!m.texto.includes("undefined"));
    assert.ok(m.html.includes("Introduzir o código"));
    assert.ok(m.html.includes("123456"));
  }
});

test("email do link: botão Entrar na app, sem código nem link de login do Supabase", () => {
  const m = modeloLink({ linkToken: TOKEN, siteUrl: "https://obracerta.pro" });
  assert.equal(m.assunto, "O seu link de acesso");
  assert.ok(m.html.includes(`https://obracerta.pro/orcamentos/acesso?t=${TOKEN}`));
  assert.ok(m.html.includes("Entrar na app"));
  assert.ok(m.html.includes("30 dias"));
  for (const p of PROIBIDO) assert.ok(!m.html.includes(p) && !m.texto.includes(p));
});

// Os verificadores de links dos filtros de email (Zoho, Outlook…) abrem os links: um link mágico com
// token gastava o código antes do cliente. Os emails só podem levar à página de entrada.

test("emails de código e de boas-vindas não levam link de login, só a página com o código", () => {
  const url = "https://obracerta.pro/orcamentos/entrar?email=ps%40fablar.pt&codigo=1";
  const c = modeloCodigo({ para: "ps@fablar.pt", codigo: "654321", linkToken: TOKEN, siteUrl: "https://obracerta.pro" });
  const b = modeloBoasVindas({ para: "ps@fablar.pt", codigo: "654321", linkToken: TOKEN, siteUrl: "https://obracerta.pro" });
  for (const m of [c, b]) {
    assert.ok(m.html.includes(`https://obracerta.pro/orcamentos/acesso?t=${TOKEN}`));
    assert.ok(m.html.includes("Entrar na app"));
    assert.ok(m.texto.includes(`https://obracerta.pro/orcamentos/acesso?t=${TOKEN}`));
    for (const corpo of [m.html, m.texto]) {
      for (const p of PROIBIDO) assert.ok(!corpo.includes(p), `não pode conter ${p}`);
      assert.ok(corpo.includes("654321"));
    }
    assert.ok(m.html.includes(url.replace("&", "&amp;")));
    assert.ok(m.html.includes("Introduzir o código"));
    assert.ok(m.texto.includes(url));
  }
});

test("enviador Resend: o pedido enviado não leva link de login", async () => {
  const corpos: string[] = [];
  const fetchImpl = (async (_u: unknown, init?: { body?: unknown }) => {
    corpos.push(String(init?.body));
    return new Response("{}", { status: 200 });
  }) as unknown as typeof fetch;
  const env = criarEnviadorResend({ apiKey: "teste", siteUrl: "https://obracerta.pro", fetchImpl });
  await env.enviarCodigo({ para: "ps@fablar.pt", codigo: "111222", linkToken: TOKEN });
  await env.enviarBoasVindas({ para: "ps@fablar.pt", nome: "P", codigo: "333444", linkToken: TOKEN });
  await env.enviarLink({ para: "ps@fablar.pt", linkToken: TOKEN });
  assert.equal(corpos.length, 3);
  for (const corpo of corpos) {
    for (const p of PROIBIDO) assert.ok(!corpo.includes(p), `não pode conter ${p}`);
    assert.ok(corpo.includes(`/orcamentos/acesso?t=${TOKEN}`));
    assert.ok(corpo.includes("noreply@obracerta.pro"));
    assert.ok(corpo.includes('"reply_to":"apoio.obracerta@gmail.com"'));
  }
  assert.ok(corpos.slice(0, 2).every((c) => c.includes("codigo=1")));
});

test("email aos compradores antigos: texto aprovado, sem «Se não pediu», com o link", async () => {
  const m = modeloCompraAntiga({ linkToken: TOKEN, siteUrl: "https://obracerta.pro" });
  assert.equal(m.assunto, "Já pode entrar na Obra Certa com um toque");
  const frases = [
    "Olá,",
    "Obrigado pela sua compra. Melhorámos a entrada na app: agora já não precisa de código. Basta tocar no botão.",
    "Entrar na app",
    "O botão serve durante 30 dias e pode usá-lo várias vezes. Depois de entrar, pode criar uma senha para entrar mais rápido noutro telemóvel.",
    "Dúvidas? Responda a este e-mail ou escreva para",
    "apoio.obracerta@gmail.com",
    "Equipa Obra Certa",
    `https://obracerta.pro/orcamentos/acesso?t=${TOKEN}`,
  ];
  for (const corpo of [m.html, m.texto]) {
    for (const f of frases) assert.ok(corpo.includes(f), `falta: ${f}`);
    assert.ok(!corpo.includes("Se não pediu"));
    assert.ok(!corpo.includes("código de acesso"));
    for (const p of PROIBIDO) assert.ok(!corpo.includes(p));
  }
  // O enviador próprio manda este modelo, do mesmo remetente e com resposta para o apoio.
  const corpos: string[] = [];
  const fetchImpl = (async (_u: unknown, init?: { body?: unknown }) => {
    corpos.push(String(init?.body));
    return new Response('{"id":"re_123"}', { status: 200 });
  }) as unknown as typeof fetch;
  const id = await criarEnviadorCompraAntiga({ apiKey: "teste", siteUrl: "https://obracerta.pro", fetchImpl }).enviar({
    para: "a@exemplo.pt",
    linkToken: TOKEN,
  });
  assert.equal(id, "re_123");
  assert.equal(corpos.length, 1);
  const enviado = JSON.parse(corpos[0]);
  assert.equal(enviado.subject, "Já pode entrar na Obra Certa com um toque");
  assert.deepEqual(enviado.to, ["a@exemplo.pt"]);
  assert.equal(enviado.reply_to, "apoio.obracerta@gmail.com");
  assert.ok(enviado.from.includes("noreply@obracerta.pro"));
});

test("config: lista os nomes em falta sem imprimir valores", () => {
  assert.throws(() => lerConfig({ SUPABASE_URL: "https://x" }), /SUPABASE_SECRET_KEY.*RESEND_API_KEY/);
  const c = lerConfig({
    SUPABASE_URL: "u", SUPABASE_SECRET_KEY: "k", RESEND_API_KEY: "r", HOTMART_HOTTOK: "h",
    HOTMART_CLIENT_ID: "i", HOTMART_CLIENT_SECRET: "s", HOTMART_BASIC: "b",
  });
  assert.equal(c.porta, 3001);
  assert.equal(c.siteUrl, "https://obracerta.pro");
  assert.equal(c.genericoSegredo, undefined);
});

test("referência da conta: sem sessão 401; com sessão devolve uma referência assinada da própria conta", async () => {
  assert.equal((await fetch(base + "/api/orcamentos/compra/referencia")).status, 401);
  assert.equal((await fetch(base + "/api/orcamentos/compra/referencia", { headers: { Authorization: "Bearer mau" } })).status, 401);
  assert.equal((await fetch(base + "/api/orcamentos/compra/referencia", { method: "POST" })).status, 405);
  const r = await fetch(base + "/api/orcamentos/compra/referencia", { headers: { Authorization: "Bearer token-bom" } });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("cache-control"), "no-store");
  const j = (await r.json()) as { referencia: string };
  assert.equal(lerReferencia(j.referencia, "segredo-ref"), "6c28f95b-e1ab-434e-a777-9dbbf352b15c");
});

test("chave da oferta do Diário: DIARIO_OFERTA=1 liga, tudo o resto deixa desligada", () => {
  const base = { SUPABASE_URL: "u", SUPABASE_SECRET_KEY: "s", RESEND_API_KEY: "r", HOTMART_HOTTOK: "h", HOTMART_CLIENT_ID: "c", HOTMART_CLIENT_SECRET: "c", HOTMART_BASIC: "b" };
  assert.equal(lerConfig(base).ofertaDiario, false);
  assert.equal(lerConfig({ ...base, DIARIO_OFERTA: "0" }).ofertaDiario, false);
  assert.equal(lerConfig({ ...base, DIARIO_OFERTA: "sim" }).ofertaDiario, false);
  assert.equal(lerConfig({ ...base, DIARIO_OFERTA: " 1 " }).ofertaDiario, true);
});
