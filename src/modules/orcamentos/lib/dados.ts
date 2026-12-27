// Acesso ao Supabase do módulo: catálogo, orçamentos e perfil do profissional.
// O RLS garante que cada utilizador só vê o que é seu e que o catálogo exige o direito de acesso.
import { calcularTotais, dataEmissao, dataValidade, materialParaIva, mencaoIva, totalLinha, TAXA_IVA, type NivelPreco, type RegimeIva } from "./calculo";
import { formatarEuro } from "./moeda";
import { lerFonte, type FontePreco } from "./fontes";
import { limparPassos } from "./passos";
import { supabase } from "./supabase";

export type EstadoOrcamento = "rascunho" | "enviado" | "aprovado" | "recusado";
export const ESTADOS: EstadoOrcamento[] = ["rascunho", "enviado", "aprovado", "recusado"];

export interface Servico {
  id: string;
  chave: string;
  nome: string;
  sinonimos: string[];
  categoria: string;
  unidade_padrao: string;
  lancamento: boolean;
  ordem: number;
  nota: string | null;
  preco_minimo_deslocacao: number | null;
  /** Só existe quando a tabela tem confiança suficiente (mostrar_precos). */
  precos: { preco_min: number; preco_justo: number; preco_premium: number; fonte?: FontePreco | null } | null;
}

export interface Item {
  servico_id: string | null;
  servico_chave: string | null;
  descricao: string;
  quantidade: number;
  unidade: string;
  preco_unitario: number;
  nivel_preco: NivelPreco;
  preco_min_ref: number | null;
  preco_justo_ref: number | null;
  preco_premium_ref: number | null;
  /** Só na interface (não se grava): mínimo de deslocação do serviço. */
  minimo_deslocacao?: number | null;
  origem?: "manual" | "voz";
  transcricao_original?: string | null;
  /** Passos incluídos que o profissional escolheu (vão no PDF). Indefinido = nada escolhido ou coluna por criar. */
  incluido?: string[];
}

export interface Perfil {
  empresa_nome: string;
  nif: string;
  whatsapp: string;
  email_contacto: string;
  morada: string;
  localidade: string;
  empresa_logo_url: string;
  iva_regime_padrao: RegimeIva;
  validade_padrao_dias: number;
  // Pagamento (migração 20261224000000). Indefinido = a coluna ainda não existe: não se mostra nem se grava.
  pagamento_iban?: string;
  pagamento_mbway?: string;
  sinal_percentagem?: number;
}

/** Campos do perfil que só existem depois da migração do pacote 3. */
const CAMPOS_PAGAMENTO = { pagamento_iban: "", pagamento_mbway: "", sinal_percentagem: 0 } as const;

export interface Orcamento {
  id?: string;
  numero?: number;
  cliente_nome: string;
  cliente_telefone: string;
  cliente_email: string;
  local_obra: string;
  estado: EstadoOrcamento;
  validade_dias: number;
  valido_ate?: string | null;
  inclui_material: boolean;
  iva_regime: RegimeIva;
  observacoes: string;
  subtotal?: number;
  iva_valor?: number;
  total?: number;
  created_at?: string;
  snapshot_profissional?: Perfil | null;
  /** Valor do material incluído (sem IVA), para a regra dos 20% a 6%. Indefinido = coluna ainda não existe. */
  valor_material?: number | null;
  enviado_em?: string | null;
  /** Orçamento original desta adenda (trabalho a mais). Indefinido = a coluna ainda não existe. */
  adenda_de?: string | null;
  /** Número do orçamento original, para o título e o PDF (só na interface). */
  adenda_numero?: number | null;
  /** Obra do Diário começada a partir deste orçamento (U8). */
  obra_id?: string | null;
  itens: Item[];
}

export interface ResumoOrcamento {
  id: string;
  numero: number;
  cliente_nome: string;
  estado: EstadoOrcamento;
  total: number;
  created_at: string;
  enviado_em?: string | null;
  cliente_telefone?: string | null;
  valido_ate?: string | null;
}

const num = (v: unknown): number | null => (v === null || v === undefined || v === "" ? null : Number(v));

