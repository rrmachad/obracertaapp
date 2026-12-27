// Voz: áudio -> transcrição -> serviços do catálogo com quantidade, unidade e preço (se dito) e o nome do cliente.
// O áudio não é guardado. Os fornecedores ficam atrás de funções para os testes usarem fakes.
import type { Limitador } from "./limitador.js";

export const UNIDADES = ["m²", "m", "un", "hora", "dia", "vg"] as const;
export const LIMITE_DIARIO = 100;
export const LIMITE_GLOBAL_DIARIO = 5000;
export const LIMITE_AUDIO = 4 * 1024 * 1024; // ~4 MB chega para ~2 min de opus/aac
const DIA_MS = 24 * 60 * 60 * 1000;

export interface ServicoCatalogo {
  chave: string;
  nome: string;
  unidade_padrao: string;
  sinonimos: string[];
}

export interface ItemExtraido {
  chave: string | null;
  descricao: string;
  quantidade: number | null;
  unidade: string;
  /** Preço por unidade, sem IVA, se foi dito (ou calculado do total dito e da quantidade). */
  preco_unitario: number | null;
  /** Preço global do serviço dito sem quantidade (ex.: «500 euros pela pintura»). */
  preco_total: number | null;
  /** Passos ditos para este serviço («com proteção do chão e lixagem»). Só vai na resposta quando há algum. */
  incluido?: string[];
}

export interface DepsVoz {
  /** Devolve o id do utilizador se o token for válido e tiver o direito orcamento_voz; null caso contrário. */
  utilizadorComAcesso(token: string): Promise<string | null>;
  catalogo(): Promise<ServicoCatalogo[]>;
  transcrever(audio: Buffer, tipo: string): Promise<string>;
  extrair(texto: string, catalogo: ServicoCatalogo[]): Promise<unknown>;
  limitador: Limitador;
  agora: () => number;
  log: (linha: string) => void;
}

export interface RespostaVoz {
  status: number;
  corpo: Record<string, unknown>;
}

const preco = (v: unknown): number | null => {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v.replace(/\s/g, "").replace(",", ".")) : NaN;
  return Number.isFinite(n) && n > 0 && n < 1_000_000 ? Math.round(n * 100) / 100 : null;
};

const TITULOS = /^(o |a )?(senhor|senhora|sr\.?|sra\.?|dona|dom|d\.|doutor|doutora|dr\.?|dra\.?|engenheiro|engenheira|eng\.?)\s+/i;

