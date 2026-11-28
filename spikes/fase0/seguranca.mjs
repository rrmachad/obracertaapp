import { createHash, timingSafeEqual } from "node:crypto";

// Comparação em tempo constante (compara o SHA-256 de ambos para igualar tamanhos).
export function tokenValido(recebido, esperado) {
  if (typeof esperado !== "string" || esperado.length === 0) return false;
  if (typeof recebido !== "string") return false;
  const a = createHash("sha256").update(recebido).digest();
  const b = createHash("sha256").update(esperado).digest();
  return timingSafeEqual(a, b);
}

// Limitador em memória: máx. `max` pedidos por `janelaMs` por chave (IP).
export function criarLimitador(max = 60, janelaMs = 60_000, agora = () => Date.now()) {
  const mapa = new Map();
  return function permitir(chave) {
    const t = agora();
    const lista = (mapa.get(chave) || []).filter((x) => t - x < janelaMs);
    if (lista.length >= max) {
      mapa.set(chave, lista);
      return false;
    }
    lista.push(t);
    mapa.set(chave, lista);
    if (mapa.size > 5000) {
      for (const [k, v] of mapa) if (!v.some((x) => t - x < janelaMs)) mapa.delete(k);
    }
    return true;
  };
}
