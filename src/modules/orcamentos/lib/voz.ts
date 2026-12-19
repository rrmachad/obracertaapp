// Voz no cliente: saber se está ligada, gravar e mandar o áudio ao servidor. O áudio não fica guardado.
import { itemDoServico, itemLivre, type Item, type Servico } from "./dados";
import { supabase } from "./supabase";

export interface ItemFalado {
  chave: string | null;
  descricao: string;
  quantidade: number | null;
  unidade: string;
}

export interface RespostaVoz {
  texto: string;
  itens: ItemFalado[];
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
  return { texto: j.texto ?? "", itens: Array.isArray(j.itens) ? j.itens : [], aviso: j.aviso };
}

/** Converte o que foi dito em linhas do orçamento, com os preços de referência do catálogo. */
export function itemDoFalado(f: ItemFalado, catalogo: Servico[], texto: string): Item {
  const s = f.chave ? catalogo.find((c) => c.chave === f.chave) : undefined;
  const base = s ? itemDoServico(s) : { ...itemLivre(f.descricao), unidade: f.unidade || "un" };
  return {
    ...base,
    quantidade: f.quantidade !== null && Number.isFinite(f.quantidade) && f.quantidade > 0 ? f.quantidade : NaN,
    origem: "voz",
    transcricao_original: texto.slice(0, 500),
  };
}