// ---------------------------------------------------------------------------
// Catálogo (guardado em memória durante a sessão)
// ---------------------------------------------------------------------------
let catalogoEmCache: Promise<Servico[]> | null = null;

export function carregarCatalogo(): Promise<Servico[]> {
  if (!catalogoEmCache) {
    catalogoEmCache = (async () => {
      const [servicos, precos] = await Promise.all([
        supabase
          .from("servicos_ref")
          .select("id, chave, nome, sinonimos, categoria, unidade_padrao, lancamento, ordem, nota, preco_minimo_deslocacao")
          .eq("ativo", true)
          .order("ordem"),
        supabase
          .from("precos_ref")
          .select("servico_id, preco_min, preco_justo, preco_premium, n_fontes, fontes, data_referencia, confianca")
          .eq("mostrar_precos", true),
      ]);
      if (servicos.error) throw servicos.error;
      if (precos.error) throw precos.error;
      const porServico = new Map<string, Servico["precos"]>();
      for (const p of precos.data ?? []) {
        porServico.set(p.servico_id, {
          preco_min: Number(p.preco_min),
          preco_justo: Number(p.preco_justo),
          preco_premium: Number(p.preco_premium),
          fonte: lerFonte(p),
        });
      }
      return (servicos.data ?? []).map((s) => ({
        ...s,
        sinonimos: s.sinonimos ?? [],
        preco_minimo_deslocacao: num(s.preco_minimo_deslocacao),
        precos: porServico.get(s.id) ?? null,
      })) as Servico[];
    })();
    catalogoEmCache.catch(() => {
      catalogoEmCache = null;
    });
  }
  return catalogoEmCache;
}

export function itemDoServico(s: Servico): Item {
  return {
    servico_id: s.id,
    servico_chave: s.chave,
    descricao: s.nome,
    quantidade: NaN,
    unidade: s.unidade_padrao,
    preco_unitario: s.precos ? s.precos.preco_justo : NaN,
    nivel_preco: s.precos ? "justo" : "proprio",
    preco_min_ref: s.precos?.preco_min ?? null,
    preco_justo_ref: s.precos?.preco_justo ?? null,
    preco_premium_ref: s.precos?.preco_premium ?? null,
    minimo_deslocacao: s.preco_minimo_deslocacao,
  };
}

export function itemLivre(descricao: string): Item {
  return {
    servico_id: null,
    servico_chave: null,
    descricao,
    quantidade: NaN,
    unidade: "un",
    preco_unitario: NaN,
    nivel_preco: "proprio",
    preco_min_ref: null,
    preco_justo_ref: null,
    preco_premium_ref: null,
  };
}

// ---------------------------------------------------------------------------
// Perfil (user_settings)
// ---------------------------------------------------------------------------
export const PERFIL_VAZIO: Perfil = {
  empresa_nome: "",
  nif: "",
  whatsapp: "",
  email_contacto: "",
  morada: "",
  localidade: "",
  empresa_logo_url: "",
  iva_regime_padrao: "23",
  validade_padrao_dias: 30,
};

async function utilizadorAtual(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error("sem sessão");
  return id;
}

/** Nome guardado na conta (por exemplo, o nome do comprador na Hotmart), para sugerir no perfil. */
export async function nomeDaConta(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const m = (data.session?.user.user_metadata ?? {}) as Record<string, unknown>;
  for (const k of ["empresa_nome", "full_name", "name", "nome"]) {
    const v = m[k];
    if (typeof v === "string" && v.trim()) return v.trim().slice(0, 80);
  }
  return "";
}

export async function obterPerfil(): Promise<Perfil> {
  const uid = await utilizadorAtual();
  const { data, error } = await supabase.from("user_settings").select("*").eq("user_id", uid).maybeSingle();
  if (error) throw error;
  if (!data) return { ...PERFIL_VAZIO, ...(await colunasPagamentoExistem() ? CAMPOS_PAGAMENTO : {}) };
  const p = { ...PERFIL_VAZIO };
  for (const k of Object.keys(PERFIL_VAZIO) as (keyof Perfil)[]) {
    if (data[k] !== null && data[k] !== undefined) (p as Record<string, unknown>)[k] = data[k];
  }
  p.validade_padrao_dias = Number(p.validade_padrao_dias) || 30;
  for (const [k, vazio] of Object.entries(CAMPOS_PAGAMENTO)) {
    if (k in data) (p as Record<string, unknown>)[k] = data[k] ?? vazio;
  }
  if (p.sinal_percentagem !== undefined) p.sinal_percentagem = Number(p.sinal_percentagem) || 0;
  return p;
}

