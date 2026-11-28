import test from "node:test";
import assert from "node:assert/strict";
import { tokenValido, criarLimitador } from "../seguranca.mjs";

test("token correto passa", () => assert.ok(tokenValido("segredo", "segredo")));
test("token errado, vazio ou ausente falha", () => {
  assert.ok(!tokenValido("outro", "segredo"));
  assert.ok(!tokenValido("", "segredo"));
  assert.ok(!tokenValido(null, "segredo"));
  assert.ok(!tokenValido("segredo-mais-longo", "segredo"));
});
test("sem TESTE_TOKEN configurado nada passa", () => {
  assert.ok(!tokenValido("", ""));
  assert.ok(!tokenValido("x", undefined));
});

test("limitador: 60 por minuto por IP, janela desliza", () => {
  let t = 0;
  const ok = criarLimitador(60, 60_000, () => t);
  for (let i = 0; i < 60; i++) assert.ok(ok("1.1.1.1"));
  assert.ok(!ok("1.1.1.1"));
  assert.ok(ok("2.2.2.2"));
  t = 60_001;
  assert.ok(ok("1.1.1.1"));
});
