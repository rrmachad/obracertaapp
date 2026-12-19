import { describe, expect, it } from "vitest";
import { normalizar, procurarServicos } from "./pesquisa";

const catalogo = [
  { chave: "pintura_interior_paredes", nome: "Pintura interior de paredes (2 demãos)", sinonimos: ["pintar paredes", "dar tinta"], lancamento: true, ordem: 1 },
  { chave: "pintura_teto", nome: "Pintura de tetos", sinonimos: ["pintar o tecto", "pintar o forro"], lancamento: true, ordem: 2 },
  { chave: "reboco_interior", nome: "Reboco interior", sinonimos: ["rebocar parede", "emboço"], lancamento: true, ordem: 17 },
  { chave: "reboco_exterior", nome: "Reboco exterior", sinonimos: ["rebocar fachada"], lancamento: true, ordem: 18 },
  { chave: "chapisco", nome: "Chapisco", sinonimos: ["salpico"], lancamento: false, ordem: 19 },
  { chave: "troca_sanita_simples", nome: "Troca de sanita (simples)", sinonimos: ["trocar a sanita", "trocar o vaso"], lancamento: true, ordem: 60 },
];

const chaves = (texto: string) => procurarServicos(catalogo, texto).map((s) => s.chave);

describe("normalizar", () => {
  it("tira acentos, maiúsculas e pontuação mas mantém o ²", () => {
    expect(normalizar("Emboço, m²!")).toBe("emboco m²");
  });
});

describe("procurarServicos", () => {
  it("encontra pelo nome sem acentos", () => {
    expect(chaves("reboco")).toEqual(["reboco_interior", "reboco_exterior"]);
  });

  it("encontra por sinónimo (incluindo termos do Brasil)", () => {
    expect(chaves("emboco")[0]).toBe("reboco_interior");
    expect(chaves("pintar o forro")[0]).toBe("pintura_teto");
    expect(chaves("vaso")[0]).toBe("troca_sanita_simples");
  });

  it("encontra com as palavras fora de ordem", () => {
    expect(chaves("exterior reboco")[0]).toBe("reboco_exterior");
  });

  it("aceita «teto» e «tecto»", () => {
    expect(chaves("tecto")).toContain("pintura_teto");
    expect(chaves("teto")).toContain("pintura_teto");
  });

  it("não devolve nada para consulta vazia ou sem correspondência", () => {
    expect(chaves("")).toEqual([]);
    expect(chaves("de")).toEqual([]);
    expect(chaves("piscina")).toEqual([]);
  });

  it("respeita o limite", () => {
    expect(procurarServicos(catalogo, "p", 2)).toHaveLength(2);
  });
});
