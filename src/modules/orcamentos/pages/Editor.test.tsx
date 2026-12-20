import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Orcamento, Servico } from "../lib/dados";
import Editor from "./Editor";

const catalogo: Servico[] = [
  {
    id: "s1",
    chave: "reboco_interior",
    nome: "Reboco interior",
    sinonimos: ["emboço"],
    categoria: "Alvenaria e rebocos",
    unidade_padrao: "m²",
    lancamento: true,
    ordem: 1,
    nota: null,
    preco_minimo_deslocacao: null,
    precos: {
      preco_min: 9.5,
      preco_justo: 13.5,
      preco_premium: 15,
      fonte: { n: 6, sites: [{ nome: "zaask.pt", url: "https://www.zaask.pt/quanto-custa/reboco" }], data: "2026-11-30", confianca: "media" },
    },
  },
  {
    id: "s2",
    chave: "ponto_agua",
    nome: "Ponto de água",
    sinonimos: [],
    categoria: "Canalização",
    unidade_padrao: "un",
    lancamento: true,
    ordem: 2,
    nota: null,
    preco_minimo_deslocacao: null,
    precos: null,
  },
];

const guardar = vi.fn();
const guardarPerfil = vi.fn(async (_p: unknown) => {});
let nomePerfil = "João Obras";

vi.mock("../lib/dados", async (original) => {
  const real = await original<typeof import("../lib/dados")>();
  return {
    ...real,
    carregarCatalogo: () => Promise.resolve(catalogo),
    obterPerfil: () => Promise.resolve({ ...real.PERFIL_VAZIO, empresa_nome: nomePerfil }),
    guardarPerfil: (p: unknown) => guardarPerfil(p),
    nomeDaConta: () => Promise.resolve("Rui Conta"),
    guardarOrcamento: (o: Orcamento) => guardar(o),
    mudarEstado: () => Promise.resolve(),
  };
});
vi.mock("../pdf/orcamentoPdf", () => ({
  carregarImagem: () => Promise.resolve(null),
  gerarPdfOrcamento: () => Promise.resolve(new Blob(["%PDF"], { type: "application/pdf" })),
}));

const semEspacos = (s: string | null | undefined) => (s ?? "").replace(/[\u00a0\u202f]/g, " ");

const abrir = () =>
  render(
    <MemoryRouter initialEntries={["/o/novo"]}>
      <Routes>
        <Route path="/o/:id" element={<Editor />} />
      </Routes>
    </MemoryRouter>,
  );

