import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ResumoOrcamento } from "../lib/dados";

const haDias = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
let lista: ResumoOrcamento[] = [];
vi.mock("../lib/dados", async (orig) => {
  const real = await orig<typeof import("../lib/dados")>();
  return {
    ...real,
    listarOrcamentos: () => Promise.resolve(lista),
    obterPerfil: () => Promise.resolve({ ...real.PERFIL_VAZIO, empresa_nome: "Paulo Matos" }),
  };
});

let extras = new Set<string>();
const linkDoExtra = vi.fn((_c: string) => Promise.resolve<string | null>("https://exemplo.test/kit.pdf"));
vi.mock("../lib/extras", async (orig) => {
  const real = await orig<typeof import("../lib/extras")>();
  return {
    ...real,
    listarExtras: () => Promise.resolve(extras),
    linkDoExtra: (c: string) => linkDoExtra(c),
    emailDaConta: () => Promise.resolve("paulo@exemplo.pt"),
  };
});
import { URL_COMPRA_EXTRA } from "../lib/extras";

import Lista from "./Lista";

const base = { total: 664.2, created_at: haDias(10), valido_ate: "2099-01-01" };

beforeEach(() => {
  localStorage.clear();
  extras = new Set();
  linkDoExtra.mockClear();
  URL_COMPRA_EXTRA.clientes = "";
  lista = [
    { ...base, id: "a", numero: 1, cliente_nome: "Ana Silva", estado: "enviado", enviado_em: haDias(4), cliente_telefone: "912345678" },
    { ...base, id: "b", numero: 2, cliente_nome: "Rui", estado: "enviado", enviado_em: haDias(1), cliente_telefone: "" },
    { ...base, id: "c", numero: 3, cliente_nome: "Sem tel", estado: "enviado", enviado_em: haDias(6), cliente_telefone: "" },
    { ...base, id: "d", numero: 4, cliente_nome: "Aprovado", estado: "aprovado", enviado_em: haDias(20) },
  ];
});

const montar = () =>
  render(
    <MemoryRouter>
      <Lista />
    </MemoryRouter>,
  );

describe("Lista · seguimento dos sem resposta", () => {
  it("mostra os enviados há 3+ dias, com lembrete pronto no WhatsApp", async () => {
    montar();
    expect(await screen.findByText("Sem resposta (2)")).toBeInTheDocument();
    const lembrar = screen.getByRole("link", { name: "Lembrar" });
    const href = decodeURIComponent(lembrar.getAttribute("href")!);
    expect(href).toContain("https://wa.me/351912345678");
    expect(href).toContain("Olá Ana,");
    expect(href).toContain("lembrete do orçamento n.º 1");
    expect(href).toContain("Paulo Matos");
    // Sem telefone: vai para as mensagens desse orçamento
    expect(screen.getByRole("link", { name: "Mensagem" }).getAttribute("href")).toBe("/mensagens?o=c");
  });

  it("o número de dias é editável e fica guardado", async () => {
    montar();
    await screen.findByText("Sem resposta (2)");
    fireEvent.change(screen.getByLabelText("Dias sem resposta até lembrar"), { target: { value: "5" } });
    expect(screen.getByText("Sem resposta (1)")).toBeInTheDocument();
    expect(localStorage.getItem("oc.seguimentoDias")).toBe("5");
  });

  it("sem orçamentos enviados não mostra a secção", async () => {
    lista = [{ ...base, id: "x", numero: 9, cliente_nome: "X", estado: "rascunho" }];
    montar();
    await screen.findByText("X");
    expect(screen.queryByTestId("seguimento")).toBeNull();
  });
});

describe("Lista · extras do checkout", () => {
  it("sem extras: não mostra o bloco", async () => {
    montar();
    await screen.findAllByText("Ana Silva");
    expect(screen.queryByTestId("extras")).toBeNull();
  });

  it("com o Kit Clientes Diretos: mostra o bloco e pede o link do PDF ao descarregar", async () => {
    extras = new Set(["clientes"]);
    const assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign });
    montar();
    const bloco = await screen.findByTestId("extra-clientes");
    expect(bloco.textContent).toContain("Kit Clientes Diretos");
    fireEvent.click(screen.getByRole("button", { name: "Descarregar" }));
    await vi.waitFor(() => expect(assign).toHaveBeenCalledWith("https://exemplo.test/kit.pdf"));
    expect(linkDoExtra).toHaveBeenCalledWith("clientes");
    vi.unstubAllGlobals();
  });

  it("link falhou (sem direito ou sem ficheiro): mostra o erro", async () => {
    extras = new Set(["clientes"]);
    linkDoExtra.mockResolvedValueOnce(null);
    montar();
    fireEvent.click(await screen.findByRole("button", { name: "Descarregar" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
  });

  it("sem o kit e sem link de compra: o bloco não aparece", async () => {
    extras = new Set(["materiais"]);
    montar();
    await screen.findAllByText("Ana Silva");
    expect(screen.queryByTestId("extra-clientes")).toBeNull();
  });

  it("sem o kit, com link de compra: cadeado, preço e checkout com o email da conta; depois, a aguardar", async () => {
    URL_COMPRA_EXTRA.clientes = "https://pay.hotmart.com/TESTE?off=abc";
    montar();
    const botao = await screen.findByTestId("desbloquear-clientes");
    expect(botao.textContent).toMatch(/Desbloquear · 5,90\s€/);
    await vi.waitFor(() => expect(botao.getAttribute("href")).toContain("email=paulo%40exemplo.pt"));
    expect(botao.getAttribute("href")).toContain("off=abc");
    expect(botao).toHaveAttribute("target", "_blank");
    expect(screen.getByTestId("extra-clientes").textContent).toContain("🔒");
    fireEvent.click(botao);
    expect(await screen.findByTestId("aguardar-clientes")).toBeTruthy();
    expect(localStorage.getItem("oc.compraPendente.clientes")).not.toBeNull();
  });

  it("compra pendente e o direito chega: o cadeado sai e o aviso de espera desaparece", async () => {
    URL_COMPRA_EXTRA.clientes = "https://pay.hotmart.com/TESTE";
    localStorage.setItem("oc.compraPendente.clientes", String(Date.now()));
    montar();
    expect(await screen.findByTestId("aguardar-clientes")).toBeTruthy();
    extras = new Set(["clientes"]);
    fireEvent.focus(window);
    expect(await screen.findByRole("button", { name: "Descarregar" })).toBeTruthy();
    expect(screen.queryByTestId("aguardar-clientes")).toBeNull();
    expect(localStorage.getItem("oc.compraPendente.clientes")).toBeNull();
  });

  it("Calculadora: com ela, «Abrir» leva a /materiais; sem ela e com link, cadeado e «Desbloquear · 7,90 €»", async () => {
    URL_COMPRA_EXTRA.clientes = "";
    URL_COMPRA_EXTRA.materiais = "https://pay.hotmart.com/TESTE00000";
    montar();
    const fechada = await screen.findByTestId("extra-materiais");
    expect(fechada.textContent).toContain("🔒");
    expect((await within(fechada).findByTestId("desbloquear-materiais")).textContent).toMatch(/7,90/);
    expect(screen.queryByTestId("extra-clientes")).toBeNull();
    URL_COMPRA_EXTRA.materiais = "";
  });

  it("Calculadora comprada: «Abrir» leva a /materiais", async () => {
    extras = new Set(["materiais"]);
    montar();
    const aberta = await screen.findByTestId("extra-materiais");
    expect(within(aberta).getByRole("link", { name: "Abrir" })).toHaveAttribute("href", "/materiais");
  });
});
