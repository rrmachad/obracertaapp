// Aviso «Tenha a Obra Certa à mão»: quando mostrar e em que aparelho.
// A lógica é pura (testável); o registo do beforeinstallprompt e o armazenamento ficam no fim.

export type Plataforma = "instalada" | "android" | "iphone" | "inapp" | "outro";

export interface EstadoAviso {
  /** Quantas vezes o aviso já apareceu sozinho (o do Perfil não conta). */
  vezes: number;
  /** Até quando fica escondido depois de «Agora não» (ms desde 1970). */
  adiadoAte: number | null;
}

export const MAX_VEZES = 2;
export const ADIAR_MS = 3 * 24 * 60 * 60 * 1000;
export const ESTADO_INICIAL: EstadoAviso = { vezes: 0, adiadoAte: null };

/** Em que caso está o aparelho. A app já instalada ganha a todos. */
export function detectarPlataforma(ua: string, standalone: boolean): Plataforma {
  if (standalone) return "instalada";
  if (/FBAN|FBAV|Instagram/i.test(ua)) return "inapp";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iphone";
  if (/Android/i.test(ua)) return "android";
  return "outro";
}

/** Mostrar sozinho (depois do PDF)? Só no telemóvel, no máximo 2 vezes e nunca durante os 3 dias de «Agora não». */
export function deveMostrar(p: Plataforma, e: EstadoAviso, agora: number): boolean {
  if (p !== "android" && p !== "iphone" && p !== "inapp") return false;
  if (e.vezes >= MAX_VEZES) return false;
  return !e.adiadoAte || agora >= e.adiadoAte;
}

export const depoisDeMostrar = (e: EstadoAviso): EstadoAviso => ({ ...e, vezes: e.vezes + 1 });
export const depoisDeAgoraNao = (e: EstadoAviso, agora: number): EstadoAviso => ({ ...e, adiadoAte: agora + ADIAR_MS });

/** Junta o que está no aparelho com o que está no perfil: fica o mais restritivo. */
export function juntar(a: EstadoAviso, b: EstadoAviso): EstadoAviso {
  const adiados = [a.adiadoAte, b.adiadoAte].filter((x): x is number => typeof x === "number");
  return { vezes: Math.max(a.vezes, b.vezes), adiadoAte: adiados.length ? Math.max(...adiados) : null };
}

/** Lê um estado de fonte desconhecida (localStorage, user_metadata) sem rebentar. */
export function lerEstado(bruto: unknown): EstadoAviso {
  if (!bruto || typeof bruto !== "object") return ESTADO_INICIAL;
  const o = bruto as Record<string, unknown>;
  const vezes = typeof o.vezes === "number" && Number.isFinite(o.vezes) ? Math.max(0, Math.floor(o.vezes)) : 0;
  const adiadoAte = typeof o.adiadoAte === "number" && Number.isFinite(o.adiadoAte) ? o.adiadoAte : null;
  return { vezes, adiadoAte };
}

// ---------- navegador ----------

/** O evento do Chrome (Android) que permite abrir a janela nativa de instalação. */
export interface EventoInstalar extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let eventoGuardado: EventoInstalar | null = null;

/** Chamar uma vez no arranque: o Chrome dispara o beforeinstallprompt cedo e só uma vez. */
export function ouvirInstalacao(janela: Window = window) {
  janela.addEventListener("beforeinstallprompt", (ev) => {
    ev.preventDefault(); // não mostrar a barra do Chrome; o nosso aviso decide quando
    eventoGuardado = ev as EventoInstalar;
  });
  janela.addEventListener("appinstalled", () => {
    eventoGuardado = null;
  });
}

export const temPromptNativo = () => !!eventoGuardado;

/** Abre a janela nativa do Android. Devolve true se a pessoa aceitou. */
export async function pedirInstalacao(): Promise<boolean> {
  const ev = eventoGuardado;
  if (!ev) return false;
  eventoGuardado = null; // o mesmo evento só serve uma vez
  await ev.prompt();
  const { outcome } = await ev.userChoice;
  return outcome === "accepted";
}

export function plataformaAtual(): Plataforma {
  if (typeof window === "undefined") return "outro";
  const standalone =
    (typeof window.matchMedia === "function" && window.matchMedia("(display-mode: standalone)").matches) ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return detectarPlataforma(navigator.userAgent, standalone);
}

const CHAVE = "orcamentos_aviso_instalar";

export function estadoLocal(): EstadoAviso {
  try {
    return lerEstado(JSON.parse(localStorage.getItem(CHAVE) ?? "null"));
  } catch {
    return ESTADO_INICIAL;
  }
}

export function guardarLocal(e: EstadoAviso) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(e));
  } catch {
    /* sem armazenamento: ignora */
  }
}
