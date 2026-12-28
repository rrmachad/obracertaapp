import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Orcamento, Servico } from "../lib/dados";
import { URL_COMPRA_EXTRA } from "../lib/extras";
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
  {
    id: "s3", chave: "gesso_cartonado_parede_simples", nome: "Parede de pladur", sinonimos: [], categoria: "Outros", unidade_padrao: "m²",
    lancamento: true, ordem: 3, nota: "Nota interna que não se mostra.", preco_minimo_deslocacao: null,
    precos: { preco_min: 9.5, preco_justo: 13, preco_premium: 16.5, fonte: { n: 3, sites: [], data: "2026-12-27", confianca: "media" } },
  },
  {
    id: "s4", chave: "substituicao_janela", nome: "Montagem de janela", sinonimos: [], categoria: "Outros", unidade_padrao: "un",
    lancamento: true, ordem: 4, nota: "Nota interna que não se mostra.", preco_minimo_deslocacao: null,
    precos: { preco_min: 65, preco_justo: 85, preco_premium: 100, fonte: { n: 3, sites: [], data: "2026-12-27", confianca: "media" } },
  },
  {
    id: "s5", chave: "estuque_projetado", nome: "Estuque projetado", sinonimos: [], categoria: "Outros", unidade_padrao: "m²",
    lancamento: true, ordem: 5, nota: "Nota interna que não se mostra.", preco_minimo_deslocacao: null,
    precos: null,
  },
];

const guardar = vi.fn();
const obterOrc = vi.fn();
const apagar = vi.fn(async (_id: string) => {});
const guardarPerfil = vi.fn(async (_p: unknown) => {});
let nomePerfil = "João Obras";
let perfilExtra: Record<string, unknown> = {};

