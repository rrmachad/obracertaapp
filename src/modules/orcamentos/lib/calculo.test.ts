import { describe, expect, it } from "vitest";
import {
  abaixoDoMinimo,
  calcularTotais,
  dataEmissao,
  dataValidade,
  materialParaIva,
  formatarData,
  formatarQuantidade,
  lerNumero,
  materialAcimaDoLimite,
  MENCAO_IVA,
  mencaoIva,
  precoDoNivel,
  totalLinha,
} from "./calculo";

describe("lerNumero", () => {
  it("aceita vírgula e ponto decimais", () => {
    expect(lerNumero("40,5")).toBe(40.5);
    expect(lerNumero("7.5")).toBe(7.5);
    expect(lerNumero(" 12 ")).toBe(12);
  });
  it("aceita milhares à portuguesa e símbolo do euro", () => {
    expect(lerNumero("1.234,50")).toBe(1234.5);
    expect(lerNumero("1 234,50 €")).toBe(1234.5);
  });
  it("devolve NaN para texto que não é número", () => {
    expect(lerNumero("")).toBeNaN();
    expect(lerNumero("abc")).toBeNaN();
    expect(lerNumero("1,2,3")).toBeNaN();
  });
});

describe("totalLinha", () => {
  it("multiplica e arredonda ao cêntimo", () => {
    expect(totalLinha({ quantidade: 40, preco_unitario: 13.5 })).toBe(540);
    expect(totalLinha({ quantidade: 3.333, preco_unitario: 7 })).toBe(23.33);
    expect(totalLinha({ quantidade: 1.005, preco_unitario: 1 })).toBe(1.01);
  });
  it("trata vazio, negativo e NaN como zero", () => {
    expect(totalLinha({ quantidade: NaN, preco_unitario: 10 })).toBe(0);
    expect(totalLinha({ quantidade: -2, preco_unitario: 10 })).toBe(0);
    expect(totalLinha({ quantidade: 2, preco_unitario: -10 })).toBe(0);
  });
});

describe("calcularTotais", () => {
  const linhas = [
    { quantidade: 40, preco_unitario: 13.5 }, // 540
    { quantidade: 12.5, preco_unitario: 7 }, // 87,50
  ];

  it("IVA a 23 %", () => {
    expect(calcularTotais(linhas, "23")).toEqual({ subtotal: 627.5, taxa: 23, iva: 144.33, total: 771.83, materialA23: 0 });
  });

  it("IVA a 6 %", () => {
    expect(calcularTotais(linhas, "6")).toEqual({ subtotal: 627.5, taxa: 6, iva: 37.65, total: 665.15, materialA23: 0 });
  });

  it("isento (art. 53.º) não soma IVA", () => {
    expect(calcularTotais(linhas, "isento")).toEqual({ subtotal: 627.5, taxa: 0, iva: 0, total: 627.5, materialA23: 0 });
  });

  it("orçamento vazio dá zero", () => {
    expect(calcularTotais([], "23")).toEqual({ subtotal: 0, taxa: 23, iva: 0, total: 0, materialA23: 0 });
  });

  it("arredonda cada linha antes de somar e o IVA uma só vez", () => {
    // 3 × (1 × 0,333) = 0,33 + 0,33 + 0,33 = 0,99 (e não 1,00)
    const tres = Array.from({ length: 3 }, () => ({ quantidade: 1, preco_unitario: 0.333 }));
    const t = calcularTotais(tres, "23");
    expect(t.subtotal).toBe(0.99);
    expect(t.iva).toBe(0.23); // 0,2277 -> 0,23
    expect(t.total).toBe(1.22);
  });

  it("meio cêntimo do IVA arredonda para cima", () => {
    // 10,50 × 23 % = 2,415 -> 2,42
    expect(calcularTotais([{ quantidade: 1, preco_unitario: 10.5 }], "23").iva).toBe(2.42);
  });

  it("evita erro de vírgula flutuante em somas", () => {
    const t = calcularTotais(
      [
        { quantidade: 1, preco_unitario: 0.1 },
        { quantidade: 1, preco_unitario: 0.2 },
      ],
      "isento",
    );
    expect(t.subtotal).toBe(0.3);
  });
});

describe("menções de IVA", () => {
  it("isento cita o art. 53.º e 23 % não tem menção", () => {
    expect(MENCAO_IVA.isento).toContain("53.º");
    expect(MENCAO_IVA["6"]).toContain("2.27");
    expect(MENCAO_IVA["23"]).toBeNull();
  });
});

describe("precoDoNivel", () => {
  const ref = { preco_min: 9.5, preco_justo: 13.5, preco_premium: 15 };
  it("escolhe o preço do nível", () => {
    expect(precoDoNivel(ref, "minimo")).toBe(9.5);
    expect(precoDoNivel(ref, "justo")).toBe(13.5);
    expect(precoDoNivel(ref, "premium")).toBe(15);
  });
});

