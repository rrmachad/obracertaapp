import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { format, subDays } from "date-fns";
import type { DiarioLog } from "@/types/database";
import { t } from "../i18n/t";
import { URL_COMPRA_DIARIO } from "../lib/acesso";
import { obterPerfil, type Perfil } from "../lib/dados";
import {
  CLIMAS,
  enviarFoto,
  guardarRegisto,
  hoje,
  LimiteEssencial,
  listarRegistos,
  MAX_FOTOS,
  mudarEstadoObra,
  obterObra,
  type Clima,
  type Equipamento,
  type EstadoObra,
  type Foto,
  type Obra,
  type Pessoa,
  type Registo,
} from "../lib/diario";
import { useDireitos } from "../lib/direitos";
import EquipaEquipamentos from "./EquipaEquipamentos";
import { COR_ESTADO_OBRA } from "./estados";
import OfertaDiario, { BotaoCompra } from "./OfertaDiario";
import { opcoesPdf } from "./textosPdf";

const ICONE_CLIMA: Record<Clima, string> = {
  ensolarado: "☀️",
  parcialmente_nublado: "⛅",
  nublado: "☁️",
  chuvoso: "🌧️",
};

const ESTADOS_ESCOLHA: EstadoObra[] = ["em_andamento", "pausada", "concluida"];

function dataCurta(iso: string): string {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

const nomeFicheiro = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase() || "obra";

/** Para o gerador de PDF partilhado. O Essencial sai sem equipa nem equipamentos. */
function paraDiarioLog(r: Registo, completo = true): DiarioLog {
  return {
    ...r,
    observacoes: r.observacoes ?? undefined,
    updated_at: r.created_at,
    profissionais: completo ? r.profissionais : [],
    equipamentos: completo && r.equipamentos.length ? r.equipamentos : null,
  } as unknown as DiarioLog;
}

/** Presenças da semana por função, para o resumo do relatório semanal. */
export function equipaDaSemana(rs: Registo[]): { total: number; porFuncao: Record<string, number> } {
  const porFuncao: Record<string, number> = {};
  let total = 0;
  for (const r of rs)
    for (const p of r.profissionais) {
      porFuncao[p.funcao] = (porFuncao[p.funcao] ?? 0) + p.quantidade;
      total += p.quantidade;
    }
  return { total, porFuncao };
}

/** Partilha o PDF (telemóvel) ou descarrega-o (computador). */
async function entregarPdf(doc: { output: (tipo: "blob") => Blob; save: (nome: string) => void }, nome: string) {
  const ficheiro = new File([doc.output("blob")], nome, { type: "application/pdf" });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [ficheiro] })) {
    try {
      await nav.share({ files: [ficheiro], title: nome });
      return;
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return;
    }
  }
  doc.save(nome);
}

