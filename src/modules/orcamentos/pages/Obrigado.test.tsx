import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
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
