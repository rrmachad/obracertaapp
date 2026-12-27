import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import CalculadoraMateriais from "../components/CalculadoraMateriais";
import { useAvisoInstalar, useDepoisDoPdf } from "../components/AvisoInstalar";
import { useCartaoOferta } from "../components/CartaoOferta";
import EnviarOrcamento from "../components/EnviarOrcamento";
import FalarServicos from "../components/FalarServicos";
import LinhaServico from "../components/LinhaServico";
import PerguntaIva from "../components/PerguntaIva";
import PonteObra, { useOfertaNaPonte } from "../components/PonteObra";
import PosAprovacao from "../components/PosAprovacao";
import ProcurarServico from "../components/ProcurarServico";
import { t } from "../i18n/t";
import {
  calcularTotais,
  lerNumero,
  materialParaIva,
  mencaoIva,
  REGIMES_IVA,
  type RegimeIva,
} from "../lib/calculo";
import {
  apagarOrcamento,
  carregarCatalogo,
  copiaDoOrcamento,
  ESTADOS,
  guardarOrcamento,
  guardarPerfil,
  itemDoServico,
  itemLivre,
  itensValidos,
  mudarEstado,
  nomeDaConta,
  novaAdenda,
  novoOrcamento,
  obterOrcamento,
  obterPerfil,
  passosDisponiveis,
  type EstadoOrcamento,
  type Item,
  type Orcamento,
  type Perfil,
  type Servico,
} from "../lib/dados";
import { URL_COMPRA_EXTRA } from "../lib/extras";
import { ivaJaPerguntado, marcarIvaPerguntado } from "../lib/ivaPerguntado";
import { servicoDaCalculadora } from "../lib/materiais";
import { useExtras } from "../lib/useExtras";
import { formatarEuro } from "../lib/moeda";

type ItemUi = Item & { chaveUi: string };
let contador = 0;
const comChave = (i: Item): ItemUi => ({ ...i, chaveUi: `i${++contador}` });

const VALIDADES = [15, 30, 60, 90];
const campo =
  "h-12 w-full rounded-lg border border-input bg-background px-3 text-base";

/** Fonte e data só quando os preços da linha são os da tabela atual (um orçamento antigo pode ter outros). */
function fonteDaLinha(item: Item, porId: Map<string, Servico>) {
  const p = item.servico_id ? porId.get(item.servico_id)?.precos : null;
  if (!p?.fonte) return null;
  return p.preco_min === item.preco_min_ref &&
    p.preco_justo === item.preco_justo_ref &&
    p.preco_premium === item.preco_premium_ref
    ? p.fonte
    : null;
}

