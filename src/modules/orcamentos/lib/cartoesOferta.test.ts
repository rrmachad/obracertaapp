import { describe, expect, it } from "vitest";
import {
  depoisDeEnviar,
  depoisDeMostrar,
  depoisDeRecusar,
  diaLocal,
  escolherCartao,
  ESTADO_INICIAL,
  lerEstado,
  VOLTA_MS,
  type Contexto,
} from "./cartoesOferta";

const AGORA = new Date(2026, 11, 26, 18, 0).getTime();
const DIA = 24 * 60 * 60 * 1000;
const ctx = (o: Partial<Contexto> = {}): Contexto => ({
  temServicoDaCalculadora: false,
  enviouPeloWhatsapp: false,
  tem: new Set(),
  semCartao: new Set(),
  aVenda: new Set(["materiais", "clientes"]),
  ...o,
});
const doisEnvios = depoisDeEnviar(depoisDeEnviar(ESTADO_INICIAL));

describe("cartões de oferta", () => {
  it("Calculadora: só com um serviço que ela conhece", () => {
    expect(escolherCartao(ctx(), ESTADO_INICIAL, AGORA)).toBeNull();
    expect(escolherCartao(ctx({ temServicoDaCalculadora: true }), ESTADO_INICIAL, AGORA)).toBe("materiais");
  });

  it("Kit: só depois de tocar no WhatsApp, a partir do 2.º envio", () => {
    expect(escolherCartao(ctx({ enviouPeloWhatsapp: true }), depoisDeEnviar(ESTADO_INICIAL), AGORA)).toBeNull();
    expect(escolherCartao(ctx({ enviouPeloWhatsapp: true }), doisEnvios, AGORA)).toBe("clientes");
    expect(escolherCartao(ctx({ enviouPeloWhatsapp: false }), doisEnvios, AGORA)).toBeNull();
  });

  it("quem tem o produto, o reembolsou ou não o pode comprar não vê o cartão", () => {
    const c = { temServicoDaCalculadora: true };
    expect(escolherCartao(ctx({ ...c, tem: new Set(["materiais"]) }), ESTADO_INICIAL, AGORA)).toBeNull();
    expect(escolherCartao(ctx({ ...c, semCartao: new Set(["materiais"]) }), ESTADO_INICIAL, AGORA)).toBeNull();
    expect(escolherCartao(ctx({ ...c, aVenda: new Set(["clientes"]) }), ESTADO_INICIAL, AGORA)).toBeNull();
  });

  it("no máximo um cartão por dia, somando todos", () => {
    const visto = depoisDeMostrar(doisEnvios, AGORA);
    const ambos = ctx({ temServicoDaCalculadora: true, enviouPeloWhatsapp: true });
    expect(escolherCartao(ambos, visto, AGORA + 60_000)).toBeNull();
    expect(escolherCartao(ambos, visto, AGORA + DIA)).toBe("materiais");
  });

  it("dois ao mesmo tempo: o que nunca foi recusado; empate, Calculadora", () => {
    const ambos = ctx({ temServicoDaCalculadora: true, enviouPeloWhatsapp: true });
    expect(escolherCartao(ambos, doisEnvios, AGORA)).toBe("materiais");
    const recusouCalc = depoisDeRecusar(doisEnvios, "materiais", AGORA - 20 * DIA);
    expect(escolherCartao(ambos, recusouCalc, AGORA)).toBe("clientes");
  });

  it("«Agora não»: volta passados 14 dias; à 3.ª recusa não volta", () => {
    const c = ctx({ temServicoDaCalculadora: true });
    let e = depoisDeRecusar(ESTADO_INICIAL, "materiais", AGORA);
    expect(escolherCartao(c, e, AGORA + VOLTA_MS - DIA)).toBeNull();
    expect(escolherCartao(c, e, AGORA + VOLTA_MS + 1)).toBe("materiais");
    e = depoisDeRecusar(depoisDeRecusar(e, "materiais", AGORA), "materiais", AGORA);
    expect(escolherCartao(c, e, AGORA + 100 * DIA)).toBeNull();
  });

  it("lê estado estranho sem rebentar", () => {
    expect(lerEstado(null)).toEqual(ESTADO_INICIAL);
    expect(lerEstado({ dia: "x", envios: "2", produtos: { materiais: { recusas: 2.7, voltaEm: "a" }, outro: {} } })).toEqual({
      dia: null,
      envios: 0,
      produtos: { materiais: { recusas: 2, voltaEm: null } },
    });
    expect(lerEstado({ dia: diaLocal(AGORA), envios: 3, produtos: {} }).dia).toBe("2026-12-26");
  });
});