/** Sem linha no perfil ainda: pergunta ao servidor se as colunas de pagamento já existem. */
async function colunasPagamentoExistem(): Promise<boolean> {
  const { error } = await supabase.from("user_settings").select("sinal_percentagem").limit(1);
  return !error;
}

export async function guardarPerfil(perfil: Perfil): Promise<void> {
  const uid = await utilizadorAtual();
  const { data: existente, error: e1 } = await supabase.from("user_settings").select("id").eq("user_id", uid).maybeSingle();
  if (e1) throw e1;
  const linha = { ...perfil };
  const { error } = existente
    ? await supabase.from("user_settings").update(linha).eq("user_id", uid)
    : await supabase.from("user_settings").insert({ ...linha, user_id: uid });
  if (error) throw error;
}

/** Reduz o logótipo (máx. 600 px, JPEG/PNG) e grava-o na pasta do utilizador, como faz a app principal. */
export async function enviarLogotipo(ficheiro: File): Promise<string> {
  const uid = await utilizadorAtual();
  const { blob, ext } = await reduzirImagem(ficheiro, 600);
  const caminho = `${uid}/logo.${ext}`;
  const { error } = await supabase.storage.from("obras-fotos").upload(caminho, blob, {
    cacheControl: "3600",
    upsert: true,
    contentType: ext === "png" ? "image/png" : "image/jpeg",
  });
  if (error) throw error;
  const { data } = supabase.storage.from("obras-fotos").getPublicUrl(caminho);
  return `${data.publicUrl}?t=${Date.now()}`;
}

function reduzirImagem(ficheiro: File, maximo: number): Promise<{ blob: Blob; ext: "png" | "jpg" }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(ficheiro);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const escala = Math.min(1, maximo / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * escala);
      c.height = Math.round(img.height * escala);
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      const png = ficheiro.type === "image/png";
      c.toBlob(
        (b) => (b ? resolve({ blob: b, ext: png ? "png" : "jpg" }) : reject(new Error("imagem"))),
        png ? "image/png" : "image/jpeg",
        0.85,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("imagem"));
    };
    img.src = url;
  });
}

// ---------------------------------------------------------------------------
// Orçamentos
// ---------------------------------------------------------------------------
export function novoOrcamento(perfil: Perfil): Orcamento {
  return {
    cliente_nome: "",
    cliente_telefone: "",
    cliente_email: "",
    local_obra: "",
    estado: "rascunho",
    validade_dias: perfil.validade_padrao_dias || 30,
    inclui_material: false,
    iva_regime: perfil.iva_regime_padrao || "23",
    observacoes: "",
    itens: [],
  };
}

export async function listarOrcamentos(): Promise<ResumoOrcamento[]> {
  const { data, error } = await supabase
    .from("orcamentos")
    .select("id, numero, cliente_nome, estado, total, created_at, enviado_em, cliente_telefone, valido_ate")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return (data ?? []).map((o) => ({ ...o, total: Number(o.total) })) as ResumoOrcamento[];
}

