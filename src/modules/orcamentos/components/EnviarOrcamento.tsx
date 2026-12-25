import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { t } from "../i18n/t";
import { mudarEstado, type Orcamento, type Perfil } from "../lib/dados";
import { formatarEuro } from "../lib/moeda";
import { linkWhatsapp, mensagemWhatsapp, nomeFicheiroPdf, numeroWhatsapp } from "../lib/whatsapp";
import { carregarImagem, gerarPdfOrcamento } from "../pdf/orcamentoPdf";

interface Props {
  orcamento: Orcamento;
  perfil: Perfil;
  aoEnviado: () => void;
  aoFechar: () => void;
  /** Chamado quando o PDF fica pronto (serve para o aviso de instalar a app, depois de fechar). */
  aoPdfPronto?: () => void;
  /** Chamado quando a pessoa toca em enviar pelo WhatsApp (partilha ou link): serve o cartão do Kit. */
  aoTocarWhatsapp?: () => void;
}

// O PDF é gerado assim que o painel abre: no iPhone a partilha tem de acontecer logo a seguir ao toque.
const EnviarOrcamento = ({ orcamento, perfil, aoEnviado, aoFechar, aoPdfPronto, aoTocarWhatsapp }: Props) => {
  const [ficheiro, setFicheiro] = useState<File | null>(null);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  // Abrir o WhatsApp ou descarregar não garante que o cliente recebeu: pergunta-se antes de marcar «Enviado».
  const [confirmar, setConfirmar] = useState(false);
  const nome = nomeFicheiroPdf(orcamento.numero, orcamento.cliente_nome, !!orcamento.adenda_de);
  const temTelefone = !!numeroWhatsapp(orcamento.cliente_telefone);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const logo = await carregarImagem(perfil.empresa_logo_url);
        const blob = await gerarPdfOrcamento(orcamento, perfil, { logo });
        if (ativo) {
          setFicheiro(new File([blob], nome, { type: "application/pdf" }));
          aoPdfPronto?.();
        }
      } catch {
        if (ativo) setErro(t("orc.enviar.erroPdf"));
      }
    })();
    return () => {
      ativo = false;
    };
  }, [orcamento, perfil, nome]);

  const podePartilhar =
    !!ficheiro && typeof navigator !== "undefined" && !!navigator.canShare && navigator.canShare({ files: [ficheiro] });

  const marcarEnviado = () => {
    if (orcamento.id && orcamento.estado === "rascunho") mudarEstado(orcamento.id, "enviado").then(aoEnviado, () => {});
    else aoEnviado();
  };

  async function partilhar() {
    if (!ficheiro) return;
    aoTocarWhatsapp?.();
    try {
      await navigator.share({ files: [ficheiro], title: nome });
      marcarEnviado();
    } catch (e) {
      if ((e as DOMException)?.name !== "AbortError") setAviso(t("orc.enviar.partilhaFalhou"));
    }
  }

  function descarregarEPerguntar() {
    descarregar();
    if (orcamento.estado === "rascunho") setConfirmar(true);
  }

  function descarregar() {
    if (!ficheiro) return;
    const url = URL.createObjectURL(ficheiro);
    const a = document.createElement("a");
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  function abrirWhatsapp() {
    aoTocarWhatsapp?.();
    const msg = mensagemWhatsapp({
      cliente_nome: orcamento.cliente_nome,
      numero: orcamento.numero,
      total: orcamento.total ?? 0,
      valido_ate: orcamento.valido_ate,
      profissional: perfil.empresa_nome,
      adenda: !!orcamento.adenda_de,
      adenda_numero: orcamento.adenda_numero,
    });
    // Sem partilha de ficheiros: descarrega o PDF para o profissional anexar na conversa.
    if (!podePartilhar) descarregar();
    window.open(linkWhatsapp(orcamento.cliente_telefone, msg), "_blank", "noopener");
    if (orcamento.estado === "rascunho") setConfirmar(true);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" role="dialog" aria-modal="true" aria-labelledby="enviar-titulo">
      <div className="w-full max-w-md rounded-t-2xl bg-card p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-xl">
        <h2 id="enviar-titulo" className="text-lg font-bold">
          {t("orc.enviar.titulo", { numero: orcamento.numero ?? "" })}
        </h2>
        <p className="text-sm text-muted-foreground">
          {orcamento.cliente_nome || t("orc.lista.semNome")} · {formatarEuro(orcamento.total ?? 0)}
        </p>

        {erro && <p className="mt-3 rounded-lg bg-destructive/10 p-2 text-sm text-destructive">{erro}</p>}
        {aviso && <p className="mt-3 rounded-lg bg-accent/20 p-2 text-sm">{aviso}</p>}

        {confirmar && (
          <div className="mt-3 rounded-lg border border-primary/40 bg-primary/5 p-3" data-testid="confirmar-enviado">
            <p className="text-sm font-semibold">{t("orc.enviar.confirmarTitulo")}</p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmar(false);
                  marcarEnviado();
                }}
                className="h-11 flex-1 rounded-lg bg-primary text-sm font-bold text-primary-foreground"
              >
                {t("orc.enviar.confirmarSim")}
              </button>
              <button type="button" onClick={() => setConfirmar(false)} className="h-11 flex-1 rounded-lg border border-border text-sm font-medium">
                {t("orc.enviar.confirmarNao")}
              </button>
            </div>
          </div>
        )}

        <div className="mt-4 space-y-2">
          {podePartilhar && (
            <button type="button" onClick={partilhar} className="h-14 w-full rounded-lg bg-[#25D366] text-base font-bold text-white">
              {t("orc.enviar.partilhar")}
            </button>
          )}
          {temTelefone && (
            <button
              type="button"
              onClick={abrirWhatsapp}
              disabled={!ficheiro}
              className={`h-12 w-full rounded-lg font-semibold disabled:opacity-50 ${
                podePartilhar ? "border border-border" : "bg-[#25D366] text-white"
              }`}
            >
              {t(podePartilhar ? "orc.enviar.whatsappTexto" : "orc.enviar.whatsappDescarregar")}
            </button>
          )}
          <button type="button" onClick={descarregarEPerguntar} disabled={!ficheiro} className="h-12 w-full rounded-lg border border-border font-semibold disabled:opacity-50">
            {ficheiro ? t("orc.enviar.descarregar") : t("orc.enviar.aPreparar")}
          </button>
          {!podePartilhar && !temTelefone && <p className="text-xs text-muted-foreground">{t("orc.enviar.semTelefone")}</p>}
          {orcamento.id && (
            <Link to={`/mensagens?o=${orcamento.id}`} className="flex h-11 w-full items-center justify-center text-sm font-semibold text-primary underline underline-offset-2">
              {t("orc.enviar.mensagens")}
            </Link>
          )}
          <button type="button" onClick={aoFechar} className="h-11 w-full text-sm font-medium text-muted-foreground">
            {t("orc.enviar.fechar")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EnviarOrcamento;
