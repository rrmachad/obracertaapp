import { useEffect, useMemo, useState } from "react";
import { t } from "../i18n/t";
import { formatarQuantidade, lerNumero } from "../lib/calculo";
import { listarExtras, obterMateriaisRef } from "../lib/extras";
import { mesAno } from "../lib/fontes";
import { calcularMateriais, TRABALHOS, type Formato, type LinhaMaterial } from "../lib/materiais";

const campo = "h-11 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground";
const num = (s: string) => {
  const n = lerNumero(s);
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

interface Props {
  trabalhoInicial?: string | null;
  areaInicial?: string | null;
}

/** Calculadora de Materiais (ecrã próprio e painel do editor). Verifica o direito «materiais» e carrega os rendimentos. */
const CalculadoraMateriais = ({ trabalhoInicial, areaInicial }: Props) => {
  const [temDireito, setTemDireito] = useState<boolean | null>(null);
  const [linhas, setLinhas] = useState<LinhaMaterial[] | null>(null);
  const [erro, setErro] = useState(false);

  const [chave, setChave] = useState(trabalhoInicial ?? TRABALHOS[0]!.chave);
  const trabalho = TRABALHOS.find((x) => x.chave === chave) ?? TRABALHOS[0]!;
  const [area, setArea] = useState(areaInicial ?? "");
  const [demaos, setDemaos] = useState(String(trabalho.demaos ?? 2));
  const [espessura, setEspessura] = useState(trabalho.espessuraCm ? formatarQuantidade(trabalho.espessuraCm) : "");
  const [ladoA, setLadoA] = useState("");
  const [ladoB, setLadoB] = useState("");
  const [junta, setJunta] = useState("3");
  const [espPeca, setEspPeca] = useState("9");
  const [m2Caixa, setM2Caixa] = useState("");

  useEffect(() => {
    let ativo = true;
    listarExtras().then(
      (s) => {
        if (!ativo) return;
        const tem = s.has("materiais");
        setTemDireito(tem);
        if (tem) obterMateriaisRef().then((l) => ativo && setLinhas(l), () => ativo && setErro(true));
      },
      () => ativo && setTemDireito(false),
    );
    return () => {
      ativo = false;
    };
  }, []);

  function escolherTrabalho(c: string) {
    const novo = TRABALHOS.find((x) => x.chave === c)!;
    setChave(c);
    setDemaos(String(novo.demaos ?? 2));
    setEspessura(novo.espessuraCm ? formatarQuantidade(novo.espessuraCm) : "");
  }

  const formato: Formato | undefined = useMemo(() => {
    const a = num(ladoA), b = num(ladoB), j = num(junta), e = num(espPeca);
    return a && b && j && e ? { ladoA: a, ladoB: b, juntaMm: j, espessuraMm: e, m2Caixa: num(m2Caixa) } : undefined;
  }, [ladoA, ladoB, junta, espPeca, m2Caixa]);

  const resultado = useMemo(
    () =>
      linhas
        ? calcularMateriais(trabalho, { area: num(area) ?? 0, demaos: num(demaos), espessuraCm: num(espessura), formato }, linhas)
        : [],
    [linhas, trabalho, area, demaos, espessura, formato],
  );
  const semDados = linhas !== null && !linhas.some((l) => l.trabalho === trabalho.chave);
  const usa = (e: string) => trabalho.entradas.includes(e as never);

  return (
    <div className="space-y-5" data-testid="calculadora-materiais">
      {temDireito === null && <p className="text-muted-foreground">{t("orc.editor.aCarregar")}</p>}

      {temDireito === false && (
        <div className="rounded-xl border border-dashed border-border p-5" data-testid="materiais-sem-acesso">
          <p className="font-semibold">{t("orc.materiais.semAcessoTitulo")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("orc.materiais.semAcessoTexto")}</p>
        </div>
      )}

      {temDireito && (
        <>
          <div className="space-y-3 rounded-xl border border-border bg-card p-3">
            <label className="block text-sm font-medium">
              {t("orc.materiais.trabalho")}
              <select value={trabalho.chave} onChange={(e) => escolherTrabalho(e.target.value)} className={`${campo} mt-1`}>
                {TRABALHOS.map((x) => (
                  <option key={x.chave} value={x.chave}>
                    {t(`orc.materiais.trabalhos.${x.chave}`)}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium">
                {t("orc.materiais.area")}
                <input inputMode="decimal" value={area} onChange={(e) => setArea(e.target.value)} className={`${campo} mt-1`} placeholder="0" />
              </label>
              {usa("demaos") && (
                <label className="block text-sm font-medium">
                  {t("orc.materiais.demaos")}
                  <select value={demaos} onChange={(e) => setDemaos(e.target.value)} className={`${campo} mt-1`}>
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {usa("espessura") && (
                <label className="block text-sm font-medium">
                  {t("orc.materiais.espessura")}
                  <input inputMode="decimal" value={espessura} onChange={(e) => setEspessura(e.target.value)} className={`${campo} mt-1`} />
                </label>
              )}
            </div>
            {usa("formato") && (
              <fieldset className="space-y-2" data-testid="materiais-formato">
                <legend className="text-sm font-medium">{t("orc.materiais.formato")}</legend>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-xs text-muted-foreground">
                    {t("orc.materiais.ladoA")}
                    <input inputMode="decimal" value={ladoA} onChange={(e) => setLadoA(e.target.value)} className={`${campo} mt-1`} placeholder="60" />
                  </label>
                  <label className="block text-xs text-muted-foreground">
                    {t("orc.materiais.ladoB")}
                    <input inputMode="decimal" value={ladoB} onChange={(e) => setLadoB(e.target.value)} className={`${campo} mt-1`} placeholder="60" />
                  </label>
                  <label className="block text-xs text-muted-foreground">
                    {t("orc.materiais.junta")}
                    <input inputMode="decimal" value={junta} onChange={(e) => setJunta(e.target.value)} className={`${campo} mt-1`} />
                  </label>
                  <label className="block text-xs text-muted-foreground">
                    {t("orc.materiais.espessuraPeca")}
                    <input inputMode="decimal" value={espPeca} onChange={(e) => setEspPeca(e.target.value)} className={`${campo} mt-1`} />
                  </label>
                  <label className="col-span-2 block text-xs text-muted-foreground">
                    {t("orc.materiais.m2Caixa")}
                    <input inputMode="decimal" value={m2Caixa} onChange={(e) => setM2Caixa(e.target.value)} className={`${campo} mt-1`} placeholder="1,44" />
                  </label>
                </div>
              </fieldset>
            )}
          </div>

          {erro && <p className="text-sm text-destructive">{t("orc.materiais.erro")}</p>}
          {semDados && <p className="rounded-lg bg-muted p-3 text-sm" data-testid="materiais-sem-dados">{t("orc.materiais.semDados")}</p>}

          {resultado.length > 0 && (
            <section aria-labelledby="titulo-comprar" className="space-y-2" data-testid="materiais-lista">
              <h2 id="titulo-comprar" className="font-semibold">
                {t("orc.materiais.comprar")}
              </h2>
              <ul className="space-y-2">
                {resultado.map((r) => (
                  <li key={r.chave} className="rounded-xl border border-border bg-card p-3" data-testid={`material-${r.chave}`}>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-semibold">{r.nome}</p>
                      <p className="shrink-0 text-right text-lg font-bold">
                        {r.embalagens !== null ? `${r.embalagens} × ${r.embalagem_nome}` : `${formatarQuantidade(r.quantidade)} ${r.unidade}`}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {r.embalagens !== null && `${formatarQuantidade(r.quantidade)} ${r.unidade} · `}
                      {r.quebra_pct !== null ? t("orc.materiais.comQuebra", { n: formatarQuantidade(r.quebra_pct) }) : t("orc.materiais.semQuebra")}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t("orc.materiais.fonte")}{" "}
                      {r.fonte_url ? (
                        <a href={r.fonte_url} target="_blank" rel="noopener noreferrer" className="underline">
                          {r.fonte}
                        </a>
                      ) : (
                        r.fonte
                      )}
                      {mesAno(r.data_referencia) && ` · ${mesAno(r.data_referencia)}`}
                    </p>
                    {r.nota && <p className="mt-1 text-xs">{r.nota}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {usa("formato") && !formato && linhas && !semDados && (
            <p className="text-sm text-muted-foreground">{t("orc.materiais.faltaFormato")}</p>
          )}
          <p className="rounded-lg bg-muted p-3 text-xs leading-relaxed text-muted-foreground" data-testid="materiais-aviso">
            {t("orc.materiais.aviso")}
          </p>
        </>
      )}
    </div>
  );
};

export default CalculadoraMateriais;
