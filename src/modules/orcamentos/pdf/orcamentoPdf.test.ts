import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { PERFIL_VAZIO, type Item, type Orcamento } from "../lib/dados";
import { desenhar, textoPdf } from "./orcamentoPdf";

const item = (i: number): Item => ({
  servico_id: null,
  servico_chave: null,
  descricao: i % 5 === 0 ? `Reboco interior com regularização de paredes e tetos na divisão n.º ${i} — parede norte` : `Serviço ${i}`,
  quantidade: 10 + i,
  unidade: "m²",
  preco_unitario: 13.5,
  nivel_preco: "justo",
  preco_min_ref: 9.5,
  preco_justo_ref: 13.5,
  preco_premium_ref: 15,
});

const orc = (n: number): Orcamento => ({
  numero: 3,
  cliente_nome: "Conceição Antunes",
  cliente_telefone: "912345678",
  cliente_email: "",
  local_obra: "Rua do Almada, Porto",
  estado: "rascunho",
  validade_dias: 30,
  valido_ate: "2027-01-18",
  inclui_material: false,
  iva_regime: "isento",
  observacoes: "Pagamento: 50 % no início, 50 % no fim.",
  created_at: "2026-12-19T10:00:00Z",
  itens: Array.from({ length: n }, (_, i) => item(i + 1)),
});

const perfil = { ...PERFIL_VAZIO, empresa_nome: "João Gonçalves — Remodelações", nif: "123456789", localidade: "Matosinhos" };

describe("textoPdf", () => {
  it("mantém €, acentos, ², º e travessão", () => {
    expect(textoPdf("Orçamento n.º 1 — 40 m² · 12,50 €")).toBe("Orçamento n.º 1 — 40 m² · 12,50 €");
  });
  it("troca espaços especiais do Intl e retira emojis", () => {
    expect(textoPdf("1\u202f234,50\u00a0€ \u{1F44D}")).toBe("1 234,50 € ");
  });
});

describe("desenhar", () => {
  it.each([
    [1, 1],
    [15, 1],
    [40, 2],
  ])("com %i itens gera %i página(s) ou mais sem erro", (n, minimo) => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const paginas = desenhar(doc, orc(n), perfil);
    expect(paginas).toBeGreaterThanOrEqual(minimo);
    const bruto = doc.output();
    expect(bruto.startsWith("%PDF")).toBe(true);
  });

  it("escreve a menção do art. 53.º e a nota de material", () => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    desenhar(doc, orc(2), perfil);
    const bruto = doc.output();
    expect(bruto).toContain("53.");
    expect(bruto).toContain("inclui material");
  });

  it("mostra o bloco Pagamento com sinal, MB WAY e IBAN", () => {
    const doc = new jsPDF({ unit: "mm", format: "a4", compress: false });
    desenhar(doc, orc(2), { ...perfil, sinal_percentagem: 30, pagamento_mbway: "912345678", pagamento_iban: "PT50000201231234567890154" });
    const bruto = doc.output();
    expect(bruto).toContain("Pagamento");
    expect(bruto).toContain("a pagar na adjudica");
    expect(bruto).toContain("MB WAY: 912 345 678");
    expect(bruto).toContain("PT50 0002 0123 1234 5678 9015 4");
  });

  it("sem dados de pagamento não há bloco", () => {
    const doc = new jsPDF({ unit: "mm", format: "a4", compress: false });
    desenhar(doc, orc(2), perfil);
    expect(doc.output()).not.toContain("MB WAY");
  });

  it("adenda: título ADENDA e referência ao orçamento original", () => {
    const doc = new jsPDF({ unit: "mm", format: "a4", compress: false });
    desenhar(doc, { ...orc(2), adenda_de: "abc", adenda_numero: 12 }, perfil);
    const bruto = doc.output();
    expect(bruto).toContain("ADENDA");
    expect(bruto).toMatch(/Ao or.{1,30} 12\)/);
    expect(bruto).toContain("Trabalhos a mais");
  });
});