/** Nome do cliente dito na fala: sem títulos, até 80 caracteres, só se tiver letras. */
export function limparCliente(bruto: unknown): string | null {
  const v = (bruto as { cliente_nome?: unknown } | null)?.cliente_nome;
  if (typeof v !== "string") return null;
  let nome = v.replace(/\s+/g, " ").trim();
  for (let i = 0; i < 2; i++) nome = nome.replace(TITULOS, "");
  nome = nome.replace(/[^\p{L}\p{M} '.-]/gu, "").trim().slice(0, 80);
  return /\p{L}{2,}/u.test(nome) ? nome : null;
}

const LIGACOES = new Set("a o as os e de do da dos das em no na nos nas com para por um uma ao aos que".split(" "));
const NUMEROS: Record<string, string> = { uma: "1", um: "1", duas: "2", dois: "2", tres: "3", quatro: "4", cinco: "5", seis: "6" };

const palavrasDe = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map((p) => NUMEROS[p] ?? p);
const raiz = (p: string) => p.slice(0, 4);

/**
 * Passos incluídos que foram mesmo ditos. O que vai no PDF é um compromisso do profissional, por isso não se confia
 * só no modelo: todas as palavras do passo têm de estar na mesma frase da fala, e sem um «sem» ou «não» antes.
 */
export function limparIncluido(bruto: unknown, fala: string): string[] {
  if (!Array.isArray(bruto)) return [];
  const frases = fala.split(/[.,;:!?\n]+|\s(?:mas|porém)\s/i).map(palavrasDe);
  const saida: string[] = [];
  for (const x of bruto) {
    if (typeof x !== "string") continue;
    const passo = x.replace(/\s+/g, " ").trim().slice(0, 120).trim();
    const pedidas = palavrasDe(passo).filter((p) => !LIGACOES.has(p));
    if (!pedidas.length || saida.some((s) => s.toLowerCase() === passo.toLowerCase())) continue;
    const dito = frases.some((frase) => {
      const onde = pedidas.map((p) => frase.findIndex((f) => (p.length < 4 ? f === p : raiz(f) === raiz(p))));
      if (onde.some((i) => i < 0)) return false;
      const inicio = Math.min(...onde);
      const antes = frase.slice(0, inicio);
      // A negação vale até ao fim da frase, salvo se depois vier um «com» («sem primário, com lixagem»).
      return !antes.slice(antes.lastIndexOf("com") + 1).some((p) => p === "sem" || p === "nao" || p === "nem");
    });
    if (dito) saida.push(passo[0].toUpperCase() + passo.slice(1));
    if (saida.length === 20) break;
  }
  return saida;
}

/** Valida e limpa o que o modelo devolveu: só chaves do catálogo, números positivos, unidades conhecidas. */
export function limparItens(bruto: unknown, catalogo: ServicoCatalogo[], fala = ""): ItemExtraido[] {
  const lista = (bruto as { itens?: unknown } | null)?.itens;
  if (!Array.isArray(lista)) return [];
  const porChave = new Map(catalogo.map((s) => [s.chave, s]));
  const saida: ItemExtraido[] = [];
  for (const x of lista.slice(0, 20)) {
    if (!x || typeof x !== "object") continue;
    const o = x as Record<string, unknown>;
    const chave = typeof o.chave === "string" && porChave.has(o.chave) ? o.chave : null;
    const servico = chave ? porChave.get(chave)! : null;
    const descricaoBruta = typeof o.descricao === "string" ? o.descricao.trim().slice(0, 120) : "";
    const descricao = servico ? servico.nome : descricaoBruta;
    if (!descricao) continue;
    const q = typeof o.quantidade === "number" ? o.quantidade : typeof o.quantidade === "string" ? Number(o.quantidade.replace(",", ".")) : NaN;
    const quantidade = Number.isFinite(q) && q > 0 && q < 100000 ? Math.round(q * 1000) / 1000 : null;
    const unidadeDita = typeof o.unidade === "string" && (UNIDADES as readonly string[]).includes(o.unidade) ? o.unidade : null;
    const unidade = servico ? servico.unidade_padrao : unidadeDita ?? "un";
    let preco_unitario = preco(o.preco_unitario);
    let preco_total = preco(o.preco_total);
    // Total dito com quantidade: passa a preço por unidade (ao cêntimo).
    if (preco_unitario === null && preco_total !== null && quantidade !== null) {
      preco_unitario = Math.round((preco_total / quantidade) * 100) / 100;
      preco_total = null;
    }
    if (preco_unitario !== null) preco_total = null;
    const incluido = limparIncluido(o.incluido, fala);
    saida.push({ chave, descricao, quantidade, unidade, preco_unitario, preco_total, ...(incluido.length ? { incluido } : {}) });
  }
  return saida;
}

export async function interpretarVoz(
  autorizacao: string | undefined,
  audio: Buffer,
  tipo: string,
  deps: DepsVoz,
): Promise<RespostaVoz> {
  const token = (autorizacao ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return { status: 401, corpo: { ok: false, erro: "sem_sessao" } };
  const uid = await deps.utilizadorComAcesso(token);
  if (!uid) return { status: 403, corpo: { ok: false, erro: "sem_acesso" } };
  if (audio.length < 1000) return { status: 400, corpo: { ok: false, erro: "audio_vazio" } };
  if (!/^audio\/|^video\/webm|^video\/mp4|^application\/octet-stream/.test(tipo)) {
    return { status: 415, corpo: { ok: false, erro: "formato" } };
  }
  const agora = deps.agora();
  if (!deps.limitador.tentar(`voz:${uid}`, LIMITE_DIARIO, DIA_MS, agora)) {
    return { status: 429, corpo: { ok: false, erro: "limite_diario" } };
  }
  if (!deps.limitador.tentar("voz:global", LIMITE_GLOBAL_DIARIO, DIA_MS, agora)) {
    deps.log("voz: teto global diário atingido");
    return { status: 429, corpo: { ok: false, erro: "limite_global" } };
  }

  const t0 = deps.agora();
  let texto: string;
  try {
    texto = (await deps.transcrever(audio, tipo)).trim();
  } catch (e) {
    deps.log(`voz: transcrição falhou (${e instanceof Error ? e.message.slice(0, 120) : "?"})`);
    return { status: 502, corpo: { ok: false, erro: "transcricao" } };
  }
  if (!texto) return { status: 200, corpo: { ok: true, texto: "", itens: [], cliente_nome: null } };

  try {
    const catalogo = await deps.catalogo();
    const bruto = await deps.extrair(texto, catalogo);
    const itens = limparItens(bruto, catalogo, texto);
    const cliente_nome = limparCliente(bruto);
    deps.log(`voz: ${itens.length} item(ns) em ${deps.agora() - t0} ms`);
    return { status: 200, corpo: { ok: true, texto, itens, cliente_nome } };
  } catch (e) {
    deps.log(`voz: extração falhou (${e instanceof Error ? e.message.slice(0, 120) : "?"})`);
    // A transcrição serve na mesma: o profissional vê o texto e escolhe à mão.
    return { status: 200, corpo: { ok: true, texto, itens: [], cliente_nome: null, aviso: "extracao" } };
  }
}
