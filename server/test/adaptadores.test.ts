import { test } from "node:test";
import assert from "node:assert/strict";
import * as hotmart from "../src/compras/adaptadores/hotmart.js";
import * as generico from "../src/compras/adaptadores/generico.js";
import { criarHotmartApi } from "../src/compras/adaptadores/hotmartApi.js";
import { evento } from "./fakes.js";

const HOTTOK = "segredo-hottok";

test("hottok: cabeçalho certo, errado, em falta e no corpo", () => {
  assert.equal(hotmart.verificarHottok({ "x-hotmart-hottok": HOTTOK }, {}, HOTTOK), true);
  assert.equal(hotmart.verificarHottok({ "x-hotmart-hottok": "outro" }, {}, HOTTOK), false);
  assert.equal(hotmart.verificarHottok({ "x-hotmart-hottok": HOTTOK + "x" }, {}, HOTTOK), false);
  assert.equal(hotmart.verificarHottok({}, {}, HOTTOK), false);
  assert.equal(hotmart.verificarHottok({}, { hottok: HOTTOK }, HOTTOK), true);
  assert.equal(hotmart.verificarHottok({}, { hottok: "x" }, HOTTOK), false);
  assert.equal(hotmart.verificarHottok({ "x-hotmart-hottok": HOTTOK }, {}, ""), false);
});

function corpoHotmart(event: string, extra: Record<string, unknown> = {}) {
  return {
    id: "evt-abc",
    creation_date: 1_764_500_000_000,
    event,
    version: "2.0.0",
    data: {
      product: { id: 98765, name: "Orçamentos por voz" },
      buyer: { email: "Cliente@Exemplo.PT", name: "Ana Silva", checkout_phone: "+351912345678" },
      purchase: {
        transaction: "HP16015479281022",
        status: "APPROVED",
        price: { value: 19.9, currency_value: "EUR" },
        approved_date: 1_764_500_100_000,
        order_date: 1_764_500_000_000,
      },
      ...extra,
    },
  };
}

test("hotmart: cada evento mapeado vira o tipo normalizado", () => {
  const casos: Record<string, string> = {
    PURCHASE_APPROVED: "aprovado",
    PURCHASE_COMPLETE: "aprovado",
    PURCHASE_BILLET_PRINTED: "pendente",
    PURCHASE_DELAYED: "pendente",
    PURCHASE_CANCELED: "cancelado",
    PURCHASE_EXPIRED: "cancelado",
    PURCHASE_REFUNDED: "reembolsado",
    PURCHASE_CHARGEBACK: "chargeback",
  };
  for (const [nome, tipo] of Object.entries(casos)) {
    const e = hotmart.interpretar(corpoHotmart(nome));
    assert.ok(e, nome);
    assert.equal(e.tipo, tipo, nome);
    assert.equal(e.plataforma, "hotmart");
    assert.equal(e.event_id, "evt-abc");
    assert.equal(e.pedido, "HP16015479281022");
    assert.equal(e.email, "cliente@exemplo.pt");
    assert.equal(e.nome, "Ana Silva");
    assert.equal(e.telefone, "+351912345678");
    assert.deepEqual(e.produtos, [{ id: "98765", nome: "Orçamentos por voz" }]);
    assert.equal(e.valor, 19.9);
    assert.equal(e.moeda, "EUR");
    assert.equal(e.data, new Date(1_764_500_100_000).toISOString());
  }
});

test("hotmart: eventos desconhecidos, PROTEST e payloads incompletos são ignorados", () => {
  assert.equal(hotmart.interpretar(corpoHotmart("PURCHASE_OUT_OF_SHOPPING_CART")), null);
  assert.equal(hotmart.interpretar(corpoHotmart("PURCHASE_PROTEST")), null);
  assert.equal(hotmart.interpretar(corpoHotmart("SWITCH_PLAN")), null);
  assert.equal(hotmart.interpretar(null), null);
  assert.equal(hotmart.interpretar({ event: "PURCHASE_APPROVED", id: "1", data: {} }), null);
});

