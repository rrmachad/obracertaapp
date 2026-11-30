import pt from "./pt-PT.json";

type Vars = Record<string, string | number>;

// Tradução mínima (sem i18next, para o módulo ficar leve): chaves aninhadas "a.b.c" e {variavel}.
export function t(chave: string, vars?: Vars): string {
  let atual: unknown = pt;
  for (const parte of chave.split(".")) {
    if (atual && typeof atual === "object" && parte in (atual as object)) {
      atual = (atual as Record<string, unknown>)[parte];
    } else {
      return chave;
    }
  }
  if (typeof atual !== "string") return chave;
  if (!vars) return atual;
  return atual.replace(/\{(\w+)\}/g, (original, nome) =>
    nome in vars ? String(vars[nome]) : original,
  );
}
