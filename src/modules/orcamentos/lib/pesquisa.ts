// Procura de serviços por nome ou sinónimo, sem acentos e sem maiúsculas.

export interface ServicoPesquisavel {
  chave: string;
  nome: string;
  sinonimos: string[];
  lancamento: boolean;
  ordem: number;
}

export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9²]+/g, " ")
    .trim();
}

// Palavras que não ajudam a distinguir serviços.
const VAZIAS = new Set(["de", "da", "do", "das", "dos", "a", "o", "as", "os", "e", "em", "no", "na", "um", "uma", "para", "com"]);

function palavras(texto: string): string[] {
  return normalizar(texto)
    .split(" ")
    .filter((p) => p && !VAZIAS.has(p));
}

/** Pontuação de um texto (nome ou sinónimo) para a consulta. 0 = não corresponde. */
function pontuar(texto: string, consulta: string, termos: string[]): number {
  const alvo = normalizar(texto);
  if (!alvo) return 0;
  if (alvo === consulta) return 100;
  if (alvo.startsWith(consulta)) return 80;
  if (alvo.includes(consulta)) return 60;
  const doAlvo = alvo.split(" ");
  // Todas as palavras da consulta aparecem (início de palavra; tolera plural e «teto/tecto»).
  const todas = termos.every((t) => doAlvo.some((p) => p.startsWith(t) || (t.startsWith(p) && p.length >= 4)));
  return todas ? 40 : 0;
}

export function procurarServicos<T extends ServicoPesquisavel>(catalogo: T[], texto: string, limite = 8): T[] {
  const consulta = normalizar(texto);
  const termos = palavras(texto);
  if (!consulta || termos.length === 0) return [];
  const resultados: { s: T; pontos: number }[] = [];
  for (const s of catalogo) {
    let melhor = pontuar(s.nome, consulta, termos) + 5; // o nome oficial ganha empates
    if (melhor === 5) melhor = 0;
    for (const sin of s.sinonimos) melhor = Math.max(melhor, pontuar(sin, consulta, termos));
    if (melhor > 0) resultados.push({ s, pontos: melhor + (s.lancamento ? 3 : 0) });
  }
  resultados.sort((a, b) => b.pontos - a.pontos || a.s.ordem - b.s.ordem);
  return resultados.slice(0, limite).map((r) => r.s);
}
