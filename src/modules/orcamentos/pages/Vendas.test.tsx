import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Vendas from "./Vendas";

const renderizar = () =>
  render(
    <MemoryRouter>
      <Vendas />
    </MemoryRouter>,
  );

const texto = () =>
  document.body.textContent?.replace(/[\u00a0\u202f]/g, " ") ?? "";

describe("Vendas", () => {
  it("mostra o H1 do hero, o preço com IVA e a ligação para quem já comprou", () => {
    renderizar();
    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0].textContent).toBe(
      "Fale o trabalho. O orçamento sai sozinho. Feche a obra antes da concorrência.",
    );
    expect(texto()).toContain(
      "14,90 € uma vez · IVA incluído · 30 dias para pedir o dinheiro de volta",
    );
    expect(texto()).toContain(
      "Pagamento único 14,90 € · IVA incluído · MB WAY e Multibanco",
    );
    expect(
      screen.getByRole("link", { name: /Já comprei/ }).getAttribute("href"),
    ).toBe("/entrar");
    expect(document.title).toBe("Orçamentos por voz para obras — Obra Certa");
  });

  it("sem link de checkout, os botões de compra ficam em 'em breve' e não são ligações", () => {
    renderizar();
    // hero, depois da demonstração, cartão da oferta e CTA final (a barra fixa só aparece depois de rolar)
    expect(screen.getAllByText("Vendas abrem em breve")).toHaveLength(4);
    expect(
      screen.queryByRole("link", { name: /Quero fazer orçamentos/i }),
    ).toBeNull();
  });

  it("mostra a garantia, o exemplo de orçamento e as 8 perguntas frequentes", () => {
    renderizar();
    expect(texto()).toContain("Use durante 30 dias.");
    expect(texto()).toContain("devolvemos os 14,90 € na totalidade");
    expect(texto()).toContain("1 457,55 €");
    expect(texto()).toContain("590,40 €");
    expect(document.querySelectorAll("details")).toHaveLength(8);
  });
});
