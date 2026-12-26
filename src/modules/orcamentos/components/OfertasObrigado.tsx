import { useEffect, useState } from "react";
import { t } from "../i18n/t";
import { linkCompraDiario, PRECO_DIARIO, URL_COMPRA_DIARIO } from "../lib/acesso";
import { PRECO_EXTRA, URL_COMPRA_EXTRA } from "../lib/extras";
import { lerFunil, marcar, mostrarDiarioNoObrigado } from "../lib/funil";
import { formatarEuro } from "../lib/moeda";
import imgClientes from "../assets/kit-clientes-diretos.jpg";
import imgDiario from "../assets/diario-de-obra.jpg";
import imgMateriais from "../assets/calculadora-materiais.jpg";

// Textos da Copy (P-0074, 26/12/2026) em obrigado.ofertas, aprovados. À ESPERA DO OK DO DONO para as imagens: não publicar antes.

// O produto por dentro: ecrãs e páginas reais. Os números da Calculadora são os que a app calcula.
const IMAGEM = { diario: imgDiario, materiais: imgMateriais, clientes: imgClientes };

interface CartaoProps {
  id: "diario" | "materiais" | "clientes";
  preco: number;
  href: string;
  aviso?: string;
  aoAbrir?: () => void;
}

// Botão só com contorno: o botão cheio desta página continua a ser «Entrar agora».
const Cartao = ({ id, preco, href, aviso, aoAbrir }: CartaoProps) => (
  <div className="overflow-hidden rounded-xl border border-border bg-card" data-testid={`oferta-${id}`}>
    <img
      src={IMAGEM[id]}
      width={720}
      height={540}
      loading="lazy"
      decoding="async"
      alt={t(`obrigado.ofertas.${id}.imagem`)}
      className="block h-auto w-full"
    />
    <div className="space-y-2 p-4 pt-3">
      <h3 className="text-base font-bold leading-snug">{t(`obrigado.ofertas.${id}.titulo`)}</h3>
      <p className="text-sm text-muted-foreground">{t(`obrigado.ofertas.${id}.texto`)}</p>
      {aviso && <p className="text-xs text-muted-foreground">{aviso}</p>}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={aoAbrir}
        className="flex min-h-12 w-full items-center justify-center rounded-lg border-2 border-primary px-3 py-2 text-center font-semibold text-foreground"
      >
        {t(`obrigado.ofertas.${id}.botao`, { preco: formatarEuro(preco) })}
      </a>
    </div>
  </div>
);

/**
 * Ofertas por baixo do acesso, em /obrigado. Quem paga com MB WAY não pode levar order bumps na Hotmart, e quem ainda
 * não pagou o Multibanco não passa por /upsell. A página não sabe o que a pessoa já levou (daí a linha «Já tem algum
 * destes?») e não lê os parâmetros da Hotmart. O pagamento abre noutro separador, para não se perder o aviso do acesso.
 */
const OfertasObrigado = () => {
  // Lido uma vez: o cartão não desaparece debaixo do dedo; na visita seguinte já não aparece.
  const [comDiario] = useState(() => !!URL_COMPRA_DIARIO && mostrarDiarioNoObrigado(lerFunil()));
  const [hrefDiario, setHrefDiario] = useState(URL_COMPRA_DIARIO);

  // Com sessão aberta, o link leva a referência assinada da conta, como em /upsell e na app.
  useEffect(() => {
    if (!comDiario) return;
    let ativo = true;
    void linkCompraDiario(URL_COMPRA_DIARIO).then((l) => ativo && l && setHrefDiario(l));
    return () => {
      ativo = false;
    };
  }, [comDiario]);

  if (!comDiario && !URL_COMPRA_EXTRA.materiais && !URL_COMPRA_EXTRA.clientes) return null;

  return (
    <section className="space-y-3 border-t border-border pt-5" aria-labelledby="ofertas-titulo" data-testid="ofertas-obrigado">
      <h2 id="ofertas-titulo" className="text-lg font-semibold">
        {t("obrigado.ofertas.titulo")}
      </h2>
      <p className="text-sm text-muted-foreground">{t("obrigado.ofertas.linha")}</p>
      <p className="rounded-lg bg-muted p-3 text-sm font-medium">{t("obrigado.ofertas.jaTem")}</p>
      {comDiario && <Cartao id="diario" preco={PRECO_DIARIO} href={hrefDiario} aoAbrir={() => marcar("upsell", "comprar")} />}
      {URL_COMPRA_EXTRA.materiais && (
        <Cartao
          id="materiais"
          preco={PRECO_EXTRA.materiais}
          href={URL_COMPRA_EXTRA.materiais}
          aviso={t("obrigado.ofertas.materiais.aviso")}
        />
      )}
      {URL_COMPRA_EXTRA.clientes && <Cartao id="clientes" preco={PRECO_EXTRA.clientes} href={URL_COMPRA_EXTRA.clientes} />}
      <p className="text-center text-xs text-muted-foreground">{t("obrigado.ofertas.garantia")}</p>
    </section>
  );
};

export default OfertasObrigado;
