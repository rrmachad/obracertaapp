import { useState } from "react";
import { Link } from "react-router-dom";
import { t } from "../i18n/t";
import { linkDoExtra, URL_COMPRA_EXTRA } from "../lib/extras";
import { useExtras } from "../lib/useExtras";
import Desbloquear from "./Desbloquear";

/**
 * Extras (order bumps). Quem os tem: descarrega ou abre. Quem não os tem: cadeado, preço e «Desbloquear»
 * (só quando há link de compra). Sem nada para mostrar, não aparece.
 */
const Extras = () => {
  const { extras, pendentes, comecarCompra } = useExtras();
  const [aDescarregar, setADescarregar] = useState(false);
  const [erro, setErro] = useState(false);

  if (!extras) return null;
  const temKit = extras.has("clientes");
  const mostrarKit = temKit || !!URL_COMPRA_EXTRA.clientes;
  const temMateriais = extras.has("materiais");
  const mostrarMateriais = temMateriais || !!URL_COMPRA_EXTRA.materiais;
  if (!mostrarKit && !mostrarMateriais) return null;

  const descarregar = async () => {
    setErro(false);
    setADescarregar(true);
    const link = await linkDoExtra("clientes").catch(() => null);
    setADescarregar(false);
    if (!link) return setErro(true);
    window.location.assign(link);
  };

  return (
    <section
      className="space-y-2 rounded-xl border border-border bg-card p-3"
      data-testid="extras"
      aria-labelledby="titulo-extras"
    >
      <h2 id="titulo-extras" className="font-semibold">
        {t("orc.extras.titulo")}
      </h2>
      {mostrarKit && (
        <div
          className={`flex gap-3 rounded-lg bg-accent/15 p-2 ${temKit ? "items-center" : "flex-col"}`}
          data-testid="extra-clientes"
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">
              {!temKit && (
                <span aria-label={t("orc.extras.bloqueado")}>🔒 </span>
              )}
              {t("orc.extras.clientes.nome")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("orc.extras.clientes.texto")}
            </p>
          </div>
          {temKit ? (
            <button
              type="button"
              onClick={descarregar}
              disabled={aDescarregar}
              className="shrink-0 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-60"
            >
              {aDescarregar
                ? t("orc.extras.aAbrir")
                : t("orc.extras.descarregar")}
            </button>
          ) : (
            <Desbloquear
              chave="clientes"
              pendente={pendentes.has("clientes")}
              aoComecar={() => comecarCompra("clientes")}
            />
          )}
        </div>
      )}
      {mostrarMateriais && (
        <div
          className={`flex gap-3 rounded-lg bg-accent/15 p-2 ${temMateriais ? "items-center" : "flex-col"}`}
          data-testid="extra-materiais"
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">
              {!temMateriais && (
                <span aria-label={t("orc.extras.bloqueado")}>🔒 </span>
              )}
              {t("orc.extras.materiais.nome")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("orc.extras.materiais.texto")}
            </p>
          </div>
          {temMateriais ? (
            <Link
              to="/materiais"
              className="shrink-0 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground"
            >
              {t("orc.extras.materiais.abrir")}
            </Link>
          ) : (
            <Desbloquear
              chave="materiais"
              pendente={pendentes.has("materiais")}
              aoComecar={() => comecarCompra("materiais")}
            />
          )}
        </div>
      )}
      {erro && (
        <p className="text-sm text-destructive" role="alert">
          {t("orc.extras.erro")}
        </p>
      )}
    </section>
  );
};

export default Extras;
