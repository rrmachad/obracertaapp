import { useState } from "react";
import { t } from "../i18n/t";
import { abaixoDoMinimo, formatarQuantidade, lerNumero, precoDoNivel, totalLinha, type NivelPreco } from "../lib/calculo";
import type { Item } from "../lib/dados";
import { avisoDoPreco, mesAno, type FontePreco } from "../lib/fontes";
import { formatarEuro } from "../lib/moeda";
import OQueInclui from "./OQueInclui";

const UNIDADES = ["m²", "m", "un", "hora", "dia", "vg"];
const NIVEIS: Exclude<NivelPreco, "proprio">[] = ["minimo", "justo", "premium"];

const textoNumero = (v: number) => (Number.isFinite(v) ? formatarQuantidade(v) : "");

interface Props {
  item: Item;
  indice: number;
  focarQuantidade?: boolean;
  aoMudar: (item: Item) => void;
  aoRemover: () => void;
  aoAcrescentarDeslocacao?: (valor: number) => void;
  /** Fonte e data dos preços de referência deste serviço (do catálogo). */
  fonte?: FontePreco | null;
  /** Com a Calculadora de Materiais e um serviço que ela conhece: botão «Ver materiais». */
  aoVerMateriais?: () => void;
  /** Sem a Calculadora: o botão mostra o cadeado e abre o ecrã fechado com «Desbloquear». */
  materiaisBloqueado?: boolean;
  /** Mostra «O que está incluído» (só quando a base de dados já o guarda). */
  comPassos?: boolean;
}

