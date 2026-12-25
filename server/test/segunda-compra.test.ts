import { test } from "node:test";
import assert from "node:assert/strict";
import { processarEvento } from "../src/compras/nucleo.js";
import { criarReferencia, lerReferencia, segredoDeReferencia } from "../src/compras/referencia.js";
import { interpretar as interpretarHotmart } from "../src/compras/adaptadores/hotmart.js";
import { modeloProdutoAdicionado } from "../src/email.js";
import { EmailMemoria, RepoMemoria, evento } from "./fakes.js";

const SEGREDO = segredoDeReferencia("chave-de-teste");
const UID = "6c28f95b-e1ab-434e-a777-9dbbf352b15c";

function cenario() {
  const repo = new RepoMemoria();
  repo.mapear("hotmart", "123", "orcamento_voz");
  repo.mapear("hotmart", "456", "diario_obra");
  repo.mapear("hotmart", "789", "diario_obra_lite");
  const email = new EmailMemoria();
  const deps = { repo, email, agora: () => new Date("2026-12-21T10:00:00Z"), log: () => {}, segredoReferencia: SEGREDO };
  return { repo, email, deps };
}

test("referência: ida e volta, e recusa adulterada, de outro segredo ou malformada", () => {
  const ref = criarReferencia(UID, SEGREDO);
  assert.match(ref, /^oc1\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{16}$/);
  assert.equal(lerReferencia(ref, SEGREDO), UID);
  assert.equal(lerReferencia(ref, segredoDeReferencia("outra")), null);
  const [p, c, s] = ref.split(".");
  assert.equal(lerReferencia(`${p}.${c}.${s!.slice(0, -1)}A`, SEGREDO), null);
  assert.equal(lerReferencia(`${p}.AAAAAAAAAAAAAAAAAAAAAA.${s}`, SEGREDO), null);
  assert.equal(lerReferencia("lixo", SEGREDO), null);
  assert.equal(lerReferencia(undefined, SEGREDO), null);
  assert.equal(lerReferencia(ref, undefined), null);
});

test("2.ª compra (upsell) com o mesmo email: mesma conta, «produto adicionado», sem código novo", async () => {
  const { repo, email, deps } = cenario();
  await processarEvento(evento(), deps);
  const r = await processarEvento(evento({ event_id: "ev-2", pedido: "HP0002", produtos: [{ id: "456" }] }), deps);
  assert.deepEqual([r.resultado, r.http, r.detalhe], ["concedido", 200, "produto_adicionado"]);
  assert.equal(repo.utilizadores.length, 1);
  assert.deepEqual(repo.acessos.map((a) => a.productKey), ["orcamento_voz", "diario_obra"]);
  assert.equal(email.boasVindas.length, 1, "só o 1.º email traz código");
  assert.equal(repo.codigos, 1);
  assert.deepEqual(email.adicionados, [{ para: "cliente@exemplo.pt", nome: "Ana Silva", produtos: ["diario_obra"] }]);
});

test("referência no link ganha ao email do checkout: o Diário cai na conta certa", async () => {
  const { repo, email, deps } = cenario();
  repo.utilizadores.push({ id: UID, email: "pedreiro@exemplo.pt", escopo: "orcamentos", perfil: true, subscricao: { plano: "free", trial: null } });
  await repo.concederAcesso({ userId: UID, email: "pedreiro@exemplo.pt", productKey: "orcamento_voz", plataforma: "hotmart", pedido: "HP0001" });
  const r = await processarEvento(
    evento({ event_id: "ev-9", pedido: "HP0009", email: "outro-email@exemplo.pt", produtos: [{ id: "789" }], referencia: criarReferencia(UID, SEGREDO) }),
    deps,
  );
  assert.equal(r.resultado, "concedido");
  assert.equal(repo.utilizadores.length, 1, "não cria conta para o email do checkout");
  const novo = repo.acessos.find((a) => a.productKey === "diario_obra_lite")!;
  assert.equal(novo.userId, UID);
  assert.equal(novo.email, "pedreiro@exemplo.pt");
  assert.equal(email.adicionados[0]!.para, "pedreiro@exemplo.pt");
  assert.equal(email.boasVindas.length, 0);
});

test("referência inválida ou de conta inexistente: volta ao email", async () => {
  const { repo, deps } = cenario();
  const r1 = await processarEvento(evento({ referencia: "oc1.lixo.lixo" }), deps);
  assert.equal(r1.resultado, "concedido");
  assert.equal(repo.utilizadores[0]!.email, "cliente@exemplo.pt");
  const r2 = await processarEvento(
    evento({ event_id: "ev-3", pedido: "HP0003", email: "novo@exemplo.pt", referencia: criarReferencia(UID, SEGREDO) }),
    deps,
  );
  assert.equal(r2.resultado, "concedido");
  assert.equal(repo.utilizadores.length, 2);
  assert.equal(repo.utilizadores[1]!.email, "novo@exemplo.pt");
});

