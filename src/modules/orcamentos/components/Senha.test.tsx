import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

let metadados: Record<string, unknown> = {};
const updateUser = vi.fn();
const signOut = vi.fn();
vi.mock("../lib/supabase", () => ({
  supabase: {
    auth: {
      getUser: () => Promise.resolve({ data: { user: { id: "u1", user_metadata: metadados } } }),
      updateUser: (a: unknown) => updateUser(a),
      signOut: () => signOut(),
    },
  },
}));

import { CartaoSenha, ContaSessao } from "./Senha";

describe("CartaoSenha", () => {
  beforeEach(() => {
    metadados = {};
    localStorage.clear();
    updateUser.mockReset().mockResolvedValue({ error: null });
  });

  it("aparece na primeira entrada e cria a senha com pelo menos 8 caracteres", async () => {
    render(<CartaoSenha />);
    expect(await screen.findByText(/Quer criar uma senha/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Criar senha" }));
    fireEvent.change(screen.getByLabelText("Senha nova"), { target: { value: "curta" } });
    fireEvent.change(screen.getByLabelText("Repita a senha"), { target: { value: "curta" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar senha" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("pelo menos 8 caracteres");
    expect(updateUser).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Senha nova"), { target: { value: "boa-senha-1" } });
    fireEvent.change(screen.getByLabelText("Repita a senha"), { target: { value: "outra-senha" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar senha" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("não são iguais");

    fireEvent.change(screen.getByLabelText("Repita a senha"), { target: { value: "boa-senha-1" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar senha" }));
    expect(await screen.findByText(/Senha guardada/)).toBeInTheDocument();
    expect(updateUser).toHaveBeenCalledWith({ password: "boa-senha-1", data: { tem_senha: true } });
  });

  it("«Agora não» esconde e lembra a escolha", async () => {
    const { unmount } = render(<CartaoSenha />);
    fireEvent.click(await screen.findByRole("button", { name: "Agora não" }));
    expect(screen.queryByText(/Quer criar uma senha/)).not.toBeInTheDocument();
    expect(updateUser).toHaveBeenCalledWith({ data: { senha_pergunta: "nao" } });
    unmount();
    render(<CartaoSenha />);
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByText(/Quer criar uma senha/)).not.toBeInTheDocument();
  });

  it("não aparece a quem já tem senha ou já disse que não", async () => {
    metadados = { tem_senha: true };
    const a = render(<CartaoSenha />);
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByTestId("cartao-senha")).not.toBeInTheDocument();
    a.unmount();
    metadados = { senha_pergunta: "nao" };
    render(<CartaoSenha />);
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByTestId("cartao-senha")).not.toBeInTheDocument();
  });

  it("erro de reautenticação mostra mensagem clara", async () => {
    updateUser.mockResolvedValue({ error: { code: "reauthentication_needed", message: "Reauthentication required" } });
    render(<CartaoSenha />);
    fireEvent.click(await screen.findByRole("button", { name: "Criar senha" }));
    fireEvent.change(screen.getByLabelText("Senha nova"), { target: { value: "boa-senha-1" } });
    fireEvent.change(screen.getByLabelText("Repita a senha"), { target: { value: "boa-senha-1" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar senha" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("saia e volte a entrar");
  });
});

describe("ContaSessao (Perfil)", () => {
  beforeEach(() => {
    signOut.mockReset().mockResolvedValue({});
    updateUser.mockReset().mockResolvedValue({ error: null });
  });

  it("«Alterar senha» para quem já tem senha, e «Sair» leva ao ecrã de entrar", async () => {
    metadados = { tem_senha: true };
    render(
      <MemoryRouter initialEntries={["/perfil"]}>
        <Routes>
          <Route path="/perfil" element={<ContaSessao />} />
          <Route path="/entrar" element={<p>ecra entrar</p>} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(await screen.findByRole("button", { name: "Alterar senha" }));
    fireEvent.change(screen.getByLabelText("Senha nova"), { target: { value: "nova-senha-9" } });
    fireEvent.change(screen.getByLabelText("Repita a senha"), { target: { value: "nova-senha-9" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar senha" }));
    expect(await screen.findByText(/Senha guardada/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Sair desta conta" }));
    await waitFor(() => expect(screen.getByText("ecra entrar")).toBeInTheDocument());
    expect(signOut).toHaveBeenCalled();
  });
});
