import { useEffect } from "react";
import { Link } from "react-router-dom";
import OfertasObrigado from "../components/OfertasObrigado";
import { t } from "../i18n/t";
import { EMAIL_APOIO } from "../lib/acesso";

/**
 * /obrigado — página de obrigado externa da Hotmart (produto 9109377, com ou sem bump).
 * Funciona antes e depois de o pagamento ser confirmado: não lê nem usa os parâmetros do endereço
 * (a Hotmart junta os seus). O acesso e o Multibanco vêm primeiro; as ofertas ficam por baixo. O rastreio é o mesmo de todo o módulo (CashFlow no
 * <head> de orcamentos.html); esta página não acrescenta nenhum.
 */
const Obrigado = () => {
  useEffect(() => {
    const anterior = document.title;
    document.title = `${t("obrigado.titulo")} · ${t("marca")}`;
    return () => {
      document.title = anterior;
    };
  }, []);

  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-bold">{t("obrigado.titulo")}</h1>

      <div className="space-y-3 rounded-xl border border-border bg-card p-4">
        <h2 className="text-lg font-semibold">{t("obrigado.cartaoTitulo")}</h2>
        <p className="text-muted-foreground">{t("obrigado.cartaoTexto")}</p>
        <Link
          to="/entrar"
          className="flex h-12 w-full items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground"
        >
          {t("obrigado.entrarAgora")}
        </Link>
      </div>

      <div className="space-y-2 rounded-xl border border-border bg-card p-4">
        <h2 className="text-lg font-semibold">{t("obrigado.multibancoTitulo")}</h2>
        <p className="text-muted-foreground">{t("obrigado.multibancoTexto")}</p>
      </div>

      <p className="text-sm text-muted-foreground">
        {t("obrigado.semEmail")}{" "}
        <span className="block pt-2">
          {t("obrigado.contacto")}{" "}
          <a href={`mailto:${EMAIL_APOIO}`} className="font-medium text-primary underline">
            {EMAIL_APOIO}
          </a>
        </span>
      </p>

      <OfertasObrigado />
    </section>
  );
};

export default Obrigado;
