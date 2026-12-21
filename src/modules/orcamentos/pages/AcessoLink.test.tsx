import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const setSession = vi.fn();
vi.mock("../lib/supabase", () => ({ supabase: { auth: { setSession: (a: unknown) => setSession(a) } } }));

import AcessoLink from "./AcessoLink";

const TOKEN = "A".repeat(43);
const renderizar = (url = `/acesso?t=${TOKEN}`) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/acesso" element={<AcessoLink />} />
        <Route path="/" element={<p>inicio</p>} />
        <Route path="/entrar" element={<p>entrar</p>} />
      </Routes>
    </MemoryRouter>,
  );

const resposta = (status: number, corpo: unknown) => new Response(JSON.stringify(corpo), { status });

describe("AcessoLink", () => {
  beforeEach(() => {
    setSession.mockReset().mockResolvedValue({ error: null });
    localStorage.clear();
  });

  it("abrir a página não faz pedido nenhum: só mostra o botão Entrar", () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    renderizar();
    expect(screen.getByRole("heading", { name: "Olá, toque para entrar" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();
    expect(f).not.toHaveBeenCalled();
  });

  it("tocar em Entrar troca o token pela sessão e abre a app", async () => {
    const sessao = { access_token: "at", refresh_token: "rt" };
    const f = vi.fn().mockResolvedValue(resposta(200, { ok: true, sessao }));
    vi.stubGlobal("fetch", f);
    renderizar();
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
    await waitFor(() => expect(screen.getByText("inicio")).toBeInTheDocument());
    expect(f).toHaveBeenCalledWith("/api/orcamentos/acesso/link", expect.objectContaining({ method: "POST", body: JSON.stringify({ token: TOKEN }) }));
    expect(setSession).toHaveBeenCalledWith(sessao);
  });

  it("link expirado: mensagem amigável e «Reenviar link» com o email", async () => {
    localStorage.setItem("orcamentos_ultimo_email", "ana@exemplo.pt");
    const f = vi
      .fn()
      .mockResolvedValueOnce(resposta(401, { ok: false, erro: "link_expirado" }))
      .mockResolvedValueOnce(resposta(200, { ok: true }));
    vi.stubGlobal("fetch", f);
    renderizar();
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByText(/Este link expirou/)).toBeInTheDocument();
    expect(screen.getByLabelText("Email da compra")).toHaveValue("ana@exemplo.pt");
    fireEvent.click(screen.getByRole("button", { name: "Reenviar link" }));
    expect(await screen.findByText(/recebe um link novo em ana@exemplo.pt/)).toBeInTheDocument();
    expect(f).toHaveBeenLastCalledWith(
      "/api/orcamentos/acesso/enviar-link",
      expect.objectContaining({ body: JSON.stringify({ email: "ana@exemplo.pt" }) }),
    );
    expect(setSession).not.toHaveBeenCalled();
  });

  it("link inválido: mensagem e «Reenviar link»", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(resposta(401, { ok: false, erro: "link_invalido" })));
    renderizar();
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByText(/já não é válido/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reenviar link" })).toBeInTheDocument();
  });

  it("sem token no endereço: pede logo um link novo", () => {
    vi.stubGlobal("fetch", vi.fn());
    renderizar("/acesso");
    expect(screen.getByText(/link está incompleto/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reenviar link" })).toBeInTheDocument();
  });

  it("falha de rede: deixa tentar de novo com o mesmo link", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    renderizar();
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível entrar");
    expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();
  });
});
