import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { textoPdf } from "../pdf/orcamentoPdf";
import { cobre, limparPassos } from "../lib/passos";
import sugestoes from "./incluido.json";

// Valida o ficheiro das sugestões, para se poder mudar o texto à vontade.
describe("sugestões de «O que está incluído»", () => {
  const lista = Object.entries(sugestoes as Record<string, string[]>);

  it("há uma entrada por serviço do catálogo e nenhuma a mais", () => {
    const sql = fs.readFileSync("supabase/migrations/20261219000000_orcamentos_catalogo_e_orcamentos.sql", "utf8");
    const chaves = [...sql.matchAll(/^ {2}\('([a-z0-9_]+)', '(?:[^']|'')*', array\[/gm)].map((m) => m[1]);
    expect(chaves).toHaveLength(93);
    expect(lista.map(([c]) => c).sort()).toEqual(chaves.sort());
  });

  it.each(lista)("%s: textos limpos, que cabem no PDF e não se escondem uns aos outros", (_chave, passos) => {
    expect(limparPassos(passos)).toEqual(passos);
    expect(passos.map(textoPdf)).toEqual(passos);
    for (const a of passos) for (const b of passos) if (a !== b) expect(cobre(a, b), `«${a}» esconde «${b}»`).toBe(false);
  });
});
