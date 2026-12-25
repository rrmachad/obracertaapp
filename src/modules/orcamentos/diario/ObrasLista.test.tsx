import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Direitos } from "../lib/acesso";
import { calcularDireitos } from "../lib/acesso";
import { DireitosContexto } from "../lib/direitos";

const listarObras = vi.fn();
const criarObra = vi.fn();
let ofertaLigada = true;
vi.mock("../lib/ofertaDiario", () => ({ useOfertaDiario: () => ofertaLigada }));
vi.mock("../lib/diario", async (orig) => {
  const real = await orig<typeof import("../lib/diario")>();
  return { ...real, listarObras: () => listarObras(), criarObra: (d: unknown) => criarObra(d) };
});

import ObrasLista from "./ObrasLista";
import { LimiteEssencial } from "../lib/diario";

const obra = (status: string, nome = "Cozinha D. Ana") => ({ id: nome, nome, endereco: "", status, created_at: "2026-12-20" });

function montar(diario: Direitos["diario"]) {
  return render(
    <MemoryRouter>
      <DireitosContexto.Provider value={{ direitos: { orcamento: true, diario }, reler: () => {} }}>
        <ObrasLista />
      </DireitosContexto.Provider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  listarObras.mockReset();
  criarObra.mockReset();
});

describe("calcularDireitos", () => {
  it("segue a regra da base (U4)", () => {
    expect(calcularDireitos(["orcamento_voz"], "orcamentos")).toEqual({ orcamento: true, diario: null });
    expect(calcularDireitos(["orcamento_voz", "diario_obra_lite"], "orcamentos").diario).toBe("essencial");
    expect(calcularDireitos(["diario_obra_lite", "diario_obra"], "orcamentos").diario).toBe("completo");
    expect(calcularDireitos([], undefined).diario).toBe("completo");
  });
});

describe("ObrasLista", () => {
  it("sem Diário mostra a oferta e não lê obras", () => {
    ofertaLigada = true;
    montar(null);
    expect(screen.getByTestId("oferta-diario")).toBeInTheDocument();
    expect(listarObras).not.toHaveBeenCalled();
  });

  it("sem Diário e com a oferta desligada: não mostra a oferta (volta aos orçamentos)", () => {
    ofertaLigada = false;
    montar(null);
    expect(screen.queryByTestId("oferta-diario")).toBeNull();
    expect(listarObras).not.toHaveBeenCalled();
    ofertaLigada = true;
  });

  it("Essencial com uma obra ativa não deixa criar outra", async () => {
    listarObras.mockResolvedValue([obra("pausada")]);
    montar("essencial");
    expect(await screen.findByTestId("limite-essencial")).toBeInTheDocument();
    // Compra nova, com o preço à vista.
    expect(screen.getByRole("button", { name: /Comprar o Diário de Obra · 29,90\s€/ })).toBeInTheDocument();
    expect(screen.queryByText(/Nova obra/)).toBeNull();
    expect(screen.getByText("Parada")).toBeInTheDocument();
  });

  it("Essencial com a oferta desligada: o aviso fica, o botão de compra não aparece", async () => {
    ofertaLigada = false;
    listarObras.mockResolvedValue([obra("pausada")]);
    montar("essencial");
    expect(await screen.findByTestId("limite-essencial")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Comprar o Diário de Obra/ })).toBeNull();
    ofertaLigada = true;
  });

  it("Essencial com obras concluídas pode criar", async () => {
    listarObras.mockResolvedValue([obra("concluida")]);
    montar("essencial");
    expect(await screen.findByText(/Nova obra/)).toBeInTheDocument();
    expect(screen.queryByTestId("limite-essencial")).toBeNull();
  });

  it("recusa da base (limite_essencial) mostra o aviso", async () => {
    listarObras.mockResolvedValue([]);
    criarObra.mockRejectedValue(new LimiteEssencial());
    montar("essencial");
    fireEvent.click(await screen.findByText(/Nova obra/));
    fireEvent.change(screen.getByPlaceholderText(/Remodelação cozinha/), { target: { value: "Obra 2" } });
    fireEvent.click(screen.getByText("Criar obra"));
    await waitFor(() => expect(screen.getByTestId("limite-essencial")).toBeInTheDocument());
  });

  it("Completo lista as obras sem limite", async () => {
    listarObras.mockResolvedValue([obra("em_andamento", "A"), obra("em_andamento", "B")]);
    montar("completo");
    expect(await screen.findByText("A")).toBeInTheDocument();
    expect(screen.getByText(/Nova obra/)).toBeInTheDocument();
  });
});