const DiarioModulo = () => {
  const { id = "" } = useParams();
  const plano = useDireitos()?.direitos.diario ?? null;
  const completo = plano === "completo";

  const [obra, setObra] = useState<Obra | null | undefined>(undefined);
  const [registos, setRegistos] = useState<Registo[]>([]);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [erro, setErro] = useState(false);

  const [clima, setClima] = useState<Clima>("ensolarado");
  const [atividades, setAtividades] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [equipa, setEquipa] = useState<Pessoa[]>([]);
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]);
  const [aEnviarFotos, setAEnviarFotos] = useState(0);
  const [aGuardar, setAGuardar] = useState(false);
  const [aviso, setAviso] = useState<"" | "guardado" | "erro" | "fotoErro" | "limite">("");
  const [aGerar, setAGerar] = useState<string>("");
  const ficheiroRef = useRef<HTMLInputElement>(null);

  const deHoje = useMemo(() => registos.find((r) => r.data === hoje()) ?? null, [registos]);

  useEffect(() => {
    if (!plano || !id) return;
    let ativo = true;
    Promise.all([obterObra(id), listarRegistos(id)]).then(
      ([o, rs]) => {
        if (!ativo) return;
        setObra(o);
        setRegistos(rs);
        const h = rs.find((r) => r.data === hoje());
        if (h) {
          setClima(h.clima);
          setAtividades(h.atividades_realizadas);
          setObservacoes(h.observacoes ?? "");
          setFotos(h.fotos);
          setEquipa(h.profissionais);
          setEquipamentos(h.equipamentos);
        }
      },
      () => ativo && setErro(true),
    );
    obterPerfil().then(
      (p) => ativo && setPerfil(p),
      () => {},
    );
    return () => {
      ativo = false;
    };
  }, [id, plano]);

  if (!plano) return <OfertaDiario />;
  if (erro) return <p className="text-sm text-destructive">{t("diario.erro.carregar")}</p>;
  if (obra === undefined) return <p className="text-muted-foreground">{t("carregar.aCarregar")}</p>;
  if (obra === null)
    return (
      <section className="space-y-3">
        <p className="font-semibold">{t("diario.obra.naoEncontrada")}</p>
        <Link to="/obras" className="text-primary underline">
          {t("diario.obra.voltar")}
        </Link>
      </section>
    );

  const concluida = obra.status === "concluida";

  const adicionarFotos = async (lista: FileList | null) => {
    if (!lista?.length) return;
    const livres = MAX_FOTOS - fotos.length;
    const escolhidas = Array.from(lista).slice(0, Math.max(0, livres));
    setAviso("");
    setAEnviarFotos(escolhidas.length);
    for (const f of escolhidas) {
      try {
        const url = await enviarFoto(obra.id, f);
        setFotos((atual) => [...atual, { url, legenda: "" }].slice(0, MAX_FOTOS));
      } catch {
        setAviso("fotoErro");
      }
      setAEnviarFotos((n) => n - 1);
    }
    if (ficheiroRef.current) ficheiroRef.current.value = "";
  };

  const guardar = async () => {
    if (!atividades.trim()) return;
    setAGuardar(true);
    setAviso("");
    try {
      const r = await guardarRegisto(
        obra.id,
        { clima, atividades_realizadas: atividades, observacoes, fotos, ...(completo ? { profissionais: equipa, equipamentos } : {}) },
        deHoje,
      );
      setRegistos((atual) => [r, ...atual.filter((x) => x.id !== r.id)]);
      setAviso("guardado");
    } catch {
      setAviso("erro");
    }
    setAGuardar(false);
  };

  const mudarEstado = async (novo: EstadoObra) => {
    if (novo === obra.status) return;
    setAviso("");
    try {
      await mudarEstadoObra(obra.id, novo);
      setObra({ ...obra, status: novo });
    } catch (e) {
      setAviso(e instanceof LimiteEssencial ? "limite" : "erro");
    }
  };

  const pdfDoDia = async (r: Registo) => {
    setAGerar(r.id);
    try {
      const { generateDailyReportPDF } = await import("@/lib/relatorioExport");
      const doc = await generateDailyReportPDF(paraDiarioLog(r, completo), obra.nome, opcoesPdf(perfil, completo));
      await entregarPdf(doc, `diario-${nomeFicheiro(obra.nome)}-${r.data}.pdf`);
    } catch {
      setAviso("erro");
    }
    setAGerar("");
  };

  const pdfSemanal = async () => {
    setAGerar("semana");
    try {
      const fim = new Date();
      const inicio = subDays(fim, 6);
      const limite = hoje();
      const desde = format(inicio, "yyyy-MM-dd");
      const daSemana = registos.filter((r) => r.data >= desde && r.data <= limite).sort((a, b) => a.data.localeCompare(b.data));
      const climaConta: Record<Clima, number> = { ensolarado: 0, parcialmente_nublado: 0, nublado: 0, chuvoso: 0 };
      daSemana.forEach((r) => (climaConta[r.clima] += 1));
      const { generateWeeklyReportPDF } = await import("@/lib/relatorioExport");
      const doc = await generateWeeklyReportPDF(
        {
          obraNome: obra.nome,
          periodo: { inicio, fim },
          estatisticas: {
            diasTrabalhados: new Set(daSemana.map((r) => r.data)).size,
            totalProfissionais: equipaDaSemana(daSemana).total,
            profissionais: equipaDaSemana(daSemana).porFuncao,
            clima: climaConta,
          },
          registros: daSemana.map((r) => paraDiarioLog(r)),
        },
        opcoesPdf(perfil, true),
      );
      await entregarPdf(doc, `semana-${nomeFicheiro(obra.nome)}-${limite}.pdf`);
    } catch {
      setAviso("erro");
    }
    setAGerar("");
  };

  const historico = registos.filter((r) => r.id !== deHoje?.id);

  return (
    <section className="space-y-5">
      <div>
        <Link to="/obras" className="text-sm text-muted-foreground">
          {t("diario.obra.voltar")}
        </Link>
        <h1 className="mt-1 text-2xl font-bold break-words">{obra.nome}</h1>
        {obra.endereco && <p className="text-sm text-muted-foreground">{obra.endereco}</p>}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label={t("diario.obra.estado")}>
        {ESTADOS_ESCOLHA.map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => mudarEstado(e)}
            aria-pressed={obra.status === e}
            className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
              obra.status === e ? `${COR_ESTADO_OBRA[e]} border-transparent` : "border-border"
            }`}
          >
            {t(`diario.estado.${e}`)}
          </button>
        ))}
      </div>

      {aviso === "limite" && (
        <div className="space-y-3 rounded-xl border border-accent bg-accent/15 p-4 text-sm" data-testid="limite-essencial">
          <p className="font-semibold">{t("diario.limite.titulo")}</p>
          <p>{t("diario.limite.reabrir")}</p>
          <BotaoCompra base={URL_COMPRA_DIARIO}>{t("diario.limite.passar")}</BotaoCompra>
        </div>
      )}

      {!concluida && (
        <div className="space-y-4 rounded-xl border border-border bg-card p-4">
          <h2 className="text-lg font-bold">
            {deHoje ? t("diario.hoje.tituloEditar") : t("diario.hoje.titulo")} · {dataCurta(hoje())}
          </h2>

          <div>
            <p className="mb-2 text-sm font-medium">{t("diario.hoje.tempo")}</p>
            <div className="grid grid-cols-4 gap-2">
              {CLIMAS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setClima(c)}
                  aria-pressed={clima === c}
                  className={`flex flex-col items-center rounded-lg border p-2 text-xs ${
                    clima === c ? "border-primary bg-primary/10 font-semibold" : "border-border"
                  }`}
                >
                  <span className="text-xl" aria-hidden>
                    {ICONE_CLIMA[c]}
                  </span>
                  {t(`diario.clima.${c}`)}
                </button>
              ))}
            </div>
          </div>

          <label className="block text-sm font-medium">
            {t("diario.hoje.trabalhos")}
            <textarea
              value={atividades}
              onChange={(e) => setAtividades(e.target.value)}
              rows={4}
              maxLength={4000}
              placeholder={t("diario.hoje.trabalhosExemplo")}
              className="mt-1 w-full rounded-lg border border-input bg-background p-3 text-base"
            />
          </label>

          <label className="block text-sm font-medium">
            {t("diario.hoje.observacoes")}
            <textarea
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              rows={2}
              maxLength={2000}
              placeholder={t("diario.hoje.observacoesExemplo")}
              className="mt-1 w-full rounded-lg border border-input bg-background p-3 text-base"
            />
          </label>

          {completo && (
            <EquipaEquipamentos equipa={equipa} equipamentos={equipamentos} mudarEquipa={setEquipa} mudarEquipamentos={setEquipamentos} />
          )}

          <div>
            <p className="mb-2 text-sm font-medium">{t("diario.hoje.fotos", { n: fotos.length, max: MAX_FOTOS })}</p>
            <div className="grid grid-cols-4 gap-2">
              {fotos.map((f, i) => (
                <div key={f.url} className="relative aspect-square overflow-hidden rounded-lg border border-border">
                  <img src={f.url} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setFotos((atual) => atual.filter((_, j) => j !== i))}
                    aria-label={t("diario.hoje.tirarFoto")}
                    className="absolute right-0.5 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-xs text-white"
                  >
                    ✕
                  </button>
                </div>
              ))}
              {Array.from({ length: aEnviarFotos }).map((_, i) => (
                <div key={`a-${i}`} className="flex aspect-square items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
                  …
                </div>
              ))}
              {fotos.length + aEnviarFotos < MAX_FOTOS && (
                <button
                  type="button"
                  onClick={() => ficheiroRef.current?.click()}
                  className="flex aspect-square flex-col items-center justify-center rounded-lg border border-dashed border-primary text-xs font-medium text-primary"
                >
                  <span className="text-2xl" aria-hidden>
                    📷
                  </span>
                  {t("diario.hoje.juntarFoto")}
                </button>
              )}
            </div>
            <input
              ref={ficheiroRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => adicionarFotos(e.target.files)}
              data-testid="input-fotos"
            />
          </div>

          <button
            type="button"
            onClick={guardar}
            disabled={!atividades.trim() || aGuardar || aEnviarFotos > 0}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground shadow disabled:opacity-60"
          >
            {aGuardar ? t("diario.aGuardar") : t("diario.hoje.guardar")}
          </button>
          {aviso === "guardado" && <p className="text-sm text-green-700">{t("diario.hoje.guardado")}</p>}
          {aviso === "erro" && <p className="text-sm text-destructive">{t("diario.erro.guardar")}</p>}
          {aviso === "fotoErro" && <p className="text-sm text-destructive">{t("diario.erro.foto")}</p>}

          {deHoje && (
            <button
              type="button"
              onClick={() => pdfDoDia(deHoje)}
              disabled={aGerar !== ""}
              className="flex h-11 w-full items-center justify-center rounded-xl border border-border font-medium disabled:opacity-60"
            >
              {aGerar === deHoje.id ? t("diario.pdf.aGerar") : t("diario.pdf.doDia")}
            </button>
          )}
        </div>
      )}

      <div className="space-y-2 rounded-xl border border-border bg-card p-4">
        <h2 className="font-bold">{t("diario.semana.titulo")}</h2>
        {completo ? (
          <>
            <p className="text-sm text-muted-foreground">{t("diario.semana.texto")}</p>
            <button
              type="button"
              onClick={pdfSemanal}
              disabled={aGerar !== "" || registos.length === 0}
              className="flex h-11 w-full items-center justify-center rounded-xl border border-border font-medium disabled:opacity-60"
            >
              {aGerar === "semana" ? t("diario.pdf.aGerar") : t("diario.semana.gerar")}
            </button>
          </>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">{t("diario.semana.soCompleto")}</p>
            <BotaoCompra base={URL_COMPRA_DIARIO} principal={false}>
              {t("diario.limite.passar")}
            </BotaoCompra>
          </>
        )}
      </div>

      <div className="space-y-2">
        <h2 className="font-bold">{t("diario.historico.titulo")}</h2>
        {historico.length === 0 && <p className="text-sm text-muted-foreground">{t("diario.historico.vazio")}</p>}
        <ul className="space-y-2">
          {historico.map((r) => (
            <li key={r.id} className="rounded-xl border border-border bg-card p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">
                  <span aria-hidden>{ICONE_CLIMA[r.clima]} </span>
                  {dataCurta(r.data)}
                </p>
                <button
                  type="button"
                  onClick={() => pdfDoDia(r)}
                  disabled={aGerar !== ""}
                  className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-sm font-medium disabled:opacity-60"
                >
                  {aGerar === r.id ? t("diario.pdf.aGerar") : t("diario.pdf.curto")}
                </button>
              </div>
              <p className="mt-1 line-clamp-3 whitespace-pre-line text-sm">{r.atividades_realizadas}</p>
              {r.fotos.length > 0 && (
                <p className="mt-1 text-xs text-muted-foreground">{t("diario.historico.fotos", { n: r.fotos.length })}</p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default DiarioModulo;
