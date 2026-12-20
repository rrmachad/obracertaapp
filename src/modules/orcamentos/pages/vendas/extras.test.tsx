import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { urlCompraComOrigem } from "../../lib/acesso";
import { _reporRastreio, injetarRastreio, SCRIPT_RASTREIO } from "../../lib/rastreio";
import App from "../../App";
import AvisoCookies from "./AvisoCookies";
import VideoHero from "./VideoHero";

const SCRIPT = `<script>window.__cf = 1;</script><script src="https://exemplo.test/cf.js" async></script>`;

afterEach(() => {
  localStorage.clear();
  _reporRastreio();
  document.head.querySelectorAll("script[data-rastreio]").forEach((s) => s.remove());
});

describe("urlCompraComOrigem", () => {
  it("leva só as UTM e o sck até ao checkout (sem src/xcod, que são da CashFlow)", () => {
    expect(urlCompraComOrigem("https://pay.hotmart.com/X1?off=a", "?utm_source=fb&src=ad1&xcod=z&off=b&sck=s1&fbclid=f")).toBe(
      "https://pay.hotmart.com/X1?off=a&utm_source=fb&sck=s1",
    );
    expect(urlCompraComOrigem("https://pay.hotmart.com/X1", "?src=ad1&xcod=z")).toBe("https://pay.hotmart.com/X1");
    expect(urlCompraComOrigem("https://pay.hotmart.com/X1", "")).toBe("https://pay.hotmart.com/X1");
    expect(urlCompraComOrigem("", "?a=1")).toBe("");
  });
});

describe("rastreio com consentimento", () => {
  it("o código configurado é um só script da CashFlow, sem fbq nem pixel", () => {
    expect((SCRIPT_RASTREIO.match(/<script\b/gi) ?? []).length).toBeLessThanOrEqual(1);
    expect(SCRIPT_RASTREIO).not.toMatch(/fbq|connect\.facebook\.net|fbevents|<noscript/i);
  });

  it("injeta os scripts no head uma só vez", () => {
    expect(injetarRastreio(SCRIPT)).toBe(2);
    expect(injetarRastreio(SCRIPT)).toBe(0);
    const s = document.head.querySelectorAll("script[data-rastreio]");
    expect(s).toHaveLength(2);
    expect(s[1]!.getAttribute("src")).toBe("https://exemplo.test/cf.js");
  });

  it("recusar não carrega nada; aceitar carrega e fica lembrado", () => {
    const { unmount } = render(
      <MemoryRouter>
        <AvisoCookies codigo={SCRIPT} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Recusar" }));
    expect(document.head.querySelector("script[data-rastreio]")).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    unmount();
    localStorage.clear();
    render(
      <MemoryRouter>
        <AvisoCookies codigo={SCRIPT} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Aceitar" }));
    expect(document.head.querySelectorAll("script[data-rastreio]")).toHaveLength(2);
    expect(localStorage.getItem("oc_consentimento_marketing")).toBe("aceite");
  });
});

describe("VideoHero", () => {
  it("com ficheiro mostra o vídeo inline, sem controlos nativos, com poster", () => {
    render(<VideoHero mp4="/video/vsl.mp4" poster="/video/vsl.jpg" />);
    const v = screen.getByTestId("video-hero") as HTMLVideoElement;
    expect(v.getAttribute("src")).toBe("/video/vsl.mp4");
    expect(v.getAttribute("poster")).toBe("/video/vsl.jpg");
    expect(v.hasAttribute("playsinline")).toBe(true);
    expect(v.hasAttribute("controls")).toBe(false);
    expect(screen.getByRole("button", { name: "Ver o vídeo" })).toBeTruthy();
  });
});

describe("páginas legais", () => {
  it.each([
    ["/orcamentos/privacidade", "Política de Privacidade", "D. M. S. ARRIAL LTDA"],
    ["/orcamentos/termos", "Termos e Condições", "Preços de referência"],
    ["/orcamentos/reembolso", "Política de Reembolso", "Garantia de 30 dias"],
  ])("%s abre sem sessão, com o texto final", async (caminho, titulo, trecho) => {
    window.history.pushState({}, "", caminho);
    render(<App />);
    expect((await screen.findByRole("heading", { level: 1 })).textContent).toBe(titulo);
    expect(document.body.textContent).toContain(trecho);
    expect(document.body.textContent).not.toContain("em preparação");
    expect(document.body.textContent).not.toContain("Notas para o dono");
    expect(screen.getAllByRole("link", { name: "apoio.obracerta@gmail.com" })[0].getAttribute("href")).toBe("mailto:apoio.obracerta@gmail.com");
  });
});
