import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

let plano: "completo" | "essencial" = "completo";
vi.mock("../lib/direitos", () => ({ useDireitos: () => ({ direitos: { orcamento: true, diario: plano }, reler: () => {} }) }));
vi.mock("../lib/dados", () => ({ obterPerfil: () => Promise.resolve(null) }));
const guardarRegisto = vi.fn();
vi.mock("../lib/diario", async (original) => ({
  ...(await original<typeof import("../lib/diario")>()),
  obterObra: () => Promise.resolve({ id: "ob1", nome: "Cozinha", endereco: "Ovar", status: "em_andamento", created_at: "2026-12-20" }),
  listarRegistos: () => Promise.resolve([]),
  guardarRegisto: (...a: unknown[]) => guardarRegisto(...a),
}));

import DiarioModulo, { equipaDaSemana } from "./DiarioModulo";
import { juntarItem } from "./EquipaEquipamentos";

const abrir = () =>
  render(
    <MemoryRouter initialEntries={["/obras/ob1"]}>
      <Routes>
        <Route path="/obras/:id" element={<DiarioModulo />} />
      </Routes>
    </MemoryRouter>,
  );

describe("equipa e equipamentos", () => {
  beforeEach(() => {
    guardarRegisto.mockReset().mockImplementation((_id, c) => Promise.resolve({ id: "r1", obra_id: "ob1", data: "2026-12-25", created_at: "", observacoes: null, profissionais: [], equipamentos: [], ...c }));
  });

  it("juntarItem soma o mesmo nome (sem olhar a maiúsculas) e ignora vazio", () => {
    expect(juntarItem([], "  ")).toEqual([]);
    expect(juntarItem([{ nome: "Pedreiro", quantidade: 1 }], "pedreiro", 2)).toEqual([{ nome: "Pedreiro", quantidade: 3 }]);
    expect(juntarItem([], "Betoneira")).toEqual([{ nome: "Betoneira", quantidade: 1 }]);
  });

  it("equipaDaSemana soma presenças por função", () => {
    const r = (p: { funcao: string; quantidade: number }[]) => ({ profissionais: p }) as never;
    expect(equipaDaSemana([r([{ funcao: "Pedreiro", quantidade: 2 }]), r([{ funcao: "Pedreiro", quantidade: 1 }, { funcao: "Servente", quantidade: 1 }])])).toEqual({
      total: 4,
      porFuncao: { Pedreiro: 3, Servente: 1 },
    });
  });

  it("Diário completo: regista quem esteve e os equipamentos e grava-os no dia", async () => {
    plano = "completo";
    abrir();
    expect(await screen.findByText("Quem esteve na obra")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "+ Pedreiro" }));
    fireEvent.click(screen.getByRole("button", { name: "Mais um: Pedreiro" }));
    fireEvent.change(screen.getByLabelText("Outra função"), { target: { value: "Calceteiro" } });
    fireEvent.click(screen.getAllByRole("button", { name: "Juntar" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "+ Betoneira" }));
    const textos = screen.getAllByRole("textbox");
    fireEvent.change(textos[0], { target: { value: "Assentámos o pavimento." } });
    fireEvent.click(screen.getByRole("button", { name: /Guardar/ }));
    await waitFor(() => expect(guardarRegisto).toHaveBeenCalled());
    const campos = guardarRegisto.mock.calls[0][1];
    expect(campos.profissionais).toEqual([
      { funcao: "Pedreiro", quantidade: 2 },
      { funcao: "Calceteiro", quantidade: 1 },
    ]);
    expect(campos.equipamentos).toEqual([{ nome: "Betoneira", quantidade: 1 }]);
  });

  it("Diário Essencial: sem equipa nem equipamentos, e o registo não mexe nessas colunas", async () => {
    plano = "essencial";
    abrir();
    await screen.findByText("Cozinha");
    expect(screen.queryByText("Quem esteve na obra")).toBeNull();
    fireEvent.change(screen.getAllByRole("textbox")[0], { target: { value: "Pintura." } });
    fireEvent.click(screen.getByRole("button", { name: /Guardar/ }));
    await waitFor(() => expect(guardarRegisto).toHaveBeenCalled());
    const campos = guardarRegisto.mock.calls[0][1];
    expect("profissionais" in campos).toBe(false);
    expect("equipamentos" in campos).toBe(false);
  });
});
