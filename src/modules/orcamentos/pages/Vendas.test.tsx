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
    expect(texto()).toContain("Ou fecha mais obras e tem as suas noites de volta, ou tem os seus 14,90 € de volta.");
    expect(texto()).toContain("Se em 30 dias não fechar mais obras");
    expect(texto()).toContain("Devolvemos os 14,90 € na totalidade. Não tem de provar nada nem de explicar porquê. Basta pedir.");
    expect(texto()).toContain("30 DIAS · GARANTIA TOTAL");
    expect(texto()).toContain("1 635,90 €");
    expect(texto()).toContain("664,20 €");
    expect(document.querySelectorAll("details")).toHaveLength(8);
  });

  it("rodapé com privacidade, termos e reembolso; sem vídeo mostra a demonstração", () => {
    renderizar();
    for (const [nome, href] of [["Privacidade", "/privacidade"], ["Termos", "/termos"], ["Reembolso", "/reembolso"]]) {
      expect(screen.getByRole("link", { name: nome }).getAttribute("href")).toBe(href);
    }
    expect(screen.getByRole("link", { name: /apoio\.obracerta@gmail\.com/ }).getAttribute("href")).toBe("mailto:apoio.obracerta@gmail.com");
    expect(document.querySelector("video")).toBeNull();
    // Sem script de rastreio configurado não há aviso de cookies nem scripts de terceiros.
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.head.querySelector("script[data-rastreio]")).toBeNull();
  });
});
