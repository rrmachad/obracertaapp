import { describe, expect, it } from "vitest";
import { calcularMateriais, consumoJuntas, TRABALHOS, trabalhoDoServico, type LinhaMaterial } from "./materiais";

const linha = (p: Partial<LinhaMaterial>): LinhaMaterial => ({
  trabalho: "pintura_interior", chave: "x", nome: "X", calculo: "area", consumo: 1, unidade: "L",
  embalagem_qtd: null, embalagem_nome: null, quebra_pct: null, lado_min_cm: null, lado_max_cm: null,
  fonte: "Ficha técnica X", fonte_url: null, data_referencia: "2026-12-01", nota: null, ordem: 0, ...p,
});
const T = (c: string) => TRABALHOS.find((t) => t.chave === c)!;

describe("calcularMateriais", () => {
  it("pintura: área × consumo × demãos, com quebra e latas para cima", () => {
    const r = calcularMateriais(T("pintura_interior"), { area: 100, demaos: 2 }, [
      linha({ chave: "tinta", calculo: "area_demao", consumo: 0.1, embalagem_qtd: 15, embalagem_nome: "lata de 15 L", quebra_pct: 5 }),
    ]);
    expect(r[0]).toMatchObject({ quantidade: 21, unidade: "L", embalagens: 2, quebra_pct: 5 });
  });

  it("sem demãos indicadas usa as do trabalho (2)", () => {
    const r = calcularMateriais(T("pintura_interior"), { area: 50 }, [linha({ calculo: "area_demao", consumo: 0.1 })]);
    expect(r[0]!.quantidade).toBe(10);
  });

  it("reboco: área × consumo × espessura em cm, em sacos", () => {
    const r = calcularMateriais(T("reboco"), { area: 40, espessuraCm: 2 }, [
      linha({ trabalho: "reboco", calculo: "area_cm", consumo: 14, unidade: "kg", embalagem_qtd: 25, embalagem_nome: "saco de 25 kg" }),
    ]);
    expect(r[0]).toMatchObject({ quantidade: 1120, embalagens: 45 });
  });

  it("sem quebra na tabela: quebra_pct fica null (a app diz que sai sem quebra)", () => {
    const r = calcularMateriais(T("pladur"), { area: 10 }, [linha({ trabalho: "pladur", consumo: 30, unidade: "un", embalagem_qtd: 1000 })]);
    expect(r[0]).toMatchObject({ quantidade: 300, embalagens: 1, quebra_pct: null });
  });

  it("juntas: fórmula com lados, junta e espessura (30×30 cm, 3 mm, 9 mm, 1,6 → 0,288 kg/m²)", () => {
    expect(consumoJuntas({ ladoA: 30, ladoB: 30, juntaMm: 3, espessuraMm: 9 }, 1.6)).toBeCloseTo(0.288, 3);
  });

  it("cerâmica: caixas pelos m² por caixa; cola escolhida pelo lado maior; juntas só com formato", () => {
    const linhas = [
      linha({ trabalho: "ceramica_pavimento", chave: "pecas", calculo: "pecas", unidade: "m²", quebra_pct: 10 }),
      linha({ trabalho: "ceramica_pavimento", chave: "cola_p", consumo: 4, unidade: "kg", lado_min_cm: 0, lado_max_cm: 30, embalagem_qtd: 25, ordem: 1 }),
      linha({ trabalho: "ceramica_pavimento", chave: "cola_g", consumo: 6, unidade: "kg", lado_min_cm: 30.01, lado_max_cm: 999, embalagem_qtd: 25, ordem: 2 }),
      linha({ trabalho: "ceramica_pavimento", chave: "juntas", calculo: "juntas", consumo: 1.6, unidade: "kg", embalagem_qtd: 5, ordem: 3 }),
    ];
    const grande = calcularMateriais(T("ceramica_pavimento"), { area: 20, formato: { ladoA: 60, ladoB: 60, juntaMm: 2, espessuraMm: 10, m2Caixa: 1.44 } }, linhas);
    expect(grande.map((r) => r.chave)).toEqual(["pecas", "cola_g", "juntas"]);
    expect(grande[0]).toMatchObject({ quantidade: 22, embalagens: 16 });
    expect(grande[1]).toMatchObject({ quantidade: 120, embalagens: 5 });
    const semFormato = calcularMateriais(T("ceramica_pavimento"), { area: 20 }, linhas);
    expect(semFormato.map((r) => r.chave)).toEqual(["pecas"]);
    expect(semFormato[0]!.embalagens).toBeNull();
  });

  it("ignora linhas de outros trabalhos e área vazia", () => {
    expect(calcularMateriais(T("reboco"), { area: 10 }, [linha({ trabalho: "pladur" })])).toEqual([]);
    expect(calcularMateriais(T("pladur"), { area: 0 }, [linha({ trabalho: "pladur" })])).toEqual([]);
  });
});

describe("trabalhoDoServico", () => {
  it("liga os serviços do catálogo aos 8 trabalhos", () => {
    expect(TRABALHOS).toHaveLength(8);
    expect(trabalhoDoServico("reboco_exterior")?.chave).toBe("reboco");
    expect(trabalhoDoServico("azulejo_parede")?.chave).toBe("ceramica_parede");
    expect(trabalhoDoServico("ponto_luz")).toBeNull();
    expect(trabalhoDoServico(null)).toBeNull();
  });
});
