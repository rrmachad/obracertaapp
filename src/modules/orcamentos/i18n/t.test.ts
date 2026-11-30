import { describe, expect, it } from "vitest";
import { t } from "./t";

describe("t", () => {
  it("lê chaves aninhadas", () => {
    expect(t("inicio.titulo")).toBe("Orçamentos por voz");
    expect(t("marca")).toBe("Obra Certa");
  });

  it("interpola variáveis", () => {
    expect(t("layout.rodape", { ano: 2030 })).toContain("© 2030");
  });

  it("mantém {variavel} quando não é fornecida", () => {
    expect(t("layout.rodape")).toContain("{ano}");
    expect(t("layout.rodape", {})).toContain("{ano}");
  });

  it("devolve a própria chave se não existir ou não for texto", () => {
    expect(t("nao.existe")).toBe("nao.existe");
    expect(t("inicio")).toBe("inicio");
    expect(t("inicio.titulo.mais")).toBe("inicio.titulo.mais");
  });
});
