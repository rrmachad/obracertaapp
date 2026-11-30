import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Vendas from "./Vendas";

describe("Vendas", () => {
  it("mostra título, preço com IVA e ligação para quem já comprou", () => {
    render(
      <MemoryRouter>
        <Vendas />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/Orçamento pronto/);
    expect(document.body.textContent?.replace(/[\u00a0\u202f]/g, " ")).toContain("Pagamento único de 14,90 €, IVA incluído");
    expect(screen.getByRole("link", { name: /Já comprei/ }).getAttribute("href")).toBe("/entrar");
  });

  it("sem link de checkout, o botão de compra fica em 'em breve' e não é uma ligação", () => {
    render(
      <MemoryRouter>
        <Vendas />
      </MemoryRouter>,
    );
    expect(screen.getAllByText("Vendas abrem em breve")).toHaveLength(2);
    expect(screen.queryByRole("link", { name: /Quero fazer orçamentos/ })).toBeNull();
  });
});
