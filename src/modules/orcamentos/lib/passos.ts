// «O que está incluído»: passos de cada serviço. No orçamento só se guardam os que o profissional escolheu.
import sugestoes from "../conteudos/incluido.json";

export const MAX_PASSOS = 20;
export const MAX_LETRAS_PASSO = 120;

export interface Passo {
  texto: string;
  marcado: boolean;
}

/** Passos sugeridos para um serviço do catálogo (vazio se não houver, ou se for um serviço livre). */
export function sugestoesDe(chave: string | null | undefined): string[] {
  const todas = sugestoes as Record<string, string[]>;
  return chave && Object.prototype.hasOwnProperty.call(todas, chave) ? limparPassos(todas[chave]) : [];
}

const LIGACOES = new Set("a o as os e de do da dos das em no na nos nas com para por um uma ao aos que".split(" "));

/** Raízes das palavras que contam, para reconhecer o mesmo passo dito de outra forma («proteção do chão» = «Proteger o chão»). */
function raizes(texto: string): string {
  const palavras = texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((p) => p && !LIGACOES.has(p));
  return [...new Set(palavras.map((p) => p.slice(0, 4)))].sort().join(" ");
}

export const mesmoPasso = (a: string, b: string): boolean => raizes(a) === raizes(b);

/** O passo já diz o que a sugestão diz, mesmo com mais texto («Proteger o chão com cartão» cobre «Proteger o chão»). */
export function cobre(passo: string, sugestao: string): boolean {
  const tem = new Set(raizes(passo).split(" "));
  return raizes(sugestao).split(" ").every((r) => tem.has(r));
}

/** Uma linha por passo, sem vazios nem repetidos, dentro dos limites. */
export function limparPassos(passos: unknown): string[] {
  if (!Array.isArray(passos)) return [];
  const saida: string[] = [];
  for (const p of passos) {
    if (typeof p !== "string") continue;
    const texto = p.replace(/\s+/g, " ").trim().slice(0, MAX_LETRAS_PASSO).trim();
    if (texto && !saida.some((x) => x.toLowerCase() === texto.toLowerCase())) saida.push(texto);
    if (saida.length === MAX_PASSOS) break;
  }
  return saida;
}

/** Passos ditos por voz: os que já existem na sugestão ficam com o texto da sugestão, para não aparecerem duas vezes. */
export function passosDitos(ditos: unknown, chave: string | null | undefined): string[] {
  const sug = sugestoesDe(chave);
  return limparPassos(limparPassos(ditos).map((d) => sug.find((s) => mesmoPasso(s, d)) ?? d));
}

/** Lista do ecrã: os escolhidos (marcados) e as sugestões que faltam (por marcar), pela ordem da sugestão. */
export function listaDePassos(escolhidos: string[] | null | undefined, chave: string | null | undefined): Passo[] {
  const lista: Passo[] = limparPassos(escolhidos).map((texto) => ({ texto, marcado: true }));
  let depoisDe = -1;
  for (const s of sugestoesDe(chave)) {
    const i = lista.findIndex((p) => cobre(p.texto, s));
    if (i >= 0) {
      depoisDe = i;
      continue;
    }
    lista.splice(++depoisDe, 0, { texto: s, marcado: false });
  }
  return lista;
}

export const passosMarcados = (lista: Passo[]): string[] => limparPassos(lista.filter((p) => p.marcado).map((p) => p.texto));
