// Voz no cliente: saber se está ligada, gravar e mandar o áudio ao servidor. O áudio não fica guardado.
import { itemDoServico, itemLivre, type Item, type Servico } from "./dados";
import { passosDitos } from "./passos";
import { supabase } from "./supabase";

export interface ItemFalado {
  chave: string | null;
  descricao: string;
  quantidade: number | null;
  unidade: string;
  /** Preço por unidade dito (sem IVA). Pode faltar em respostas de servidores antigos. */
  preco_unitario?: number | null;
  /** Preço do serviço todo, dito sem quantidade. */
  preco_total?: number | null;
  /** Passos ditos para este serviço («com proteção do chão»). Pode faltar em respostas de servidores antigos. */
  incluido?: string[];
}

export interface RespostaVoz {
  texto: string;
  itens: ItemFalado[];
  /** Nome do cliente dito na fala, se houver. */
  cliente_nome?: string | null;
  aviso?: string;
}

export type ErroVoz = "sem_microfone" | "limite_diario" | "limite_global" | "sem_acesso" | "rede" | "falhou";

export class FalhaVoz extends Error {
  constructor(readonly codigo: ErroVoz) {
    super(codigo);
  }
}

let ligada: Promise<boolean> | null = null;

/** O servidor diz se a voz está ligada (chaves no ambiente). O navegador tem de saber gravar. */
export function vozDisponivel(): Promise<boolean> {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    return Promise.resolve(false);
  }
  if (!ligada) {
    ligada = fetch("/api/orcamentos/saude")
      .then((r) => (r.ok ? r.json() : { voz: false }))
      .then((j: { voz?: boolean }) => j.voz === true)
      .catch(() => false);
  }
  return ligada;
}

/** Escolhe um formato que o navegador grava: webm/opus (Android, desktop) ou mp4/aac (iPhone). */
export function tipoDeGravacao(): string {
  const candidatos = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
  for (const c of candidatos) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported?.(c)) return c;
  }
  return "";
}

export async function interpretarAudio(audio: Blob): Promise<RespostaVoz> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new FalhaVoz("sem_acesso");
  let r: Response;
  try {
    r = await fetch("/api/orcamentos/voz/interpretar", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": audio.type || "audio/webm" },
      body: audio,
    });
  } catch {
    throw new FalhaVoz("rede");
  }
  const j = (await r.json().catch(() => ({}))) as Partial<RespostaVoz> & { erro?: string };
  if (r.status === 429) throw new FalhaVoz(j.erro === "limite_global" ? "limite_global" : "limite_diario");
  if (r.status === 401 || r.status === 403) throw new FalhaVoz("sem_acesso");
  if (!r.ok) throw new FalhaVoz("falhou");
  return {
    texto: j.texto ?? "",
    itens: Array.isArray(j.itens) ? j.itens : [],
    cliente_nome: typeof j.cliente_nome === "string" && j.cliente_nome.trim() ? j.cliente_nome.trim() : null,
    aviso: j.aviso,
  };
}

/** Converte o que foi dito em linhas do orçamento, com os preços de referência do catálogo. */
export function itemDoFalado(f: ItemFalado, catalogo: Servico[], texto: string): Item {
  const s = f.chave ? catalogo.find((c) => c.chave === f.chave) : undefined;
  const base = s ? itemDoServico(s) : { ...itemLivre(f.descricao), unidade: f.unidade || "un" };
  const passos = passosDitos(f.incluido, s?.chave);
  const item: Item = {
    ...base,
    ...(passos.length ? { incluido: passos } : {}),
    quantidade: f.quantidade !== null && Number.isFinite(f.quantidade) && f.quantidade > 0 ? f.quantidade : NaN,
    origem: "voz",
    transcricao_original: texto.slice(0, 500),
  };
  // O preço dito vale mais do que a referência: fica como «o meu preço» (as referências continuam à vista).
  if (precoValido(f.preco_unitario)) return { ...item, nivel_preco: "proprio", preco_unitario: f.preco_unitario };
  // Preço global sem quantidade: uma verba (1 vg) com esse valor.
  if (precoValido(f.preco_total) && !Number.isFinite(item.quantidade)) {
    return { ...item, quantidade: 1, unidade: "vg", nivel_preco: "proprio", preco_unitario: f.preco_total };
  }
  return item;
}

const precoValido = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v) && v > 0;

/** Texto curto do preço dito, para a revisão antes de acrescentar. */
export function precoDito(f: ItemFalado, euro: (v: number) => string): string | null {
  if (precoValido(f.preco_unitario)) return `${euro(f.preco_unitario)}/${f.unidade}`;
  if (precoValido(f.preco_total)) return euro(f.preco_total);
  return null;
}
