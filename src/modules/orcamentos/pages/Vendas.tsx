import { useEffect } from "react";
import { Link } from "react-router-dom";
import { t } from "../i18n/t";
import { PRECO, URL_COMPRA } from "../lib/acesso";
import { formatarEuro } from "../lib/moeda";

const preco = formatarEuro(PRECO);

// Botão de compra. Sem URL_COMPRA (produto ainda não aprovado na Hotmart) mostra "em breve", desativado.
const BotaoComprar = () =>
  URL_COMPRA ? (
    <a
      href={URL_COMPRA}
      className="flex min-h-14 w-full items-center justify-center rounded-xl bg-primary px-4 text-center text-lg font-bold text-primary-foreground shadow"
    >
      {t("vendas.cta")}
    </a>
  ) : (
    <span
      aria-disabled="true"
      className="flex min-h-14 w-full items-center justify-center rounded-xl bg-muted px-4 text-center text-lg font-bold text-muted-foreground"
    >
      {t("vendas.ctaEmBreve")}
    </span>
  );

const Cartao = ({ titulo, texto }: { titulo: string; texto: string }) => (
  <div className="rounded-xl border border-border bg-card p-4">
    <h3 className="font-semibold">{titulo}</h3>
    <p className="mt-1 text-muted-foreground">{texto}</p>
  </div>
);

const Vendas = () => {
  useEffect(() => {
    document.title = t("vendas.tituloPagina");
  }, []);

  const passos = [1, 2, 3].map((n) => ({
    n,
    titulo: t(`vendas.passo${n}Titulo`),
    texto: t(`vendas.passo${n}`),
  }));

  return (
    <article className="space-y-10">
      <header className="space-y-4">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">{t("vendas.selo")}</p>
        <h1 className="text-3xl font-extrabold leading-tight">{t("vendas.titulo")}</h1>
        <p className="text-lg text-muted-foreground">{t("vendas.subtitulo")}</p>
        <BotaoComprar />
        <p className="text-center text-sm text-muted-foreground">
          {t("vendas.preco", { preco })}
          <br />
          {t("vendas.pagamentos")}
        </p>
        <p className="text-center">
          <Link to="/entrar" className="font-semibold text-primary underline">
            {t("vendas.jaComprei")}
          </Link>
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold">{t("vendas.dorTitulo")}</h2>
        <ul className="space-y-2">
          {[1, 2, 3, 4].map((n) => (
            <li key={n} className="flex gap-2">
              <span aria-hidden="true" className="text-primary">
                •
              </span>
              <span>{t(`vendas.dor${n}`)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold">{t("vendas.comoTitulo")}</h2>
        <ol className="space-y-3">
          {passos.map((p) => (
            <li key={p.n} className="flex gap-3 rounded-xl border border-border bg-card p-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                {p.n}
              </span>
              <div>
                <h3 className="font-semibold">{p.titulo}</h3>
                <p className="text-muted-foreground">{p.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold">{t("vendas.beneficiosTitulo")}</h2>
        {[1, 2, 3, 4, 5].map((n) => (
          <Cartao key={n} titulo={t(`vendas.beneficio${n}Titulo`)} texto={t(`vendas.beneficio${n}`)} />
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="text-2xl font-bold">{t("vendas.paraQuemTitulo")}</h2>
        <p className="text-muted-foreground">{t("vendas.paraQuem")}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold">{t("vendas.faqTitulo")}</h2>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <details key={n} className="rounded-xl border border-border bg-card p-4">
            <summary className="cursor-pointer font-semibold">{t(`vendas.faq${n}P`)}</summary>
            <p className="mt-2 text-muted-foreground">{t(`vendas.faq${n}R`, { preco })}</p>
          </details>
        ))}
      </section>

      <section className="space-y-4 rounded-2xl bg-card p-5 text-center shadow-sm">
        <h2 className="text-2xl font-bold">{t("vendas.finalTitulo")}</h2>
        <p className="text-muted-foreground">{t("vendas.finalTexto", { preco })}</p>
        <BotaoComprar />
      </section>
    </article>
  );
};

export default Vendas;