const Editor = () => {
  // Um só caminho (/o/novo e /o/<id>) para o ecrã não ser desmontado quando o orçamento novo é gravado.
  const { id: parametro } = useParams();
  const id = parametro && parametro !== "novo" ? parametro : undefined;
  const navegar = useNavigate();
  // /o/novo?de=<id>: novo orçamento a partir de outro (Duplicar).
  const [pesquisa] = useSearchParams();
  const de = id ? null : pesquisa.get("de");
  // /o/novo?adenda=<id>: trabalho a mais, ligado ao orçamento original.
  const adenda = id || de ? null : pesquisa.get("adenda");
  const [confirmarApagar, setConfirmarApagar] = useState(false);
  const [aApagar, setAApagar] = useState(false);
  const acabadoDeGravar = useRef<string | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [catalogo, setCatalogo] = useState<Servico[]>([]);
  const [orc, setOrc] = useState<Orcamento | null>(null);
  const [itens, setItens] = useState<ItemUi[]>([]);
  const [ultimo, setUltimo] = useState<string | null>(null);
  const [maisCliente, setMaisCliente] = useState(false);
  const [erro, setErro] = useState("");
  const [aGuardar, setAGuardar] = useState(false);
  const [guardado, setGuardado] = useState<Orcamento | null>(null);
  const [erroCatalogo, setErroCatalogo] = useState(false);
  // «O que está incluído»: só aparece quando a base de dados já o guarda.
  const [passosNaBase, setPassosNaBase] = useState(false);
  const comPassos = passosNaBase || itens.some((i) => i.incluido !== undefined);
  useEffect(() => {
    let vivo = true;
    void passosDisponiveis().then((v) => vivo && setPassosNaBase(v));
    return () => {
      vivo = false;
    };
  }, []);
  // O PDF leva o nome do profissional no topo: se o perfil ainda não o tem, pede-se antes do primeiro PDF.
  const [pedirNome, setPedirNome] = useState(false);
  const [nomeNovo, setNomeNovo] = useState("");
  const [perguntarIva, setPerguntarIva] = useState(false);
  // Calculadora de Materiais (order bump): «Ver materiais» nas linhas e painel por cima do orçamento.
  // Sem o extra (e com link de compra): «🔒 Ver materiais», que abre o painel fechado com «Desbloquear».
  const { extras, comecarCompra } = useExtras();
  const ofertaNaPonte = useOfertaNaPonte(orc);
  const [painelMateriais, setPainelMateriais] = useState<{
    servico: string;
    area: string;
  } | null>(null);
  const avisoInstalar = useAvisoInstalar();
  // Cartões de oferta (Calculadora e Kit): quando o painel do PDF fecha e o aviso de instalar não apareceu.
  const itensAtuais = useRef(itens);
  itensAtuais.current = itens;
  const cartaoOferta = useCartaoOferta({
    outraOferta: ofertaNaPonte || !!painelMateriais,
    comecarCompra,
    temServicoDaCalculadora: () => itensAtuais.current.some((i) => !!servicoDaCalculadora(i.servico_chave)),
  });
  const depoisDoPdf = useDepoisDoPdf(
    useCallback(async () => {
      if (!(await avisoInstalar.tentar())) await cartaoOferta.tentar();
    }, [avisoInstalar.tentar, cartaoOferta.tentar]),
  );
  const temMateriais = !!extras?.has("materiais");
  const mostrarMateriais =
    temMateriais || (!!extras && !!URL_COMPRA_EXTRA.materiais);

  useEffect(() => {
    let ativo = true;
    if (id && id === acabadoDeGravar.current) return;
    carregarCatalogo().then(
      (c) => ativo && setCatalogo(c),
      () => ativo && setErroCatalogo(true),
    );
    (async () => {
      try {
        const p = await obterPerfil();
        const o = id
          ? await obterOrcamento(id)
          : de
            ? copiaDoOrcamento(await obterOrcamento(de))
            : adenda
              ? novaAdenda(await obterOrcamento(adenda))
              : novoOrcamento(p);
        if (!ativo) return;
        setPerfil(p);
        setOrc(o);
        setItens(o.itens.map(comChave));
        setMaisCliente(!!(o.cliente_email || o.local_obra));
        // Quem nunca escolheu (ficou no 23% por omissão) responde uma vez, no primeiro orçamento novo.
        if (
          !id &&
          !de &&
          !adenda &&
          p.iva_regime_padrao === "23" &&
          !ivaJaPerguntado()
        )
          setPerguntarIva(true);
      } catch {
        if (ativo) setErro(t("orc.editor.erroCarregar"));
      }
    })();
    return () => {
      ativo = false;
    };
  }, [id, de, adenda]);

  // Completa o mínimo de deslocação nas linhas já gravadas (vem do catálogo).
  const porId = useMemo(
    () => new Map(catalogo.map((s) => [s.id, s])),
    [catalogo],
  );
  const itensComMinimo = useMemo(
    () =>
      itens.map((i) =>
        i.servico_id && i.minimo_deslocacao === undefined
          ? {
              ...i,
              minimo_deslocacao: porId.get(i.servico_id)
                ?.preco_minimo_deslocacao,
            }
          : i,
      ),
    [itens, porId],
  );

  const totais = useMemo(
    () =>
      calcularTotais(
        itensValidos(itens),
        orc?.iva_regime ?? "23",
        orc ? materialParaIva(orc) : null,
      ),
    [itens, orc],
  );
  const [materialTexto, setMaterialTexto] = useState("");
  const temReferencias = itens.some((i) => i.preco_justo_ref !== null);

  const mudar = useCallback(
    (parcial: Partial<Orcamento>) =>
      setOrc((o) => (o ? { ...o, ...parcial } : o)),
    [],
  );

  const acrescentar = (i: Item) => {
    const novo = comChave(i);
    setItens((l) => [...l, novo]);
    setUltimo(novo.chaveUi);
    setErro("");
  };

  const acrescentarVarios = (novos: Item[], cliente_nome?: string) => {
    if (cliente_nome) mudar({ cliente_nome });
    if (!novos.length) return;
    const comUi = novos.map(comChave);
    setItens((l) => [...l, ...comUi]);
    // Foca a primeira linha sem quantidade (ou a última) para completar logo.
    setUltimo(
      (
        comUi.find((i) => !Number.isFinite(i.quantidade)) ??
        comUi[comUi.length - 1]
      )?.chaveUi ?? null,
    );
    setErro("");
  };

  const acrescentarDeslocacao = (valor: number) => {
    const s = catalogo.find((c) => c.chave === "deslocacao");
    const base = s ? itemDoServico(s) : itemLivre(t("orc.editor.deslocacao"));
    acrescentar({
      ...base,
      quantidade: 1,
      nivel_preco: "proprio",
      preco_unitario: valor,
    });
  };

  async function guardarEEnviar(perfilAtual: Perfil | null = perfil) {
    if (!orc || !perfilAtual) return;
    if (itensValidos(itens).length === 0) {
      setErro(t("orc.editor.semItens"));
      return;
    }
    const incompletos = itens.filter((i) => !itensValidos([i]).length).length;
    if (incompletos > 0) {
      setErro(t("orc.editor.incompletos", { n: incompletos }));
      return;
    }
    if (!perfilAtual.empresa_nome.trim()) {
      if (!nomeNovo)
        void nomeDaConta().then((n) => n && setNomeNovo((atual) => atual || n));
      setPedirNome(true);
      return;
    }
    setErro("");
    setAGuardar(true);
    try {
      const gravado = await guardarOrcamento({ ...orc, itens }, perfilAtual);
      setOrc(gravado);
      setItens(gravado.itens.map(comChave));
      setGuardado(gravado);
      if (!id && gravado.id) {
        acabadoDeGravar.current = gravado.id;
        navegar(`/o/${gravado.id}`, { replace: true });
      }
    } catch {
      setErro(t("orc.editor.erroGuardar"));
    } finally {
      setAGuardar(false);
    }
  }

  async function apagar() {
    if (!orc?.id) return;
    setAApagar(true);
    try {
      await apagarOrcamento(orc.id);
      navegar("/", { replace: true });
    } catch {
      setErro(t("orc.editor.erroApagar"));
      setAApagar(false);
      setConfirmarApagar(false);
    }
  }

  function escolherIva(r: RegimeIva) {
    marcarIvaPerguntado();
    setPerguntarIva(false);
    mudar({ iva_regime: r });
    if (perfil && r !== perfil.iva_regime_padrao) {
      const novo = { ...perfil, iva_regime_padrao: r };
      setPerfil(novo);
      guardarPerfil(novo).catch(() => {});
    }
  }

  async function confirmarNome() {
    if (!perfil) return;
    const nome = nomeNovo.trim();
    if (!nome) return;
    const novo = { ...perfil, empresa_nome: nome };
    setAGuardar(true);
    try {
      await guardarPerfil(novo);
      setPerfil(novo);
      setPedirNome(false);
    } catch {
      setErro(t("orc.editor.erroGuardar"));
      setAGuardar(false);
      return;
    }
    setAGuardar(false);
    await guardarEEnviar(novo);
  }

  async function trocarEstado(estado: EstadoOrcamento) {
    if (!orc?.id) return;
    const anterior = orc.estado;
    mudar({ estado });
    try {
      await mudarEstado(orc.id, estado);
    } catch {
      mudar({ estado: anterior });
      setErro(t("orc.editor.erroGuardar"));
    }
  }

  if (!orc || !perfil) {
    return (
      <p className="text-muted-foreground">
        {erro || t("orc.editor.aCarregar")}
      </p>
    );
  }

  return (
    <div className="space-y-6 pb-32">
      {painelMateriais && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/40"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-painel-materiais"
        >
          <div
            className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-background p-4"
            data-testid="painel-materiais"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 id="titulo-painel-materiais" className="text-xl font-bold">
                {t("orc.materiais.titulo")}
              </h2>
              <button
                type="button"
                onClick={() => setPainelMateriais(null)}
                aria-label={t("orc.materiais.fechar")}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-2xl text-muted-foreground hover:bg-muted"
              >
                ×
              </button>
            </div>
            <CalculadoraMateriais
              servicoInicial={painelMateriais.servico}
              areaInicial={painelMateriais.area}
            />
          </div>
        </div>
      )}
      <div className="flex items-center justify-between">
        <Link to="/" className="text-sm font-medium text-primary">
          ← {t("orc.voltarLista")}
        </Link>
        {orc.id && (
          <select
            value={orc.estado}
            onChange={(e) => trocarEstado(e.target.value as EstadoOrcamento)}
            aria-label={t("orc.editor.estado")}
            className="h-9 rounded-lg border border-input bg-background px-2 text-sm"
          >
            {ESTADOS.map((e) => (
              <option key={e} value={e}>
                {t(`orc.estado.${e}`)}
              </option>
            ))}
          </select>
        )}
      </div>

      <h1 className="text-2xl font-bold">
        {orc.adenda_de
          ? orc.numero
            ? t("orc.adenda.tituloNumero", { numero: orc.numero })
            : t("orc.adenda.tituloNova")
          : orc.numero
            ? t("orc.editor.tituloNumero", { numero: orc.numero })
            : de
              ? t("orc.editor.tituloCopia")
              : t("orc.editor.tituloNovo")}
      </h1>
      {orc.adenda_de && (
        <p
          className="-mt-4 text-sm text-muted-foreground"
          data-testid="adenda-de"
        >
          {orc.adenda_numero ? (
            <>
              {t("orc.adenda.ao")}{" "}
              <Link
                to={`/o/${orc.adenda_de}`}
                className="font-semibold text-primary"
              >
                {t("orc.adenda.original", { numero: orc.adenda_numero })}
              </Link>
              . {t("orc.adenda.explica")}
            </>
          ) : (
            t("orc.adenda.explica")
          )}
        </p>
      )}

      {orc.id && orc.estado === "aprovado" && (
        <PosAprovacao orcamento={orc} perfil={perfil} total={totais.total} />
      )}

      <PonteObra orc={orc} />

      <section className="space-y-2" aria-labelledby="sec-cliente">
        <h2
          id="sec-cliente"
          className="text-sm font-semibold uppercase tracking-wide text-muted-foreground"
        >
          {t("orc.editor.cliente")}
        </h2>
        <input
          className={campo}
          placeholder={t("orc.editor.clienteNome")}
          aria-label={t("orc.editor.clienteNome")}
          value={orc.cliente_nome}
          onChange={(e) => mudar({ cliente_nome: e.target.value })}
          autoComplete="off"
        />
        <input
          className={campo}
          type="tel"
          inputMode="tel"
          placeholder={t("orc.editor.clienteTelefone")}
          aria-label={t("orc.editor.clienteTelefone")}
          value={orc.cliente_telefone}
          onChange={(e) => mudar({ cliente_telefone: e.target.value })}
          autoComplete="off"
        />
        {maisCliente ? (
          <>
            <input
              className={campo}
              type="email"
              placeholder={t("orc.editor.clienteEmail")}
              aria-label={t("orc.editor.clienteEmail")}
              value={orc.cliente_email}
              onChange={(e) => mudar({ cliente_email: e.target.value })}
            />
            <input
              className={campo}
              placeholder={t("orc.editor.localObra")}
              aria-label={t("orc.editor.localObra")}
              value={orc.local_obra}
              onChange={(e) => mudar({ local_obra: e.target.value })}
            />
          </>
        ) : (
          <button
            type="button"
            onClick={() => setMaisCliente(true)}
            className="text-sm font-medium text-primary"
          >
            + {t("orc.editor.maisCliente")}
          </button>
        )}
      </section>

      <section className="space-y-3" aria-labelledby="sec-servicos">
        <h2
          id="sec-servicos"
          className="text-sm font-semibold uppercase tracking-wide text-muted-foreground"
        >
          {t("orc.editor.servicos")}
        </h2>
        {itens.length > 0 && (
          <ul className="space-y-3">
            {itensComMinimo.map((item, i) => (
              <LinhaServico
                key={item.chaveUi}
                item={item}
                indice={i}
                focarQuantidade={item.chaveUi === ultimo}
                aoMudar={(novo) =>
                  setItens((l) =>
                    l.map((x) =>
                      x.chaveUi === item.chaveUi ? { ...x, ...novo } : x,
                    ),
                  )
                }
                aoRemover={() =>
                  setItens((l) => l.filter((x) => x.chaveUi !== item.chaveUi))
                }
                aoAcrescentarDeslocacao={acrescentarDeslocacao}
                fonte={fonteDaLinha(item, porId)}
                comPassos={comPassos}
                materiaisBloqueado={!temMateriais}
                aoVerMateriais={
                  mostrarMateriais && servicoDaCalculadora(item.servico_chave)
                    ? () =>
                        setPainelMateriais({
                          servico: servicoDaCalculadora(item.servico_chave)!
                            .chave,
                          area:
                            item.unidade === "m²" &&
                            Number.isFinite(item.quantidade)
                              ? String(item.quantidade).replace(".", ",")
                              : "",
                        })
                    : undefined
                }
              />
            ))}
          </ul>
        )}
        {erroCatalogo && (
          <p className="text-sm text-destructive">
            {t("orc.editor.erroCatalogo")}
          </p>
        )}
        <FalarServicos
          catalogo={catalogo}
          clienteAtual={orc.cliente_nome}
          aoAcrescentar={acrescentarVarios}
        />
        <ProcurarServico
          catalogo={catalogo}
          mostrarAtalhos={itens.length === 0}
          aoEscolher={(s) => acrescentar(itemDoServico(s))}
          aoLivre={(d) => acrescentar(itemLivre(d))}
        />
        {temReferencias && (
          <p
            className="rounded-lg bg-muted p-3 text-xs leading-relaxed text-muted-foreground"
            data-testid="aviso-referencia"
          >
            {t("orc.editor.avisoReferencia")}
          </p>
        )}
      </section>

      <section className="space-y-3" aria-labelledby="sec-condicoes">
        <h2
          id="sec-condicoes"
          className="text-sm font-semibold uppercase tracking-wide text-muted-foreground"
        >
          {t("orc.editor.condicoes")}
        </h2>
        <div>
          <p className="mb-1 text-sm font-medium">{t("orc.editor.iva")}</p>
          <div
            className="grid grid-cols-3 gap-2"
            role="radiogroup"
            aria-label={t("orc.editor.iva")}
          >
            {REGIMES_IVA.map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={orc.iva_regime === r}
                onClick={() => mudar({ iva_regime: r })}
                className={`h-11 rounded-lg border text-sm font-semibold ${orc.iva_regime === r ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`}
              >
                {t(`orc.iva.${r}`)}
              </button>
            ))}
          </div>
          {mencaoIva(orc.iva_regime, totais.materialA23, formatarEuro) && (
            <p className="mt-1 text-xs text-muted-foreground">
              {t("orc.editor.mencaoNoPdf", {
                mencao: mencaoIva(
                  orc.iva_regime,
                  totais.materialA23,
                  formatarEuro,
                )!,
              })}
            </p>
          )}
        </div>

        <label className="block">
          <span className="mb-1 block text-sm font-medium">
            {t("orc.editor.validade")}
          </span>
          <select
            className={campo}
            value={orc.validade_dias}
            onChange={(e) => mudar({ validade_dias: Number(e.target.value) })}
          >
            {[...new Set([...VALIDADES, orc.validade_dias])]
              .sort((a, b) => a - b)
              .map((d) => (
                <option key={d} value={d}>
                  {t("orc.editor.dias", { n: d })}
                </option>
              ))}
          </select>
        </label>

        <label className="flex items-start gap-3 rounded-lg border border-border bg-card p-3">
          <input
            type="checkbox"
            className="mt-1 h-5 w-5 accent-[hsl(var(--primary))]"
            checked={orc.inclui_material}
            onChange={(e) => mudar({ inclui_material: e.target.checked })}
          />
          <span>
            <span className="block text-sm font-medium">
              {t("orc.editor.incluiMaterial")}
            </span>
            <span className="block text-xs text-muted-foreground">
              {orc.inclui_material
                ? t("orc.editor.comMaterial")
                : t("orc.editor.semMaterial")}
            </span>
          </span>
        </label>

        {orc.inclui_material && orc.iva_regime === "6" && (
          <label
            className="block rounded-lg border border-border bg-card p-3"
            data-testid="valor-material"
          >
            <span className="block text-sm font-medium">
              {t("orc.editor.valorMaterial")}
            </span>
            <span className="block text-xs text-muted-foreground">
              {t("orc.editor.valorMaterialAjuda")}
            </span>
            <input
              inputMode="decimal"
              placeholder="0,00"
              className={`${campo} mt-2`}
              aria-label={t("orc.editor.valorMaterial")}
              value={
                materialTexto ||
                (orc.valor_material
                  ? String(orc.valor_material).replace(".", ",")
                  : "")
              }
              onChange={(e) => {
                setMaterialTexto(e.target.value);
                const v = lerNumero(e.target.value);
                mudar({
                  valor_material: Number.isFinite(v) && v > 0 ? v : null,
                });
              }}
            />
            {totais.materialA23 > 0 && (
              <span
                className="mt-2 block rounded-md bg-accent/20 p-2 text-xs"
                data-testid="aviso-material-23"
              >
                {t("orc.editor.materialA23", {
                  valor: formatarEuro(totais.materialA23),
                })}
              </span>
            )}
          </label>
        )}

        <label className="block">
          <span className="mb-1 block text-sm font-medium">
            {t("orc.editor.observacoes")}
          </span>
          <textarea
            className="min-h-20 w-full rounded-lg border border-input bg-background p-3 text-base"
            placeholder={t("orc.editor.observacoesPlaceholder")}
            value={orc.observacoes}
            onChange={(e) => mudar({ observacoes: e.target.value })}
          />
        </label>
      </section>

      {orc.id && (
        <section
          className="space-y-2"
          aria-label={t("orc.editor.maisAcoes")}
          data-testid="mais-acoes"
        >
          <div className="grid grid-cols-2 gap-2">
            <Link
              to={`/o/novo?de=${orc.id}`}
              className="flex h-11 items-center justify-center rounded-lg border border-border text-sm font-semibold"
            >
              {t("orc.editor.duplicar")}
            </Link>
            <button
              type="button"
              onClick={() => setConfirmarApagar(true)}
              className="h-11 rounded-lg border border-destructive/40 text-sm font-semibold text-destructive"
            >
              {t("orc.editor.apagar")}
            </button>
          </div>
          {confirmarApagar && (
            <div
              ref={(el) =>
                el?.scrollIntoView?.({ block: "center", behavior: "smooth" })
              }
              className="rounded-lg border border-destructive/40 bg-destructive/5 p-3"
              role="alertdialog"
              aria-labelledby="apagar-titulo"
            >
              <p id="apagar-titulo" className="text-sm font-semibold">
                {t("orc.editor.apagarPergunta", { numero: orc.numero ?? "" })}
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => void apagar()}
                  disabled={aApagar}
                  className="h-11 flex-1 rounded-lg bg-destructive text-sm font-bold text-destructive-foreground disabled:opacity-60"
                >
                  {t("orc.editor.apagarSim")}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmarApagar(false)}
                  className="h-11 flex-1 rounded-lg border border-border text-sm font-medium"
                >
                  {t("orc.editor.apagarNao")}
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {erro && (
        <p
          className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
          role="alert"
        >
          {erro}
        </p>
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex max-w-md items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-xs text-muted-foreground">
              {orc.iva_regime === "isento"
                ? t("orc.editor.totalIsento")
                : totais.materialA23 > 0
                  ? t("orc.editor.totalComIvaMisto", {
                      iva: formatarEuro(totais.iva),
                    })
                  : t("orc.editor.totalComIva", {
                      taxa: totais.taxa,
                      iva: formatarEuro(totais.iva),
                    })}
            </p>
            <p className="truncate text-xl font-bold" data-testid="total">
              {formatarEuro(totais.total)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void guardarEEnviar()}
            disabled={aGuardar}
            className="h-12 shrink-0 rounded-lg bg-primary px-5 font-bold text-primary-foreground disabled:opacity-60"
          >
            {aGuardar ? t("orc.editor.aGuardar") : t("orc.editor.gerarEnviar")}
          </button>
        </div>
      </div>

      {perguntarIva && <PerguntaIva aoEscolher={escolherIva} />}

      {pedirNome && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-nome"
        >
          <form
            className="w-full space-y-3 rounded-t-2xl bg-background p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
            onSubmit={(e) => {
              e.preventDefault();
              void confirmarNome();
            }}
          >
            <h2 id="titulo-nome" className="text-lg font-bold">
              {t("orc.editor.nome.titulo")}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t("orc.editor.nome.texto")}
            </p>
            <input
              autoFocus
              value={nomeNovo}
              onChange={(e) => setNomeNovo(e.target.value)}
              placeholder={t("orc.editor.nome.exemplo")}
              aria-label={t("orc.perfil.nome")}
              autoComplete="organization"
              maxLength={80}
              className={campo}
            />
            <button
              type="submit"
              disabled={!nomeNovo.trim() || aGuardar}
              className="h-12 w-full rounded-lg bg-primary font-bold text-primary-foreground disabled:opacity-50"
            >
              {t("orc.editor.nome.continuar")}
            </button>
            <button
              type="button"
              onClick={() => setPedirNome(false)}
              className="h-11 w-full text-sm font-medium text-muted-foreground"
            >
              {t("orc.editor.nome.voltar")}
            </button>
          </form>
        </div>
      )}

      {guardado && (
        <EnviarOrcamento
          orcamento={guardado}
          perfil={perfil}
          aoPdfPronto={depoisDoPdf.aoPdfPronto}
          aoTocarWhatsapp={cartaoOferta.enviou}
          aoEnviado={() => {
            setGuardado(null);
            depoisDoPdf.aoFecharPainel();
            mudar({
              estado:
                guardado.estado === "rascunho" ? "enviado" : guardado.estado,
            });
          }}
          aoFechar={() => {
            setGuardado(null);
            depoisDoPdf.aoFecharPainel();
          }}
        />
      )}
      {avisoInstalar.aviso}
      {!guardado && !avisoInstalar.aviso && cartaoOferta.cartao}
    </div>
  );
};

export default Editor;
