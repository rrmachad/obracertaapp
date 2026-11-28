import test from "node:test";
import assert from "node:assert/strict";
import { itemCorresponde, contarCorretos, fraseCorreta, mediana, percentil, pontuar } from "../pontuar.mjs";

const e = (servico_chave, quantidade, unidade) => ({ servico_chave, quantidade, unidade });
const g = (servico_chave, quantidade, unidade) => ({ servico_chave, descricao: "x", quantidade, unidade, confianca: "alta" });

test("corresponde dentro de ±1%", () => {
  assert.ok(itemCorresponde(e("reboco", 100, "m2"), g("reboco", 100.9, "m2")));
  assert.ok(itemCorresponde(e("reboco", 100, "m2"), g("reboco", 99.1, "m2")));
  assert.ok(!itemCorresponde(e("reboco", 100, "m2"), g("reboco", 101.5, "m2")));
});

test("unidade diferente falha", () => {
  assert.ok(!itemCorresponde(e("reboco", 40, "m2"), g("reboco", 40, "m")));
});

test("serviço diferente ou null falha", () => {
  assert.ok(!itemCorresponde(e("reboco", 40, "m2"), g("estuque", 40, "m2")));
  assert.ok(itemCorresponde(e(null, 2, "un"), g(null, 2, "un")));
  assert.ok(!itemCorresponde(e(null, 2, "un"), g("porta_interior", 2, "un")));
});

test("quantidade esperada null: exige null e ignora a unidade", () => {
  assert.ok(itemCorresponde(e("limpeza_final", null, null), g("limpeza_final", null, "vg")));
  assert.ok(!itemCorresponde(e("limpeza_final", null, null), g("limpeza_final", 1, "vg")));
});

test("independente da ordem", () => {
  const esp = [e("estuque", 30, "m2"), e("pintura_interior", 30, "m2")];
  const got = [g("pintura_interior", 30, "m2"), g("estuque", 30, "m2")];
  assert.equal(contarCorretos(esp, got), 2);
  assert.ok(fraseCorreta(esp, got));
});

test("item a mais torna a frase incorreta, mas os itens certos contam", () => {
  const esp = [e("estuque", 30, "m2")];
  const got = [g("estuque", 30, "m2"), g("pladur", 5, "m2")];
  assert.equal(contarCorretos(esp, got), 1);
  assert.ok(!fraseCorreta(esp, got));
});

test("um extraído não serve dois esperados", () => {
  const esp = [e("reboco", 40, "m2"), e("reboco", 40, "m2")];
  assert.equal(contarCorretos(esp, [g("reboco", 40, "m2")]), 1);
});

test("mediana e percentil", () => {
  assert.equal(mediana([3, 1, 2]), 2);
  assert.equal(mediana([1, 2, 3, 4]), 2.5);
  assert.equal(percentil([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 90), 9);
  assert.equal(mediana([]), null);
});

test("pontuar agrega por fornecedor e falante e ignora 'sem chave'", () => {
  const res = [
    { frase: "f01", falante: "pt", provedores: [
      { nome: "a", ok: true, ms_stt: 100, ms_extracao: 50, itens: [g("reboco", 40, "m2")] },
      { nome: "b", ok: false, erro: "sem chave" },
    ] },
    { frase: "f07", falante: "pt", provedores: [
      { nome: "a", ok: true, ms_stt: 300, ms_extracao: 70, itens: [g("reboco", 41, "m2")] },
    ] },
  ];
  const linhas = pontuar(res);
  assert.equal(linhas.length, 1);
  assert.equal(linhas[0].fornecedor, "a");
  assert.equal(linhas[0].pct_frases_ok, 50);
  assert.equal(linhas[0].total_mediana_ms, 260);
});
