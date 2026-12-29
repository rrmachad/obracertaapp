import { test } from "node:test";
import assert from "node:assert/strict";
import { processarEvento, type DepsNucleo, type Repositorio } from "../src/compras/nucleo.js";
import { FilaPorChave } from "../src/compras/fila.js";
import type { EventoCompra } from "../src/compras/tipos.js";
import { EmailMemoria, RepoMemoria, evento } from "./fakes.js";

// IDs de teste: 123 = app, 777 e 888 = extras do carrinho, 456 = Diário.
const APP = "123";
const EXTRA1 = "777";
const EXTRA2 = "888";

/** Gerador com semente: cada caso que falhe repete-se igual. */
function sorteio(semente: number) {
  let s = semente * 2654435761;
  return () => {
    s = (s ^ (s << 13)) | 0;
    s ^= s >>> 17;
    s = (s ^ (s << 5)) | 0;
    return (s >>> 0) / 2 ** 32;
  };
}

/** A base de dados e o Resend respondem com atraso variável: é isso que abre a corrida em produção. */
function comAtraso<T extends object>(alvo: T, espera: () => Promise<void>): T {
  return new Proxy(alvo, {
    get(t, nome) {
      const v = Reflect.get(t, nome, t) as unknown;
      if (typeof v !== "function") return v;
      return async (...args: unknown[]) => {
        await espera();
        const r: unknown = await (v as (...a: unknown[]) => unknown).apply(t, args);
        await espera();
        return r;
      };
    },
  });
}

function cenario(semente?: number) {
  const repo = new RepoMemoria();
  repo.mapear("hotmart", APP);
  repo.mapear("hotmart", EXTRA1, "clientes");
  repo.mapear("hotmart", EXTRA2, "materiais");
  repo.mapear("hotmart", "456", "diario_obra");
  const email = new EmailMemoria();
  const rnd = sorteio(semente ?? 1);
  const espera = async () => {
    if (semente === undefined) return;
    const voltas = Math.floor(rnd() * 6);
    for (let i = 0; i < voltas; i++) await new Promise((r) => setImmediate(r));
  };
  const deps: DepsNucleo = {
    repo: comAtraso<Repositorio>(repo, espera),
    email: comAtraso(email, espera),
    agora: () => new Date("2026-12-29T10:00:00Z"),
    log: () => {},
  };
  return { repo, email, deps };
}

function permutacoes<T>(l: T[]): T[][] {
  return l.length < 2 ? [l] : l.flatMap((x, i) => permutacoes([...l.slice(0, i), ...l.slice(i + 1)]).map((p) => [x, ...p]));
}

const PEDIDOS: Record<string, string[]> = {
  "mesmo pedido com sufixo C": ["HP9000C1", "HP9000C2", "HP9000C3"],
  "pedidos HP distintos": ["HP9001", "HP9002", "HP9003"],
  "o mesmo pedido em todos": ["HP9000", "HP9000", "HP9000"],
};

const compra = (id: string, pedido: string, eventId = `ev-${id}`) => evento({ event_id: eventId, pedido, produtos: [{ id }] });

function verificar(c: ReturnType<typeof cenario>, n: number, rotulo: string) {
  assert.equal(c.repo.utilizadores.length, 1, `${rotulo}: uma só conta`);
  assert.equal(c.repo.acessos.filter((a) => a.status === "active").length, n, `${rotulo}: todos os acessos`);
  assert.equal(c.email.boasVindas.length, 1, `${rotulo}: um só email de boas-vindas`);
  assert.ok(c.email.boasVindas[0]!.linkToken, `${rotulo}: com link`);
  assert.equal(c.repo.links.size, 1, `${rotulo}: um só link criado`);
}

for (const [nome, pedidos] of Object.entries(PEDIDOS)) {
  for (const produtos of [[APP, EXTRA1], [APP, EXTRA1, EXTRA2]]) {
    test(`corrida, ${produtos.length} eventos em paralelo, ${nome}: um só email de boas-vindas, com link`, async () => {
      const eventos = produtos.map((id, i) => compra(id, pedidos[i]!));
      for (const ordem of permutacoes(eventos)) {
        for (let semente = 1; semente <= 40; semente++) {
          const c = cenario(semente);
          const rs = await Promise.all(ordem.map((e) => processarEvento(e, c.deps)));
          const rotulo = `ordem ${ordem.map((e) => e.event_id)}, semente ${semente}`;
          assert.ok(rs.every((r) => r.http === 200), `${rotulo}: ${JSON.stringify(rs)}`);
          verificar(c, produtos.length, rotulo);
        }
      }
    });
  }
}

test("corrida: os mesmos eventos entregues duas vezes ao mesmo tempo não repetem o email", async () => {
  for (let semente = 1; semente <= 60; semente++) {
    const c = cenario(semente);
    const e: EventoCompra[] = [compra(APP, "HP9000C1"), compra(EXTRA1, "HP9000C2")];
    await Promise.all([...e, ...e].map((x) => processarEvento(x, c.deps)));
    verificar(c, 2, `semente ${semente}`);
  }
});

