import { Link } from "react-router-dom";
import { t } from "../i18n/t";

const NaoEncontrado = () => (
  <section className="space-y-4">
    <h1 className="text-2xl font-bold">{t("naoEncontrado.titulo")}</h1>
    <p className="text-muted-foreground">{t("naoEncontrado.texto")}</p>
    <Link to="/" className="inline-block font-medium text-primary underline underline-offset-4">
      {t("naoEncontrado.voltar")}
    </Link>
  </section>
);

export default NaoEncontrado;
