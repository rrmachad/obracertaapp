import { t } from "../i18n/t";
import { formatarEuro } from "../lib/moeda";

const Inicio = () => (
  <section className="space-y-4">
    <h1 className="text-2xl font-bold">{t("inicio.titulo")}</h1>
    <p className="text-muted-foreground">{t("inicio.emBreve")}</p>
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="text-sm text-muted-foreground">{t("inicio.exemploRotulo")}</p>
      <p className="text-xl font-semibold" data-testid="exemplo-preco">
        {formatarEuro(1234.5)}
      </p>
    </div>
  </section>
);

export default Inicio;
