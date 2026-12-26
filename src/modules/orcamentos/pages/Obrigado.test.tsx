import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../lib/supabase", () => ({
  supabase: { auth: { getSession: () => Promise.resolve({ data: { session: null } }) } },
}));

import { URL_COMPRA_EXTRA } from "../lib/extras";
import { lerFunil } from "../lib/funil";
import Obrigado from "./Obrigado";

const abrir = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/obrigado" element={<Obrigado />} />
      </Routes>
    </MemoryRouter>,
  );

describe("Obrigado", () => {
  it("mostra os dois casos de pagamento, o botão Entrar agora e o contacto", () => {
    abrir("/obrigado");
    expect(screen.getByRole("heading", { name: "Obrigado pela sua compra!" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Pagou com cartão ou MB WAY?" })).toBeInTheDocument();
    expect(screen.getByText(/toque em "Entrar na app"/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Pagou com referência Multibanco?" })).toBeInTheDocument();
    expect(screen.getByText(/até 1 dia útil/)).toBeInTheDocument();
    expect(screen.getByText(/Spam ou em Promoções/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Entrar agora" })).toHaveAttribute("href", "/entrar");
    expect(screen.getByRole("link", { name: "apoio.obracerta@gmail.com" })).toHaveAttribute("href", "mailto:apoio.obracerta@gmail.com");
  });

  it("aceita e ignora os parâmetros da Hotmart: nenhum dado passa para os links", () => {
    abrir("/obrigado?transaction=HP123&email=ana%40exemplo.pt&name=Ana&off=ig3nbjqt&sck=abc");
    expect(screen.getByRole("heading", { name: "Obrigado pela sua compra!" })).toBeInTheDocument();
    const hrefs = screen.getAllByRole("link").map((l) => l.getAttribute("href") ?? "");
    expect(hrefs.join(" ")).not.toMatch(/ana|HP123|transaction|email=/);
  });
});

describe("Obrigado · ofertas por baixo do acesso", () => {
  beforeEach(() => {
    localStorage.clear();
    URL_COMPRA_EXTRA.materiais = "https://pay.hotmart.com/CALC?off=a";
    URL_COMPRA_EXTRA.clientes = "https://pay.hotmart.com/KIT?off=b";
  });
  const funil = (e: object) => localStorage.setItem("orcamentos_funil", JSON.stringify(e));
  const botoes = () =>
    [...screen.getByTestId("ofertas-obrigado").querySelectorAll("a")].map((a) => [
      a.textContent!.replace(/[\u00a0\u202f]/g, " "),
      a.getAttribute("href"),
    ]);

  it("sem registo de upsell: Diário, Calculadora e Kit, com preço e link certos, depois do acesso e do Multibanco", () => {
    abrir("/obrigado?transaction=HP123&email=ana%40exemplo.pt&sck=abc");
    expect(botoes()).toEqual([
      ["Quero o Diário de Obra · 29,90 €", "https://pay.hotmart.com/R109081964S?off=bmn2zaue"],
      ["Quero a Calculadora · 7,90 €", "https://pay.hotmart.com/CALC?off=a"],
      ["Quero o Kit · 5,90 €", "https://pay.hotmart.com/KIT?off=b"],
    ]);
    expect(screen.getByText(/Já tem algum destes\?/)).toBeInTheDocument();
    const ofertas = screen.getByTestId("ofertas-obrigado");
    for (const nome of ["Pagou com cartão ou MB WAY?", "Pagou com referência Multibanco?"]) {
      const acima = screen.getByRole("heading", { name: nome }).compareDocumentPosition(ofertas);
      expect(acima & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(JSON.stringify({ ...localStorage })).not.toMatch(/ana|HP123/);
  });

  it.each([
    ["recusou o Diário", { upsell: "recusar" }],
    ["comprou o Diário", { upsell: "comprar" }],
    ["levou o Essencial", { upsell: "recusar", downsell: "comprar" }],
  ])("quem %s não o volta a ver ali", (_n, estado) => {
    funil(estado);
    abrir("/obrigado");
    expect(screen.queryByTestId("oferta-diario")).toBeNull();
    expect(botoes()).toHaveLength(2);
  });

  it("cada cartão mostra o produto por dentro: imagem com medidas, descrição e carregada só quando é precisa", () => {
    abrir("/obrigado");
    const imagens = [...screen.getByTestId("ofertas-obrigado").querySelectorAll("img")];
    expect(imagens.map((i) => i.closest("[data-testid]")!.getAttribute("data-testid"))).toEqual([
      "oferta-diario",
      "oferta-materiais",
      "oferta-clientes",
    ]);
    expect(new Set(imagens.map((i) => i.src)).size).toBe(3);
    for (const i of imagens) {
      expect(i).toHaveAttribute("loading", "lazy");
      expect([i.getAttribute("width"), i.getAttribute("height")]).toEqual(["720", "540"]);
      expect(i.alt.length).toBeGreaterThan(40);
      expect(i.alt).not.toMatch(/^obrigado\./);
    }
  });

  it("abrir o pagamento do Diário regista a escolha, para não se repetir", () => {
    abrir("/obrigado");
    const a = screen.getByTestId("oferta-diario").querySelector("a")!;
    a.addEventListener("click", (e) => e.preventDefault());
    fireEvent.click(a);
    expect(lerFunil()).toEqual({ upsell: "comprar" });
  });

  it("sem links de compra e sem Diário para mostrar, a secção desaparece", () => {
    URL_COMPRA_EXTRA.materiais = "";
    URL_COMPRA_EXTRA.clientes = "";
    funil({ upsell: "recusar" });
    abrir("/obrigado");
    expect(screen.queryByTestId("ofertas-obrigado")).toBeNull();
  });
});
