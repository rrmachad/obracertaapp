import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LinhaMaterial } from "../lib/materiais";

let extras = new Set<string>();
let linhas: LinhaMaterial[] = [];
vi.mock("../lib/extras", () => ({
  listarExtras: () => Promise.resolve(extras),
  obterMateriaisRef: () => Promise.resolve(linhas),
}));
import CalculadoraMateriais from "./CalculadoraMateriais";

const L = (p: Partial<LinhaMaterial>): LinhaMaterial => ({
  trabalho: "pintura_interior", chave: "tinta", nome: "Tinta plástica", calculo: "area_demao", consumo: 0.1, unidade: "L",
  embalagem_qtd: 15, embalagem_nome: "lata de 15 L", quebra_pct: 5, lado_min_cm: null, lado_max_cm: null,
  fonte: "Ficha X", fonte_url: "https://exemplo.test/ficha", data_referencia: "2026-11-30", nota: null, ordem: 1, ...p,
});

beforeEach(() => {
  extras = new Set(["materiais"]);
  linhas = [
    L({}),
    L({ trabalho: "ceramica_pavimento", chave: "pecas", nome: "Peças cerâmicas", calculo: "pecas", consumo: 1, unidade: "m²", embalagem_qtd: null, embalagem_nome: "caixa", quebra_pct: 10 }),
    L({ trabalho: "ceramica_pavimento", chave: "juntas", nome: "Argamassa de juntas", calculo: "juntas", consumo: 1.6, unidade: "kg", embalagem_qtd: 5, embalagem_nome: "saco de 5 kg", quebra_pct: null, ordem: 2 }),
  ];
});

describe("CalculadoraMateriais", () => {
  it("sem o direito: mostra que é um extra e não carrega rendimentos", async () => {
    extras = new Set();
    render(<CalculadoraMateriais />);
    expect(await screen.findByTestId("materiais-sem-acesso")).toBeInTheDocument();
    expect(screen.queryByLabelText("Área (m²)")).toBeNull();
  });

  it("pintura: área e demãos dão latas, com quebra, fonte com link e data, e o aviso", async () => {
    render(<CalculadoraMateriais trabalhoInicial="pintura_interior" />);
    fireEvent.change(await screen.findByLabelText("Área (m²)"), { target: { value: "100" } });
    fireEvent.change(screen.getByLabelText("Demãos"), { target: { value: "3" } });
    const l = await screen.findByTestId("material-tinta");
    // 100 × 0,1 × 3 = 30 L + 5 % = 31,5 L → 3 latas de 15 L
    expect(l.textContent).toContain("3 × lata de 15 L");
    expect(l.textContent).toContain("31,5 L");
    expect(l.textContent).toContain("inclui 5% de quebra");
    expect(screen.getByRole("link", { name: "Ficha X" })).toHaveAttribute("href", "https://exemplo.test/ficha");
    expect(l.textContent).toContain("novembro de 2026");
    expect(screen.getByTestId("materiais-aviso").textContent).toContain("confirme na ficha técnica");
  });

  it("cerâmica: sem formato só sai a área de peças e pede o formato; com formato saem caixas e juntas", async () => {
    render(<CalculadoraMateriais trabalhoInicial="ceramica_pavimento" areaInicial="20" />);
    expect((await screen.findByTestId("material-pecas")).textContent).toContain("22 m²");
    expect(screen.queryByTestId("material-juntas")).toBeNull();
    expect(screen.getByText(/Ponha o formato da peça/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Comprimento (cm)"), { target: { value: "60" } });
    fireEvent.change(screen.getByLabelText("Largura (cm)"), { target: { value: "60" } });
    fireEvent.change(screen.getByLabelText(/m² por caixa/), { target: { value: "1,44" } });
    expect((await screen.findByTestId("material-pecas")).textContent).toContain("16 × caixa");
    expect(screen.getByTestId("material-juntas").textContent).toContain("sem quebra");
  });

  it("trabalho sem dados com fonte: diz que ainda não há", async () => {
    render(<CalculadoraMateriais trabalhoInicial="pladur" />);
    expect(await screen.findByTestId("materiais-sem-dados")).toBeInTheDocument();
  });
});