test("sem corrida: o email da app falha, o extra entra entretanto e a nova tentativa ainda manda o link", async () => {
  const c = cenario();
  c.repo.falharEm = "gerarCodigoAcesso";
  assert.equal((await processarEvento(compra(APP, "HP9000C1"), c.deps)).http, 500);
  c.repo.falharEm = undefined;
  await processarEvento(compra(EXTRA1, "HP9000C2"), c.deps);
  await processarEvento(compra(APP, "HP9000C1"), c.deps);
  verificar(c, 2, "nova tentativa");
  assert.equal(c.email.adicionados.length, 0);
});

test("o Resend falha depois de o link existir: a nova tentativa manda as boas-vindas, não «adicionado»", async () => {
  const c = cenario();
  c.email.falhas = 1;
  assert.equal((await processarEvento(compra(APP, "HP9000C1"), c.deps)).http, 500);
  assert.equal(c.repo.links.size, 1);
  await processarEvento(compra(EXTRA1, "HP9000C2"), c.deps);
  assert.equal((await processarEvento(compra(APP, "HP9000C1"), c.deps)).http, 200);
  assert.equal(c.email.boasVindas.length, 1);
  assert.ok(c.email.boasVindas[0]!.linkToken);
  assert.equal(c.email.adicionados.length, 0);
});

test("a tabela dos links falha: as boas-vindas seguem só com o código e não se repetem com o 2.º produto", async () => {
  const c = cenario();
  c.repo.falharEm = "guardarLinkAcesso";
  await processarEvento(compra(EXTRA1, "HP9000C2"), c.deps);
  await processarEvento(compra(APP, "HP9000C1"), c.deps);
  assert.equal(c.email.boasVindas.length, 1);
});

test("COMPLETE depois de APPROVED (outro event_id, mesmo pedido): não repete nenhum email", async () => {
  const c = cenario();
  await processarEvento(compra(APP, "HP9000C1"), c.deps);
  await processarEvento(compra("456", "HP9005"), c.deps);
  await processarEvento(compra(APP, "HP9000C1", "completo-app"), c.deps);
  await processarEvento(compra("456", "HP9005", "completo-diario"), c.deps);
  assert.equal(c.email.boasVindas.length, 1);
  assert.equal(c.email.adicionados.length, 1);
});

test("quem ficou sem link antes desta correção: o COMPLETE da app manda-lhe as boas-vindas", async () => {
  const c = cenario();
  const u = c.repo.adicionarUtilizadorExistente("cliente@exemplo.pt");
  for (const [productKey, pedido] of [["orcamento_voz", "HP9000C1"], ["clientes", "HP9000C2"]] as const)
    await c.repo.concederAcesso({ userId: u.id, email: u.email, productKey, plataforma: "hotmart", pedido });
  await processarEvento(compra(EXTRA1, "HP9000C2", "completo-extra"), c.deps);
  assert.equal(c.email.boasVindas.length, 0);
  await processarEvento(compra(APP, "HP9000C1", "completo-app"), c.deps);
  assert.equal(c.email.boasVindas.length, 1);
  assert.ok(c.email.boasVindas[0]!.linkToken);
});

test("cliente antigo que já entrou, sem registo de boas-vindas: o Diário continua a ser «adicionado», e repete se o email falhar", async () => {
  const c = cenario();
  const u = c.repo.adicionarUtilizadorExistente("cliente@exemplo.pt");
  c.repo.entraram.add(u.id);
  await c.repo.concederAcesso({ userId: u.id, email: u.email, productKey: "orcamento_voz", plataforma: "hotmart", pedido: "HP8000" });
  c.email.falhas = 1;
  assert.equal((await processarEvento(compra("456", "HP9005"), c.deps)).http, 500);
  assert.equal((await processarEvento(compra("456", "HP9005"), c.deps)).detalhe, "produto_adicionado");
  assert.equal(c.email.adicionados.length, 1);
  assert.equal(c.email.boasVindas.length, 0);
});

test("falha a registar as boas-vindas depois do envio: responde 200 e não manda 2.º email", async () => {
  const c = cenario();
  const original = c.repo.registarBoasVindas.bind(c.repo);
  c.repo.registarBoasVindas = async (id: string, enviadas: boolean) => {
    if (enviadas) throw new Error("base em baixo");
    return original(id, enviadas);
  };
  assert.equal((await processarEvento(compra(APP, "HP9000C1"), c.deps)).http, 200);
  assert.equal(c.email.boasVindas.length, 1);
});

test("fila: um comprador lento não atrasa outro, uma falha não prende a fila e nada fica em memória", async () => {
  const fila = new FilaPorChave();
  const passos: string[] = [];
  let soltar = () => {};
  const preso = new Promise<void>((r) => (soltar = r));
  const a1 = fila.correr("a", async () => { await preso; passos.push("a1"); throw new Error("x"); });
  const a2 = fila.correr("a", async () => { passos.push("a2"); });
  await fila.correr("b", async () => { passos.push("b"); });
  soltar();
  await assert.rejects(a1);
  await a2;
  assert.deepEqual(passos, ["b", "a1", "a2"]);
  assert.equal(fila.tamanho, 0);
});

test("o email seguiu mas falhou a marcação final do evento: a nova tentativa não o repete", async () => {
  const c = cenario();
  c.repo.falharEm = "marcarProcessado";
  assert.equal((await processarEvento(compra(APP, "HP9000C1"), c.deps)).http, 500);
  c.repo.falharEm = undefined;
  assert.equal((await processarEvento(compra(APP, "HP9000C1"), c.deps)).http, 200);
  assert.equal(c.email.boasVindas.length, 1);
});