test("hotmart: confirmar compara o estado da API com o alegado", async () => {
  const api = (estado: string | null) => ({ obterEstadoTransacao: async () => estado });
  assert.equal((await hotmart.confirmar(evento({ tipo: "aprovado" }), api("APPROVED"))).ok, true);
  assert.equal((await hotmart.confirmar(evento({ tipo: "aprovado" }), api("COMPLETE"))).ok, true);
  assert.equal((await hotmart.confirmar(evento({ tipo: "aprovado" }), api("WAITING_PAYMENT"))).ok, false);
  assert.equal((await hotmart.confirmar(evento({ tipo: "aprovado" }), api(null))).ok, false);
  assert.equal((await hotmart.confirmar(evento({ tipo: "reembolsado" }), api("REFUNDED"))).ok, true);
  assert.equal((await hotmart.confirmar(evento({ tipo: "reembolsado" }), api("APPROVED"))).ok, false);
  assert.equal((await hotmart.confirmar(evento({ tipo: "chargeback" }), api("CHARGEBACK"))).ok, true);
  assert.equal((await hotmart.confirmar(evento({ tipo: "pendente" }), api(null))).ok, true);
});

test("hotmartApi: obtém token (com cache) e lê o estado da transação", async () => {
  const chamadas: string[] = [];
  let relogio = 0;
  const fetchFalso = (async (url: URL | string, init?: RequestInit) => {
    const u = new URL(String(url));
    chamadas.push(`${init?.method ?? "GET"} ${u.host}${u.pathname}`);
    if (u.pathname === "/security/oauth/token") {
      assert.equal(u.searchParams.get("grant_type"), "client_credentials");
      assert.equal((init?.headers as Record<string, string>).Authorization, "Basic BAS");
      return new Response(JSON.stringify({ access_token: "tok", expires_in: 3600 }), { status: 200 });
    }
    assert.equal(u.searchParams.get("transaction"), "HP1");
    assert.equal((init?.headers as Record<string, string>).Authorization, "Bearer tok");
    return new Response(JSON.stringify({ items: [{ purchase: { transaction: "HP1", status: "APPROVED" } }] }), {
      status: 200,
    });
  }) as unknown as typeof fetch;
  const api = criarHotmartApi({ clientId: "i", clientSecret: "s", basic: "BAS", sandbox: true, fetchImpl: fetchFalso, agora: () => relogio });
  assert.equal(await api.obterEstadoTransacao("HP1"), "APPROVED");
  assert.equal(await api.obterEstadoTransacao("HP1"), "APPROVED");
  assert.equal(chamadas.filter((c) => c.includes("oauth")).length, 1);
  assert.ok(chamadas.some((c) => c.includes("sandbox.hotmart.com/payments/api/v1/sales/history")));
  relogio = 4_000_000; // token expirado
  await api.obterEstadoTransacao("HP1");
  assert.equal(chamadas.filter((c) => c.includes("oauth")).length, 2);
});

test("genérico: HMAC válido, assinatura errada e timestamp velho", () => {
  const corpo = JSON.stringify({ a: 1 });
  const agora = 1_800_000_000_000;
  const t = agora / 1000;
  const sig = generico.assinar("seg", t, corpo);
  assert.equal(generico.verificarAssinatura(`t=${t},v1=${sig}`, corpo, "seg", agora).ok, true);
  assert.equal(generico.verificarAssinatura(`t=${t},v1=${sig.replace(/^./, "0")}`, corpo, "seg", agora).ok, false);
  assert.equal(generico.verificarAssinatura(`t=${t},v1=${sig}`, corpo + " ", "seg", agora).ok, false);
  assert.equal(generico.verificarAssinatura(`t=${t},v1=${sig}`, corpo, "outro", agora).ok, false);
  assert.equal(generico.verificarAssinatura(undefined, corpo, "seg", agora).ok, false);
  assert.equal(generico.verificarAssinatura("lixo", corpo, "seg", agora).ok, false);
  const velho = t - 301;
  const sigVelha = generico.assinar("seg", velho, corpo);
  const r = generico.verificarAssinatura(`t=${velho},v1=${sigVelha}`, corpo, "seg", agora);
  assert.equal(r.ok, false);
  assert.match(r.motivo ?? "", /timestamp/);
  const quase = t - 299;
  assert.equal(generico.verificarAssinatura(`t=${quase},v1=${generico.assinar("seg", quase, corpo)}`, corpo, "seg", agora).ok, true);
});

test("genérico: valida o corpo normalizado", () => {
  const ok = generico.interpretar({
    plataforma: "n8n",
    event_id: "e1",
    pedido: "p1",
    tipo: "aprovado",
    email: "A@B.pt",
    produtos: [{ id: "x" }],
    data: "2026-11-30T10:00:00Z",
  });
  assert.equal(ok.evento?.email, "a@b.pt");
  assert.ok(generico.interpretar({ plataforma: "n8n" }).erro);
  assert.ok(generico.interpretar({ plataforma: "n8n", event_id: "e", pedido: "p", tipo: "xx" }).erro);
});
