import { describe, expect, it } from "vitest";
import {
  calcularSinal,
  formatarIban,
  formatarMbway,
  ibanValido,
  linhasPagamento,
  mbwayValido,
  mensagemCobranca,
  temDadosPagamento,
} from "./pagamento";

// IBAN de exemplo do Banco de Portugal (dígitos de controlo válidos).
const IBAN = "PT50000201231234567890154";

describe("calcularSinal", () => {
  it("calcula o sinal ao cêntimo e o restante fecha o total", () => {
    expect(calcularSinal(1635.9, 30)).toEqual({ sinal: 490.77, restante: 1145.13 });
    const r = calcularSinal(100.01, 33);
    expect(Math.round((r.sinal + r.restante) * 100) / 100).toBe(100.01);
  });
  it("0% não pede sinal e percentagens fora do intervalo são limitadas", () => {
    expect(calcularSinal(500, 0)).toEqual({ sinal: 0, restante: 500 });
    expect(calcularSinal(500, 150)).toEqual({ sinal: 500, restante: 0 });
    expect(calcularSinal(500, NaN)).toEqual({ sinal: 0, restante: 500 });
  });
});

describe("IBAN", () => {
  it("valida os dígitos de controlo e o tamanho português", () => {
    expect(ibanValido(IBAN)).toBe(true);
    expect(ibanValido("pt50 0002 0123 1234 5678 9015 4")).toBe(true);
    expect(ibanValido("PT51000201231234567890154")).toBe(false);
    expect(ibanValido("PT5000020123123456789015")).toBe(false);
    expect(ibanValido("")).toBe(false);
  });
  it("formata em grupos de 4", () => {
    expect(formatarIban(IBAN)).toBe("PT50 0002 0123 1234 5678 9015 4");
  });
});

describe("MB WAY", () => {
  it("aceita telemóveis portugueses com ou sem indicativo", () => {
    expect(mbwayValido("912 345 678")).toBe(true);
    expect(mbwayValido("+351 912345678")).toBe(true);
    expect(mbwayValido("212345678")).toBe(false);
    expect(formatarMbway("+351912345678")).toBe("912 345 678");
  });
});

describe("linhasPagamento", () => {
  it("sem dados não há bloco", () => {
    expect(linhasPagamento(1000, {})).toEqual([]);
    expect(temDadosPagamento({ pagamento_iban: "", pagamento_mbway: "", sinal_percentagem: 0 })).toBe(false);
  });
  it("sinal, restante, MB WAY e IBAN", () => {
    const l = linhasPagamento(1635.9, { sinal_percentagem: 30, pagamento_mbway: "912345678", pagamento_iban: IBAN });
    expect(l[0]).toMatch(/^Sinal \(30%\): 490,77 €, a pagar na adjudicação\.$/);
    expect(l[1]).toMatch(/^Restante \(70%\): 1[\u00a0\u202f ]?145,13 €, no fim da obra\.$/);
    expect(l[2]).toBe("MB WAY: 912 345 678");
    expect(l[3]).toBe("Transferência bancária, IBAN: PT50 0002 0123 1234 5678 9015 4");
  });
  it("100% de sinal não mostra restante", () => {
    expect(linhasPagamento(200, { sinal_percentagem: 100 })).toHaveLength(1);
  });
});

describe("mensagemCobranca", () => {
  it("pede o sinal com as formas de pagamento", () => {
    const m = mensagemCobranca({
      cliente_nome: "António Ferreira",
      numero: 42,
      total: 1635.9,
      profissional: "Silva Remodelações",
      pagamento: { sinal_percentagem: 30, pagamento_mbway: "912345678", pagamento_iban: IBAN },
    });
    expect(m).toContain("Olá António,");
    expect(m).toContain("obrigado por aprovar o orçamento n.º 42.");
    expect(m).toContain("peço o sinal de 30%: 490,77 €.");
    expect(m).toContain("por MB WAY para o 912 345 678 ou por transferência para o IBAN PT50 0002 0123 1234 5678 9015 4");
    expect(m.endsWith("Silva Remodelações")).toBe(true);
  });
  it("sem sinal pede o valor total", () => {
    const m = mensagemCobranca({ cliente_nome: "", total: 300, profissional: "", pagamento: { pagamento_mbway: "912345678" } });
    expect(m.startsWith("Olá,")).toBe(true);
    expect(m).toContain("O valor a pagar é 300,00 €.");
  });
});