test("nova tentativa da 1.ª compra depois de a conta já existir continua a mandar o código", async () => {
  const { repo, email, deps } = cenario();
  repo.falharEm = "gerarCodigoAcesso";
  const r1 = await processarEvento(evento(), deps);
  assert.equal(r1.resultado, "erro");
  repo.falharEm = undefined;
  const r2 = await processarEvento(evento(), deps);
  assert.equal(r2.resultado, "concedido");
  assert.equal(email.boasVindas.length, 1);
  assert.equal(email.adicionados.length, 0);
});

test("front reembolsado e nova compra: volta a ser 1.ª compra (código), não «adicionado»", async () => {
  const { repo, email, deps } = cenario();
  await processarEvento(evento(), deps);
  await processarEvento(evento({ event_id: "ev-r", tipo: "reembolsado" }), deps);
  await processarEvento(evento({ event_id: "ev-4", pedido: "HP0004" }), deps);
  assert.equal(repo.acessos.filter((a) => a.status === "active").length, 1);
  assert.equal(email.boasVindas.length, 2);
  assert.equal(email.adicionados.length, 0);
});

test("hotmart: sck «oc1.…» vira referência; outros sck (anúncios) não", () => {
  const corpo = (sck: string) => ({
    id: "e1", event: "PURCHASE_APPROVED", creation_date: 1766300000000,
    data: { product: { id: 456 }, buyer: { email: "a@b.pt" }, purchase: { transaction: "HP1", origin: { sck } } },
  });
  const ref = criarReferencia(UID, SEGREDO);
  assert.equal(interpretarHotmart(corpo(ref))?.referencia, ref);
  assert.equal(interpretarHotmart(corpo("s9"))?.referencia, undefined);
});

test("email «produto adicionado»: nome do produto, sem código, com link para entrar", () => {
  const m = modeloProdutoAdicionado({ nome: "Rui", produtos: ["diario_obra_lite"], siteUrl: "https://obracerta.pro" });
  assert.equal(m.assunto, "Diário Essencial: já está na sua conta");
  assert.match(m.html, /Diário Essencial/);
  assert.match(m.html, /https:\/\/obracerta\.pro\/orcamentos\/entrar/);
  assert.doesNotMatch(m.html, /código é válido/);
  assert.match(m.texto, /Não precisa de código novo/);
});

test("funil: recusa o Diário e compra o Essencial na mesma conta (sem código novo)", async () => {
  const { repo, email, deps } = cenario();
  await processarEvento(evento(), deps);
  const r = await processarEvento(evento({ event_id: "ev-e", pedido: "HP0003", produtos: [{ id: "789" }] }), deps);
  assert.deepEqual([r.resultado, r.detalhe], ["concedido", "produto_adicionado"]);
  assert.equal(repo.utilizadores.length, 1);
  assert.deepEqual(repo.acessos.map((a) => a.productKey), ["orcamento_voz", "diario_obra_lite"]);
  assert.equal(email.boasVindas.length, 1);
});

test("reembolso só do Diário: a app continua; reembolso só da app: o Diário continua", async () => {
  const { repo, deps } = cenario();
  await processarEvento(evento(), deps);
  await processarEvento(evento({ event_id: "ev-d", pedido: "HP0002", produtos: [{ id: "456" }] }), deps);
  await processarEvento(evento({ event_id: "ev-d-r", pedido: "HP0002", tipo: "reembolsado", produtos: [{ id: "456" }] }), deps);
  const estado = () => Object.fromEntries(repo.acessos.map((a) => [a.productKey, a.status]));
  assert.deepEqual(estado(), { orcamento_voz: "active", diario_obra: "refunded" });
  await processarEvento(evento({ event_id: "ev-e", pedido: "HP0003", produtos: [{ id: "789" }] }), deps);
  await processarEvento(evento({ event_id: "ev-f-r", tipo: "reembolsado" }), deps);
  assert.deepEqual(estado(), { orcamento_voz: "refunded", diario_obra: "refunded", diario_obra_lite: "active" });
});

test("Multibanco: Diário pago antes do front cria a conta com código; o front depois chega como «adicionado»", async () => {
  const { repo, email, deps } = cenario();
  const d = await processarEvento(evento({ event_id: "ev-d", pedido: "HP0002", produtos: [{ id: "456" }] }), deps);
  assert.equal(d.resultado, "concedido");
  assert.equal(email.boasVindas.length, 1, "a conta nova recebe o código para poder entrar");
  const f = await processarEvento(evento(), deps);
  assert.deepEqual([f.resultado, f.detalhe], ["concedido", "produto_adicionado"]);
  assert.equal(repo.utilizadores.length, 1);
});
