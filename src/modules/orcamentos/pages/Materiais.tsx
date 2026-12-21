import { useSearchParams } from "react-router-dom";
import CalculadoraMateriais from "../components/CalculadoraMateriais";
import { t } from "../i18n/t";

/** Ecrã /materiais (aberto a partir de «Os seus extras»). ?t=<trabalho>&area=<m²> pré-preenchem. */
const Materiais = () => {
  const [params] = useSearchParams();
  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">{t("orc.materiais.titulo")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("orc.materiais.subtitulo")}</p>
      </div>
      <CalculadoraMateriais trabalhoInicial={params.get("t")} areaInicial={params.get("area")} />
    </section>
  );
};

export default Materiais;
