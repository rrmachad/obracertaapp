import { useCallback, useRef, useState } from "react";
import { t } from "../i18n/t";
import {
  depoisDeEnviar,
  depoisDeMostrar,
  depoisDeRecusar,
  escolherCartao,
  estadoGuardado,
  guardarEstado,
} from "../lib/cartoesOferta";
import { compraPendente, lerExtrasParaOferta, URL_COMPRA_EXTRA, type ChaveExtra } from "../lib/extras";
import imgClientes from "../assets/kit-clientes-diretos.jpg";
import imgMateriais from "../assets/calculadora-materiais.jpg";
import Desbloquear from "./Desbloquear";

// As imagens de /obrigado, em faixa baixa: só a lista do que comprar e o título do anúncio, que é o que se lê.
const FAIXA: Record<ChaveExtra, { src: string; posicao: string }> = {
  materiais: { src: imgMateriais, posicao: "50% 30%" },
  clientes: { src: imgClientes, posicao: "50% 50%" },
};

interface Props {
  chave: ChaveExtra;
  aoComprar: () => void;
  aoRecusar: () => void;
}

/** Cartão curto de um extra. Fica no fundo do ecrã, sem tapar nem bloquear o resto; fecha com X ou «Agora não». */
const CartaoOferta = ({ chave, aoComprar, aoRecusar }: Props) => {
  const k = (c: string) => t(`orc.cartoes.${chave}.${c}`);
  const aviso = k("aviso");
  return (
    <aside
      className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
      aria-labelledby="cartao-oferta-titulo"
      data-testid={`cartao-${chave}`}
    >
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        <img
          src={FAIXA[chave].src}
          width={720}
          height={540}
          alt={t(`obrigado.ofertas.${chave}.imagem`)}
          className="block h-[6.5rem] w-full object-cover"
          style={{ objectPosition: FAIXA[chave].posicao }}
        />
        <button
          type="button"
          onClick={aoRecusar}
          aria-label={t("orc.cartoes.fechar")}
          className="absolute right-1.5 top-1.5 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-lg text-muted-foreground"
        >
          ×
        </button>
        <div className="space-y-2 p-4 pt-3">
          <h2 id="cartao-oferta-titulo" className="text-base font-extrabold leading-snug">
            {k("titulo")}
          </h2>
          <p className="text-sm leading-snug">{k("texto")}</p>
          {aviso && aviso !== `orc.cartoes.${chave}.aviso` && <p className="text-xs text-muted-foreground">{aviso}</p>}
          <div className="flex items-center gap-3 pt-1">
            <Desbloquear chave={chave} pendente={false} aoComecar={aoComprar} />
            <button
              type="button"
              onClick={aoRecusar}
              className="h-10 text-sm font-medium text-muted-foreground underline underline-offset-2"
            >
              {t("orc.cartoes.agoraNao")}
            </button>
          </div>
          <p className="text-[0.7rem] leading-snug text-muted-foreground">{t("orc.cartoes.linha")}</p>
        </div>
      </div>
    </aside>
  );
};

/**
 * Cartões de oferta no Editor. `enviou()` quando a pessoa toca em enviar pelo WhatsApp; `tentar()` quando o painel
 * do PDF fecha (e o aviso de instalar não apareceu). Nunca mais de um cartão; no máximo um por dia.
 */
export function useCartaoOferta(opcoes: {
  /** Já há outra oferta neste ecrã (caixa do Diário no orçamento aprovado): não se junta um cartão. */
  outraOferta: boolean;
  temServicoDaCalculadora: () => boolean;
  comecarCompra: (c: ChaveExtra) => void;
}) {
  const [aberto, setAberto] = useState<ChaveExtra | null>(null);
  const enviouAgora = useRef(false);
  const o = useRef(opcoes);
  o.current = opcoes;

  const enviou = useCallback(() => {
    if (!enviouAgora.current) guardarEstado(depoisDeEnviar(estadoGuardado()));
    enviouAgora.current = true;
  }, []);

  const tentar = useCallback(async () => {
    const enviouPeloWhatsapp = enviouAgora.current;
    enviouAgora.current = false;
    if (o.current.outraOferta) return;
    const direitos = await lerExtrasParaOferta();
    if (!direitos || o.current.outraOferta) return;
    const agora = Date.now();
    const estado = estadoGuardado();
    // Uma compra começada e ainda por confirmar (MB WAY, Multibanco) não se volta a oferecer.
    const aVenda = new Set(
      (["materiais", "clientes"] as ChaveExtra[]).filter((c) => !!URL_COMPRA_EXTRA[c] && !compraPendente(c)),
    );
    const c = escolherCartao(
      { temServicoDaCalculadora: o.current.temServicoDaCalculadora(), enviouPeloWhatsapp, ...direitos, aVenda },
      estado,
      agora,
    );
    if (!c) return;
    guardarEstado(depoisDeMostrar(estado, agora));
    setAberto(c);
  }, []);

  const cartao =
    aberto && !opcoes.outraOferta ? (
      <CartaoOferta
        chave={aberto}
        aoComprar={() => {
          o.current.comecarCompra(aberto);
          setAberto(null);
        }}
        aoRecusar={() => {
          guardarEstado(depoisDeRecusar(estadoGuardado(), aberto, Date.now()));
          setAberto(null);
        }}
      />
    ) : null;

  return { cartao, enviou, tentar };
}

export default CartaoOferta;
