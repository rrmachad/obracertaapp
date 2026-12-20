import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

let resultado: string = "ok";
vi.mock("./lib/acesso", () => ({
  obterDireitos: async () => {
    if (resultado === "rede") throw new Error("rede");
    return resultado === "ok" ? { estado: "ok", direitos: { orcamento: true, diario: null } } : { estado: resultado };
  },
  URL_COMPRA: "",
  linkCompra: () => "",
}));
vi.mock("./lib/supabase", () => ({ supabase: { auth: { signOut: vi.fn() } } }));

import ModuloRoute from "./ModuloRoute";

const renderizar = () =>
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<ModuloRoute><p>conteudo</p></ModuloRoute>} />
        <Route path="/entrar" element={<p>pagina entrar</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe("ModuloRoute", () => {

  it("sem sessão vai para /entrar", async () => {
    resultado = "sem_sessao";
    renderizar();
    expect(await screen.findByText("pagina entrar")).toBeInTheDocument();
  });

  it("com acesso mostra o conteúdo", async () => {
    resultado = "ok";
    renderizar();
    expect(await screen.findByText("conteudo")).toBeInTheDocument();
  });

  it("sem acesso mostra a mensagem e esconde o link de compra vazio", async () => {
    resultado = "sem_acesso";
    renderizar();
    expect(await screen.findByText("Esta conta ainda não tem acesso")).toBeInTheDocument();
    expect(screen.queryByText("Comprar acesso")).not.toBeInTheDocument();
  });

  it("falha de rede não expulsa o utilizador", async () => {
    resultado = "rede";
    renderizar();
    expect(await screen.findByText("Não foi possível verificar o acesso")).toBeInTheDocument();
  });
});
