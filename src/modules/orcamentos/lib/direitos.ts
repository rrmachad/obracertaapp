import { createContext, useContext } from "react";
import type { Direitos } from "./acesso";

export interface ValorDireitos {
  direitos: Direitos;
  /** Volta a ler os direitos (ex.: depois de comprar o Diário noutro separador). */
  reler: () => void;
}

export const DireitosContexto = createContext<ValorDireitos | null>(null);

/** Dentro das rotas protegidas. Fora delas (ex.: /entrar) devolve null. */
export function useDireitos(): ValorDireitos | null {
  return useContext(DireitosContexto);
}
