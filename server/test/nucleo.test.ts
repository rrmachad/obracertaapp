import { test } from "node:test";
import assert from "node:assert/strict";
import { processarEvento } from "../src/compras/nucleo.js";
import { EmailMemoria, RepoMemoria, evento } from "./fakes.js";

function cenario() {
  const repo = new RepoMemoria();
  repo.mapear("hotmart", "123");
  const email = new EmailMemoria();
  const logs: string[] = [];
  const deps = { repo, email, agora: () => new Date("2026-11-30T10:00:00Z"), log: (l: string) => logs.push(l) };
  return { repo, email, deps, logs };
}

test("novo comprador: cria conta com escopo, perfil, subscrição free sem trial, acesso e email com código", async () => {
  const { repo, email, deps } = cenario();
  const r = await processarEvento(evento(), deps);
  assert.deepEqual([r.resultado, r.http], ["concedido", 200]);
  assert.equal(repo.utilizadores.length, 1);
  const u = repo.utilizadores[0]!;
  assert.equal(u.escopo, "orcamentos");
  assert.equal(u.perfil, true);
  assert.deepEqual(u.subscricao, { plano: "free", trial: null });
  assert.equal(repo.acessos.length, 1);
  assert.equal(repo.acessos[0]!.status, "active");
  assert.equal(repo.acessos[0]!.productKey, "orcamento_voz");
  assert.equal(email.boasVindas.length, 1);
  assert.match(email.boasVindas[0]!.codigo, /^\d{6}$/);
  assert.equal(email.boasVindas[0]!.para, "cliente@exemplo.pt");
  assert.equal(repo.eventos.get("hotmart:ev-1")?.processado, true);
});

test("sem nome: usa a parte local do email", async () => {
  const { repo, deps } = cenario();
  await processarEvento(evento({ nome: undefined }), deps);
  assert.equal(repo.utilizadores[0]!.nome, "cliente");
});

test("evento duplicado: sem segunda concessão nem segundo email", async () => {
  const { repo, email, deps } = cenario();
  await processarEvento(evento(), deps);
  const r2 = await processarEvento(evento(), deps);
  assert.equal(r2.resultado, "duplicado");
  assert.equal(r2.http, 200);
  assert.equal(repo.acessos.length, 1);
  assert.equal(repo.utilizadores.length, 1);
  assert.equal(email.boasVindas.length, 1);
});

test("cliente já existente: só concede o acesso, sem mudar escopo nem subscrição", async () => {
  const { repo, email, deps } = cenario();
  const existente = repo.adicionarUtilizadorExistente("cliente@exemplo.pt");
  const r = await processarEvento(evento(), deps);
  assert.equal(r.resultado, "concedido");
  assert.equal(repo.utilizadores.length, 1);
  assert.equal(existente.escopo, undefined);
  assert.deepEqual(existente.subscricao, { plano: "gold", trial: "2026-12-01T00:00:00Z" });
  assert.equal(repo.acessos[0]!.userId, existente.id);
  assert.equal(email.boasVindas.length, 1);
});

test("produto não mapeado: regista erro, não concede, devolve 200", async () => {
  const { repo, email, deps } = cenario();
  const r = await processarEvento(evento({ produtos: [{ id: "999" }] }), deps);
  assert.deepEqual([r.resultado, r.http], ["produto_nao_mapeado", 200]);
  assert.equal(repo.acessos.length, 0);
  assert.equal(repo.utilizadores.length, 0);
  assert.equal(email.boasVindas.length, 0);
  assert.equal(repo.eventos.get("hotmart:ev-1")?.erro, "produto não mapeado");
  assert.equal(repo.eventos.get("hotmart:ev-1")?.processado, false);
});

test("reembolso depois da aprovação: estado refunded e revoked_at", async () => {
  const { repo, deps } = cenario();
  await processarEvento(evento(), deps);
  const r = await processarEvento(evento({ event_id: "ev-2", tipo: "reembolsado" }), deps);
  assert.equal(r.resultado, "revogado");
  assert.equal(repo.acessos[0]!.status, "refunded");
  assert.ok(repo.acessos[0]!.revokedAt);
  assert.equal(await repo.temAcessoAtivo("cliente@exemplo.pt", "orcamento_voz"), false);
});

