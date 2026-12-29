import { test } from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import { criarRepositorioSupabase } from "../src/supabaseAdmin.js";

// Repositório real com a rede trocada por respostas fixas: confere o que se pede ao Supabase e como se lê a resposta.
const UID = "00000000-0000-4000-8000-000000000001";

function cenario(responder: (metodo: string, url: URL) => unknown) {
  const pedidos: { metodo: string; url: URL; prefer: string; corpo: unknown }[] = [];
  const rede: typeof fetch = async (entrada, opcoes) => {
    const url = new URL(String(entrada));
    const metodo = opcoes?.method ?? "GET";
    const corpo = typeof opcoes?.body === "string" ? JSON.parse(opcoes.body) : undefined;
    pedidos.push({ metodo, url, prefer: new Headers(opcoes?.headers).get("prefer") ?? "", corpo });
    return new Response(JSON.stringify(responder(metodo, url)), { status: 200, headers: { "content-type": "application/json" } });
  };
  const sb = createClient("https://exemplo.test", "chave-de-teste", {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: rede },
  });
  return { pedidos, repo: criarRepositorioSupabase("https://exemplo.test", "chave-de-teste", "https://site.test", sb) };
}

test("concederAcesso: diz se o acesso é novo, sem reativar o que já existe", async () => {
  const dados = { userId: UID, email: "a@exemplo.pt", productKey: "orcamento_voz", plataforma: "hotmart", pedido: "HP1" };
  const novo = cenario(() => [{ id: "x" }]);
  assert.equal(await novo.repo.concederAcesso(dados), true);
  assert.match(novo.pedidos[0]!.prefer, /ignore-duplicates/);
  assert.match(novo.pedidos[0]!.prefer, /return=representation/);
  assert.equal(await cenario(() => []).repo.concederAcesso(dados), false);
});

test("boas-vindas: uma linha por conta, que passa de começada a enviada", async () => {
  const c = cenario(() => []);
  await c.repo.registarBoasVindas(UID, false);
  await c.repo.registarBoasVindas(UID, true);
  const [a, b] = c.pedidos;
  assert.match(a!.prefer, /merge-duplicates/);
  assert.equal(a!.url.searchParams.get("on_conflict"), "platform,event_id");
  assert.deepEqual(a!.corpo, { platform: "interno", event_id: `boas-vindas:${UID}`, type: "boas_vindas", payload: {}, processed_at: null });
  assert.ok((b!.corpo as { processed_at: string }).processed_at);
  assert.equal(await cenario(() => []).repo.lerBoasVindas(UID), null);
  assert.equal(await cenario(() => [{ processed_at: null }]).repo.lerBoasVindas(UID), false);
  assert.equal(await cenario(() => [{ processed_at: "2026-12-29T10:00:00Z" }]).repo.lerBoasVindas(UID), true);
});

test("contaEmUso: já entrou, ou tem link; senão não", async () => {
  const conta = (entrou: string | null, links: unknown[]) =>
    cenario((_m, u) => (u.pathname.includes("/admin/users/") ? { id: UID, last_sign_in_at: entrou } : links)).repo.contaEmUso(UID);
  assert.equal(await conta("2026-12-29T10:00:00Z", []), true);
  assert.equal(await conta(null, [{ id: "l" }]), true);
  assert.equal(await conta(null, []), false);
});

test("temOutroAcessoAtivo: outro produto do mesmo pedido conta; o próprio não", async () => {
  const linha = (product_key: string) => ({ source_platform: "hotmart", source_order_id: "HP1", product_key });
  const ver = (linhas: unknown[]) => cenario(() => linhas).repo.temOutroAcessoAtivo(UID, "hotmart", "HP1", ["orcamento_voz"]);
  assert.equal(await ver([linha("orcamento_voz")]), false);
  assert.equal(await ver([linha("orcamento_voz"), linha("clientes")]), true);
});
