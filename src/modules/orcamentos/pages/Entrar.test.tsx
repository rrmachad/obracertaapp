import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const verifyOtp = vi.fn();
const signInWithPassword = vi.fn();
vi.mock("../lib/supabase", () => ({
  supabase: {
    auth: {
      verifyOtp: (a: unknown) => verifyOtp(a),
      signInWithPassword: (a: unknown) => signInWithPassword(a),
    },
  },
}));

import Entrar from "./Entrar";

const renderizar = (url = "/entrar") =>
  render(
    <MemoryRouter initialEntries={[url]}>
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
    signInWithPassword.mockReset();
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

  it("«Já tenho um código» vai ao passo do código sem pedir um novo", async () => {
    verifyOtp.mockResolvedValue({ error: null });
    renderizar();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "Ana@Exemplo.pt" } });
    fireEvent.click(screen.getByRole("button", { name: "Já tenho um código" }));
    const campo = await screen.findByLabelText("Código de 6 dígitos");
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByText(/que recebeu por email em ana@exemplo\.pt/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reenviar código" })).toBeEnabled();
    fireEvent.change(campo, { target: { value: "654321" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() => expect(screen.getByText("inicio")).toBeInTheDocument());
    expect(verifyOtp).toHaveBeenCalledWith({ email: "ana@exemplo.pt", token: "654321", type: "email" });
  });

  it("«Já tenho um código» também valida o email", async () => {
    renderizar();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "abc" } });
    fireEvent.click(screen.getByRole("button", { name: "Já tenho um código" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Introduza um email válido.");
    expect(screen.queryByLabelText("Código de 6 dígitos")).not.toBeInTheDocument();
  });

  it("o link do email (?email=…&codigo=1) abre logo o passo do código sem pedir outro", async () => {
    renderizar("/entrar?email=ps%40fablar.pt&codigo=1");
    expect(await screen.findByLabelText("Código de 6 dígitos")).toBeInTheDocument();
    expect(screen.getByText(/ps@fablar\.pt/)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Reenviar código" }));
    await waitFor(() =>
      expect(fetch).toHaveBeenCalledWith(
        "/api/orcamentos/acesso/codigo",
        expect.objectContaining({ body: JSON.stringify({ email: "ps@fablar.pt" }) }),
      ),
    );
  });

  it("?email= sem codigo=1 só preenche o email", async () => {
    renderizar("/entrar?email=ps%40fablar.pt");
    expect(screen.getByLabelText("Email")).toHaveValue("ps@fablar.pt");
    expect(screen.queryByLabelText("Código de 6 dígitos")).not.toBeInTheDocument();
  });

  it("mostra as três formas de entrar, por esta ordem", () => {
    renderizar();
    const nomes = screen.getAllByRole("button").map((b) => b.textContent);
    const i = (n: string) => nomes.indexOf(n);
    expect(i("Entrar com e-mail e senha")).toBeGreaterThanOrEqual(0);
    expect(i("Entrar com e-mail e senha")).toBeLessThan(i("Receber link de acesso"));
    expect(i("Receber link de acesso")).toBeLessThan(i("Receber código"));
    expect(i("Já tenho um código")).toBeGreaterThan(i("Receber código"));
  });

  it("entra com e-mail e senha", async () => {
    signInWithPassword.mockResolvedValue({ error: null });
    renderizar();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "Ana@Exemplo.pt" } });
    fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "segredo123" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar com e-mail e senha" }));
    await waitFor(() => expect(screen.getByText("inicio")).toBeInTheDocument());
    expect(signInWithPassword).toHaveBeenCalledWith({ email: "ana@exemplo.pt", password: "segredo123" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("senha errada mostra erro e sugere o link", async () => {
    signInWithPassword.mockResolvedValue({ error: { message: "Invalid login credentials" } });
    renderizar();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ana@exemplo.pt" } });
    fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "errada123" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar com e-mail e senha" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("E-mail ou senha errados");
  });

  it("sem senha escrita não tenta entrar", async () => {
    renderizar();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ana@exemplo.pt" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar com e-mail e senha" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Escreva a sua senha");
    expect(signInWithPassword).not.toHaveBeenCalled();
  });

  it("«Receber link de acesso» pede o link e mostra o aviso com «Reenviar link»", async () => {
    renderizar();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "Ana@Exemplo.pt" } });
    fireEvent.click(screen.getByRole("button", { name: "Receber link de acesso" }));
    expect(await screen.findByText(/botão «Entrar na app»/)).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith(
      "/api/orcamentos/acesso/enviar-link",
      expect.objectContaining({ body: JSON.stringify({ email: "ana@exemplo.pt" }) }),
    );
    expect(screen.getByRole("button", { name: /Reenviar link \(30 s\)/ })).toBeDisabled();
  });

  it("«Esqueci a senha» envia o link de acesso", async () => {
    renderizar();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ana@exemplo.pt" } });
    fireEvent.click(screen.getByRole("button", { name: "Esqueci a senha" }));
    expect(await screen.findByText(/criar uma senha nova no Perfil/)).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith("/api/orcamentos/acesso/enviar-link", expect.anything());
  });

  it("limite de pedidos mostra mensagem própria", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 429 })));
    renderizar();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ana@exemplo.pt" } });
    fireEvent.click(screen.getByRole("button", { name: "Receber código" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("demasiados códigos");
  });
});