export async function obterOrcamento(id: string): Promise<Orcamento> {
  const { data, error } = await supabase
    .from("orcamentos")
    .select("*, orcamento_itens(*)")
    .eq("id", id)
    .single();
  if (error) throw error;
  const itens = [...(data.orcamento_itens ?? [])]
    .sort((a, b) => a.ordem - b.ordem)
    .map(
      (i): Item => ({
        servico_id: i.servico_id,
        servico_chave: i.servico_chave,
        descricao: i.descricao,
        quantidade: Number(i.quantidade),
        unidade: i.unidade,
        preco_unitario: Number(i.preco_unitario),
        nivel_preco: i.nivel_preco,
        preco_min_ref: num(i.preco_min_ref),
        preco_justo_ref: num(i.preco_justo_ref),
        preco_premium_ref: num(i.preco_premium_ref),
        origem: i.origem === "voz" ? "voz" : "manual",
        transcricao_original: i.transcricao_original ?? null,
        ...("incluido" in i ? { incluido: limparPassos(i.incluido) } : {}),
      }),
    );
  return {
    id: data.id,
    numero: data.numero,
    cliente_nome: data.cliente_nome ?? "",
    cliente_telefone: data.cliente_telefone ?? "",
    cliente_email: data.cliente_email ?? "",
    local_obra: data.local_obra ?? "",
    estado: data.estado,
    validade_dias: data.validade_dias,
    valido_ate: data.valido_ate,
    inclui_material: data.inclui_material,
    iva_regime: data.iva_regime,
    observacoes: data.observacoes ?? "",
    subtotal: Number(data.subtotal),
    iva_valor: Number(data.iva_valor),
    total: Number(data.total),
    created_at: data.created_at,
    snapshot_profissional: data.snapshot_profissional,
    valor_material: "valor_material" in data ? num(data.valor_material) : undefined,
    enviado_em: data.enviado_em ?? null,
    ...("adenda_de" in data ? { adenda_de: data.adenda_de ?? null, adenda_numero: await numeroDoOrcamento(data.adenda_de) } : {}),
    obra_id: data.obra_id ?? null,
    itens,
  };
}

async function numeroDoOrcamento(id: string | null | undefined): Promise<number | null> {
  if (!id) return null;
  const { data } = await supabase.from("orcamentos").select("numero").eq("id", id).maybeSingle();
  return data?.numero ?? null;
}

const colunaEmFalta = (e: { code?: string } | null) => e?.code === "42703" || e?.code === "PGRST204";

let passosNaBase: Promise<boolean> | null = null;

/** A base de dados já guarda «O que está incluído»? (migração 20261230000000). Uma falha de rede não fica guardada. */
export function passosDisponiveis(): Promise<boolean> {
  passosNaBase ??= (async () => {
    const { error } = await supabase.from("orcamento_itens").select("incluido").limit(1);
    if (error) passosNaBase = null;
    return !error;
  })().catch(() => {
    passosNaBase = null;
    return false;
  });
  return passosNaBase;
}

/** Linhas que entram no documento: com descrição e quantidade e preço válidos. */
export function itensValidos(itens: Item[]): Item[] {
  return itens.filter(
    (i) => i.descricao.trim() && Number.isFinite(i.quantidade) && i.quantidade > 0 && Number.isFinite(i.preco_unitario) && i.preco_unitario >= 0,
  );
}

/**
 * Grava cabeçalho e linhas. Recalcula os totais aqui (a mesma função que o ecrã usa)
 * e guarda uma cópia do perfil, para o PDF não mudar se o perfil mudar depois.
 */
