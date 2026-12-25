import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Os quatro tipos de conta: só o Orçamentos por Voz, só a Calculadora, só o Kit, e tudo.
let direitos = new Set<string>();
const estado = () =>
  direitos.has("orcamento_voz")
    ? "ok"
    : direitos.has("materiais") || direitos.has("clientes") || direitos.has("diario_obra")
      ? "extras"
      : "sem_acesso";
vi.mock("./lib/acesso", async (original) => ({
  ...(await original<typeof import("./lib/acesso")>()),
  obterEstadoAcesso: async () => estado(),
  obterDireitos: async () => {
    const e = estado();
    return e === "sem_acesso" ? { estado: e } : { estado: e, direitos: { orcamento: e === "ok", diario: direitos.has("diario_obra") ? "completo" : null } };
  },
}));
const linkDoExtra = vi.fn((_c: string) => Promise.resolve("https://storage.test/kit.pdf"));
vi.mock("./lib/extras", async (original) => ({
  ...(await original<typeof import("./lib/extras")>()),
  listarExtras: () => Promise.resolve(new Set([...direitos].filter((d) => d !== "orcamento_voz"))),
  emailDaConta: () => Promise.resolve("paulo@exemplo.pt"),
  linkDoExtra: (c: string) => linkDoExtra(c),
}));
vi.mock("./lib/supabase", () => ({ supabase: { auth: { signOut: vi.fn(() => Promise.resolve()) } } }));

import ModuloRoute from "./ModuloRoute";
import Materiais from "./pages/Materiais";

const abrir = (caminho: string) =>
  render(
    <MemoryRouter initialEntries={[caminho]}>
      <Routes>
        <Route
          element={
            <ModuloRoute>
              <Outlet />
            </ModuloRoute>
          }
        >
          <Route index element={<p>lista de orçamentos</p>} />
          <Route path="o/:id" element={<p>editor de orçamento</p>} />
          <Route path="materiais" element={<Materiais />} />
          <Route path="obras" element={<p>lista de obras</p>} />
          <Route path="obras/:id" element={<p>obra aberta</p>} />
        </Route>
        <Route path="/entrar" element={<p>pagina entrar</p>} />
      </Routes>
    </MemoryRouter>,
  );

beforeEach(() => {
  localStorage.clear();
  linkDoExtra.mockClear();
});

describe("contas por tipo de direito", () => {
  it("só o Orçamentos por Voz: abre os orçamentos", async () => {
    direitos = new Set(["orcamento_voz"]);
    abrir("/");
    expect(await screen.findByText("lista de orçamentos")).toBeInTheDocument();
  });

  it("só a Calculadora: abre /materiais e usa a calculadora", async () => {
    direitos = new Set(["materiais"]);
    abrir("/materiais");
    expect(await screen.findByLabelText("Que trabalho vai fazer?")).toBeInTheDocument();
    expect(screen.queryByTestId("materiais-sem-acesso")).toBeNull();
  });

  it("só a Calculadora: a lista e o editor ficam fechados, com frase honesta (não «compra não confirmada»)", async () => {
    direitos = new Set(["materiais"]);
    abrir("/o/123");
    const ecra = await screen.findByTestId("so-extras");
    expect(screen.queryByText("editor de orçamento")).toBeNull();
    await within(ecra).findByText("A sua conta tem a Calculadora de Materiais.");
    expect(ecra.textContent).toContain("Os orçamentos por voz fazem parte do Orçamentos por Voz");
    expect(ecra.textContent).not.toContain("Não encontrámos uma compra confirmada");
    expect(within(ecra).getByRole("link", { name: "Comprar o Orçamentos por Voz" }).getAttribute("href")).toContain("pay.hotmart.com");
    const calc = await within(ecra).findByTestId("extra-materiais");
    expect(within(calc).getByRole("link", { name: "Abrir" })).toHaveAttribute("href", "/materiais");
  });

  it("só o Kit: vê o Kit em «Os seus extras» e descarrega; a Calculadora fica fechada com «Desbloquear»", async () => {
    direitos = new Set(["clientes"]);
    const { unmount } = abrir("/");
    const ecra = await screen.findByTestId("so-extras");
    await within(ecra).findByText("A sua conta tem o Kit Clientes Diretos.");
    expect(within(ecra).getByText("Os seus extras")).toBeInTheDocument();
    fireEvent.click(await within(ecra).findByRole("button", { name: "Descarregar" }));
    await vi.waitFor(() => expect(linkDoExtra).toHaveBeenCalledWith("clientes"));
    unmount();
    abrir("/materiais");
    expect(await screen.findByTestId("materiais-sem-acesso")).toBeInTheDocument();
  });

  it("tudo: abre os orçamentos e a Calculadora", async () => {
    direitos = new Set(["orcamento_voz", "materiais", "clientes"]);
    const { unmount } = abrir("/");
    expect(await screen.findByText("lista de orçamentos")).toBeInTheDocument();
    unmount();
    abrir("/materiais");
    expect(await screen.findByLabelText("Que trabalho vai fazer?")).toBeInTheDocument();
  });

  it("só o Diário de Obra (app reembolsada): abre as obras, mas os orçamentos ficam fechados", async () => {
    direitos = new Set(["diario_obra"]);
    const { unmount } = abrir("/obras");
    expect(await screen.findByText("lista de obras")).toBeInTheDocument();
    unmount();
    const r2 = abrir("/obras/abc");
    expect(await screen.findByText("obra aberta")).toBeInTheDocument();
    r2.unmount();
    abrir("/");
    const ecra = await screen.findByTestId("so-extras");
    expect(screen.queryByText("lista de orçamentos")).toBeNull();
    await within(ecra).findByText("A sua conta tem o Diário de Obra.");
    expect(within(ecra).getByRole("link", { name: "Abrir as minhas obras" })).toHaveAttribute("href", "/obras");
  });

  it("sem nenhum direito: continua «Esta conta ainda não tem acesso»", async () => {
    direitos = new Set();
    abrir("/materiais");
    expect(await screen.findByText("Esta conta ainda não tem acesso")).toBeInTheDocument();
    expect(screen.queryByLabelText("Que trabalho vai fazer?")).toBeNull();
  });
});