const LinhaServico = ({ item, indice, focarQuantidade, aoMudar, aoRemover, aoAcrescentarDeslocacao, fonte, aoVerMateriais, materiaisBloqueado, comPassos }: Props) => {
  const [fonteAberta, setFonteAberta] = useState(false);
  const [qtdTexto, setQtdTexto] = useState(textoNumero(item.quantidade));
  const [precoTexto, setPrecoTexto] = useState(item.nivel_preco === "proprio" ? textoNumero(item.preco_unitario) : "");
  const temRef = item.preco_min_ref !== null && item.preco_justo_ref !== null && item.preco_premium_ref !== null;
  const [proprioAberto, setProprioAberto] = useState(!temRef || item.nivel_preco === "proprio");
  const livre = !item.servico_id;
  const total = totalLinha(item);
  const unidade = item.unidade;
  const minimo = item.minimo_deslocacao;
  // Só com os preços da tabela atual, tal como a fonte: um orçamento antigo pode ter outros.
  const aviso = temRef && fonte ? avisoDoPreco(item.servico_chave) : null;

  function escolherNivel(nivel: Exclude<NivelPreco, "proprio">) {
    if (!temRef) return;
    const ref = { preco_min: item.preco_min_ref!, preco_justo: item.preco_justo_ref!, preco_premium: item.preco_premium_ref! };
    setProprioAberto(false);
    setPrecoTexto("");
    aoMudar({ ...item, nivel_preco: nivel, preco_unitario: precoDoNivel(ref, nivel) });
  }

  return (
    <li className="rounded-xl border border-border bg-card p-3 shadow-sm" data-testid={`linha-${indice}`}>
      <div className="flex items-start gap-2">
        {livre ? (
          <input
            value={item.descricao}
            onChange={(e) => aoMudar({ ...item, descricao: e.target.value })}
            aria-label={t("orc.linha.descricao")}
            className="h-10 flex-1 rounded-lg border border-input bg-background px-3 font-semibold"
          />
        ) : (
          <p className="flex-1 pt-1 font-semibold leading-snug">{item.descricao}</p>
        )}
        <button
          type="button"
          onClick={aoRemover}
          aria-label={t("orc.linha.remover")}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xl text-muted-foreground hover:bg-muted"
        >
          ×
        </button>
      </div>

      <div className="mt-2 flex items-center gap-2">
        <label className="flex flex-1 items-center gap-2">
          <span className="sr-only">{t("orc.linha.quantidade")}</span>
          <input
            inputMode="decimal"
            autoFocus={focarQuantidade}
            placeholder={t("orc.linha.quantidadePlaceholder")}
            value={qtdTexto}
            onChange={(e) => {
              setQtdTexto(e.target.value);
              aoMudar({ ...item, quantidade: lerNumero(e.target.value) });
            }}
            className="h-12 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-lg font-semibold"
          />
        </label>
        {livre ? (
          <select
            value={unidade}
            onChange={(e) => aoMudar({ ...item, unidade: e.target.value })}
            aria-label={t("orc.linha.unidade")}
            className="h-12 rounded-lg border border-input bg-background px-2"
          >
            {UNIDADES.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        ) : (
          <span className="w-12 text-center text-base font-medium text-muted-foreground">{unidade}</span>
        )}
      </div>

      {temRef && (
        <div className="mt-3 grid grid-cols-3 gap-2" role="radiogroup" aria-label={t("orc.linha.precoRef")}>
          {NIVEIS.map((n) => {
            const ativo = !proprioAberto && item.nivel_preco === n;
            const valor = n === "minimo" ? item.preco_min_ref! : n === "premium" ? item.preco_premium_ref! : item.preco_justo_ref!;
            return (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={ativo}
                onClick={() => escolherNivel(n)}
                className={`rounded-lg border px-1 py-2 text-center leading-tight ${
                  ativo ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"
                }`}
              >
                <span className="block text-xs">{t(`orc.nivel.${n}`)}</span>
                <span className="block font-semibold">{formatarEuro(valor)}</span>
              </button>
            );
          })}
        </div>
      )}

      {aviso && (
        <p className="mt-2 text-sm font-medium" data-testid={`aviso-preco-${indice}`}>
          {t(aviso)}
        </p>
      )}

      {temRef && fonte && (
        <div className="mt-2 text-xs text-muted-foreground" data-testid={`fonte-${indice}`}>
          <button
            type="button"
            onClick={() => setFonteAberta((a) => !a)}
            aria-expanded={fonteAberta}
            className="underline-offset-2 hover:underline"
          >
            {t("orc.fonte.resumo", { n: fonte.n, data: mesAno(fonte.data) })} {fonteAberta ? "▴" : "▾"}
          </button>
          {fonteAberta && (
            <div className="mt-1 rounded-lg bg-muted/60 p-2">
              <p>
                {t("orc.fonte.explicacao", { n: fonte.n, data: mesAno(fonte.data) })}{" "}
                {fonte.confianca !== "sem fonte" && t(`orc.fonte.confianca.${fonte.confianca}`)}
              </p>
              {fonte.sites.length > 0 && (
                <ul className="mt-1 space-y-0.5">
                  {fonte.sites.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                        {s.nome}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {temRef && !proprioAberto && (
        <button
          type="button"
          onClick={() => {
            setProprioAberto(true);
            setPrecoTexto(textoNumero(item.preco_unitario));
            aoMudar({ ...item, nivel_preco: "proprio" });
          }}
          className="mt-2 text-sm font-medium text-primary underline-offset-2 hover:underline"
        >
          {t("orc.linha.outroPreco")}
        </button>
      )}

      {proprioAberto && (
        <label className="mt-3 block">
          <span className="text-sm text-muted-foreground">{t("orc.linha.oSeuPreco", { unidade })}</span>
          <input
            inputMode="decimal"
            placeholder="0,00"
            value={precoTexto}
            onChange={(e) => {
              setPrecoTexto(e.target.value);
              aoMudar({ ...item, nivel_preco: "proprio", preco_unitario: lerNumero(e.target.value) });
            }}
            className="mt-1 h-12 w-full rounded-lg border border-input bg-background px-3 text-lg font-semibold"
          />
          {!temRef && !livre && <span className="mt-1 block text-xs text-muted-foreground">{t("orc.linha.semReferencia")}</span>}
        </label>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-border pt-2 text-sm">
        <span className="text-muted-foreground">
          {Number.isFinite(item.quantidade) && Number.isFinite(item.preco_unitario)
            ? `${formatarQuantidade(item.quantidade)} ${unidade} × ${formatarEuro(item.preco_unitario)}`
            : t("orc.linha.falta")}
        </span>
        <span className="text-base font-bold">{formatarEuro(total)}</span>
      </div>

      {comPassos && (
        <OQueInclui chave={item.servico_chave} escolhidos={item.incluido} indice={indice} aoMudar={(incluido) => aoMudar({ ...item, incluido })} />
      )}

      {aoVerMateriais && (
        <button type="button" onClick={aoVerMateriais} className="mt-2 text-sm font-semibold text-primary" data-testid={`ver-materiais-${indice}`}>
          {materiaisBloqueado ? "🔒" : "🧱"} {t("orc.materiais.verMateriais")}
        </button>
      )}

      {abaixoDoMinimo(item, minimo) && aoAcrescentarDeslocacao && (
        <div className="mt-2 rounded-lg bg-accent/20 p-2 text-sm">
          <p>{t("orc.linha.abaixoMinimo", { valor: formatarEuro(minimo!) })}</p>
          <button type="button" onClick={() => aoAcrescentarDeslocacao(minimo!)} className="mt-1 font-semibold text-primary">
            {t("orc.linha.acrescentarDeslocacao")}
          </button>
        </div>
      )}
    </li>
  );
};

export default LinhaServico;
