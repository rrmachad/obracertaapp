import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Layout from "./layout/Layout";
import Inicio from "./pages/Inicio";
import NaoEncontrado from "./pages/NaoEncontrado";

const renderizar = (caminho: string) =>
  render(
    <MemoryRouter initialEntries={[caminho]}>
      <Layout>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="*" element={<NaoEncontrado />} />
        </Routes>
      </Layout>
    </MemoryRouter>,
  );

describe("módulo de orçamentos", () => {
  it("mostra o título da página inicial e o preço formatado em euros", () => {
    renderizar("/");
    expect(screen.getByRole("heading", { name: "Orçamentos por voz" })).toBeInTheDocument();
    expect(screen.getByTestId("exemplo-preco").textContent?.replace(/[\u00a0\u202f]/g, " ")).toBe(
      "1234,50 €",
    );
  });

  it("mostra a página não encontrada com ligação ao início", () => {
    renderizar("/qualquer-coisa");
    expect(screen.getByRole("heading", { name: "Página não encontrada" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voltar ao início" })).toHaveAttribute("href", "/");
  });
});
