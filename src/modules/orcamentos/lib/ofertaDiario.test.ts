import { afterEach, describe, expect, it, vi } from "vitest";
import { esquecerOfertaDiario, lerOfertaDiario } from "./ofertaDiario";

const resposta = (corpo: unknown, ok = true) => vi.fn(() => Promise.resolve({ ok, json: () => Promise.resolve(corpo) }));

afterEach(() => {
  esquecerOfertaDiario();
  vi.unstubAllGlobals();
});

describe("chave da oferta do Diário", () => {
  it("ligada só quando o servidor diz diario: true", async () => {
    vi.stubGlobal("fetch", resposta({ ok: true, voz: true, diario: true }));
    expect(await lerOfertaDiario()).toBe(true);
  });
  it.each([
    ["servidor antigo, sem o campo", { ok: true, voz: true }],
    ["desligada", { ok: true, voz: true, diario: false }],
  ])("%s → escondida", async (_nome, corpo) => {
    vi.stubGlobal("fetch", resposta(corpo));
    expect(await lerOfertaDiario()).toBe(false);
  });
  it("erro de rede ou resposta de erro → escondida", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("rede"))));
    expect(await lerOfertaDiario()).toBe(false);
    esquecerOfertaDiario();
    vi.stubGlobal("fetch", resposta(null, false));
    expect(await lerOfertaDiario()).toBe(false);
  });
});
