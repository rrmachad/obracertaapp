import { useCallback, useEffect, useState } from "react";
import { compraPendente, limparCompraPendente, listarExtras, marcarCompraPendente, type ChaveExtra } from "./extras";

const INTERVALO_MS = 10_000;

/**
 * Extras da conta. Volta a verificar ao regressar à app (foco) e, enquanto houver uma compra à espera
 * de confirmação, de 10 em 10 segundos com a app à vista.
 */
export function useExtras() {
  const [extras, setExtras] = useState<Set<ChaveExtra> | null>(null);
  const [pendentes, setPendentes] = useState<Set<ChaveExtra>>(new Set());

  const atualizar = useCallback(async () => {
    const s = await listarExtras().catch(() => null);
    if (!s) return;
    const p = new Set<ChaveExtra>();
    for (const c of ["clientes", "materiais"] as ChaveExtra[]) {
      if (s.has(c)) limparCompraPendente(c);
      else if (compraPendente(c)) p.add(c);
    }
    setExtras(s);
    setPendentes(p);
  }, []);

  useEffect(() => {
    void atualizar();
    const aoVoltar = () => {
      if (document.visibilityState === "visible") void atualizar();
    };
    window.addEventListener("focus", aoVoltar);
    document.addEventListener("visibilitychange", aoVoltar);
    return () => {
      window.removeEventListener("focus", aoVoltar);
      document.removeEventListener("visibilitychange", aoVoltar);
    };
  }, [atualizar]);

  useEffect(() => {
    if (pendentes.size === 0) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") void atualizar();
    }, INTERVALO_MS);
    return () => window.clearInterval(id);
  }, [pendentes, atualizar]);

  const comecarCompra = useCallback((c: ChaveExtra) => {
    marcarCompraPendente(c);
    setPendentes((p) => new Set(p).add(c));
  }, []);

  return { extras, pendentes, comecarCompra, atualizar };
}
