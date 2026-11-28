import test from "node:test";
import assert from "node:assert/strict";
import { formatarEuros } from "../public/dinheiro.js";

test("formata 1234.5 como '1 234,50 €' com espaços normais", () => {
  assert.equal(formatarEuros(1234.5), "1 234,50 €");
});

test("milhões e valores pequenos", () => {
  assert.equal(formatarEuros(1234567.891), "1 234 567,89 €");
  assert.equal(formatarEuros(0), "0,00 €");
  assert.equal(formatarEuros(7), "7,00 €");
  assert.equal(formatarEuros(999.999), "1 000,00 €");
});

test("negativos e valores inválidos", () => {
  assert.equal(formatarEuros(-50), "-50,00 €");
  assert.equal(formatarEuros("abc"), "0,00 €");
});

test("nunca devolve espaço insecável (160) nem fino insecável (8239)", () => {
  for (const v of [1, 1234.5, 98765.43, 1e7]) {
    for (const ch of formatarEuros(v)) {
      const c = ch.codePointAt(0);
      assert.notEqual(c, 160);
      assert.notEqual(c, 8239);
    }
  }
});
