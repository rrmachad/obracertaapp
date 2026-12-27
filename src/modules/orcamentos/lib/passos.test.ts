import { beforeEach, describe, expect, it, vi } from "vitest";

const estado = vi.hoisted(() => ({ falha: null as { code: string } | null, inseridas: [] as Record<string, unknown>[][], linha: {} as Record<string, unknown>, falhaLeitura: null as unknown }));
// Textos de exemplo: mudar as sugestões verdadeiras não parte estes testes.
vi.mock("../conteudos/incluido.json", () => ({
  default: { pintura_interior_paredes: ["Afastar os móveis", "Proteger o chão", "Tapar os buracos", "Lixar", "Limpar o pó", "2 demãos com tempo de secagem", "Arrumar no fim"] },
}));
vi.mock("./supabase", () => ({
  supabase: {
    from: (tabela: string) => ({
      update: () => ({ eq: async () => ({ error: null }) }),
      delete: () => ({ eq: async () => ({ error: null }) }),
      insert: async (l: Record<string, unknown>[]) => {
        estado.inseridas.push(l);
        return { error: estado.falha && "incluido" in l[0] ? estado.falha : null };
      },
      select: () => ({
        limit: async () => ({ error: estado.falhaLeitura }),
        eq: () => ({ single: async () => ({ data: { id: "o1", numero: 1, orcamento_itens: [{ ordem: 0, descricao: "A", quantidade: 1, preco_unitario: 1, ...estado.linha }] }, error: null }), maybeSingle: async () => ({ data: null }) }),
      }),
      tabela,
    }),
  },
}));

import { copiaDoOrcamento, guardarOrcamento, itemLivre, novaAdenda, novoOrcamento, obterOrcamento, passosDisponiveis, PERFIL_VAZIO, type Orcamento } from "./dados";
import { limparPassos, listaDePassos, mesmoPasso, passosDitos, passosMarcados, sugestoesDe } from "./passos";

const P = "pintura_interior_paredes";
const orc = (incluido?: string[]): Orcamento => ({ ...novoOrcamento(PERFIL_VAZIO), id: "o1", itens: [{ ...itemLivre("A"), quantidade: 1, preco_unitario: 1, incluido }, { ...itemLivre("B"), quantidade: 1, preco_unitario: 1 }] });

describe("passos", () => {
  it("limpa vazios, repetidos, espaços e limites", () => {
    expect(limparPassos([" Lixar ", "lixar", "", 3, "a\n b"])).toEqual(["Lixar", "a b"]);
    expect(limparPassos(Array.from({ length: 30 }, (_, i) => `p${i}`))).toHaveLength(20);
    expect(limparPassos(["x".repeat(300)])[0]).toHaveLength(120);
    expect(limparPassos(null)).toEqual([]);
  });
  it("sem sugestão, ou chave estranha, devolve vazio", () => {
    expect(sugestoesDe("nao_existe")).toEqual([]);
    expect(sugestoesDe("constructor")).toEqual([]);
    expect(sugestoesDe(null)).toEqual([]);
    expect(sugestoesDe(P)).toHaveLength(7);
  });
  it("reconhece o mesmo passo dito de outra forma e não o repete", () => {
    expect(mesmoPasso("Proteção do chão", "Proteger o chão")).toBe(true);
    expect(mesmoPasso("Limpar o pó", "Limpar o chão")).toBe(false);
    expect(passosDitos(["Proteção do chão", "Lixagem", "Tirar pregos"], P)).toEqual(["Proteger o chão", "Lixar", "Tirar pregos"]);
    const l = listaDePassos(["Proteger o chão", "Lixar", "Tirar pregos"], P);
    expect(l).toHaveLength(8);
    expect(passosMarcados(l)).toEqual(["Proteger o chão", "Lixar", "Tirar pregos"]);
    // Um passo editado com mais texto não faz voltar a sugestão original.
    expect(listaDePassos(["Proteger o chão com cartão"], P)).toHaveLength(7);
    expect(l.map((p) => p.texto).slice(0, 4)).toEqual(["Afastar os móveis", "Proteger o chão", "Tapar os buracos", "Lixar"]);
  });
});

describe("guardar os passos", () => {
  beforeEach(() => Object.assign(estado, { falha: null, inseridas: [], linha: {}, falhaLeitura: null }));

  it("sem passos não envia a coluna (serve com a base de dados antiga)", async () => {
    await guardarOrcamento(orc(), PERFIL_VAZIO);
    await guardarOrcamento(orc([]), PERFIL_VAZIO);
    expect(estado.inseridas.flat().some((l) => "incluido" in l)).toBe(false);
  });
  it("com passos envia a lista limpa, e nulo nas outras linhas", async () => {
    await guardarOrcamento(orc([" Lixar "]), PERFIL_VAZIO);
    expect(estado.inseridas[0].map((l) => l.incluido)).toEqual([["Lixar"], null]);
  });
  it("coluna em falta: avisa, mas os serviços não se perdem", async () => {
    estado.falha = { code: "PGRST204" };
    await expect(guardarOrcamento(orc(["Lixar"]), PERFIL_VAZIO)).rejects.toMatchObject({ code: "PGRST204" });
    expect(estado.inseridas).toHaveLength(2);
    expect(estado.inseridas[1].map((l) => [l.descricao, "incluido" in l])).toEqual([["A", false], ["B", false]]);
  });
  it("abre orçamentos com e sem a coluna", async () => {
    expect((await obterOrcamento("o1")).itens[0].incluido).toBeUndefined();
    estado.linha = { incluido: null };
    expect((await obterOrcamento("o1")).itens[0].incluido).toEqual([]);
    estado.linha = { incluido: ["Lixar"] };
    expect((await obterOrcamento("o1")).itens[0].incluido).toEqual(["Lixar"]);
  });
  it("duplicar leva os passos (em cópia própria); a adenda começa sem linhas", () => {
    const o = orc(["Lixar"]);
    const c = copiaDoOrcamento(o);
    expect(c.itens[0].incluido).toEqual(["Lixar"]);
    expect(c.itens[0].incluido).not.toBe(o.itens[0].incluido);
    expect(novaAdenda(o).itens).toEqual([]);
  });
  it("uma falha ao perguntar à base de dados não fica guardada", async () => {
    estado.falhaLeitura = { code: "x" };
    expect(await passosDisponiveis()).toBe(false);
    estado.falhaLeitura = null;
    expect(await passosDisponiveis()).toBe(true);
  });
});
