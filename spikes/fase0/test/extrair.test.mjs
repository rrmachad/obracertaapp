import test from "node:test";
import assert from "node:assert/strict";
import { extrair, interpretarResposta, SCHEMA, MODELO } from "../extrair.mjs";
import { CHAVES } from "../catalogo.mjs";

const msg = (extra) => ({ stop_reason: "end_turn", content: [{ type: "text", text: "{}" }], ...extra });
const validoJson = JSON.stringify({
  itens: [{ servico_chave: "reboco", descricao: "reboco", quantidade: 40, unidade: "m2", confianca: "alta" }],
  nao_entendido: null,
});

test("refusal devolve erro", () => {
  const r = interpretarResposta(msg({ stop_reason: "refusal" }));
  assert.equal(r.ok, false);
  assert.match(r.erro, /refusal/);
});

test("max_tokens devolve erro", () => {
  const r = interpretarResposta(msg({ stop_reason: "max_tokens" }));
  assert.equal(r.ok, false);
  assert.match(r.erro, /max_tokens/);
});

test("JSON válido devolve itens", () => {
  const r = interpretarResposta(msg({ content: [{ type: "thinking" }, { type: "text", text: validoJson }] }));
  assert.equal(r.ok, true);
  assert.equal(r.itens[0].servico_chave, "reboco");
  assert.equal(r.nao_entendido, null);
});

test("JSON inválido ou sem texto devolve erro", () => {
  assert.equal(interpretarResposta(msg({ content: [{ type: "text", text: "nope" }] })).ok, false);
  assert.equal(interpretarResposta(msg({ content: [] })).ok, false);
});

test("extrair usa o cliente injetado, com os parâmetros certos e sem os proibidos", async () => {
  let pedido;
  const client = { messages: { create: async (p) => { pedido = p; return msg({ content: [{ type: "text", text: validoJson }] }); } } };
  const r = await extrair("reboco, quarenta metros", { client });
  assert.equal(r.ok, true);
  assert.equal(pedido.model, MODELO);
  assert.equal(pedido.output_config.format.type, "json_schema");
  assert.equal(pedido.output_config.effort, "low");
  for (const k of ["temperature", "top_p", "top_k", "thinking"]) assert.ok(!(k in pedido), k);
  assert.deepEqual(pedido.messages, [{ role: "user", content: "reboco, quarenta metros" }]);
});

test("extrair apanha erros da API", async () => {
  const client = { messages: { create: async () => { throw new Error("boom"); } } };
  const r = await extrair("x", { client });
  assert.equal(r.ok, false);
  assert.match(r.erro, /boom/);
});

test("esquema: chaves do catálogo em enum, additionalProperties false", () => {
  const item = SCHEMA.properties.itens.items;
  assert.equal(item.additionalProperties, false);
  assert.deepEqual(item.properties.servico_chave.anyOf[0].enum, CHAVES);
  assert.deepEqual(item.required.sort(), ["confianca", "descricao", "quantidade", "servico_chave", "unidade"]);
});

import { configCliente } from "../extrair.mjs";
test("configCliente prefere API Mart e cai para Anthropic direto", () => {
  assert.deepEqual(configCliente({ APIMART_API_KEY: "a", ANTHROPIC_API_KEY: "b" }), { via: "apimart", apiKey: "a", baseURL: "https://api.apimart.ai" });
  assert.deepEqual(configCliente({ ANTHROPIC_API_KEY: "b" }), { via: "anthropic", apiKey: "b" });
  assert.equal(configCliente({}), null);
});
