import { useEffect, useState } from "react";
import { t } from "../i18n/t";
import { linkDoExtra, listarExtras, type ChaveExtra } from "../lib/extras";

/** Os extras comprados no checkout (order bumps). Não mostra nada a quem não tem nenhum. */
const Extras = () => {
  const [extras, setExtras] = useState<Set<ChaveExtra>>(new Set());
  const [aDescarregar, setADescarregar] = useState(false);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    let ativo = true;
    listarExtras().then((s) => ativo && setExtras(s), () => {});
    return () => {
      ativo = false;
    };
  }, []);

  if (!extras.has("clientes")) return null;

  const descarregar = async () => {
    setErro(false);
    setADescarregar(true);
    const link = await linkDoExtra("clientes").catch(() => null);
    setADescarregar(false);
    if (!link) return setErro(true);
    window.location.assign(link);
  };

  return (
    <section className="space-y-2 rounded-xl border border-border bg-card p-3" data-testid="extras" aria-labelledby="titulo-extras">
      <h2 id="titulo-extras" className="font-semibold">
        {t("orc.extras.titulo")}
      </h2>
      <div className="flex items-center gap-3 rounded-lg bg-accent/15 p-2" data-testid="extra-clientes">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{t("orc.extras.clientes.nome")}</p>
          <p className="text-xs text-muted-foreground">{t("orc.extras.clientes.texto")}</p>
        </div>
        <button
          type="button"
          onClick={descarregar}
          disabled={aDescarregar}
          className="shrink-0 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-60"
        >
          {aDescarregar ? t("orc.extras.aAbrir") : t("orc.extras.descarregar")}
        </button>
      </div>
      {erro && (
        <p className="text-sm text-destructive" role="alert">
          {t("orc.extras.erro")}
        </p>
      )}
    </section>
  );
};

export default Extras;
