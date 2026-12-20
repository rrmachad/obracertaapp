import { describe, expect, it } from "vitest";
import { linkWhatsapp, mensagemWhatsapp, nomeFicheiroPdf, numeroWhatsapp } from "./whatsapp";

describe("numeroWhatsapp", () => {
  it("acrescenta o 351 a números portugueses de 9 dígitos", () => {
    expect(numeroWhatsapp("912 345 678")).toBe("351912345678");
  });
  it("aceita + e 00", () => {
    expect(numeroWhatsapp("+351 912345678")).toBe("351912345678");
    expect(numeroWhatsapp("00351912345678")).toBe("351912345678");
    expect(numeroWhatsapp("+55 11 98765-4321")).toBe("5511987654321");
  });
  it("recusa o que não é telefone", () => {
    expect(numeroWhatsapp("")).toBe("");
    expect(numeroWhatsapp("1234")).toBe("");
  });
});

describe("mensagemWhatsapp", () => {
  it("cumprimenta pelo primeiro nome e indica número, total e validade", () => {
    const m = mensagemWhatsapp({
      cliente_nome: "Maria Silva",
      numero: 7,
      total: 771.83,
      valido_ate: "2027-01-18",
      profissional: "João Obras",
    });
    expect(m).toContain("Olá Maria,");
    expect(m).toContain("n.º 7");
    expect(m).toContain("771,83 €");
    expect(m).toContain("18/01/2027");
    expect(m.endsWith("João Obras")).toBe(true);
  });
});

describe("linkWhatsapp e nome do ficheiro", () => {
  it("monta o link wa.me com o texto codificado", () => {
    expect(linkWhatsapp("912345678", "Olá €")).toBe("https://wa.me/351912345678?text=Ol%C3%A1%20%E2%82%AC");
  });
  it("nome do PDF sem acentos nem espaços", () => {
    expect(nomeFicheiroPdf(12, "Conceição Antunes")).toBe("Orcamento-12-Conceicao-Antunes.pdf");
    expect(nomeFicheiroPdf(undefined, "")).toBe("Orcamento-novo.pdf");
    expect(nomeFicheiroPdf(13, "Ana", true)).toBe("Adenda-13-Ana.pdf");
  });
  it("mensagem da adenda refere o orçamento original", () => {
    const m = mensagemWhatsapp({ cliente_nome: "Ana Silva", numero: 13, total: 196.8, profissional: "", adenda: true, adenda_numero: 12 });
    expect(m).toContain("segue a adenda n.º 13 ao orçamento n.º 12 (trabalhos a mais) no valor de 196,80 €.");
  });
});
