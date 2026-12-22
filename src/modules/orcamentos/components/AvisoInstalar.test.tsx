import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

let metadados: Record<string, unknown> = {};
const updateUser = vi.fn();
vi.mock("../lib/supabase", () => ({
  supabase: {
    auth: {
      getUser: () => Promise.resolve({ data: { user: { id: "u1", user_metadata: metadados } } }),
      updateUser: (a: unknown) => updateUser(a),
    },
  },
}));

import { AvisoInstalar, useAvisoInstalar } from "./AvisoInstalar";

const UA = {
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36",
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile/15E148 Safari/604.1",
  desktop: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
};
function usarUA(ua: string) {
  Object.defineProperty(navigator, "userAgent", { value: ua, configurable: true });
}

const Teste = () => {
  const { aviso, tentar } = useAvisoInstalar();
  return (
    <>
      <button onClick={() => void tentar()}>pdf</button>
      {aviso}
    </>
  );
};

describe("AvisoInstalar", () => {
  beforeEach(() => {
    metadados = {};
    localStorage.clear();
    updateUser.mockReset().mockResolvedValue({ error: null });
  });

  it("iPhone sem senha: pede a senha antes dos passos", () => {
    render(<AvisoInstalar plataforma="iphone" temSenha={false} aoFechar={() => {}} />);
    expect(screen.getByText(/Antes de instalar, crie uma senha/)).toBeInTheDocument();
    expect(screen.queryByTestId("passos-iphone")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Criar senha" }));
    expect(screen.getByLabelText("Senha nova")).toBeInTheDocument();
  });

  it("iPhone com senha: mostra os 2 passos com o ícone Partilhar", () => {
    render(<AvisoInstalar plataforma="iphone" temSenha aoFechar={() => {}} />);
    expect(screen.getByTestId("passos-iphone")).toHaveTextContent("Adicionar ao ecrã principal");
    expect(screen.getByRole("img", { name: "Partilhar" })).toBeInTheDocument();
  });

  it("Instagram/Facebook: pede para abrir no navegador e copia o link", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<AvisoInstalar plataforma="inapp" temSenha aoFechar={() => {}} />);
    expect(screen.getByText(/Abrir no navegador/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Copiar link" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Link copiado");
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/orcamentos/`);
  });

  it("Android sem pedido nativo: explica o menu do Chrome", () => {
    render(<AvisoInstalar plataforma="android" temSenha aoFechar={() => {}} />);
    expect(screen.getByText(/Toque nos ⋮ do Chrome/)).toBeInTheDocument();
  });

  it("depois do PDF: aparece no telemóvel, «Agora não» guarda 3 dias e no máximo 2 vezes", async () => {
    usarUA(UA.android);
    render(<Teste />);
    fireEvent.click(screen.getByText("pdf"));
    expect(await screen.findByText("Tenha a Obra Certa à mão")).toBeInTheDocument();
    expect(updateUser).toHaveBeenCalledWith({ data: { aviso_instalar: { vezes: 1, adiadoAte: null } } });
    fireEvent.click(screen.getByRole("button", { name: "Agora não" }));
    expect(screen.queryByText("Tenha a Obra Certa à mão")).toBeNull();
    const guardado = JSON.parse(localStorage.getItem("orcamentos_aviso_instalar")!);
    expect(guardado.vezes).toBe(1);
    expect(guardado.adiadoAte).toBeGreaterThan(Date.now() + 2.9 * 24 * 3600 * 1000);

    // Dentro dos 3 dias não volta.
    await act(async () => fireEvent.click(screen.getByText("pdf")));
    expect(screen.queryByText("Tenha a Obra Certa à mão")).toBeNull();
  });

  it("não aparece no computador nem se o perfil já o mostrou 2 vezes", async () => {
    usarUA(UA.desktop);
    const { unmount } = render(<Teste />);
    await act(async () => fireEvent.click(screen.getByText("pdf")));
    expect(screen.queryByText("Tenha a Obra Certa à mão")).toBeNull();
    unmount();

    usarUA(UA.iphone);
    metadados = { aviso_instalar: { vezes: 2, adiadoAte: null } };
    render(<Teste />);
    await act(async () => fireEvent.click(screen.getByText("pdf")));
    await waitFor(() => expect(screen.queryByText("Tenha a Obra Certa à mão")).toBeNull());
  });
});
