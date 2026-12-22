import { describe, expect, it } from "vitest";
import {
  ADIAR_MS,
  depoisDeAgoraNao,
  depoisDeMostrar,
  detectarPlataforma,
  deveMostrar,
  ESTADO_INICIAL,
  juntar,
  lerEstado,
} from "./instalar";

const UA = {
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36",
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  instagram:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 357.0.0.25.101",
  facebook: "Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 [FBAN/EMA;FBAV/440.0]",
  desktop: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
};

describe("detectarPlataforma", () => {
  it("reconhece cada caso", () => {
    expect(detectarPlataforma(UA.android, false)).toBe("android");
    expect(detectarPlataforma(UA.iphone, false)).toBe("iphone");
    expect(detectarPlataforma(UA.instagram, false)).toBe("inapp");
    expect(detectarPlataforma(UA.facebook, false)).toBe("inapp");
    expect(detectarPlataforma(UA.desktop, false)).toBe("outro");
  });
  it("app já instalada ganha a tudo", () => {
    expect(detectarPlataforma(UA.android, true)).toBe("instalada");
    expect(detectarPlataforma(UA.iphone, true)).toBe("instalada");
  });
});

describe("deveMostrar", () => {
  const agora = Date.UTC(2026, 11, 22, 10);
  it("mostra na primeira vez no telemóvel e no navegador do Instagram", () => {
    for (const p of ["android", "iphone", "inapp"] as const) expect(deveMostrar(p, ESTADO_INICIAL, agora)).toBe(true);
  });
  it("não mostra no computador nem com a app instalada", () => {
    expect(deveMostrar("outro", ESTADO_INICIAL, agora)).toBe(false);
    expect(deveMostrar("instalada", ESTADO_INICIAL, agora)).toBe(false);
  });
  it("«Agora não» esconde durante 3 dias", () => {
    const e = depoisDeAgoraNao(depoisDeMostrar(ESTADO_INICIAL), agora);
    expect(deveMostrar("android", e, agora + ADIAR_MS - 1)).toBe(false);
    expect(deveMostrar("android", e, agora + ADIAR_MS)).toBe(true);
  });
  it("no máximo 2 vezes no total", () => {
    const duas = depoisDeMostrar(depoisDeMostrar(ESTADO_INICIAL));
    expect(deveMostrar("iphone", duas, agora + 10 * ADIAR_MS)).toBe(false);
  });
});

describe("estado guardado", () => {
  it("junta aparelho e perfil ficando com o mais restritivo", () => {
    expect(juntar({ vezes: 1, adiadoAte: 5 }, { vezes: 2, adiadoAte: null })).toEqual({ vezes: 2, adiadoAte: 5 });
    expect(juntar({ vezes: 0, adiadoAte: 3 }, { vezes: 0, adiadoAte: 9 })).toEqual({ vezes: 0, adiadoAte: 9 });
    expect(juntar(ESTADO_INICIAL, ESTADO_INICIAL)).toEqual(ESTADO_INICIAL);
  });
  it("lê lixo sem rebentar", () => {
    expect(lerEstado(null)).toEqual(ESTADO_INICIAL);
    expect(lerEstado("x")).toEqual(ESTADO_INICIAL);
    expect(lerEstado({ vezes: "2", adiadoAte: "amanhã" })).toEqual(ESTADO_INICIAL);
    expect(lerEstado({ vezes: 1.7, adiadoAte: 10 })).toEqual({ vezes: 1, adiadoAte: 10 });
  });
});
