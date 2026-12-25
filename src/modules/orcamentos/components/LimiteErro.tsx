import { Component, type ReactNode } from "react";
import { t } from "../i18n/t";

/** Mostra um ecrã simples com «Tentar de novo» (recarrega) em vez de uma página em branco. */
export default class LimiteErro extends Component<{ children: ReactNode }, { erro: boolean }> {
  state = { erro: false };
  static getDerivedStateFromError() {
    return { erro: true };
  }
  render() {
    if (!this.state.erro) return this.props.children;
    return (
      <section className="space-y-4" role="alert">
        <h1 className="text-xl font-bold">{t("carregar.erroTitulo")}</h1>
        <p className="text-muted-foreground">{t("carregar.erroTexto")}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="h-12 w-full rounded-lg bg-primary font-semibold text-primary-foreground"
        >
          {t("acesso.tentarDeNovo")}
        </button>
      </section>
    );
  }
}
