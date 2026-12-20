import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { MENSAGENS } from "../conteudos/mensagens";
import type { Orcamento } from "../lib/dados";
import Mensagens from "./Mensagens";

const orcamento: Orcamento = {
  id: "o1",
  numero: 7,
  cliente_nome: "Maria Fonseca",
  cliente_telefone: "912 345 678",
  cliente_email: "",
  local_obra: "Ovar",
  estado: "enviado",
  validade_dias: 30,
  valido_ate: "2027-01-18",
  inclui_material: false,
  iva_regime: "23",
  observacoes: "",
  subtotal: 1000,
  iva_valor: 230,
  total: 1230,
  itens: [
    {
      servico_id: "s1",
      servico_chave: "pintura_interior",
      descricao: "Pintura interior",
      quantidade: 80,
      unidade: "m²",
      preco_unitario: 12.5,
      nivel_preco: "justo",
      preco_min_ref: 8,
      preco_justo_ref: 12.5,
      preco_premium_ref: 16,
    },
  ],
};

vi.mock("../lib/dados", async (original) => {
  const real = await original<typeof import("../lib/dados")>();
  return {
    ...real,
    obterPerfil: () => Promise.resolve({ ...real.PERFIL_VAZIO, empresa_nome: "Pinturas Silva" }),
    obterOrcamento: () => Promise.resolve(orcamento),
  };
});

const abrir = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/mensagens" element={<Mensagens />} />
      </Routes>
    </MemoryRouter>,
  );

const semEspacos = (s: string | null | undefined) => (s ?? "").replace(/[\u00a0\u202f]/g, " ");

describe("Mensagens que fecham obra", () => {
  it("o conteúdo tem as 16 mensagens", () => {
    expect(MENSAGENS.map((m) => m.n)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    expect(MENSAGENS.every((m) => m.texto.trim() && m.titulo.trim())).toBe(true);
  });

  it("sem orçamento mostra as 16, com Copiar e Enviar no WhatsApp", async () => {
    abrir("/mensagens");
    expect(await screen.findByRole("heading", { level: 1, name: "Mensagens que fecham obra" })).toBeTruthy();
    expect(screen.getAllByRole("button", { name: "Copiar" })).toHaveLength(16);
    const links = screen.getAllByRole("link", { name: "Enviar no WhatsApp" });
    expect(links).toHaveLength(16);
    expect(links[0].getAttribute("href")).toMatch(/^https:\/\/wa\.me\/\?text=/);
    await waitFor(() => expect(screen.getByTestId("texto-4").textContent).toContain("Pinturas Silva"));
  });

  it("com ?o= preenche nome, serviço, total, IVA, material, validade e o número do cliente", async () => {
    abrir("/mensagens?o=o1");
    await waitFor(() => expect(screen.getByTestId("texto-4").textContent).toContain("pintura interior"));
    const m4 = semEspacos(screen.getByTestId("texto-4").textContent);
    expect(m4).toContain("Total: 1230,00 €, IVA incluído. Material: por sua conta.");
    expect(m4).toContain("válido até 18/01/2027");
    expect(m4).toContain("Pinturas Silva");
    const m9 = semEspacos(screen.getByTestId("texto-9").textContent);
    expect(m9).toContain("Percebo, Maria");
    expect(m9).toContain("entre 8,00 € e 16,00 € por m²");
    expect(m9).toContain("12,50 € por m²");
    const link = screen.getAllByRole("link", { name: "Enviar no WhatsApp" })[0].getAttribute("href") ?? "";
    expect(link).toMatch(/^https:\/\/wa\.me\/351912345678\?text=/);
    expect(decodeURIComponent(link.split("text=")[1])).toContain("Maria");
  });

  it("copiar põe o texto no clipboard", async () => {
    const escrever = vi.fn(() => Promise.resolve());
    Object.assign(navigator, { clipboard: { writeText: escrever } });
    abrir("/mensagens");
    fireEvent.click((await screen.findAllByRole("button", { name: "Copiar" }))[0]);
    await screen.findByRole("button", { name: "Copiado ✓" });
    expect(escrever).toHaveBeenCalledWith(expect.stringContaining("[Nome]"));
  });
});
