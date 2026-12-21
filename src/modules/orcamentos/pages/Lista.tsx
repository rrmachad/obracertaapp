import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Extras from "../components/Extras";
import { t } from "../i18n/t";
import { formatarData } from "../lib/calculo";
import { listarOrcamentos, obterPerfil, type EstadoOrcamento, type ResumoOrcamento } from "../lib/dados";
import { formatarEuro } from "../lib/moeda";
import {
  diasDesde,
  guardarDiasSeguimento,
  lerDiasSeguimento,
  mensagemSeguimento,
  OPCOES_SEGUIMENTO_DIAS,
  precisaSeguimento,
} from "../lib/seguimento";
import { linkWhatsapp, numeroWhatsapp } from "../lib/whatsapp";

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
  const [profissional, setProfissional] = useState("");
  const [diasSeguimento, setDiasSeguimento] = useState(lerDiasSeguimento);
  const pendentes = useMemo(
    () => (orcamentos ?? []).filter((o) => precisaSeguimento(o, diasSeguimento)),
    [orcamentos, diasSeguimento],
  );
  const haEnviados = (orcamentos ?? []).some((o) => o.estado === "enviado");

  useEffect(() => {
    let ativo = true;
    listarOrcamentos().then(
      (l) => ativo && setOrcamentos(l),
      () => ativo && setErro(true),
    );
    obterPerfil().then(
      (p) => {
        if (!ativo) return;
        setPerfilIncompleto(!p.empresa_nome.trim());
        setProfissional(p.empresa_nome);
      },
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

      {haEnviados && (
        <section className="space-y-2 rounded-xl border border-border bg-card p-3" data-testid="seguimento" aria-labelledby="titulo-seguimento">
          <div className="flex items-center justify-between gap-2">
            <h2 id="titulo-seguimento" className="font-semibold">
              {t("orc.seguimento.titulo", { n: pendentes.length })}
            </h2>
            <label className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
              {t("orc.seguimento.aoFimDe")}
              <select
                value={diasSeguimento}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setDiasSeguimento(n);
                  guardarDiasSeguimento(n);
                }}
                aria-label={t("orc.seguimento.diasRotulo")}
                className="h-8 rounded-md border border-input bg-background px-1 text-xs"
              >
                {[...new Set([...OPCOES_SEGUIMENTO_DIAS, diasSeguimento])].sort((a, b) => a - b).map((d) => (
                  <option key={d} value={d}>
                    {t("orc.seguimento.dias", { n: d })}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {pendentes.length === 0 && <p className="text-sm text-muted-foreground">{t("orc.seguimento.nenhum", { n: diasSeguimento })}</p>}
          <ul className="space-y-2">
            {pendentes.map((o) => {
              const msg = mensagemSeguimento({ cliente_nome: o.cliente_nome, numero: o.numero, total: o.total, valido_ate: o.valido_ate, profissional });
              const temTelefone = !!numeroWhatsapp(o.cliente_telefone ?? "");
              return (
                <li key={o.id} className="flex items-center gap-2 rounded-lg bg-accent/15 p-2">
                  <Link to={`/o/${o.id}`} className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{o.cliente_nome || t("orc.lista.semNome")}</p>
                    <p className="text-xs text-muted-foreground">
                      {t("orc.seguimento.enviadoHa", { n: diasDesde(o.enviado_em!), numero: o.numero, total: formatarEuro(o.total) })}
                    </p>
                  </Link>
                  {temTelefone ? (
                    <a
                      href={linkWhatsapp(o.cliente_telefone ?? "", msg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 rounded-lg bg-[#25D366] px-3 py-2 text-sm font-bold text-white"
                    >
                      {t("orc.seguimento.lembrar")}
                    </a>
                  ) : (
                    <Link to={`/mensagens?o=${o.id}`} className="shrink-0 rounded-lg border border-border px-3 py-2 text-sm font-semibold">
                      {t("orc.seguimento.mensagem")}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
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

      <Extras />
    </section>
  );
};

export default Lista;
