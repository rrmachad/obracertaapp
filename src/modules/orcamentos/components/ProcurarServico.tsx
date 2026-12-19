import { useMemo, useState } from "react";
import { t } from "../i18n/t";
import type { Servico } from "../lib/dados";
import { formatarEuro } from "../lib/moeda";
import { procurarServicos } from "../lib/pesquisa";

interface Props {
  catalogo: Servico[];
  /** Mostra atalhos dos serviços mais usados quando a caixa está vazia. */
  mostrarAtalhos: boolean;
  aoEscolher: (s: Servico) => void;
  aoLivre: (descricao: string) => void;
}

const ProcurarServico = ({ catalogo, mostrarAtalhos, aoEscolher, aoLivre }: Props) => {
  const [texto, setTexto] = useState("");
  const resultados = useMemo(() => procurarServicos(catalogo, texto, 6), [catalogo, texto]);
  const atalhos = useMemo(() => catalogo.filter((s) => s.lancamento && s.precos).slice(0, 8), [catalogo]);

  const escolher = (s: Servico) => {
    setTexto("");
    aoEscolher(s);
  };

  return (
    <div className="space-y-2">
      <label className="block">
        <span className="sr-only">{t("orc.procurar.rotulo")}</span>
        <input
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={t("orc.procurar.placeholder")}
          enterKeyHint="search"
          className="h-12 w-full rounded-lg border-2 border-primary/60 bg-background px-3 text-base"
        />
      </label>

      {texto.trim() && (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card" aria-label={t("orc.procurar.resultados")}>
          {resultados.map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => escolher(s)} className="flex w-full items-center justify-between gap-2 px-3 py-3 text-left hover:bg-muted">
                <span className="font-medium leading-snug">{s.nome}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {s.precos ? `${formatarEuro(s.precos.preco_justo)}/${s.unidade_padrao}` : t("orc.procurar.semPreco")}
                </span>
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => {
                aoLivre(texto.trim());
                setTexto("");
              }}
              className="w-full px-3 py-3 text-left text-sm font-medium text-primary hover:bg-muted"
            >
              {t("orc.procurar.livre", { texto: texto.trim() })}
            </button>
          </li>
        </ul>
      )}

      {!texto.trim() && mostrarAtalhos && atalhos.length > 0 && (
        <div>
          <p className="mb-2 text-sm text-muted-foreground">{t("orc.procurar.atalhos")}</p>
          <div className="flex flex-wrap gap-2">
            {atalhos.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => escolher(s)}
                className="rounded-full border border-border bg-card px-3 py-2 text-sm font-medium hover:border-primary"
              >
                {s.nome.replace(/\s*\(.*\)$/, "")}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProcurarServico;
