import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { t } from "./t";

// Todas as chaves fixas t("…") usadas no módulo existem no pt-PT (senão o ecrã mostraria a chave).
function ficheiros(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const c = join(dir, n);
    if (statSync(c).isDirectory()) return ficheiros(c);
    return /\.tsx?$/.test(n) && !/\.test\./.test(n) ? [c] : [];
  });
}

describe("chaves de tradução", () => {
  const raiz = join(__dirname, "..");
  const usadas = new Set<string>();
  for (const f of ficheiros(raiz)) {
    for (const m of readFileSync(f, "utf8").matchAll(/\bt\(\s*"([a-zA-Z0-9_.]+)"/g)) usadas.add(m[1]);
  }

  it("encontra chaves para verificar", () => {
    expect(usadas.size).toBeGreaterThan(50);
  });

  it.each([...usadas])("%s existe", (chave) => {
    expect(t(chave)).not.toBe(chave);
  });

  it("chaves montadas do Diário existem", () => {
    for (const e of ["planejamento", "em_andamento", "pausada", "concluida"]) expect(t(`diario.estado.${e}`)).not.toMatch(/^diario\./);
    for (const c of ["ensolarado", "parcialmente_nublado", "nublado", "chuvoso"]) expect(t(`diario.clima.${c}`)).not.toMatch(/^diario\./);
    for (const p of ["completo", "essencial"]) expect(t(`diario.plano.${p}`)).not.toMatch(/^diario\./);
    for (const b of ["b1", "b2", "b3", "b4"]) expect(t(`diario.oferta.${b}`)).not.toMatch(/^diario\./);
  });
});
