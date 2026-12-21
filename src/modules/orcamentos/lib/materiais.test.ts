import { describe, expect, it } from "vitest";
import { calcular, camposEmFalta, SERVICOS, SERVICOS_ATIVOS, servicoDaCalculadora } from "./materiais";
import { textoExato, textoFonte, textoLinha, textoPartilha } from "./materiaisTexto";

const S = (c: string) => SERVICOS.find((s) => s.chave === c)!;

describe("serviços da calculadora", () => {
  it("os 12 serviços com ficha lida (ou m² por caixa) estão ativos; sem ficha, ficam fora", () => {
    expect(SERVICOS_ATIVOS.map((s) => s.chave)).toEqual([
      "pintura_interior_paredes", "pintura_teto", "barramento_parede", "estuque_projetado", "gesso_cartonado_teto",
      "reboco_interior", "reboco_exterior", "ceramico_pavimento", "azulejo_parede", "impermeabilizacao_terraco",
      "pavimento_flutuante", "autonivelante",
    ]);
    expect(servicoDaCalculadora("pavimento_flutuante")?.formula).toBe("flutuante");
    expect(servicoDaCalculadora("betonilha_regularizacao")).toBeNull();
    expect(servicoDaCalculadora("pintura_fachada")).toBeNull();
    expect(servicoDaCalculadora("reboco_exterior")?.formula).toBe("reboco");
  });
});

describe("calcular (fórmulas da tabela §A do Espião)", () => {
  it("pintura: L = área × demãos / 13; latas para cima com o tamanho escrito; sem lata, só litros", () => {
    const r = calcular(S("pintura_interior_paredes"), { area: 100, demaos: 2, lata: 15 })!;
    expect(r.linhas[0]!.quantidade).toBeCloseTo(15.385, 2);
    expect(textoLinha(r.linhas[0]!)).toBe("2 latas de 15 L de tinta plástica");
    expect(textoExato(r.linhas[0]!)).toBe("(1,03 latas)");
    expect(r.quebraPct).toBeNull();
    const semLata = calcular(S("pintura_teto"), { area: 100, demaos: 2 })!;
    expect(textoLinha(semLata.linhas[0]!)).toBe("15,4 L de tinta plástica");
    expect(textoExato(semLata.linhas[0]!)).toBe("");
  });

  it("barramento 0,85 kg/m²/mm em sacos de 20 kg; estuque 0,8 em sacos de 17 kg", () => {
    const b = calcular(S("barramento_parede"), { area: 50, espessuraMm: 2 })!.linhas[0]!;
    expect(b.quantidade).toBe(85);
    expect(textoLinha(b)).toBe("5 sacos de 20 kg de massa de barrar");
    const e = calcular(S("estuque_projetado"), { area: 60, espessuraMm: 10 })!.linhas[0]!;
    expect(e.quantidade).toBe(480);
    expect(textoLinha(e)).toBe("29 sacos de 17 kg de gesso projetado");
  });

  it("teto de pladur: placa, pasta e fita por m², com 5% de quebra incluídos", () => {
    const r = calcular(S("gesso_cartonado_teto"), { area: 20 })!;
    expect(r.linhas.map(textoLinha)).toEqual(["21 m² de placa de gesso cartonado", "8,4 kg de pasta de juntas", "37,8 m de fita de juntas"]);
    expect(r.quebraPct).toBe(5);
  });

  it("reboco: kg = área × cm × 15; camadas = ceil(cm / 2), mínimo 1; acima de 2 cm não é erro", () => {
    const r = calcular(S("reboco_interior"), { area: 40, espessuraCm: 3 })!;
    expect(r.linhas[0]!.quantidade).toBe(1800);
    expect(textoLinha(r.linhas[0]!)).toBe("72 sacos de 25 kg de reboco");
    expect(r.camadas).toBe(2);
    expect(r.camadasReboco).toBe(true);
    expect(calcular(S("reboco_exterior"), { area: 10, espessuraCm: 1.5 })!.camadas).toBe(1);
  });

  it("cerâmica: caixas = ceil(área ÷ m² por caixa) sem quebra; cola pela talocha e colagem; juntas pela fórmula", () => {
    const r = calcular(S("ceramico_pavimento"), { area: 24, talocha: 9, colagem: "dupla", ladoA: 60, ladoB: 60, junta: 3, espessuraPeca: 9, m2Caixa: 1.44 })!;
    expect(r.linhas.map(textoLinha)).toEqual([
      "17 caixas de cerâmico",
      "8 sacos de 25 kg de cimento-cola",
      "1 saco de 5 kg de argamassa de juntas",
    ]);
    // juntas: 0,16 × 3 × 9 × 120 / 3600 = 0,144 kg/m² × 24 = 3,456 kg
    expect(r.linhas[2]!.quantidade).toBeCloseTo(3.456, 3);
    expect(r.caixasSemQuebra).toBe(true);
    expect(r.quebraPct).toBeNull();
    expect(textoFonte(r.linhas[0]!)).toBe("Caixas pelos m² por caixa que indicou.");
    expect(textoFonte(r.linhas[1]!)).toBe("Rendimento: weber.col classic, dezembro de 2026.");
    const simples6 = calcular(S("azulejo_parede"), { area: 10, talocha: 6, colagem: "simples", ladoA: 30, ladoB: 30, junta: 3, espessuraPeca: 9, m2Caixa: 1.5 })!;
    expect(simples6.linhas[1]!.quantidade).toBe(50);
  });

  it("impermeabilização: 3,5 kg/m² em sacos de 20 kg, 3 camadas", () => {
    const r = calcular(S("impermeabilizacao_terraco"), { area: 30 })!;
    expect(textoLinha(r.linhas[0]!)).toBe("6 sacos de 20 kg de impermeabilizante");
    expect(r.camadas).toBe(3);
  });

  it("flutuante (caixas sem quebra) e autonivelante (1,6 kg/m²/mm, sacos de 25 kg)", () => {
    const f = calcular(S("pavimento_flutuante"), { area: 20, m2Caixa: 2.22 })!;
    expect(textoLinha(f.linhas[0]!)).toBe("10 caixas de pavimento flutuante");
    expect(f.caixasSemQuebra).toBe(true);
    const a = calcular(S("autonivelante"), { area: 10, espessuraMm: 5 })!;
    expect(a.linhas[0]!.quantidade).toBe(80);
    expect(textoLinha(a.linhas[0]!)).toBe("4 sacos de 25 kg de autonivelante");
  });

  it("campos obrigatórios em falta: não calcula e diz quais (a lata é opcional)", () => {
    expect(camposEmFalta(S("pintura_teto"), { area: 10, demaos: 2 })).toEqual([]);
    expect(camposEmFalta(S("ceramico_pavimento"), { area: 10 })).toEqual(["talocha", "colagem", "formato", "junta", "espessuraPeca", "m2Caixa"]);
    expect(calcular(S("reboco_interior"), { area: 10 })).toBeNull();
  });
});

describe("textoPartilha", () => {
  it("lista para copiar ou mandar pelo WhatsApp", () => {
    const r = calcular(S("gesso_cartonado_teto"), { area: 20 })!;
    expect(textoPartilha("Teto falso de pladur", 20, r)).toBe(
      "Material para Teto falso de pladur, 20 m²:\n- 21 m² de placa de gesso cartonado\n- 8,4 kg de pasta de juntas\n- 37,8 m de fita de juntas\nInclui 5% de quebra.\nQuantidades de referência; confirmar na ficha técnica.",
    );
  });
});
