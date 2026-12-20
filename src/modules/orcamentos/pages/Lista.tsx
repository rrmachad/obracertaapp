import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { t } from "../i18n/t";
import { formatarData } from "../lib/calculo";
import { listarOrcamentos, obterPerfil, type EstadoOrcamento, type ResumoOrcamento } from "../lib/dados";
import { formatarEuro } from "../lib/moeda";

const COR_ESTADO: Record<EstadoOrcamento, string> = {
  rascunho: "bg-muted text-muted-foreground",
  enviado: "bg-blue-100 text-blue-800",
  aprovado: "bg-green-100 text-green-800",
  recusado: "bg-red-100 text-red-800",
};

const Lista = () => {
  const [orcamentos, setOrcamentos] = useState<ResumoOrcamento[] | null>(null);
  const [perfilIncompleto, setPerfilIncompleto] = useState(false);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    let ativo = true;
    listarOrcamentos().then(
      (l) => ativo && setOrcamentos(l),
      () => ativo && setErro(true),
    );
    obterPerfil().then(
      (p) => ativo && setPerfilIncompleto(!p.empresa_nome.trim()),
      () => {},
    );
    return () => {
      ativo = false;
    };
  }, []);

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t("orc.lista.titulo")}</h1>
        <div className="flex shrink-0 gap-2">
          <Link to="/mensagens" className="rounded-lg border border-border px-3 py-2 text-sm font-medium">
            {t("orc.lista.mensagens")}
          </Link>
          <Link to="/perfil" className="rounded-lg border border-border px-3 py-2 text-sm font-medium">
            {t("orc.lista.perfil")}
          </Link>
        </div>
      </div>

      <Link to="/o/novo" className="flex h-14 w-full items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground shadow">
        + {t("orc.lista.novo")}
      </Link>

      {perfilIncompleto && (
        <Link to="/perfil" className="block rounded-xl border border-accent bg-accent/15 p-3 text-sm">
          <span className="font-semibold">{t("orc.lista.perfilTitulo")}</span> {t("orc.lista.perfilTexto")}
        </Link>
      )}

      {erro && <p className="text-sm text-destructive">{t("orc.lista.erro")}</p>}
      {!orcamentos && !erro && <p className="text-muted-foreground">{t("orc.editor.aCarregar")}</p>}

      {orcamentos && orcamentos.length === 0 && (
        <div className="rounded-xl border border-dashed border-border p-6 text-center">
          <p className="font-semibold">{t("orc.lista.vazioTitulo")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("orc.lista.vazioTexto")}</p>
        </div>
      )}

      {orcamentos && orcamentos.length > 0 && (
        <ul className="space-y-2">
          {orcamentos.map((o) => (
            <li key={o.id}>
              <Link to={`/o/${o.id}`} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 hover:border-primary">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{o.cliente_nome || t("orc.lista.semNome")}</p>
                  <p className="text-xs text-muted-foreground">
                    {t("orc.lista.numeroData", { numero: o.numero, data: formatarData(o.created_at) })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{formatarEuro(o.total)}</p>
                  <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${COR_ESTADO[o.estado]}`}>{t(`orc.estado.${o.estado}`)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default Lista;
