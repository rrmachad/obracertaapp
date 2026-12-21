import { test } from "node:test";
import assert from "node:assert/strict";
import { processarEvento } from "../src/compras/nucleo.js";
import { EmailMemoria, RepoMemoria, evento } from "./fakes.js";

// IDs de teste: 123 = app (orcamento_voz), 777 = Kit Clientes Diretos, 888 = Calculadora de Materiais.
function cenario() {
  const repo = new RepoMemoria();
  repo.mapear("hotmart", "123");
  repo.mapear("hotmart", "777", "clientes");
  repo.mapear("hotmart", "888", "materiais");
  const email = new EmailMemoria();
  const deps = { repo, email, agora: () => new Date("2026-12-20T10:00:00Z"), log: () => {} };
  return { repo, email, deps };
}
const estado = (repo: RepoMemoria, chave: string) => repo.acessos.find((a) => a.productKey === chave)?.status;

test("bump no MESMO pedido da app: o reembolso do bump tira só o bump", async () => {
  const { repo, deps } = cenario();
  await processarEvento(evento({ event_id: "a1", produtos: [{ id: "123" }] }), deps);
  await processarEvento(evento({ event_id: "a2", produtos: [{ id: "777" }] }), deps);
  assert.equal(repo.acessos.length, 2);
  const r = await processarEvento(evento({ event_id: "r1", tipo: "reembolsado", produtos: [{ id: "777" }] }), deps);
  assert.equal(r.resultado, "revogado");
  assert.equal(estado(repo, "clientes"), "refunded");
  assert.equal(estado(repo, "orcamento_voz"), "active");
});

test("bump no MESMO pedido: o reembolso da app tira só a app", async () => {
  const { repo, deps } = cenario();
  await processarEvento(evento({ event_id: "a1", produtos: [{ id: "123" }] }), deps);
  await processarEvento(evento({ event_id: "a2", produtos: [{ id: "777" }] }), deps);
  await processarEvento(evento({ event_id: "r1", tipo: "reembolsado", produtos: [{ id: "123" }] }), deps);
  assert.equal(estado(repo, "orcamento_voz"), "refunded");
  assert.equal(estado(repo, "clientes"), "active");
});

test("bump em pedido DIFERENTE: reembolso da app não toca no bump, e o do bump não toca na app", async () => {
  const { repo, deps } = cenario();
  await processarEvento(evento({ event_id: "a1", pedido: "HP1", produtos: [{ id: "123" }] }), deps);
  await processarEvento(evento({ event_id: "a2", pedido: "HP2", produtos: [{ id: "888" }] }), deps);
  await processarEvento(evento({ event_id: "r1", pedido: "HP2", tipo: "chargeback", produtos: [{ id: "888" }] }), deps);
  assert.equal(estado(repo, "materiais"), "chargeback");
  assert.equal(estado(repo, "orcamento_voz"), "active");
  await processarEvento(evento({ event_id: "r2", pedido: "HP1", tipo: "reembolsado", produtos: [{ id: "123" }] }), deps);
  assert.equal(estado(repo, "orcamento_voz"), "refunded");
});

test("reembolso sem produto mapeado: revoga o pedido todo, como antes", async () => {
  const { repo, deps } = cenario();
  await processarEvento(evento({ event_id: "a1", produtos: [{ id: "123" }] }), deps);
  await processarEvento(evento({ event_id: "a2", produtos: [{ id: "777" }] }), deps);
  await processarEvento(evento({ event_id: "r1", tipo: "reembolsado", produtos: [{ id: "999" }] }), deps);
  assert.equal(estado(repo, "orcamento_voz"), "refunded");
  assert.equal(estado(repo, "clientes"), "refunded");
});

test("bump depois da app: grava o direito sem 2.º email de boas-vindas", async () => {
  const { repo, email, deps } = cenario();
  await processarEvento(evento({ event_id: "a1", pedido: "HP1", produtos: [{ id: "123" }] }), deps);
  const r = await processarEvento(evento({ event_id: "a2", pedido: "HP2", produtos: [{ id: "777" }] }), deps);
  assert.equal(r.resultado, "concedido");
  assert.equal(estado(repo, "clientes"), "active");
  assert.equal(email.boasVindas.length, 1);
  assert.equal(repo.utilizadores.length, 1);
});

test("bump que chega antes da app: cria a conta e manda o código (a pessoa ainda não o tem)", async () => {
  const { repo, email, deps } = cenario();
  await processarEvento(evento({ event_id: "a2", pedido: "HP2", produtos: [{ id: "777" }] }), deps);
  assert.equal(email.boasVindas.length, 1);
  await processarEvento(evento({ event_id: "a1", pedido: "HP1", produtos: [{ id: "123" }] }), deps);
  assert.equal(repo.utilizadores.length, 1);
  assert.equal(estado(repo, "orcamento_voz"), "active");
});