// Textos de exemplo: mudar as sugestões verdadeiras não parte estes testes.
vi.mock("../conteudos/incluido.json", () => ({
  default: { pintura_interior_paredes: ["Afastar os móveis", "Proteger o chão", "Tapar os buracos", "Lixar", "Limpar o pó", "2 demãos com tempo de secagem", "Arrumar no fim"] },
}));
vi.mock("../lib/dados", async (original) => {
  const real = await original<typeof import("../lib/dados")>();
  return {
    ...real,
    carregarCatalogo: () => Promise.resolve(catalogo),
    obterPerfil: () => Promise.resolve({ ...real.PERFIL_VAZIO, empresa_nome: nomePerfil, ...perfilExtra }),
    guardarPerfil: (p: unknown) => guardarPerfil(p),
    nomeDaConta: () => Promise.resolve("Rui Conta"),
    guardarOrcamento: (o: Orcamento) => guardar(o),
    mudarEstado: () => Promise.resolve(),
    obterOrcamento: (id: string) => obterOrc(id),
    apagarOrcamento: (id: string) => apagar(id),
    passosDisponiveis: () => Promise.resolve(passosNaBase),
  };
});
let passosNaBase = false;
let extras = new Set<string>();
let falhaDireitos = false;
let ofertaNaPonte = false;
vi.mock("../components/PonteObra", async (original) => ({
  ...(await original<typeof import("../components/PonteObra")>()),
  useOfertaNaPonte: () => ofertaNaPonte,
}));
vi.mock("../lib/extras", async (original) => ({
  ...(await original<typeof import("../lib/extras")>()),
  listarExtras: () => Promise.resolve(extras),
  lerExtrasParaOferta: () => Promise.resolve(falhaDireitos ? null : { tem: extras, semCartao: new Set() }),
  emailDaConta: () => Promise.resolve("paulo@exemplo.pt"),
}));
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
    localStorage.setItem("oc.ivaPerguntado", "1");
    guardar.mockReset();
    perfilExtra = {};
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

  it("no 1.º orçamento pergunta o IVA habitual, aplica-o e grava-o no perfil", async () => {
    localStorage.removeItem("oc.ivaPerguntado");
    abrir();
    expect(await screen.findByText("Que IVA cobra normalmente?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Isento \(art\. 53\.º\)/ }));
    expect(screen.queryByText("Que IVA cobra normalmente?")).toBeNull();
    expect(screen.getByRole("radio", { name: "Isento" })).toHaveAttribute("aria-checked", "true");
    expect(guardarPerfil).toHaveBeenCalledWith(expect.objectContaining({ iva_regime_padrao: "isento" }));
    expect(localStorage.getItem("oc.ivaPerguntado")).toBe("1");
  });

  it("não volta a perguntar o IVA depois de respondido", async () => {
    abrir();
    await screen.findByRole("button", { name: "Reboco interior" });
    expect(screen.queryByText("Que IVA cobra normalmente?")).toBeNull();
  });

  it("duplicar: abre um novo com as mesmas linhas e condições, cliente em branco", async () => {
    obterOrc.mockResolvedValue({
      ...(await import("../lib/dados")).novoOrcamento((await import("../lib/dados")).PERFIL_VAZIO),
      id: "o9",
      numero: 9,
      cliente_nome: "Ana",
      cliente_telefone: "912000000",
      estado: "aprovado",
      iva_regime: "6",
      observacoes: "Andaime por conta do cliente.",
      itens: [
        { servico_id: "s1", servico_chave: "reboco_interior", descricao: "Reboco interior", quantidade: 40, unidade: "m²", preco_unitario: 13.5, nivel_preco: "justo", preco_min_ref: 9.5, preco_justo_ref: 13.5, preco_premium_ref: 15 },
      ],
    });
    render(
      <MemoryRouter initialEntries={["/o/novo?de=o9"]}>
        <Routes>
          <Route path="/o/:id" element={<Editor />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(await screen.findByText("Novo orçamento (cópia)")).toBeInTheDocument();
    expect(obterOrc).toHaveBeenCalledWith("o9");
    expect((screen.getByLabelText("Nome do cliente") as HTMLInputElement).value).toBe("");
    expect(screen.getByText("Reboco interior")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "IVA 6 %" })).toHaveAttribute("aria-checked", "true");
    expect(screen.queryByTestId("mais-acoes")).toBeNull();
  });

  it("apagar pede confirmação e só depois apaga", async () => {
    obterOrc.mockResolvedValue({
      ...(await import("../lib/dados")).novoOrcamento((await import("../lib/dados")).PERFIL_VAZIO),
      id: "o9",
      numero: 9,
      itens: [],
    });
    render(
      <MemoryRouter initialEntries={["/o/o9"]}>
        <Routes>
          <Route path="/o/:id" element={<Editor />} />
          <Route path="/" element={<p>lista</p>} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(await screen.findByRole("button", { name: "Apagar" }));
    expect(apagar).not.toHaveBeenCalled();
    expect(screen.getByText("Apagar o orçamento n.º 9? Não dá para desfazer.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Sim, apagar" }));
    await waitFor(() => expect(apagar).toHaveBeenCalledWith("o9"));
    expect(await screen.findByText("lista")).toBeInTheDocument();
  });

  it("a janela mostra a nota do preço; os outros serviços não", async () => {
    abrir();
    fireEvent.click(await screen.findByRole("button", { name: "Montagem de janela" }));
    expect(screen.getByTestId("aviso-preco-0")).toHaveTextContent("Janela de tamanho corrente. Poucas fontes.");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "pladur" } });
    fireEvent.click(await screen.findByRole("button", { name: /^Parede de pladur/ }));
    expect(screen.getByTestId("linha-1")).toBeInTheDocument();
    expect(screen.queryByTestId("aviso-preco-1")).toBeNull();
    expect(screen.queryByText(/Nota interna/)).toBeNull();
  });

  it("a tabela mudou: o orçamento gravado abre e volta a gravar com os preços antigos", async () => {
    const antigas = [
      { servico_id: "s3", servico_chave: "gesso_cartonado_parede_simples", descricao: "Parede de pladur", quantidade: 30, unidade: "m²", preco_unitario: 11, nivel_preco: "justo", preco_min_ref: 9.5, preco_justo_ref: 11, preco_premium_ref: 15 },
      { servico_id: "s5", servico_chave: "estuque_projetado", descricao: "Estuque projetado", quantidade: 20, unidade: "m²", preco_unitario: 10, nivel_preco: "justo", preco_min_ref: 8, preco_justo_ref: 10, preco_premium_ref: 14.5 },
      { servico_id: "s4", servico_chave: "substituicao_janela", descricao: "Montagem de janela", quantidade: 1, unidade: "un", preco_unitario: 130, nivel_preco: "premium", preco_min_ref: 66, preco_justo_ref: 100, preco_premium_ref: 130 },
    ];
    const { novoOrcamento, PERFIL_VAZIO } = await import("../lib/dados");
    obterOrc.mockResolvedValue({ ...novoOrcamento(PERFIL_VAZIO), id: "o7", numero: 7, cliente_nome: "Ana", itens: antigas });
    guardar.mockImplementation(async (o: Orcamento) => ({ ...o, total: 1 }));
    render(
      <MemoryRouter initialEntries={["/o/o7"]}>
        <Routes>
          <Route path="/o/:id" element={<Editor />} />
        </Routes>
      </MemoryRouter>,
    );
    const pladur = await screen.findByTestId("linha-0");
    expect(semEspacos(pladur.textContent)).toContain("30 m² × 11,00 €330,00 €");
    expect(semEspacos(screen.getByTestId("linha-1").textContent)).toContain("20 m² × 10,00 €200,00 €");
    // A nota é da tabela nova; não aparece ao lado de um preço antigo.
    expect(screen.queryByTestId("aviso-preco-2")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Gerar PDF" }));
    await waitFor(() => expect(guardar).toHaveBeenCalled());
    expect(guardar.mock.calls[0]![0].itens).toMatchObject(antigas);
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

  const aprovado = async (extra: Partial<Orcamento> = {}) => ({
    ...(await import("../lib/dados")).novoOrcamento((await import("../lib/dados")).PERFIL_VAZIO),
    id: "o12",
    numero: 12,
    cliente_nome: "António Ferreira",
    cliente_telefone: "912000000",
    estado: "aprovado" as const,
    adenda_de: null,
    itens: [
      { servico_id: "s1", servico_chave: "reboco_interior", descricao: "Reboco interior", quantidade: 100, unidade: "m²", preco_unitario: 10, nivel_preco: "proprio" as const, preco_min_ref: 9.5, preco_justo_ref: 13.5, preco_premium_ref: 15 },
    ],
    ...extra,
  });
  const abrirEm = (url: string) =>
    render(
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route path="/o/:id" element={<Editor />} />
        </Routes>
      </MemoryRouter>,
    );

  it("aprovado: pede o sinal pelo WhatsApp com o valor e o MB WAY", async () => {
    perfilExtra = { pagamento_iban: "", pagamento_mbway: "912345678", sinal_percentagem: 30 };
    obterOrc.mockResolvedValue(await aprovado());
    abrirEm("/o/o12");
    const link = (await screen.findByTestId("pedir-sinal")) as HTMLAnchorElement;
    expect(link.textContent).toBe("Pedir o sinal de 30% pelo WhatsApp");
    const texto = decodeURIComponent(link.href.split("?text=")[1]);
    expect(link.href).toContain("https://wa.me/351912000000");
    expect(texto).toContain("obrigado por aprovar o orçamento n.º 12.");
    expect(texto).toContain("peço o sinal de 30%: 369,00 €."); // 1000 + 23 % = 1230 × 30 %
    expect(texto).toContain("MB WAY para o 912 345 678");
    expect(screen.getByTestId("criar-adenda")).toHaveAttribute("href", "/o/novo?adenda=o12");
  });

  it("aprovado sem dados de pagamento manda ao perfil; sem a migração não mostra nada", async () => {
    perfilExtra = { pagamento_iban: "", pagamento_mbway: "", sinal_percentagem: 0 };
    obterOrc.mockResolvedValue(await aprovado());
    const { unmount } = abrirEm("/o/o12");
    expect(await screen.findByText(/ponha o MB WAY ou o IBAN no perfil/)).toBeInTheDocument();
    unmount();
    perfilExtra = {};
    const { adenda_de: _semColuna, ...antigo } = await aprovado();
    obterOrc.mockResolvedValue(antigo);
    abrirEm("/o/o12");
    expect(await screen.findByText("Orçamento n.º 12")).toBeInTheDocument();
    expect(screen.queryByTestId("pos-aprovacao")).toBeNull();
  });

  it("adenda: mesmo cliente, sem linhas, ligada ao original e gravada com adenda_de", async () => {
    obterOrc.mockResolvedValue(await aprovado({ iva_regime: "6" }));
    guardar.mockImplementation(async (o: Orcamento) => ({ ...o, id: "o13", numero: 13 }));
    abrirEm("/o/novo?adenda=o12");
    expect(await screen.findByText("Nova adenda")).toBeInTheDocument();
    expect(screen.getByTestId("adenda-de").textContent).toMatch(/Trabalho a mais do orçamento n.º 12/);
    expect((screen.getByLabelText("Nome do cliente") as HTMLInputElement).value).toBe("António Ferreira");
    expect(screen.queryByPlaceholderText("Quantidade")).toBeNull(); // sem linhas copiadas
    expect(screen.getByRole("radio", { name: "IVA 6 %" })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(await screen.findByRole("button", { name: /Reboco interior/ }));
    fireEvent.change(screen.getByPlaceholderText("Quantidade"), { target: { value: "8" } });
    fireEvent.click(screen.getByRole("button", { name: "Gerar PDF" }));
    await waitFor(() => expect(guardar).toHaveBeenCalled());
    expect(guardar.mock.calls[0][0]).toMatchObject({ adenda_de: "o12", estado: "rascunho", cliente_nome: "António Ferreira" });
  });
});

describe("Editor · ver materiais (Calculadora de Materiais)", () => {
  const comReboco = async () =>
    obterOrc.mockResolvedValue({
      ...(await import("../lib/dados")).novoOrcamento((await import("../lib/dados")).PERFIL_VAZIO),
      id: "o9",
      numero: 9,
      itens: [
        { servico_id: "s1", servico_chave: "reboco_interior", descricao: "Reboco interior", quantidade: 40, unidade: "m²", preco_unitario: 13.5, nivel_preco: "justo", preco_min_ref: 9.5, preco_justo_ref: 13.5, preco_premium_ref: 15 },
      ],
    });
  const abrirO9 = () =>
    render(
      <MemoryRouter initialEntries={["/o/o9"]}>
        <Routes>
          <Route path="/o/:id" element={<Editor />} />
        </Routes>
      </MemoryRouter>,
    );

  it("sem a Calculadora e sem link de compra: a linha não tem o botão", async () => {
    extras = new Set();
    URL_COMPRA_EXTRA.materiais = "";
    await comReboco();
    abrirO9();
    await screen.findByText("Reboco interior");
    expect(screen.queryByTestId("ver-materiais-0")).toBeNull();
  });

  it("sem a Calculadora, com link: «🔒 Ver materiais» abre o ecrã fechado com «Desbloquear»", async () => {
    extras = new Set();
    URL_COMPRA_EXTRA.materiais = "https://pay.hotmart.com/TESTE00000?checkoutMode=10";
    await comReboco();
    abrirO9();
    const botao = await screen.findByTestId("ver-materiais-0");
    expect(botao.textContent).toContain("🔒");
    fireEvent.click(botao);
    const painel = await screen.findByTestId("painel-materiais");
    expect(await within(painel).findByTestId("materiais-sem-acesso")).toBeInTheDocument();
    expect(await within(painel).findByTestId("desbloquear-materiais")).toBeInTheDocument();
  });

  it("com a Calculadora: abre o painel com o serviço e a área da linha, sem sair do orçamento", async () => {
    extras = new Set(["materiais"]);
    await comReboco();
    abrirO9();
    const botao = await screen.findByTestId("ver-materiais-0");
    expect(botao.textContent).toContain("🧱");
    fireEvent.click(botao);
    const painel = await screen.findByTestId("painel-materiais");
    expect(((await within(painel).findByLabelText(/^Área \(m²\)/)) as HTMLInputElement).value).toBe("40");
    expect((within(painel).getByLabelText("Que trabalho vai fazer?") as HTMLSelectElement).value).toBe("reboco_interior");
    fireEvent.change(within(painel).getByLabelText(/^Espessura \(cm\)/), { target: { value: "2" } });
    fireEvent.click(within(painel).getByRole("button", { name: "Calcular" }));
    // 40 × 2 × 15 = 1200 kg → 48 sacos de 25 kg
    expect((await within(painel).findByTestId("material-reboco")).textContent).toContain("48 sacos de 25 kg de reboco");
    fireEvent.click(within(painel).getByRole("button", { name: "Fechar a calculadora" }));
    expect(screen.queryByTestId("painel-materiais")).toBeNull();
    expect(screen.getByText("Reboco interior")).toBeInTheDocument();
  });
});

describe("Editor · cartões de oferta (P-0076)", () => {
  const gerarEFechar = async () => {
    guardar.mockImplementation(async (o: Orcamento) => ({ ...o, id: "o1", numero: 1, total: 664.2, valido_ate: "2027-01-18" }));
    abrir();
    fireEvent.click(await screen.findByRole("button", { name: "Reboco interior" }));
    fireEvent.change(screen.getByPlaceholderText("Quantidade"), { target: { value: "40" } });
    fireEvent.click(screen.getByRole("button", { name: "Gerar PDF" }));
    const painel = await screen.findByRole("dialog");
    await waitFor(() => expect(within(painel).getAllByRole("button").some((b) => !(b as HTMLButtonElement).disabled)).toBe(true));
    await new Promise((r) => setTimeout(r, 50));
    fireEvent.click(within(painel).getByRole("button", { name: "Fechar" }));
  };

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("oc.ivaPerguntado", "1");
    guardar.mockReset();
    nomePerfil = "João Obras";
    perfilExtra = {};
    extras = new Set();
    falhaDireitos = false;
    URL_COMPRA_EXTRA.materiais = "https://pay.hotmart.com/TESTE00000?checkoutMode=10";
  });

  it("orçamento com um serviço da Calculadora: ao fechar o PDF aparece o cartão; «Agora não» guarda a recusa", async () => {
    await gerarEFechar();
    const cartao = await screen.findByTestId("cartao-materiais");
    expect(within(cartao).getByText("Quantos sacos leva esta obra?")).toBeInTheDocument();
    expect(within(cartao).getByText(/confirme na ficha técnica/)).toBeInTheDocument();
    expect(within(cartao).getByText(/Use o mesmo e-mail desta conta/)).toBeInTheDocument();
    expect(await within(cartao).findByTestId("desbloquear-materiais")).toBeInTheDocument();
    fireEvent.click(within(cartao).getByRole("button", { name: "Agora não" }));
    expect(screen.queryByTestId("cartao-materiais")).toBeNull();
    const guardado = JSON.parse(localStorage.getItem("oc.cartoes")!);
    expect(guardado.produtos.materiais.recusas).toBe(1);
  });

  it("quem já tem a Calculadora não vê o cartão", async () => {
    extras = new Set(["materiais"]);
    await gerarEFechar();
    await new Promise((r) => setTimeout(r, 100));
    expect(screen.queryByTestId("cartao-materiais")).toBeNull();
  });

  const semCartao = async () => {
    await gerarEFechar();
    await new Promise((r) => setTimeout(r, 100));
    expect(screen.queryByTestId("cartao-materiais")).toBeNull();
    expect(localStorage.getItem("oc.cartoes")).toBeNull();
  };

  it("se não der para confirmar o que a conta tem, não oferece nada", async () => {
    falhaDireitos = true;
    await semCartao();
  });

  it("uma compra começada e ainda por confirmar não se volta a oferecer", async () => {
    localStorage.setItem("oc.compraPendente.materiais", String(Date.now()));
    await semCartao();
  });

  it("com a caixa do Diário no orçamento aprovado, não junta o cartão", async () => {
    ofertaNaPonte = true;
    await semCartao();
    ofertaNaPonte = false;
  });
});