test("aprovado repetido (outro event_id) depois do reembolso não reativa o acesso", async () => {
  const { repo, deps } = cenario();
  await processarEvento(evento(), deps);
  await processarEvento(evento({ event_id: "ev-2", tipo: "reembolsado" }), deps);
  await processarEvento(evento({ event_id: "ev-9" }), deps);
  assert.equal(repo.acessos.length, 1);
  assert.equal(repo.acessos[0]!.status, "refunded");
  assert.equal(await repo.temAcessoAtivo("cliente@exemplo.pt", "orcamento_voz"), false);
});

test("chargeback revoga com estado chargeback", async () => {
  const { repo, deps } = cenario();
  await processarEvento(evento(), deps);
  await processarEvento(evento({ event_id: "ev-3", tipo: "chargeback" }), deps);
  assert.equal(repo.acessos[0]!.status, "chargeback");
});

test("cancelamento antes da aprovação: nada a revogar", async () => {
  const { repo, deps } = cenario();
  const r = await processarEvento(evento({ tipo: "cancelado" }), deps);
  assert.equal(r.resultado, "registado");
  assert.equal(repo.acessos.length, 0);
});

test("pendente (Multibanco): só regista, sem conta nem email", async () => {
  const { repo, email, deps } = cenario();
  const r = await processarEvento(evento({ tipo: "pendente" }), deps);
  assert.deepEqual([r.resultado, r.http], ["registado", 200]);
  assert.equal(repo.eventos.size, 1);
  assert.equal(repo.utilizadores.length, 0);
  assert.equal(repo.acessos.length, 0);
  assert.equal(email.boasVindas.length, 0);
});

test("teste: regista, não concede", async () => {
  const { repo, deps } = cenario();
  const r = await processarEvento(evento({ tipo: "teste" }), deps);
  assert.equal(r.resultado, "registado");
  assert.equal(repo.acessos.length, 0);
});

test("confirmação falhada (API diz que não está aprovado): sem acesso, erro gravado, 503 para nova tentativa", async () => {
  const { repo, email, deps } = cenario();
  const r = await processarEvento(evento(), {
    ...deps,
    confirmar: async () => ({ ok: false, motivo: "API devolve estado WAITING_PAYMENT" }),
  });
  assert.deepEqual([r.resultado, r.http], ["nao_confirmado", 503]);
  assert.equal(repo.acessos.length, 0);
  assert.equal(repo.utilizadores.length, 0);
  assert.equal(email.boasVindas.length, 0);
  assert.match(repo.eventos.get("hotmart:ev-1")?.erro ?? "", /não confirmado/);
  // nova tentativa depois de a API estar certa: já processa
  const r2 = await processarEvento(evento(), { ...deps, confirmar: async () => ({ ok: true }) });
  assert.equal(r2.resultado, "concedido");
});

test("erro interno: grava o erro e devolve 500 (a plataforma volta a tentar)", async () => {
  const { repo, email, deps } = cenario();
  repo.falharEm = "criarContaDeCompra";
  const r = await processarEvento(evento(), deps);
  assert.deepEqual([r.resultado, r.http], ["erro", 500]);
  assert.match(repo.eventos.get("hotmart:ev-1")?.erro ?? "", /falha simulada/);
  assert.equal(email.boasVindas.length, 0);
  // retry depois de recuperar
  repo.falharEm = undefined;
  const r2 = await processarEvento(evento(), deps);
  assert.equal(r2.resultado, "concedido");
  assert.equal(email.boasVindas.length, 1);
});

test("logs não contêm o email completo", async () => {
  const { deps, logs } = cenario();
  await processarEvento(evento(), deps);
  assert.ok(logs.length > 0);
  assert.ok(logs.every((l) => !l.includes("cliente@exemplo.pt")));
});
