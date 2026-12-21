import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

let extras = new Set<string>();
vi.mock("../lib/extras", async (original) => ({
  ...(await original<typeof import("../lib/extras")>()),
  listarExtras: () => Promise.resolve(extras),
  emailDaConta: () => Promise.resolve("paulo@exemplo.pt"),
}));
import { URL_COMPRA_EXTRA } from "../lib/extras";
import CalculadoraMateriais from "./CalculadoraMateriais";

const area = () => screen.getByLabelText(/^Área \(m²\)/);
const calcular = () => fireEvent.click(screen.getByRole("button", { name: "Calcular" }));

beforeEach(() => {
  extras = new Set(["materiais"]);
  URL_COMPRA_EXTRA.materiais = "https://pay.hotmart.com/TESTE00000?checkoutMode=10";
  localStorage.clear();
});

describe("CalculadoraMateriais", () => {
  it("sem o extra: ecrã fechado com «Desbloquear · 7,90 €» e o email da conta no checkout", async () => {
    extras = new Set();
    render(<CalculadoraMateriais servicoInicial="reboco_interior" />);
    const fechado = await screen.findByTestId("materiais-sem-acesso");
    expect(fechado.textContent).toContain("Esta parte não está incluída no seu acesso.");
    expect(screen.queryByLabelText(/^Área/)).toBeNull();
    const botao = await within(fechado).findByTestId("desbloquear-materiais");
    expect(botao.textContent).toMatch(/Desbloquear · 7,90\s€/);
    expect(botao.getAttribute("href")).toContain("email=paulo%40exemplo.pt");
    fireEvent.click(botao);
    expect(await screen.findByTestId("aguardar-materiais")).toBeInTheDocument();
  });

  it("mostra os 12 serviços com ficha técnica (com flutuante e autonivelante), sem os que não têm ficha", async () => {
    render(<CalculadoraMateriais />);
    const select = await screen.findByLabelText("Que trabalho vai fazer?");
    const opcoes = within(select).getAllByRole("option").map((o) => o.textContent);
    expect(opcoes).toContain("Reboco interior");
    expect(opcoes).toContain("Teto falso de pladur");
    expect(opcoes).toContain("Colocação de pavimento flutuante / laminado");
    expect(opcoes).toContain("Autonivelante (regularizar o chão)");
    expect(opcoes.filter((o) => o !== "Escolha o serviço")).toHaveLength(12);
    expect(opcoes.join()).not.toMatch(/betonilha|rodapé|tijolo/i);
  });

  it("reboco: espessura total, sacos para cima com o valor exato, camadas de 1 a 2 cm e a fonte com data", async () => {
    render(<CalculadoraMateriais servicoInicial="reboco_interior" areaInicial="40" />);
    fireEvent.change(await screen.findByLabelText(/^Espessura \(cm\)/), { target: { value: "2,5" } });
    calcular();
    const l = await screen.findByTestId("material-reboco");
    // 40 × 2,5 × 15 = 1500 kg → 60 sacos de 25 kg
    expect(l.textContent).toContain("60 sacos de 25 kg de reboco");
    expect(l.textContent).toContain("(60,00 sacos)");
    expect(l.textContent).toMatch(/Rendimento: .+, dezembro de 2026\./);
    const notas = screen.getByTestId("materiais-notas").textContent;
    expect(notas).toContain("Aplicar em 2 camadas de 1 a 2 cm.");
    expect(notas).toContain("Sem quebra incluída");
    expect(screen.getByTestId("materiais-aviso").textContent).toContain("Quantidades de referência");
    expect(screen.getByTestId("materiais-aviso").textContent).toContain("a calculadora não os mostra");
  });

  it("cerâmica: pede os campos em falta; depois caixas sem quebra, cola e juntas", async () => {
    render(<CalculadoraMateriais servicoInicial="ceramico_pavimento" areaInicial="24" />);
    await screen.findByRole("button", { name: "Calcular" });
    calcular();
    expect(await screen.findAllByText("Preencha este campo para calcular.")).toHaveLength(6);
    expect(screen.queryByTestId("materiais-lista")).toBeNull();
    fireEvent.change(screen.getByLabelText(/^Talocha/), { target: { value: "9" } });
    fireEvent.change(screen.getByLabelText(/^Colagem/), { target: { value: "dupla" } });
    fireEvent.change(screen.getByLabelText("Comprimento da peça (cm)"), { target: { value: "60" } });
    fireEvent.change(screen.getByLabelText("Largura da peça (cm)"), { target: { value: "60" } });
    fireEvent.change(screen.getByLabelText(/^Largura da junta/), { target: { value: "3" } });
    fireEvent.change(screen.getByLabelText(/^Espessura da peça/), { target: { value: "9" } });
    fireEvent.change(screen.getByLabelText(/^m² por caixa/), { target: { value: "1,44" } });
    expect(screen.queryByText("Preencha este campo para calcular.")).toBeNull();
    // 24 / 1,44 = 16,67 → 17 caixas
    expect((await screen.findByTestId("material-pecas")).textContent).toContain("17 caixas");
    expect(screen.getByTestId("material-pecas").textContent).toContain("Caixas pelos m² por caixa que indicou.");
    // 24 × 8 = 192 kg → 8 sacos de 25 kg
    expect(screen.getByTestId("material-cola").textContent).toContain("8 sacos de 25 kg de cimento-cola");
    expect(screen.getByTestId("material-cola").textContent).toContain("Para peças até 60 × 60 cm.");
    expect(screen.getByTestId("material-juntas")).toBeInTheDocument();
    expect(screen.getByTestId("materiais-notas").textContent).toContain("Caixas sem quebra");
  });

  it("pintura sem lata dá litros; Copiar, WhatsApp e Novo cálculo", async () => {
    const escrever = vi.fn((_t: string) => Promise.resolve());
    Object.assign(navigator, { clipboard: { writeText: escrever } });
    render(<CalculadoraMateriais servicoInicial="pintura_teto" />);
    await screen.findByRole("button", { name: "Calcular" });
    fireEvent.change(area(), { target: { value: "26" } });
    calcular();
    // 26 × 2 / 13 = 4 L
    expect((await screen.findByTestId("material-tinta")).textContent).toContain("4 L de tinta plástica");
    fireEvent.click(screen.getByRole("button", { name: "Copiar lista" }));
    expect(await screen.findByText("Lista copiada.")).toBeInTheDocument();
    const texto = escrever.mock.calls[0]![0];
    expect(texto).toContain("Material para Pintura de tetos, 26 m²:");
    expect(texto).toContain("- 4 L de tinta plástica");
    expect(texto).toContain("Quantidades de referência; confirmar na ficha técnica.");
    expect(screen.getByTestId("materiais-whatsapp").getAttribute("href")).toBe(`https://wa.me/?text=${encodeURIComponent(texto)}`);
    fireEvent.click(screen.getByRole("button", { name: "Novo cálculo" }));
    expect(screen.queryByTestId("materiais-lista")).toBeNull();
    expect((area() as HTMLInputElement).value).toBe("");
  });
});
