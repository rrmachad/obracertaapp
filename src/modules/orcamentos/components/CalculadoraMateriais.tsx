import { useMemo, useState } from "react";
import { t } from "../i18n/t";
import { lerNumero } from "../lib/calculo";
import {
  calcular,
  camposEmFalta,
  DEMAOS_PADRAO,
  SERVICOS_ATIVOS,
  type Campo,
  type Entradas,
} from "../lib/materiais";
import {
  textoExato,
  textoFonte,
  textoLinha,
  textoPartilha,
} from "../lib/materiaisTexto";
import { useExtras } from "../lib/useExtras";
import Desbloquear from "./Desbloquear";

const campo =
  "mt-1 h-11 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground";
const num = (s: string) => {
  const n = lerNumero(s);
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

interface Props {
  /** Chave do serviço (servicos_ref) a abrir já escolhido. */
  servicoInicial?: string | null;
  areaInicial?: string | null;
}

type Valores = Record<
  | "area"
  | "demaos"
  | "lata"
  | "espessura"
  | "talocha"
  | "colagem"
  | "ladoA"
  | "ladoB"
  | "junta"
  | "espessuraPeca"
  | "m2Caixa",
  string
>;
const VAZIO: Valores = {
  area: "",
  demaos: String(DEMAOS_PADRAO),
  lata: "",
  espessura: "",
  talocha: "",
  colagem: "",
  ladoA: "",
  ladoB: "",
  junta: "",
  espessuraPeca: "",
  m2Caixa: "",
};

/** Calculadora de Materiais (ecrã /materiais e painel do editor). Quem não tem o extra vê o ecrã fechado. */
const CalculadoraMateriais = ({ servicoInicial, areaInicial }: Props) => {
  const { extras, pendentes, comecarCompra } = useExtras();
  const inicial =
    SERVICOS_ATIVOS.find((s) => s.chave === servicoInicial) ?? null;
  const [chave, setChave] = useState(inicial?.chave ?? "");
  const [v, setV] = useState<Valores>({ ...VAZIO, area: areaInicial ?? "" });
  const [calculado, setCalculado] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const servico = SERVICOS_ATIVOS.find((s) => s.chave === chave) ?? null;

  const entradas: Entradas = useMemo(() => {
    const esp = num(v.espessura);
    return {
      area: num(v.area),
      demaos: num(v.demaos),
      lata: num(v.lata),
      espessuraMm: servico?.campos.includes("espessuraMm") ? esp : undefined,
      espessuraCm: servico?.campos.includes("espessuraCm") ? esp : undefined,
      talocha: v.talocha === "6" ? 6 : v.talocha === "9" ? 9 : undefined,
      colagem:
        v.colagem === "simples" || v.colagem === "dupla"
          ? v.colagem
          : undefined,
      ladoA: num(v.ladoA),
      ladoB: num(v.ladoB),
      junta: num(v.junta),
      espessuraPeca: num(v.espessuraPeca),
      m2Caixa: num(v.m2Caixa),
    };
  }, [v, servico]);
  const falta = servico ? camposEmFalta(servico, entradas) : [];
  const resultado = servico && calculado ? calcular(servico, entradas) : null;
  const nomeServico = servico
    ? t(`orc.materiais.servicos.${servico.chave}`)
    : "";

  if (!extras)
    return <p className="text-muted-foreground">{t("orc.editor.aCarregar")}</p>;

  if (!extras.has("materiais")) {
    return (
      <div
        className="space-y-3 rounded-xl border border-dashed border-border p-5"
        data-testid="materiais-sem-acesso"
      >
        <p className="font-semibold">
          🔒 {t("orc.materiais.bloqueado.titulo")}
        </p>
        <p className="text-sm text-muted-foreground">
          {t("orc.materiais.bloqueado.texto")}
        </p>
        <Desbloquear
          chave="materiais"
          pendente={pendentes.has("materiais")}
          aoComecar={() => comecarCompra("materiais")}
        />
      </div>
    );
  }

  const mudar = (k: keyof Valores, valor: string) => {
    setV((x) => ({ ...x, [k]: valor }));
    setCopiado(false);
  };
  const usa = (c: Campo) => !!servico?.campos.includes(c);
  const erroDe = (...c: Campo[]) =>
    calculado && c.some((x) => falta.includes(x)) ? (
      <span className="mt-1 block text-xs text-destructive">
        {t("orc.materiais.erro.campo")}
      </span>
    ) : null;
  const ajuda = (k: string) => (
    <span className="mt-1 block text-xs font-normal text-muted-foreground">
      {t(k)}
    </span>
  );
  const unidadeEspessura = usa("espessuraCm") ? "cm" : "mm";
  const partilha =
    resultado && entradas.area
      ? textoPartilha(nomeServico, entradas.area, resultado)
      : "";

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(partilha);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  };
  const novo = () => {
    setV({ ...VAZIO });
    setCalculado(false);
    setCopiado(false);
  };

  return (
    <div className="space-y-5" data-testid="calculadora-materiais">
      <form
        className="space-y-4 rounded-xl border border-border bg-card p-3"
        onSubmit={(e) => {
          e.preventDefault();
          setCalculado(true);
        }}
        noValidate
      >
        <label className="block text-sm font-medium">
          {t("orc.materiais.servico.label")}
          <select
            value={chave}
            onChange={(e) => {
              setChave(e.target.value);
              setCalculado(false);
              setCopiado(false);
            }}
            className={campo}
          >
            {!chave && (
              <option value="">{t("orc.materiais.servico.placeholder")}</option>
            )}
            {SERVICOS_ATIVOS.map((s) => (
              <option key={s.chave} value={s.chave}>
                {t(`orc.materiais.servicos.${s.chave}`)}
              </option>
            ))}
          </select>
        </label>

        {servico && (
          <>
            <label className="block text-sm font-medium">
              {t("orc.materiais.campo.area.label")}
              <input
                inputMode="decimal"
                value={v.area}
                onChange={(e) => mudar("area", e.target.value)}
                className={campo}
              />
              {ajuda("orc.materiais.campo.area.ajuda")}
              {erroDe("area")}
            </label>

            {usa("demaos") && (
              <label className="block text-sm font-medium">
                {t("orc.materiais.campo.demaos.label")}
                <select
                  value={v.demaos}
                  onChange={(e) => mudar("demaos", e.target.value)}
                  className={campo}
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {usa("lata") && (
              <label className="block text-sm font-medium">
                {t("orc.materiais.campo.lata.label")}
                <input
                  inputMode="decimal"
                  value={v.lata}
                  onChange={(e) => mudar("lata", e.target.value)}
                  className={campo}
                />
                {ajuda("orc.materiais.campo.lata.ajuda")}
              </label>
            )}
            {(usa("espessuraMm") || usa("espessuraCm")) && (
              <label className="block text-sm font-medium">
                {t("orc.materiais.campo.espessura.label", {
                  unidade: unidadeEspessura,
                })}
                <input
                  inputMode="decimal"
                  value={v.espessura}
                  onChange={(e) => mudar("espessura", e.target.value)}
                  className={campo}
                />
                {ajuda(
                  servico.formula === "reboco"
                    ? "orc.materiais.campo.espessura.ajudaReboco"
                    : servico.formula === "autonivelante"
                      ? "orc.materiais.campo.espessura.ajudaAutonivelante"
                      : "orc.materiais.campo.espessura.ajuda",
                )}
                {erroDe("espessuraMm", "espessuraCm")}
              </label>
            )}
            {usa("talocha") && (
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm font-medium">
                  {t("orc.materiais.campo.talocha.label")}
                  <select
                    value={v.talocha}
                    onChange={(e) => mudar("talocha", e.target.value)}
                    className={campo}
                  >
                    <option value="">
                      {t("orc.materiais.campo.escolher")}
                    </option>
                    <option value="6">6 mm</option>
                    <option value="9">9 mm</option>
                  </select>
                  {ajuda("orc.materiais.campo.talocha.ajuda")}
                  {erroDe("talocha")}
                </label>
                <label className="block text-sm font-medium">
                  {t("orc.materiais.campo.colagem.label")}
                  <select
                    value={v.colagem}
                    onChange={(e) => mudar("colagem", e.target.value)}
                    className={campo}
                  >
                    <option value="">
                      {t("orc.materiais.campo.escolher")}
                    </option>
                    <option value="simples">
                      {t("orc.materiais.campo.colagem.simples")}
                    </option>
                    <option value="dupla">
                      {t("orc.materiais.campo.colagem.dupla")}
                    </option>
                  </select>
                  {erroDe("colagem")}
                </label>
                <span className="col-span-2 -mt-2 block text-xs text-muted-foreground">
                  {t("orc.materiais.campo.colagem.ajuda")}
                </span>
              </div>
            )}
            {usa("formato") && (
              <fieldset>
                <legend className="text-sm font-medium">
                  {t("orc.materiais.campo.formato.label")}
                </legend>
                <div className="flex items-center gap-2">
                  <input
                    inputMode="decimal"
                    aria-label={t("orc.materiais.campo.formato.comprimento")}
                    value={v.ladoA}
                    onChange={(e) => mudar("ladoA", e.target.value)}
                    className={campo}
                  />
                  <span className="mt-1 text-muted-foreground">×</span>
                  <input
                    inputMode="decimal"
                    aria-label={t("orc.materiais.campo.formato.largura")}
                    value={v.ladoB}
                    onChange={(e) => mudar("ladoB", e.target.value)}
                    className={campo}
                  />
                </div>
                {ajuda("orc.materiais.campo.formato.ajuda")}
                {erroDe("formato")}
              </fieldset>
            )}
            {(usa("junta") || usa("espessuraPeca")) && (
              <div className="grid grid-cols-2 gap-3">
                {usa("junta") && (
                  <label className="block text-sm font-medium">
                    {t("orc.materiais.campo.junta.label")}
                    <input
                      inputMode="decimal"
                      value={v.junta}
                      onChange={(e) => mudar("junta", e.target.value)}
                      className={campo}
                    />
                    {ajuda("orc.materiais.campo.junta.ajuda")}
                    {erroDe("junta")}
                  </label>
                )}
                {usa("espessuraPeca") && (
                  <label className="block text-sm font-medium">
                    {t("orc.materiais.campo.espessuraPeca.label")}
                    <input
                      inputMode="decimal"
                      value={v.espessuraPeca}
                      onChange={(e) => mudar("espessuraPeca", e.target.value)}
                      className={campo}
                    />
                    {ajuda("orc.materiais.campo.espessuraPeca.ajuda")}
                    {erroDe("espessuraPeca")}
                  </label>
                )}
              </div>
            )}
            {usa("m2Caixa") && (
              <label className="block text-sm font-medium">
                {t("orc.materiais.campo.caixa.label")}
                <input
                  inputMode="decimal"
                  value={v.m2Caixa}
                  onChange={(e) => mudar("m2Caixa", e.target.value)}
                  className={campo}
                />
                {ajuda("orc.materiais.campo.caixa.ajuda")}
                {erroDe("m2Caixa")}
              </label>
            )}

            <button
              type="submit"
              className="h-12 w-full rounded-xl bg-primary text-base font-bold text-primary-foreground"
            >
              {t("orc.materiais.botao.calcular")}
            </button>
          </>
        )}
      </form>

      {resultado && (
        <section
          aria-labelledby="titulo-comprar"
          className="space-y-3"
          data-testid="materiais-lista"
        >
          <h2 id="titulo-comprar" className="font-semibold">
            {t("orc.materiais.resultado.titulo")}
          </h2>
          <ul className="space-y-2">
            {resultado.linhas.map((l) => (
              <li
                key={l.chave}
                className="rounded-xl border border-border bg-card p-3"
                data-testid={`material-${l.chave}`}
              >
                <p className="font-bold">{textoLinha(l)}</p>
                {textoExato(l) && (
                  <p className="text-xs text-muted-foreground">
                    {textoExato(l)}
                  </p>
                )}
                {l.nota && (
                  <p className="mt-1 text-xs font-semibold">{t(l.nota)}</p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  {l.fonte.url ? (
                    <a
                      href={l.fonte.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      {textoFonte(l)}
                    </a>
                  ) : (
                    textoFonte(l)
                  )}
                </p>
              </li>
            ))}
          </ul>
          <div className="space-y-1 text-sm" data-testid="materiais-notas">
            <p>
              {resultado.quebraPct !== null
                ? t("orc.materiais.resultado.quebra", {
                    percentagem: resultado.quebraPct,
                  })
                : t("orc.materiais.resultado.semQuebra")}
            </p>
            {resultado.caixasSemQuebra && (
              <p>{t("orc.materiais.resultado.caixasSemQuebra")}</p>
            )}
            {resultado.camadas !== null && (
              <p>
                {t(
                  resultado.camadasReboco
                    ? "orc.materiais.resultado.camadasReboco"
                    : "orc.materiais.resultado.camadas",
                  { n: resultado.camadas },
                )}
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={copiar}
              className="h-11 rounded-lg border border-border text-sm font-semibold"
            >
              {t("orc.materiais.acao.copiar")}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(partilha)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center justify-center rounded-lg bg-[#25D366] text-sm font-bold text-white"
              data-testid="materiais-whatsapp"
            >
              {t("orc.materiais.acao.whatsapp")}
            </a>
          </div>
          {copiado && (
            <p className="text-sm text-green-700" role="status">
              {t("orc.materiais.acao.copiado")}
            </p>
          )}
          <button
            type="button"
            onClick={novo}
            className="text-sm font-semibold text-primary"
          >
            {t("orc.materiais.acao.novo")}
          </button>
        </section>
      )}

      <div
        className="space-y-2 rounded-lg bg-muted p-3 text-xs leading-relaxed text-muted-foreground"
        data-testid="materiais-aviso"
      >
        <p>{t("orc.materiais.resultado.aviso")}</p>
        <p>{t("orc.materiais.resultado.semPreco")}</p>
      </div>
    </div>
  );
};

export default CalculadoraMateriais;
