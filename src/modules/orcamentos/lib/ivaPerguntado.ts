// Pergunta do IVA habitual no 1.º orçamento: feita uma só vez por telemóvel.

/** Marca no telemóvel que a pergunta do IVA já foi feita (uma só vez). */
export const CHAVE_IVA_PERGUNTADO = "oc.ivaPerguntado";

export function ivaJaPerguntado(): boolean {
  try {
    return localStorage.getItem(CHAVE_IVA_PERGUNTADO) === "1";
  } catch {
    return true;
  }
}

export function marcarIvaPerguntado() {
  try {
    localStorage.setItem(CHAVE_IVA_PERGUNTADO, "1");
  } catch {
    /* sem armazenamento: volta a perguntar, sem mal */
  }
}
