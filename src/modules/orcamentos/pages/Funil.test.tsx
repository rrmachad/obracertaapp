import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../lib/supabase", () => ({
  supabase: { auth: { getSession: () => Promise.resolve({ data: { session: null } }) } },
}));

import { destino } from "../lib/funil";
import Funil from "./Funil";

const abrir = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/upsell" element={<Funil passo="upsell" />} />
        <Route path="/downsell" element={<Funil passo="downsell" />} />
        <Route path="/obrigado" element={<p>pagina obrigado</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe("destino do funil", () => {
  it("sem escolhas mostra cada oferta; depois não as repete", () => {
    expect(destino("upsell", {})).toBeNull();
    expect(destino("downsell", {})).toBeNull();
    expect(destino("upsell", { upsell: "recusar" })).toBe("/downsell");
    expect(destino("upsell", { upsell: "recusar", downsell: "recusar" })).toBe("/obrigado");
    expect(destino("upsell", { upsell: "comprar" })).toBe("/obrigado");
    expect(destino("downsell", { upsell: "comprar" })).toBe("/obrigado");
    expect(destino("downsell", { upsell: "recusar", downsell: "comprar" })).toBe("/obrigado");
  });
});

describe("páginas /upsell e /downsell", () => {
  let href = "";
  beforeEach(() => {
    localStorage.clear();
    href = "";
    Object.defineProperty(window, "location", {
      configurable: true,
      value: {
        ...window.location,
        set href(v: string) {
          href = v;
        },
        get href() {
          return href;
        },
      },
    });
  });

  it("upsell: Diário de Obra a 29,90 €, sem sessão vai para o checkout da Hotmart (sem dados no link)", async () => {
    abrir("/upsell?transaction=HP1&email=ana%40exemplo.pt");
    expect(screen.getByRole("heading", { level: 1, name: /Quem paga o extra\?/ })).toBeInTheDocument();
    const linhas = [...screen.getByTestId("titulo").querySelectorAll("span")].map((e) => e.textContent);
    expect(linhas).toEqual(["Orçamento por escrito.", "Obra de boca.", "Quem paga o extra?"]);
    expect(screen.getByTestId("titulo").querySelector("span:last-child")!.className).toContain("text-orange-700");
    expect(document.head.querySelector('meta[name="robots"]')!.getAttribute("content")).toBe("noindex, nofollow");
    expect(screen.getAllByText("IVA incluído · pagamento único, sem mensalidade")).toHaveLength(2);
    expect(screen.getAllByText("30 dias de garantia · Cartão, MB WAY ou Multibanco")).toHaveLength(3);
    expect(screen.getAllByText("29,90 €")).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "SIM, QUERO O DIÁRIO DE OBRA" })).toHaveLength(3);
    expect(screen.getByText(/Quem esteve na obra e os equipamentos usados, no registo/)).toBeInTheDocument();
    expect(screen.getByText("O que a obra de boca lhe custa")).toBeInTheDocument();
    expect(screen.getByText("O extra que sai de graça.")).toBeInTheDocument();
    expect(screen.getAllByText(/Um extra de 50 € esquecido já custa mais/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/O extra que o cliente pediu vai nas observações/)).toBeInTheDocument();
    expect(screen.getByText("«O meu cliente é de confiança.»")).toBeInTheDocument();
    expect(screen.getByText(/Não tem de provar nada/)).toBeInTheDocument();
    expect(screen.getByText(/mesmo e-mail da compra da app/)).toBeInTheDocument();
    expect(screen.getByText(/Devolvemos os 29,90 € na totalidade/)).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("comprar-topo"));
    await waitFor(() => expect(href).toBe("https://pay.hotmart.com/R109081964S?off=bmn2zaue"));
    expect(JSON.parse(localStorage.getItem("orcamentos_funil")!)).toEqual({ upsell: "comprar" });
  });

  it("recusa → Essencial a 9,90 € → recusa → obrigado; voltar ao upsell não repete a oferta", async () => {
    const { unmount } = abrir("/upsell");
    fireEvent.click(screen.getByRole("button", { name: "Não, obrigado. Fico só com os orçamentos." }));
    expect(await screen.findByRole("heading", { level: 1, name: /Uma obra de cada vez\? Então pague só por ela/ })).toBeInTheDocument();
    expect(screen.getAllByText("9,90 €")).toHaveLength(2);
    // O que fica de fora logo por baixo do preço, e o Diário de Obra comprado dentro da app.
    expect(screen.getByTestId("fora-linha").textContent).toContain("Sem logótipo, relatório da semana, equipa nem equipamentos");
    expect(screen.getByTestId("mais-diario-obra").textContent).toContain("compra o Diário de Obra dentro da app");
    expect(screen.getByTestId("tem-lista").querySelectorAll("li")).toHaveLength(4);
    expect(screen.getByText(/Registe a obra que tem agora, dia a dia/)).toBeInTheDocument();
    expect(screen.getAllByText(/custa mais do que cinco Diários Essenciais/)).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Não, obrigado. Fico só com os orçamentos." }));
    expect(await screen.findByText("pagina obrigado")).toBeInTheDocument();
    unmount();
    abrir("/upsell");
    expect(await screen.findByText("pagina obrigado")).toBeInTheDocument();
  });

  it("downsell: compra do Essencial vai para o checkout do 9344660", async () => {
    abrir("/downsell");
    expect(screen.getAllByRole("button", { name: "SIM, QUERO O DIÁRIO ESSENCIAL" })).toHaveLength(2);
    fireEvent.click(screen.getByTestId("comprar-preco"));
    await waitFor(() => expect(href).toBe("https://pay.hotmart.com/N109082089U?off=ik9thcox"));
  });

  it.each(["upsell", "downsell"] as const)("%s: o vídeo só começa com um toque, e a compra não depende dele", async (passo) => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockRejectedValue(new Error("sem rede"));
    abrir(`/${passo}`);
    const video = screen.getByTestId("video-produto") as HTMLVideoElement;
    expect(video.getAttribute("src")).toBe(`/video/diario-${passo}-v010.mp4`);
    expect(video.getAttribute("poster")).toBe(`/video/diario-${passo}-v010-capa.jpg`);
    expect(video.getAttribute("preload")).toBe("none");
    expect(video.autoplay).toBe(false);
    expect(play).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /^Ver o vídeo/ }));
    expect(play).toHaveBeenCalledTimes(1);
    expect(video.controls).toBe(true);
    // Ficheiro em falta: fica a imagem do produto, com o preço e o botão a funcionar.
    fireEvent.error(video);
    expect(screen.queryByTestId("video-produto")).toBeNull();
    expect(screen.getByTestId("imagem-produto")).toBeInTheDocument();
    expect(screen.getAllByTestId("preco")).toHaveLength(2);
    fireEvent.click(screen.getByTestId("comprar-topo"));
    await waitFor(() => expect(href).toMatch(/^https:\/\/pay\.hotmart\.com\//));
    play.mockRestore();
  });

  it("quem comprou o Diário de Obra não vê o Essencial", async () => {
    localStorage.setItem("orcamentos_funil", JSON.stringify({ upsell: "comprar" }));
    abrir("/downsell");
    expect(await screen.findByText("pagina obrigado")).toBeInTheDocument();
  });
});
