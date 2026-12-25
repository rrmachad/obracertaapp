import { useEffect, useState } from "react";

/**
 * Chave da oferta do Diário dentro da app (P-0074). Enquanto os produtos não estiverem aprovados na Hotmart,
 * quem não tem o Diário não vê o separador «Obras», a caixa do orçamento aprovado nem a oferta em /obras.
 * Quem já tem o Diário usa-o sempre. As páginas /upsell e /downsell não dependem desta chave.
 * A chave é a variável DIARIO_OFERTA=1 no servidor (lida em /api/orcamentos/saude). Sem resposta: escondida.
 */
let pedido: Promise<boolean> | null = null;

export function lerOfertaDiario(): Promise<boolean> {
  pedido ??= fetch("/api/orcamentos/saude")
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { diario?: unknown } | null) => j?.diario === true)
    .catch(() => false);
  return pedido;
}

/** Só para testes. */
export function esquecerOfertaDiario() {
  pedido = null;
}

/** null enquanto não se sabe (trata-se como escondida). */
export function useOfertaDiario(): boolean | null {
  const [ligada, setLigada] = useState<boolean | null>(null);
  useEffect(() => {
    let vivo = true;
    void lerOfertaDiario().then((v) => vivo && setLigada(v));
    return () => {
      vivo = false;
    };
  }, []);
  return ligada;
}