describe("abaixoDoMinimo", () => {
  it("avisa quando a linha fica abaixo do mínimo de deslocação", () => {
    expect(abaixoDoMinimo({ quantidade: 1, preco_unitario: 10 }, 25)).toBe(true);
    expect(abaixoDoMinimo({ quantidade: 3, preco_unitario: 10 }, 25)).toBe(false);
  });
  it("não avisa sem mínimo ou com linha vazia", () => {
    expect(abaixoDoMinimo({ quantidade: 1, preco_unitario: 10 }, null)).toBe(false);
    expect(abaixoDoMinimo({ quantidade: 0, preco_unitario: 10 }, 25)).toBe(false);
  });
});

describe("datas e quantidades", () => {
  it("conta a validade em dias de calendário, atravessando o ano", () => {
    expect(dataValidade(new Date(2026, 11, 19), 30)).toBe("2027-01-18");
    expect(dataValidade(new Date(2026, 1, 20), 15)).toBe("2026-03-07");
  });
  it("formata datas e quantidades à portuguesa", () => {
    expect(formatarData("2027-01-18")).toBe("18/01/2027");
    expect(formatarData(null)).toBe("");
    expect(formatarQuantidade(40)).toBe("40");
    expect(formatarQuantidade(12.5)).toBe("12,5");
  });
});

describe("IVA a 6 % com material (verba 2.27: material acima de 20 % paga 23 %)", () => {
  const linhas = [{ quantidade: 1, preco_unitario: 1000 }];
  const euro = (v: number) => `${v.toFixed(2).replace(".", ",")} €`;

  it("material até 20 % do valor global: tudo a 6 %", () => {
    expect(calcularTotais(linhas, "6", 200)).toEqual({ subtotal: 1000, taxa: 6, iva: 60, total: 1060, materialA23: 0 });
  });

  it("material acima de 20 %: só o excesso paga 23 %", () => {
    // 1000 € com 500 € de material: limite 200 €, excesso 300 € a 23 % (69 €) + 700 € a 6 % (42 €) = 111 €
    expect(calcularTotais(linhas, "6", 500)).toEqual({ subtotal: 1000, taxa: 6, iva: 111, total: 1111, materialA23: 300 });
  });

  it("o material nunca conta acima do subtotal", () => {
    expect(materialAcimaDoLimite(1000, 5000)).toBe(800);
    expect(calcularTotais(linhas, "6", 5000).iva).toBe(196); // 800 × 23 % + 200 × 6 %
  });

  it("sem valor de material, vazio ou negativo: como antes", () => {
    expect(calcularTotais(linhas, "6").iva).toBe(60);
    expect(calcularTotais(linhas, "6", null).iva).toBe(60);
    expect(calcularTotais(linhas, "6", -50).iva).toBe(60);
  });

  it("23 % e isento não mudam com o material", () => {
    expect(calcularTotais(linhas, "23", 900)).toEqual({ subtotal: 1000, taxa: 23, iva: 230, total: 1230, materialA23: 0 });
    expect(calcularTotais(linhas, "isento", 900).iva).toBe(0);
  });

  it("arredonda ao cêntimo", () => {
    // 333,33 € com 100 € de material: limite 66,67 €, excesso 33,33 €
    const t = calcularTotais([{ quantidade: 1, preco_unitario: 333.33 }], "6", 100);
    expect(t.materialA23).toBe(33.33);
    expect(t.iva).toBe(25.67); // 33,33 × 23 % (7,6659) + 300 × 6 % (18) = 25,6659
  });

  it("a menção do PDF diz o material a 23 %", () => {
    expect(mencaoIva("6", 0, euro)).toBe(MENCAO_IVA["6"]);
    expect(mencaoIva("6", 300, euro)).toContain("(300,00 €) é tributado à taxa normal de 23%");
    expect(mencaoIva("23", 300, euro)).toBeNull();
  });
});

describe("validade a contar da emissão (envio), não da criação", () => {
  const hoje = new Date(2026, 11, 20, 10);
  it("rascunho criado há dias conta de hoje", () => {
    expect(dataEmissao({ estado: "rascunho", created_at: "2026-12-01T09:00:00Z" }, hoje)).toBe("2026-12-20");
  });
  it("enviado conta da data do envio, mesmo que se volte a gerar o PDF", () => {
    expect(dataEmissao({ estado: "enviado", enviado_em: "2026-12-10T15:00:00Z", created_at: "2026-12-01T09:00:00Z" }, hoje)).toBe("2026-12-10");
  });
  it("aprovado sem data de envio (antigo) mantém a data de criação", () => {
    expect(dataEmissao({ estado: "aprovado", enviado_em: null, created_at: "2026-12-01T09:00:00Z" }, hoje)).toBe("2026-12-01");
  });
  it("novo, sem datas, é hoje", () => {
    expect(dataEmissao({ estado: "rascunho" }, hoje)).toBe("2026-12-20");
  });
});

describe("material que conta para os 20 %", () => {
  it("só a 6 % e com material incluído", () => {
    expect(materialParaIva({ iva_regime: "6", inclui_material: true, valor_material: 400 })).toBe(400);
    expect(materialParaIva({ iva_regime: "6", inclui_material: false, valor_material: 400 })).toBeNull();
    expect(materialParaIva({ iva_regime: "23", inclui_material: true, valor_material: 400 })).toBeNull();
    expect(materialParaIva({ iva_regime: "6", inclui_material: true })).toBeNull();
  });
});