describe("O que está incluído", () => {
  beforeEach(() => {
    localStorage.setItem("oc.ivaPerguntado", "1");
    nomePerfil = "João Obras";
    perfilExtra = {};
    passosNaBase = true;
    catalogo[0].chave = "pintura_interior_paredes"; // o exemplo que tem sugestão
    guardar.mockReset();
    guardar.mockImplementation(async (o: Orcamento) => ({ ...o, id: "o1", numero: 1, total: 1, valido_ate: "2027-01-18" }));
  });
  afterEach(() => {
    passosNaBase = false;
    catalogo[0].chave = "reboco_interior";
  });
  const comServico = async () => {
    abrir();
    fireEvent.click(await screen.findByRole("button", { name: "Reboco interior" }));
    fireEvent.change(screen.getByPlaceholderText("Quantidade"), { target: { value: "40" } });
    return within(await screen.findByTestId("incluido-0"));
  };
  const enviar = async () => {
    fireEvent.click(screen.getByRole("button", { name: "Gerar PDF" }));
    await waitFor(() => expect(guardar).toHaveBeenCalledTimes(1));
    return (guardar.mock.calls[0][0] as Orcamento).itens;
  };

  it("fechado e sem escolha: nada entra e o envio leva os mesmos toques", async () => {
    const z = await comServico();
    expect(z.getByText("Opcional")).toBeInTheDocument();
    expect(z.queryByText(/Lixar/)).toBeNull();
    expect((await enviar())[0].incluido).toBeUndefined();
  });

  it("abrir mostra a sugestão por marcar; ver não é escolher", async () => {
    const z = await comServico();
    fireEvent.click(z.getByRole("button", { name: /O que está incluído/ }));
    expect(z.getAllByRole("checkbox")).toHaveLength(7);
    expect(z.getAllByRole("checkbox").every((c) => !(c as HTMLInputElement).checked)).toBe(true);
    expect((await enviar())[0].incluido).toBeUndefined();
  });

  it("usa a sugestão toda, edita, desmarca, remove e acrescenta", async () => {
    const z = await comServico();
    fireEvent.click(z.getByRole("button", { name: /O que está incluído/ }));
    fireEvent.click(z.getByRole("button", { name: "Usar a sugestão toda" }));
    expect(z.getByText("7 passos no PDF")).toBeInTheDocument();
    fireEvent.change(z.getByLabelText("Texto do passo 2"), { target: { value: "Proteger o chão com cartão" } });
    expect(z.queryByRole("button", { name: "Usar a sugestão toda" })).toBeNull(); // o passo editado continua a contar
    fireEvent.click(z.getByRole("checkbox", { name: "Pôr no PDF: Lixar" }));
    fireEvent.click(z.getByRole("button", { name: "Remover o passo: Arrumar no fim" }));
    const novo = z.getByLabelText("Escreva outro passo");
    fireEvent.change(novo, { target: { value: "  Retirar   o entulho " } });
    fireEvent.blur(novo); // quem toca logo em «Gerar PDF» não perde o que escreveu
    expect((await enviar())[0].incluido).toEqual([
      "Afastar os móveis",
      "Proteger o chão com cartão",
      "Tapar os buracos",
      "Limpar o pó",
      "2 demãos com tempo de secagem",
      "Retirar o entulho",
    ]);
  });

  it("base de dados sem a coluna: a zona não aparece", async () => {
    passosNaBase = false;
    abrir();
    fireEvent.click(await screen.findByRole("button", { name: "Reboco interior" }));
    expect(screen.queryByTestId("incluido-0")).toBeNull();
  });

  it("orçamento guardado abre com os passos à vista sem abrir a zona", async () => {
    const it0 = { servico_id: null, servico_chave: null, descricao: "Montar móvel", quantidade: 1, unidade: "un", preco_unitario: 50, nivel_preco: "proprio", preco_min_ref: null, preco_justo_ref: null, preco_premium_ref: null };
    obterOrc.mockResolvedValue({ id: "o9", numero: 9, cliente_nome: "X", cliente_telefone: "", cliente_email: "", local_obra: "", estado: "rascunho", validade_dias: 30, inclui_material: false, iva_regime: "23", observacoes: "", itens: [{ ...it0, incluido: ["Montagem", "Fixar à parede"] }, { ...it0, incluido: [] }] });
    render(
      <MemoryRouter initialEntries={["/o/o9"]}>
        <Routes>
          <Route path="/o/:id" element={<Editor />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(await screen.findByText("Montagem · Fixar à parede")).toBeInTheDocument();
    const livre = within(screen.getByTestId("incluido-1"));
    fireEvent.click(livre.getByRole("button", { name: /O que está incluído/ }));
    expect(livre.queryByRole("checkbox")).toBeNull();
    expect(livre.queryByRole("button", { name: "Usar a sugestão toda" })).toBeNull();
    expect(livre.getByLabelText("Escreva outro passo")).toBeInTheDocument();
  });
});
