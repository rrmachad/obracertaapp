import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { t } from "../i18n/t";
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

  it("os botões de compra levam ao checkout da Hotmart com as UTM e o sck, sem src/xcod", () => {
    window.history.pushState({}, "", "/?utm_source=fb&utm_campaign=c1&src=ad7&xcod=q&sck=x9");
    renderizar();
    expect(screen.queryByText("Vendas abrem em breve")).toBeNull();
    const ctas = screen.getAllByRole("link", { name: new RegExp(t("vendas.cta").slice(0, 12), "i") });
    // hero e demonstração rolam até à oferta; cartão da oferta e CTA final vão ao checkout
    const destinos = ctas.map((a) => a.getAttribute("href"));
    expect(destinos.filter((h) => h === "#oferta")).toHaveLength(2);
    const checkout = destinos.filter((h) => h !== "#oferta");
    expect(checkout).toHaveLength(2);
    for (const h of checkout) {
      const u = new URL(h!);
      expect(u.origin + u.pathname).toBe("https://pay.hotmart.com/O108726626T");
      expect(u.searchParams.get("checkoutMode")).toBe("10");
      expect(u.searchParams.get("utm_source")).toBe("fb");
      expect(u.searchParams.get("src")).toBeNull();
      expect(u.searchParams.get("xcod")).toBeNull();
      expect(u.searchParams.get("sck")).toBe("x9");
    }
    window.history.pushState({}, "", "/");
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

  it("rodapé com privacidade, termos e reembolso; o hero mostra a mini VSL", () => {
    renderizar();
    for (const [nome, href] of [["Privacidade", "/privacidade"], ["Termos", "/termos"], ["Reembolso", "/reembolso"]]) {
      expect(screen.getByRole("link", { name: nome }).getAttribute("href")).toBe(href);
    }
    expect(screen.getByRole("link", { name: /apoio\.obracerta@gmail\.com/ }).getAttribute("href")).toBe("mailto:apoio.obracerta@gmail.com");
    const video = screen.getByTestId("video-hero");
    expect(video.getAttribute("src")).toBe("/video/obra-certa-vsl-v005.mp4");
    expect(video.getAttribute("poster")).toBe("/video/obra-certa-vsl-capa.jpg");
    // A CashFlow carrega sempre (no <head> de orcamentos.html): sem aviso que tape a página, só uma linha no rodapé.
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByTestId("aviso-medicao").textContent).toContain("CashFlow");
    expect(screen.getByRole("link", { name: "Política de Privacidade" }).getAttribute("href")).toBe("/privacidade");
  });
});
