import { Link } from "react-router-dom";
import { t } from "../i18n/t";
import { useDireitos } from "../lib/direitos";
import { linkCompra, URL_COMPRA } from "../lib/acesso";
import { useExtras } from "../lib/useExtras";
import Extras from "./Extras";

/**
 * Conta que só tem extras (sem o Orçamentos por Voz): diz com franqueza o que a conta tem, mostra
 * «Os seus extras» (Abrir a Calculadora, Descarregar o Kit) e o botão para comprar o Orçamentos por Voz.
 */
const SoExtras = ({ aoSair }: { aoSair: () => void }) => {
  const { extras } = useExtras();
  const diario = useDireitos()?.direitos.diario ?? null;
  const calc = !!extras?.has("materiais");
  const kit = !!extras?.has("clientes");
  const tem =
    calc && kit ? "ambos" : calc ? "materiais" : kit ? "clientes" : null;
  return (
    <section className="space-y-4" data-testid="so-extras">
      <h1 className="text-xl font-bold">{t("acesso.soExtras.titulo")}</h1>
      {diario && (
        <>
          <p>{t("acesso.soExtras.diario", { plano: t(`diario.plano.${diario}`) })}</p>
          <Link
            to="/obras"
            className="flex h-12 w-full items-center justify-center rounded-lg border-2 border-primary font-semibold text-primary"
          >
            {t("acesso.soExtras.abrirObras")}
          </Link>
        </>
      )}
      {tem && <p>{t(`acesso.soExtras.${tem}`)}</p>}
      <Extras />
      <p className="text-muted-foreground">{t("acesso.soExtras.voz")}</p>
      {URL_COMPRA && (
        <a
          href={linkCompra()}
          className="flex h-12 w-full items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground"
        >
          {t("acesso.soExtras.comprar")}
        </a>
      )}
      <button
        type="button"
        onClick={aoSair}
        className="h-12 w-full rounded-lg border border-border font-semibold"
      >
        {t("acesso.outraConta")}
      </button>
    </section>
  );
};

export default SoExtras;
