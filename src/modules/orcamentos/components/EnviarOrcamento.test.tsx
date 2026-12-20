import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { novoOrcamento, PERFIL_VAZIO, type Orcamento } from "../lib/dados";

const mudarEstado = vi.fn(async () => {});
vi.mock("../lib/dados", async (orig) => {
  const real = await orig<typeof import("../lib/dados")>();
  return { ...real, mudarEstado: (...a: unknown[]) => mudarEstado(...(a as [])) };
});
vi.mock("../pdf/orcamentoPdf", () => ({
  carregarImagem: () => Promise.resolve(null),
  gerarPdfOrcamento: () => Promise.resolve(new Blob(["%PDF"], { type: "application/pdf" })),
}));

import EnviarOrcamento from "./EnviarOrcamento";

const orc: Orcamento = { ...novoOrcamento(PERFIL_VAZIO), id: "o1", numero: 4, cliente_nome: "Rui", cliente_telefone: "912345678", total: 100 };

beforeEach(() => {
  mudarEstado.mockClear();
  vi.spyOn(window, "open").mockImplementation(() => null);
  URL.createObjectURL = vi.fn(() => "blob:x");
  URL.revokeObjectURL = vi.fn();
});

function montar(aoEnviado = vi.fn()) {
  render(
    <MemoryRouter>
      <EnviarOrcamento orcamento={orc} perfil={{ ...PERFIL_VAZIO, empresa_nome: "Silva" }} aoEnviado={aoEnviado} aoFechar={() => {}} />
    </MemoryRouter>,
  );
  return aoEnviado;
}

describe("EnviarOrcamento", () => {
  it("abrir o WhatsApp não marca «Enviado» sem confirmação", async () => {
    const aoEnviado = montar();
    const botao = await screen.findByRole("button", { name: /WhatsApp/ });
    await waitFor(() => expect(botao).not.toBeDisabled());
    fireEvent.click(botao);
    expect(window.open).toHaveBeenCalled();
    expect(mudarEstado).not.toHaveBeenCalled();
    expect(screen.getByTestId("confirmar-enviado")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ainda não" }));
    expect(screen.queryByTestId("confirmar-enviado")).toBeNull();
    expect(mudarEstado).not.toHaveBeenCalled();
    expect(aoEnviado).not.toHaveBeenCalled();
  });

  it("com «Sim», marca como enviado", async () => {
    const aoEnviado = montar();
    const botao = await screen.findByRole("button", { name: /WhatsApp/ });
    await waitFor(() => expect(botao).not.toBeDisabled());
    fireEvent.click(botao);
    fireEvent.click(screen.getByRole("button", { name: "Sim, marcar como enviado" }));
    await waitFor(() => expect(mudarEstado).toHaveBeenCalledWith("o1", "enviado"));
    await waitFor(() => expect(aoEnviado).toHaveBeenCalled());
  });
});
