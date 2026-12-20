import { describe, expect, it } from "vitest";
import { lerFonte, lerSites, mesAno, nomeDoSite } from "./fontes";

const FONTES =
  "https://pom-lda.pt/mao-de-obra-de-pintura | https://www.habitissimo.pt/orcamentos/pintar-casa | https://www.zaask.pt/quanto-custa/pintura-de-interiores";

describe("fontes dos preços", () => {
  it("mês e ano em português", () => {
    expect(mesAno("2026-11-30")).toBe("novembro de 2026");
    expect(mesAno("2027-03-01")).toBe("março de 2027");
    expect(mesAno("")).toBe("");
    expect(mesAno("2026-13-01")).toBe("");
  });

  it("nome do site sem www", () => {
    expect(nomeDoSite("https://www.zaask.pt/x")).toBe("zaask.pt");
    expect(nomeDoSite("lixo")).toBe("");
  });

  it("lê os links separados por |, sem repetidos nem lixo", () => {
    const s = lerSites(`${FONTES} | https://www.zaask.pt/quanto-custa/pintura-de-interiores | tabela interna | javascript:alert(1)`);
    expect(s.map((x) => x.nome)).toEqual(["pom-lda.pt", "habitissimo.pt", "zaask.pt"]);
    expect(lerSites(null)).toEqual([]);
  });

  it("monta a fonte com contagem, data e confiança", () => {
    expect(lerFonte({ n_fontes: 10, fontes: FONTES, data_referencia: "2026-11-30", confianca: "alta" })).toEqual({
      n: 10,
      sites: lerSites(FONTES),
      data: "2026-11-30",
      confianca: "alta",
    });
  });

  it("a contagem nunca é menor do que os sites listados", () => {
    expect(lerFonte({ n_fontes: null, fontes: FONTES, data_referencia: "2026-11-30", confianca: "media" })?.n).toBe(3);
  });

  it("sem fontes ou sem data não mostra nada", () => {
    expect(lerFonte({ n_fontes: 0, fontes: "", data_referencia: "2026-11-30", confianca: "alta" })).toBeNull();
    expect(lerFonte({ n_fontes: 4, fontes: FONTES, data_referencia: null, confianca: "alta" })).toBeNull();
  });
});
