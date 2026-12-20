import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { t } from "../i18n/t";
import { URL_COMPRA_DIARIO } from "../lib/acesso";
import { criarObra, LimiteEssencial, listarObras, obraAtiva, type Obra } from "../lib/diario";
import { useDireitos } from "../lib/direitos";
import { BotaoCompra } from "./OfertaDiario";
import OfertaDiario from "./OfertaDiario";
import { COR_ESTADO_OBRA } from "./estados";

const ObrasLista = () => {
  const direitos = useDireitos()?.direitos;
  const plano = direitos?.diario ?? null;
  const navegar = useNavigate();
  const [obras, setObras] = useState<Obra[] | null>(null);
  const [erro, setErro] = useState(false);
  const [aCriar, setACriar] = useState(false);
  const [nome, setNome] = useState("");
  const [endereco, setEndereco] = useState("");
  const [aGuardar, setAGuardar] = useState(false);
  const [limite, setLimite] = useState(false);
  const [erroCriar, setErroCriar] = useState(false);

  useEffect(() => {
    if (!plano) return;
    let ativo = true;
    listarObras().then(
      (l) => ativo && setObras(l),
      () => ativo && setErro(true),
    );
    return () => {
      ativo = false;
    };
  }, [plano]);

  if (!plano) return <OfertaDiario />;

  const essencialOcupado = plano === "essencial" && (obras ?? []).some(obraAtiva);

  const criar = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return;
    setAGuardar(true);
    setErroCriar(false);
    try {
      const obra = await criarObra({ nome, endereco });
      navegar(`/obras/${obra.id}`);
    } catch (err) {
      if (err instanceof LimiteEssencial) setLimite(true);
      else setErroCriar(true);
      setAGuardar(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t("diario.obras.titulo")}</h1>
        <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
          {t(`diario.plano.${plano}`)}
        </span>
      </div>

      {(essencialOcupado || limite) && (
        <div className="space-y-3 rounded-xl border border-accent bg-accent/15 p-4 text-sm" data-testid="limite-essencial">
          <p className="font-semibold">{t("diario.limite.titulo")}</p>
          <p>{t("diario.limite.texto")}</p>
          <BotaoCompra base={URL_COMPRA_DIARIO}>{t("diario.limite.passar")}</BotaoCompra>
        </div>
      )}

      {!essencialOcupado && !aCriar && (
        <button
          type="button"
          onClick={() => setACriar(true)}
          className="flex h-14 w-full items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground shadow"
        >
          + {t("diario.obras.nova")}
        </button>
      )}

      {!essencialOcupado && aCriar && (
        <form onSubmit={criar} className="space-y-3 rounded-xl border border-border bg-card p-4">
          <label className="block text-sm font-medium">
            {t("diario.obras.nome")}
            <input
              autoFocus
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder={t("diario.obras.nomeExemplo")}
              maxLength={120}
              className="mt-1 h-11 w-full rounded-lg border border-input bg-background px-3 text-base"
            />
          </label>
          <label className="block text-sm font-medium">
            {t("diario.obras.morada")}
            <input
              value={endereco}
              onChange={(e) => setEndereco(e.target.value)}
              placeholder={t("diario.obras.moradaExemplo")}
              maxLength={200}
              className="mt-1 h-11 w-full rounded-lg border border-input bg-background px-3 text-base"
            />
          </label>
          {erroCriar && <p className="text-sm text-destructive">{t("diario.erro.guardar")}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={() => setACriar(false)} className="h-11 flex-1 rounded-lg border border-border font-medium">
              {t("diario.cancelar")}
            </button>
            <button
              type="submit"
              disabled={!nome.trim() || aGuardar}
              className="h-11 flex-1 rounded-lg bg-primary font-bold text-primary-foreground disabled:opacity-60"
            >
              {aGuardar ? t("diario.aGuardar") : t("diario.obras.criar")}
            </button>
          </div>
        </form>
      )}

      {erro && <p className="text-sm text-destructive">{t("diario.erro.carregar")}</p>}
      {!obras && !erro && <p className="text-muted-foreground">{t("carregar.aCarregar")}</p>}

      {obras && obras.length === 0 && (
        <div className="rounded-xl border border-dashed border-border p-6 text-center">
          <p className="font-semibold">{t("diario.obras.vazioTitulo")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("diario.obras.vazioTexto")}</p>
        </div>
      )}

      {obras && obras.length > 0 && (
        <ul className="space-y-2">
          {obras.map((o) => (
            <li key={o.id}>
              <Link to={`/obras/${o.id}`} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 hover:border-primary">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{o.nome}</p>
                  {o.endereco && <p className="truncate text-xs text-muted-foreground">{o.endereco}</p>}
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${COR_ESTADO_OBRA[o.status]}`}>
                  {t(`diario.estado.${o.status}`)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default ObrasLista;