describe("O que está incluído no PDF", () => {
  const SETE = ["Afastar os móveis", "Proteger o chão", "Tapar os buracos", "Lixar", "Limpar o pó", "2 demãos com tempo de secagem", "Arrumar no fim"];
  /** Desenha e devolve cada texto com a página, a posição e a letra. */
  const textos = (o: Orcamento) => {
    const doc = new jsPDF({ unit: "mm", format: "a4", compress: false });
    const saida: { p: number; s: string; x: number; y: number; letra: number; largura: number }[] = [];
    const original = doc.text.bind(doc);
    doc.text = ((s: string | string[], x: number, y: number, op?: never) => {
      [s].flat().forEach((l, i) => saida.push({ p: doc.getCurrentPageInfo().pageNumber, s: l, x, y: y + i * 4.4, letra: doc.getFontSize(), largura: doc.getTextWidth(l) }));
      return original(s, x, y, op);
    }) as typeof doc.text;
    const paginas = desenhar(doc, o, perfil, { hoje: new Date("2026-12-26T12:00:00") });
    return { saida, paginas };
  };
  const com = (n: number, passos: string[] | undefined) => ({ ...orc(n), itens: orc(n).itens.map((i) => ({ ...i, incluido: passos })) });

  it("sem passos (orçamento antigo, lista vazia ou só espaços) o desenho é igual", () => {
    const antigo = textos(orc(20));
    expect(textos(com(20, []))).toEqual(antigo);
    expect(textos(com(20, ["  ", "\u{1F44D}"]))).toEqual(antigo);
    expect(antigo.saida.some((l) => l.s.startsWith("Inclui:"))).toBe(false);
  });

  it("7 passos: letra menor por baixo da descrição, e os valores não mudam", () => {
    const { saida } = textos(com(1, SETE));
    const juntos = saida.filter((l) => l.letra === 8 && l.y > 60).map((l) => l.s).join(" ");
    expect(juntos).toBe(`Inclui: ${SETE.join(" · ")}`);
    const valores = (o: Orcamento) => textos(o).saida.filter((l) => l.s.includes("€") || l.s.startsWith("IVA")).map((l) => l.s);
    expect(valores(com(5, SETE))).toEqual(valores(orc(5)));
  });

  it("20 serviços com 20 passos: nada passa do fundo nem da margem, e cada serviço fica inteiro na página", () => {
    const passos = Array.from({ length: 20 }, (_, i) => `Passo número ${i + 1} com algum texto`);
    const { saida, paginas } = textos(com(20, passos));
    expect(paginas).toBeGreaterThan(1);
    const linhas = saida.filter((l) => l.letra === 8 && /Passo n/.test(l.s));
    expect(Math.max(...linhas.map((l) => l.y))).toBeLessThanOrEqual(279);
    expect(Math.max(...linhas.map((l) => l.x + l.largura))).toBeLessThanOrEqual(194);
    for (let i = 0; i < saida.length; i++) if (saida[i].s.startsWith("Inclui:")) expect(saida[i].p).toBe(saida[i - 1].p);
    expect(linhas.map((l) => l.s).join(" ").match(/Passo número 20/g)).toHaveLength(20);
  });

  it("passo comprido parte-se na margem; emojis saem e os acentos ficam", () => {
    const { saida } = textos(com(1, ["Proteção \u{1F6E1} do chão e dos móveis com plástico, cartão canelado e fita em toda a zona de trabalho, incluindo o corredor", "x".repeat(120)]));
    const linhas = saida.filter((l) => l.letra === 8 && l.y > 60);
    expect(linhas.length).toBeGreaterThan(1);
    expect(linhas.every((l) => l.x + l.largura <= 194)).toBe(true);
    expect(linhas[0].s).toContain("Proteção");
    expect(linhas.some((l) => /[\u{1F000}-\u{1FFFF}]/u.test(l.s))).toBe(false);
  });

  it("adenda leva os passos", () => {
    const { saida } = textos({ ...com(1, ["Lixar"]), adenda_de: "abc", adenda_numero: 12 });
    expect(saida.map((l) => l.s)).toEqual(expect.arrayContaining(["ADENDA", "Inclui: Lixar"]));
  });
});