describe("Editor de orçamento", () => {
  beforeEach(() => {
    guardar.mockReset();
    guardarPerfil.mockClear();
    nomePerfil = "João Obras";
  });

  it("sem nome no perfil, pede-o (sugerindo o da conta) antes do primeiro PDF e grava-o", async () => {
    nomePerfil = "";
    guardar.mockImplementation(async (o: Orcamento) => ({ ...o, id: "o1", numero: 1, total: 664.2, valido_ate: "2027-01-18" }));
    abrir();
    fireEvent.click(await screen.findByRole("button", { name: "Reboco interior" }));
    fireEvent.change(screen.getByPlaceholderText("Quantidade"), { target: { value: "40" } });
    fireEvent.click(screen.getByRole("button", { name: "Gerar PDF" }));
    const campo = await screen.findByLabelText("Nome ou empresa");
    await waitFor(() => expect((campo as HTMLInputElement).value).toBe("Rui Conta"));
    expect(guardar).not.toHaveBeenCalled();
    fireEvent.change(campo, { target: { value: "Pinturas Silva" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar e gerar PDF" }));
    await waitFor(() => expect(guardar).toHaveBeenCalledTimes(1));
    expect(guardarPerfil).toHaveBeenCalledWith(expect.objectContaining({ empresa_nome: "Pinturas Silva" }));
  });

  it("faz um orçamento: serviço, quantidade, preço justo, IVA 23 % e gravar", async () => {
    guardar.mockImplementation(async (o: Orcamento) => ({ ...o, id: "o1", numero: 1, total: 664.2, valido_ate: "2027-01-18" }));
    abrir();
    fireEvent.change(await screen.findByLabelText("Nome do cliente"), { target: { value: "Maria" } });

    fireEvent.click(await screen.findByRole("button", { name: "Reboco interior" }));
    fireEvent.change(screen.getByPlaceholderText("Quantidade"), { target: { value: "40" } });

    // 40 × 13,50 = 540,00 + IVA 23 % (124,20) = 664,20
    expect(semEspacos(screen.getByTestId("total").textContent)).toBe("664,20 €");
    expect(screen.getByTestId("aviso-referencia")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: /Premium/ }));
    expect(semEspacos(screen.getByTestId("total").textContent)).toBe("738,00 €"); // 600 × 1,23

    fireEvent.click(screen.getByRole("radio", { name: "Isento" }));
    expect(semEspacos(screen.getByTestId("total").textContent)).toBe("600,00 €");
    expect(screen.getByText(/53\.º/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Gerar PDF" }));
    await waitFor(() => expect(guardar).toHaveBeenCalledTimes(1));
    const enviado = guardar.mock.calls[0][0] as Orcamento;
    expect(enviado.cliente_nome).toBe("Maria");
    expect(enviado.iva_regime).toBe("isento");
    expect(enviado.itens[0]).toMatchObject({ quantidade: 40, preco_unitario: 15, nivel_preco: "premium" });
    expect(await screen.findByText("Orçamento n.º 1 pronto")).toBeInTheDocument();
  });

  it("cada preço de referência mostra a fonte e a data, com os sites", async () => {
    abrir();
    fireEvent.click(await screen.findByRole("button", { name: "Reboco interior" }));
    const resumo = screen.getByRole("button", { name: /Fonte: 6 fontes · novembro de 2026/ });
    expect(screen.queryByRole("link", { name: "zaask.pt" })).toBeNull();
    fireEvent.click(resumo);
    expect(screen.getByText(/recolhidos em 6 fontes em Portugal, em novembro de 2026/)).toBeInTheDocument();
    expect(screen.getByText(/Confiança média/)).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "zaask.pt" });
    expect(link.getAttribute("href")).toBe("https://www.zaask.pt/quanto-custa/reboco");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  it("a 6 % com material: o que passa de 20 % paga 23 % e vai gravado", async () => {
    guardar.mockImplementation(async (o: Orcamento) => ({ ...o, id: "o1", numero: 1, total: 0, valido_ate: "2027-01-18" }));
    abrir();
    fireEvent.click(await screen.findByRole("button", { name: "Reboco interior" }));
    fireEvent.change(screen.getByPlaceholderText("Quantidade"), { target: { value: "100" } }); // 1350 €
    fireEvent.click(screen.getByRole("radio", { name: "IVA 6 %" }));
    expect(screen.queryByTestId("valor-material")).toBeNull();
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.change(screen.getByLabelText("Valor do material incluído (sem IVA)"), { target: { value: "600" } });
    // limite 270 €, excesso 330 € a 23 % (75,90) + 1020 € a 6 % (61,20) = 137,10
    expect(semEspacos(screen.getByTestId("total").textContent)).toMatch(/^1.?487,10 €$/);
    expect(screen.getByTestId("aviso-material-23").textContent).toContain("330,00");
    fireEvent.click(screen.getByRole("button", { name: "Gerar PDF" }));
    await waitFor(() => expect(guardar).toHaveBeenCalledTimes(1));
    expect((guardar.mock.calls[0][0] as Orcamento).valor_material).toBe(600);
  });

  it("serviço sem preço de referência pede o preço próprio", async () => {
    abrir();
    fireEvent.change(await screen.findByPlaceholderText(/Procurar serviço/), { target: { value: "agua" } });
    fireEvent.click(await screen.findByRole("button", { name: /Ponto de água/ }));
    expect(screen.queryByRole("radio", { name: /Justo/ })).not.toBeInTheDocument();
    expect(screen.getByText(/Sem preço de referência fiável/)).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText("Quantidade"), { target: { value: "2" } });
    fireEvent.change(screen.getByPlaceholderText("0,00"), { target: { value: "95,5" } });
    expect(semEspacos(screen.getByTestId("total").textContent)).toBe("234,93 €"); // 191 × 1,23
  });

  it("não grava sem serviços", async () => {
    abrir();
    fireEvent.click(await screen.findByRole("button", { name: "Gerar PDF" }));
    expect(screen.getByRole("alert").textContent).toMatch(/pelo menos um serviço/);
    expect(guardar).not.toHaveBeenCalled();
  });
});
