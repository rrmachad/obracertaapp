import { describe, expect, it } from "vitest";
import { arredondarCentimos, formatarEuro } from "./moeda";

// O Intl usa espaços de não-quebra (U+00A0 e U+202F); normalizamos para comparar.
const normalizar = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");

describe("formatarEuro", () => {
  it("formata com vírgula decimal e símbolo depois do valor", () => {
    expect(normalizar(formatarEuro(1234.5))).toBe("1234,50 €");
  });

  it("agrupa milhares a partir de cinco dígitos (regra do pt-PT)", () => {
    expect(normalizar(formatarEuro(12345.5))).toBe("12 345,50 €");
    expect(normalizar(formatarEuro(1234567.891))).toBe("1 234 567,89 €");
  });

  it("formata zero e negativos", () => {
    expect(normalizar(formatarEuro(0))).toBe("0,00 €");
    expect(normalizar(formatarEuro(-5))).toBe("-5,00 €");
  });
});

describe("arredondarCentimos", () => {
  it.each([
    [1.005, 1.01],
    [2.675, 2.68],
    [-1.005, -1.01],
    [-2.675, -2.68],
    [1.004, 1],
    [10, 10],
    [0.1 + 0.2, 0.3],
    [1234.5678, 1234.57],
  ])("arredondarCentimos(%s) = %s", (entrada, esperado) => {
    expect(arredondarCentimos(entrada)).toBe(esperado);
  });

  it("não devolve -0", () => {
    expect(Object.is(arredondarCentimos(-0.001), 0)).toBe(true);
  });
});
