// Rastreio da página de vendas: só o script da CashFlow (que trata do pixel Meta e da CAPI).
// RGPD: o script só entra no <head> depois de a pessoa aceitar cookies de marketing.
// O servidor NÃO envia a compra para a Meta: quem o faz é a CashFlow (webhook da Hotmart).

/**
 * Cole aqui o código da CashFlow tal como vem («Página hospedada fora», etapa 1.2), entre crases.
 * Pode ser um ou mais <script> (com src ou com código). Vazio = sem rastreio e sem aviso de cookies.
 */
export const SCRIPT_RASTREIO = `<script src="https://cashflow.mentoriaprocesso.com/t/p.js?w=3e6fe249-0587-4ea4-ab53-eed00ab731cb&o=13391f0c-9bd3-47fe-8ab2-42bbfc7d57a1" data-offer="13391f0c-9bd3-47fe-8ab2-42bbfc7d57a1" data-nowprocket data-no-minify="1" data-no-optimize="1" data-cfasync="false" async></script>`;

const CHAVE = "oc_consentimento_marketing";
export type Consentimento = "aceite" | "recusado" | null;

export function lerConsentimento(): Consentimento {
  try {
    const v = localStorage.getItem(CHAVE);
    return v === "aceite" || v === "recusado" ? v : null;
  } catch {
    return null;
  }
}

export function gravarConsentimento(v: "aceite" | "recusado") {
  try {
    localStorage.setItem(CHAVE, v);
  } catch {
    /* navegação privada: vale só nesta visita */
  }
}

let injetado = false;

/** Copia cada <script> do código para o <head> (scripts vindos de innerHTML não correm, por isso recriam-se). */
export function injetarRastreio(codigo: string = SCRIPT_RASTREIO, doc: Document = document): number {
  if (injetado || !codigo.trim()) return 0;
  const molde = doc.createElement("template");
  molde.innerHTML = codigo.trim();
  let n = 0;
  molde.content.querySelectorAll("script").forEach((orig) => {
    const s = doc.createElement("script");
    for (const a of Array.from(orig.attributes)) s.setAttribute(a.name, a.value);
    s.text = orig.text;
    s.dataset.rastreio = "cashflow";
    doc.head.appendChild(s);
    n++;
  });
  injetado = n > 0;
  return n;
}

/** Só para testes. */
export function _reporRastreio() {
  injetado = false;
}
