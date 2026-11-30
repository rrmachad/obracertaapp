import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const verifyOtp = vi.fn();
vi.mock("../lib/supabase", () => ({ supabase: { auth: { verifyOtp: (a: unknown) => verifyOtp(a) } } }));

import Entrar from "./Entrar";

const renderizar = () =>
  render(
    <MemoryRouter initialEntries={["/entrar"]}>
      <Routes>
        <Route path="/entrar" element={<Entrar />} />
        <Route path="/" element={<p>inicio</p>} />
      </Routes>
    </MemoryRouter>,
  );

async function irParaCodigo() {
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "Ana@Exemplo.pt" } });
  fireEvent.click(screen.getByRole("button", { name: "Receber código" }));
  return screen.findByLabelText("Código de 6 dígitos");
}

describe("Entrar", () => {
  beforeEach(() => {
    verifyOtp.mockReset();
    localStorage.clear();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 })));
  });

  it("valida o email antes de pedir o código", async () => {
    renderizar();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "abc" } });
    fireEvent.click(screen.getByRole("button", { name: "Receber código" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Introduza um email válido.");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("pede o código e mostra o campo com os atributos certos para o iPhone", async () => {
    renderizar();
    const campo = await irParaCodigo();
    expect(fetch).toHaveBeenCalledWith(
      "/api/orcamentos/acesso/codigo",
      expect.objectContaining({ body: JSON.stringify({ email: "ana@exemplo.pt" }) }),
    );
    expect(campo).toHaveAttribute("inputmode", "numeric");
    expect(campo).toHaveAttribute("autocomplete", "one-time-code");
    expect(screen.getByRole("button", { name: /Reenviar código \(30 s\)/ })).toBeDisabled();
  });

  it("exige 6 dígitos e só aceita números", async () => {
    renderizar();
    const campo = await irParaCodigo();
    fireEvent.change(campo, { target: { value: "12a34" } });
    expect(campo).toHaveValue("1234");
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Introduza os 6 dígitos do código.");
    expect(verifyOtp).not.toHaveBeenCalled();
  });

  it("código certo entra e vai para o início", async () => {
    verifyOtp.mockResolvedValue({ error: null });
    renderizar();
    const campo = await irParaCodigo();
    fireEvent.change(campo, { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() => expect(screen.getByText("inicio")).toBeInTheDocument());
    expect(verifyOtp).toHaveBeenCalledWith({ email: "ana@exemplo.pt", token: "123456", type: "email" });
  });

  it("código errado mostra erro em português", async () => {
    verifyOtp.mockResolvedValue({ error: { message: "Token has expired or is invalid" } });
    renderizar();
    const campo = await irParaCodigo();
    fireEvent.change(campo, { target: { value: "000000" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Código inválido ou expirado");
  });

  it("limite de pedidos mostra mensagem própria", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 429 })));
    renderizar();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ana@exemplo.pt" } });
    fireEvent.click(screen.getByRole("button", { name: "Receber código" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("demasiados códigos");
  });
});