export async function guardarOrcamento(orc: Orcamento, perfil: Perfil): Promise<Orcamento> {
  const itens = itensValidos(orc.itens);
  const material = materialParaIva(orc);
  const totais = calcularTotais(itens, orc.iva_regime, material);
  // A validade conta da emissão (envio), não da criação do rascunho.
  const emissao = new Date(`${dataEmissao(orc)}T12:00:00`);
  const cabecalho = {
    cliente_nome: orc.cliente_nome.trim(),
    cliente_telefone: orc.cliente_telefone.trim() || null,
    cliente_email: orc.cliente_email.trim() || null,
    local_obra: orc.local_obra.trim() || null,
    estado: orc.estado,
    validade_dias: orc.validade_dias,
    valido_ate: dataValidade(emissao, orc.validade_dias),
    inclui_material: orc.inclui_material,
    iva_regime: orc.iva_regime,
    iva_taxa: TAXA_IVA[orc.iva_regime],
    iva_mencao: mencaoIva(orc.iva_regime, totais.materialA23, formatarEuro),
    subtotal: totais.subtotal,
    iva_valor: totais.iva,
    total: totais.total,
    observacoes: orc.observacoes.trim() || null,
    snapshot_profissional: perfil,
    // Só se envia quando a coluna existe (migração 20261223000000) ou o profissional preencheu.
    ...(orc.valor_material !== undefined ? { valor_material: material } : {}),
    ...(orc.adenda_de ? { adenda_de: orc.adenda_de } : {}),
  };

  let id = orc.id;
  if (id) {
    const { error } = await supabase.from("orcamentos").update(cabecalho).eq("id", id);
    if (error) throw error;
    const { error: e2 } = await supabase.from("orcamento_itens").delete().eq("orcamento_id", id);
    if (e2) throw e2;
  } else {
    const { data, error } = await supabase.from("orcamentos").insert(cabecalho).select("id").single();
    if (error) throw error;
    id = data.id as string;
  }

  if (itens.length) {
    // A coluna só se envia quando há passos: sem eles, grava-se exatamente como antes.
    const comPassos = itens.some((i) => limparPassos(i.incluido).length > 0);
    const linhas = itens.map((i, ordem) => ({
      orcamento_id: id,
      ordem,
      servico_id: i.servico_id,
      servico_chave: i.servico_chave,
      descricao: i.descricao.trim(),
      quantidade: i.quantidade,
      unidade: i.unidade,
      preco_unitario: i.preco_unitario,
      nivel_preco: i.nivel_preco,
      preco_min_ref: i.preco_min_ref,
      preco_justo_ref: i.preco_justo_ref,
      preco_premium_ref: i.preco_premium_ref,
      total_linha: totalLinha(i),
      origem: i.origem ?? "manual",
      transcricao_original: i.transcricao_original ?? null,
      ...(comPassos ? { incluido: limparPassos(i.incluido).length ? limparPassos(i.incluido) : null } : {}),
    }));
    const { error } = await supabase.from("orcamento_itens").insert(linhas);
    if (error && comPassos && colunaEmFalta(error)) {
      // As linhas antigas já foram apagadas: grava-as sem os passos, para o orçamento não ficar vazio, e avisa.
      await supabase.from("orcamento_itens").insert(linhas.map(({ incluido: _sem, ...l }) => l));
    }
    if (error) throw error;
  }
  return obterOrcamento(id as string);
}

export async function mudarEstado(id: string, estado: EstadoOrcamento): Promise<void> {
  const agora = new Date().toISOString();
  const extra =
    estado === "enviado" ? { enviado_em: agora } : estado === "aprovado" || estado === "recusado" ? { decidido_em: agora } : {};
  const { error } = await supabase.from("orcamentos").update({ estado, ...extra }).eq("id", id);
  if (error) throw error;
}

/**
 * Cópia para um orçamento parecido: mesmas linhas e condições, cliente em branco,
 * de novo em rascunho e sem número, datas nem valores gravados.
 */
export function copiaDoOrcamento(o: Orcamento): Orcamento {
  return {
    cliente_nome: "",
    cliente_telefone: "",
    cliente_email: "",
    local_obra: "",
    estado: "rascunho",
    validade_dias: o.validade_dias,
    inclui_material: o.inclui_material,
    iva_regime: o.iva_regime,
    observacoes: o.observacoes,
    ...(o.valor_material !== undefined ? { valor_material: o.valor_material } : {}),
    itens: o.itens.map((i) => ({ ...i, ...(i.incluido ? { incluido: [...i.incluido] } : {}) })),
  };
}

/**
 * Adenda (trabalho a mais) a um orçamento: mesmo cliente e condições, sem linhas,
 * ligada ao original. Tem número próprio, como qualquer orçamento.
 */
export function novaAdenda(o: Orcamento): Orcamento {
  return {
    cliente_nome: o.cliente_nome,
    cliente_telefone: o.cliente_telefone,
    cliente_email: o.cliente_email,
    local_obra: o.local_obra,
    estado: "rascunho",
    validade_dias: o.validade_dias,
    inclui_material: o.inclui_material,
    iva_regime: o.iva_regime,
    observacoes: "",
    ...(o.valor_material !== undefined ? { valor_material: null } : {}),
    adenda_de: o.id ?? null,
    adenda_numero: o.numero ?? null,
    itens: [],
  };
}

export async function apagarOrcamento(id: string): Promise<void> {
  const { error } = await supabase.from("orcamentos").delete().eq("id", id);
  if (error) throw error;
}
