import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { t } from "../i18n/t";
import type { Orcamento } from "../lib/dados";
import { useDireitos } from "../lib/direitos";
import { useOfertaDiario } from "../lib/ofertaDiario";

/** O orçamento aberto mostra a caixa que oferece o Diário? (serve para não juntar outra oferta no mesmo ecrã) */
export function useOfertaNaPonte(orc: Pick<Orcamento, "id" | "estado" | "obra_id"> | null): boolean {
  const plano = useDireitos()?.direitos.diario ?? null;
  const oferta = useOfertaDiario();
  return !!orc?.id && orc.estado === "aprovado" && !orc.obra_id && !plano && oferta === true;
}

/**
 * U8 · Orçamento aprovado → obra do Diário. Quem não tem o Diário vê a oferta (/obras).
 * A camada do Diário só se descarrega ao tocar no botão, para o Editor continuar leve.
 */
const PonteObra = ({ orc }: { orc: Orcamento }) => {
  const plano = useDireitos()?.direitos.diario ?? null;
  const oferta = useOfertaDiario();
  const navegar = useNavigate();
  const [aCriar, setACriar] = useState(false);
  const [erro, setErro] = useState<"" | "limite" | "falhou">("");

  if (orc.estado !== "aprovado" || !orc.id) return null;

  const caixa = "space-y-2 rounded-xl border border-primary/40 bg-primary/5 p-4";

  if (orc.obra_id) {
    return (
      <div className={caixa} data-testid="ponte-obra">
        <p className="font-semibold">{t("orc.ponte.ligadaTitulo")}</p>
        <Link to={`/obras/${orc.obra_id}`} className="flex h-11 items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground">
          {t("orc.ponte.abrir")}
        </Link>
      </div>
    );
  }

  if (!plano) {
    if (!oferta) return null; // oferta do Diário desligada (chave DIARIO_OFERTA)
    return (
      <div className={caixa} data-testid="ponte-obra">
        <p className="font-semibold">{t("orc.ponte.titulo")}</p>
        <p className="text-sm text-muted-foreground">{t("orc.ponte.semDiario")}</p>
        <Link to="/obras" className="flex h-11 items-center justify-center rounded-xl border border-primary font-bold text-primary">
          {t("orc.ponte.conhecer")}
        </Link>
      </div>
    );
  }

  const comecar = async () => {
    setACriar(true);
    setErro("");
    try {
      const { comecarObraDoOrcamento, LimiteEssencial } = await import("../lib/diario");
      try {
        const obra = await comecarObraDoOrcamento({
          id: orc.id as string,
          cliente_nome: orc.cliente_nome,
          local_obra: orc.local_obra,
          numero: orc.numero,
        });
        navegar(`/obras/${obra.id}`);
      } catch (e) {
        setErro(e instanceof LimiteEssencial || (e as Error)?.message === "limite_essencial" ? "limite" : "falhou");
        setACriar(false);
      }
    } catch {
      setErro("falhou");
      setACriar(false);
    }
  };

  return (
    <div className={caixa} data-testid="ponte-obra">
      <p className="font-semibold">{t("orc.ponte.titulo")}</p>
      <p className="text-sm text-muted-foreground">{t("orc.ponte.texto")}</p>
      <button
        type="button"
        onClick={comecar}
        disabled={aCriar}
        className="flex h-11 w-full items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground disabled:opacity-60"
      >
        {aCriar ? t("diario.aGuardar") : t("orc.ponte.comecar")}
      </button>
      {erro === "limite" && (
        <p className="text-sm">
          {t("diario.limite.texto")}{" "}
          <Link to="/obras" className="font-semibold text-primary underline">
            {t("orc.ponte.verObras")}
          </Link>
        </p>
      )}
      {erro === "falhou" && <p className="text-sm text-destructive">{t("diario.erro.guardar")}</p>}
    </div>
  );
};

export default PonteObra;
