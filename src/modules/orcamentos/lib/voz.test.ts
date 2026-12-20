import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("./supabase", () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: { access_token: "tok" } } }) } },
}));

import type { Servico } from "./dados";
import { FalhaVoz, interpretarAudio, itemDoFalado, precoDito } from "./voz";

const PINTURA: Servico = {
  id: "s1",
  chave: "pintura_interior",
  nome: "Pintura interior",
  sinonimos: [],
  categoria: "pintura",
  unidade_padrao: "m²",
  lancamento: true,
  ordem: 1,
  nota: null,
  preco_minimo_deslocacao: 80,
  precos: { preco_min: 6, preco_justo: 9, preco_premium: 13 },
};

describe("itemDoFalado", () => {
  it("usa o serviço do catálogo com preço justo e a quantidade dita", () => {
    const i = itemDoFalado({ chave: "pintura_interior", descricao: "x", quantidade: 40, unidade: "m²" }, [PINTURA], "pintar 40 metros");
    expect(i).toMatchObject({ servico_id: "s1", descricao: "Pintura interior", quantidade: 40, unidade: "m²", preco_unitario: 9, nivel_preco: "justo", origem: "voz", transcricao_original: "pintar 40 metros" });
  });
  it("serviço fora da tabela fica livre, sem preço, e sem quantidade se não foi dita", () => {
    const i = itemDoFalado({ chave: null, descricao: "Montar armário", quantidade: null, unidade: "un" }, [PINTURA], "montar armário");
    expect(i.servico_id).toBeNull();
    expect(i.descricao).toBe("Montar armário");
    expect(Number.isNaN(i.quantidade)).toBe(true);
    expect(Number.isNaN(i.preco_unitario)).toBe(true);
    expect(i.origem).toBe("voz");
  });
  it("preço por unidade dito fica como o meu preço, com as referências à vista", () => {
    const i = itemDoFalado({ chave: "pintura_interior", descricao: "x", quantidade: 40, unidade: "m²", preco_unitario: 7.5, preco_total: null }, [PINTURA], "t");
    expect(i).toMatchObject({ quantidade: 40, preco_unitario: 7.5, nivel_preco: "proprio", preco_justo_ref: 9 });
  });
  it("preço global sem quantidade vira 1 vg com esse valor", () => {
    const i = itemDoFalado({ chave: null, descricao: "Desentupir esgoto", quantidade: null, unidade: "un", preco_unitario: null, preco_total: 150 }, [PINTURA], "t");
    expect(i).toMatchObject({ quantidade: 1, unidade: "vg", preco_unitario: 150, nivel_preco: "proprio" });
  });
  it("precoDito mostra o preço por unidade ou o global", () => {
    const euro = (v: number) => `${v} €`;
    expect(precoDito({ chave: null, descricao: "", quantidade: 2, unidade: "m", preco_unitario: 9 }, euro)).toBe("9 €/m");
    expect(precoDito({ chave: null, descricao: "", quantidade: null, unidade: "vg", preco_total: 150 }, euro)).toBe("150 €");
    expect(precoDito({ chave: null, descricao: "", quantidade: 2, unidade: "m" }, euro)).toBeNull();
  });
});

describe("interpretarAudio", () => {
  afterEach(() => vi.unstubAllGlobals());
  const audio = new Blob([new Uint8Array(2000)], { type: "audio/webm" });

  it("envia o áudio com a sessão e devolve os itens", async () => {
    const f = vi.fn(async () => new Response(JSON.stringify({ ok: true, texto: "t", cliente_nome: " Rui Costa ", itens: [{ chave: null, descricao: "a", quantidade: 1, unidade: "un" }] }), { status: 200 }));
    vi.stubGlobal("fetch", f);
    const r = await interpretarAudio(audio);
    expect(r.itens).toHaveLength(1);
    expect(r.cliente_nome).toBe("Rui Costa");
    const [, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer tok");
  });

  it("traduz o limite diário e a falha de rede", async () => {
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ ok: false, erro: "limite_diario" }), { status: 429 }));
    await expect(interpretarAudio(audio)).rejects.toEqual(new FalhaVoz("limite_diario"));
    vi.stubGlobal("fetch", async () => {
      throw new TypeError("offline");
    });
    await expect(interpretarAudio(audio)).rejects.toMatchObject({ codigo: "rede" });
  });
});
