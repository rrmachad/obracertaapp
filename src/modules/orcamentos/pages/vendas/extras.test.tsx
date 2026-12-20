import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { urlCompraComOrigem } from "../../lib/acesso";
import { SCRIPT_RASTREIO } from "../../lib/rastreio";
import App from "../../App";
import VideoHero from "./VideoHero";

afterEach(() => {
  localStorage.clear();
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

describe("rastreio sempre ligado (CashFlow)", () => {
  const html = readFileSync(resolve(process.cwd(), "orcamentos.html"), "utf8");
  const head = html.slice(0, html.indexOf("</head>"));

  it("o código configurado é um só script da CashFlow, sem fbq nem pixel", () => {
    expect((SCRIPT_RASTREIO.match(/<script\b/gi) ?? []).length).toBe(1);
    expect(SCRIPT_RASTREIO).toContain("https://cashflow.mentoriaprocesso.com/t/p.js");
    expect(SCRIPT_RASTREIO).not.toMatch(/fbq|connect\.facebook\.net|fbevents|<noscript/i);
  });

  it("orcamentos.html carrega a CashFlow no <head>, uma só vez, sem outro rastreamento", () => {
    expect(head.split(SCRIPT_RASTREIO)).toHaveLength(2);
    expect(html.split("cashflow.mentoriaprocesso.com")).toHaveLength(2);
    expect(html).not.toMatch(/fbq\(|fbevents|googletagmanager|gtag\(|<noscript/i);
  });

  it("não há aviso de cookies nem escolha que desligue o script", async () => {
    window.history.pushState({}, "", "/orcamentos");
    render(<App />);
    expect(await screen.findByTestId("aviso-medicao")).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("button", { name: /Aceitar|Recusar|^Cookies$/ })).toBeNull();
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

  it("a privacidade fala da CashFlow e da Meta (secções 4, 5 e 8), sem consentimento prévio", async () => {
    window.history.pushState({}, "", "/orcamentos/privacidade");
    render(<App />);
    await screen.findByRole("heading", { level: 1 });
    const txt = document.body.textContent ?? "";
    expect(txt).toContain("Meta Platforms Ireland Limited");
    expect(txt).toContain("API de Conversões");
    expect(screen.getAllByRole("cell", { name: "CashFlow" })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Política de Privacidade da Meta" }).getAttribute("href")).toBe("https://www.facebook.com/privacy/policy/");
    expect(txt).not.toMatch(/só com o seu consentimento|carregar em «Aceitar»/);
  });
});
