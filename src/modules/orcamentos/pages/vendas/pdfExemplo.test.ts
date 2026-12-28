import { describe, expect, it } from "vitest";
import pt from "../../i18n/pt-PT.json";

// O orçamento de exemplo da página são textos escritos à mão: isto garante que as contas batem certo quando mudam.
const pdf = pt.vendas.pdf as Record<string, string>;
const numero = (s: string) => Number(s.replace(/[^\d,]/g, "").replace(",", "."));

describe("orçamento de exemplo da página de vendas", () => {
  it("linhas, subtotal, IVA e total somam certo", () => {
    let subtotal = 0;
    for (const n of [1, 2, 3]) {
      const quantidade = numero(pdf[`l${n}q`]!.replace("²", ""));
      const valor = numero(pdf[`l${n}v`]!);
      expect(quantidade * numero(pdf[`l${n}p`]!)).toBeCloseTo(valor, 2);
      subtotal += valor;
    }
    expect(numero(pdf.vSubtotal!)).toBeCloseTo(subtotal, 2);
    expect(numero(pdf.vIva!)).toBeCloseTo(subtotal * 0.23, 2);
    expect(numero(pdf.vTotal!)).toBeCloseTo(subtotal * 1.23, 2);
  });
});
