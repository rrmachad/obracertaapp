// Depois de o cliente aprovar: pedir o sinal (ou o pagamento) e acrescentar trabalho a mais (adenda).
import { useState } from "react";
import { Link } from "react-router-dom";
import { t } from "../i18n/t";
import type { Orcamento, Perfil } from "../lib/dados";
import { mensagemCobranca, temDadosPagamento } from "../lib/pagamento";
import { linkWhatsapp, numeroWhatsapp } from "../lib/whatsapp";

interface Props {
  orcamento: Orcamento;
  perfil: Perfil;
  /** Total atual (o do ecrã), para o sinal bater com o que o cliente vê. */
  total: number;
}

const PosAprovacao = ({ orcamento, perfil, total }: Props) => {
  const [copiado, setCopiado] = useState(false);
  const colunasPagamento = perfil.pagamento_iban !== undefined;
  const comPagamento = temDadosPagamento(perfil);
  // Uma adenda aponta sempre para o orçamento original (não há adenda de adenda).
  const podeAdenda = orcamento.adenda_de !== undefined && !!orcamento.id;
  const origemAdenda = orcamento.adenda_de || orcamento.id;
  if (!colunasPagamento && !podeAdenda) return null;

  const mensagem = mensagemCobranca({
    cliente_nome: orcamento.cliente_nome,
    numero: orcamento.numero,
    total,
    profissional: perfil.empresa_nome,
    pagamento: perfil,
  });
  const temTelefone = !!numeroWhatsapp(orcamento.cliente_telefone);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(mensagem);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <section className="space-y-2 rounded-xl border-2 border-green-600/40 bg-green-50 p-3" aria-labelledby="pos-aprovacao" data-testid="pos-aprovacao">
      <h2 id="pos-aprovacao" className="text-sm font-bold text-green-900">
        {t("orc.aprovado.titulo")}
      </h2>
      {comPagamento ? (
        temTelefone ? (
          <a
            href={linkWhatsapp(orcamento.cliente_telefone, mensagem)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center rounded-lg bg-green-600 px-3 text-center font-bold text-white"
            data-testid="pedir-sinal"
          >
            {(perfil.sinal_percentagem ?? 0) > 0 && (perfil.sinal_percentagem ?? 0) < 100 ? t("orc.aprovado.pedirSinal", { n: perfil.sinal_percentagem! }) : t("orc.aprovado.pedirPagamento")}
          </a>
        ) : (
          <button type="button" onClick={() => void copiar()} className="h-12 w-full rounded-lg bg-green-600 font-bold text-white" data-testid="copiar-cobranca">
            {copiado ? t("orc.aprovado.copiado") : t("orc.aprovado.copiar")}
          </button>
        )
      ) : (
        colunasPagamento && (
          <p className="text-sm text-green-900">
            {t("orc.aprovado.semDados")}{" "}
            <Link to="/perfil" className="font-semibold underline">
              {t("orc.aprovado.irPerfil")}
            </Link>
          </p>
        )
      )}
      {podeAdenda && (
        <Link
          to={`/o/novo?adenda=${origemAdenda}`}
          className="flex h-11 items-center justify-center rounded-lg border border-green-700/40 bg-background text-sm font-semibold"
          data-testid="criar-adenda"
        >
          {t("orc.aprovado.adenda")}
        </Link>
      )}
    </section>
  );
};

export default PosAprovacao;
