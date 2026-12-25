import { format } from "date-fns";
import { supabase } from "./supabase";

// Dados do Diário no módulo (tabelas obras e diario_log, as mesmas do app do Brasil).
// As regras de acesso vivem na base (U4): sem Diário não se lê nem escreve; o Essencial só tem
// uma obra ativa e a base devolve o erro «limite_essencial».

export type EstadoObra = "planejamento" | "em_andamento" | "pausada" | "concluida";
export type Clima = "ensolarado" | "parcialmente_nublado" | "nublado" | "chuvoso";
export const CLIMAS: Clima[] = ["ensolarado", "parcialmente_nublado", "nublado", "chuvoso"];
export const MAX_FOTOS = 10;

export interface Obra {
  id: string;
  nome: string;
  endereco: string;
  status: EstadoObra;
  foto_capa?: string | null;
  created_at: string;
}

export interface Foto {
  url: string;
  legenda: string;
}

/** Quem esteve na obra (mesmo formato do app do Brasil: diario_log.profissionais). */
export interface Pessoa {
  funcao: string;
  quantidade: number;
}
/** Equipamentos do dia (diario_log.equipamentos). */
export interface Equipamento {
  nome: string;
  quantidade: number;
}

export interface Registo {
  id: string;
  obra_id: string;
  data: string; // yyyy-MM-dd
  clima: Clima;
  atividades_realizadas: string;
  observacoes: string | null;
  fotos: Foto[];
  profissionais: Pessoa[];
  equipamentos: Equipamento[];
  created_at: string;
}

export class LimiteEssencial extends Error {
  constructor() {
    super("limite_essencial");
  }
}

const ativa = (e: EstadoObra) => e !== "concluida";
export const obraAtiva = (o: Pick<Obra, "status">) => ativa(o.status);

function erroDaBase(error: { message?: string } | null): never {
  if (error?.message && /limite_essencial/.test(error.message)) throw new LimiteEssencial();
  throw error ?? new Error("erro");
}

async function utilizadorId(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error("sem_sessao");
  return id;
}

const COLUNAS_OBRA = "id, nome, endereco, status, foto_capa, created_at";
const COLUNAS_REGISTO = "id, obra_id, data, clima, atividades_realizadas, observacoes, fotos, profissionais, equipamentos, created_at";

/** Obras da própria conta, as ativas primeiro e depois as mais recentes. */
export async function listarObras(): Promise<Obra[]> {
  const uid = await utilizadorId();
  const { data, error } = await supabase
    .from("obras")
    .select(COLUNAS_OBRA)
    .eq("user_id", uid)
    .order("created_at", { ascending: false });
  if (error) erroDaBase(error);
  const obras = (data ?? []) as Obra[];
  return [...obras.filter(obraAtiva), ...obras.filter((o) => !obraAtiva(o))];
}

export async function obterObra(id: string): Promise<Obra | null> {
  const { data, error } = await supabase.from("obras").select(COLUNAS_OBRA).eq("id", id).maybeSingle();
  if (error) erroDaBase(error);
  return (data as Obra | null) ?? null;
}

export async function criarObra(dados: { nome: string; endereco: string }): Promise<Obra> {
  const uid = await utilizadorId();
  const { data, error } = await supabase
    .from("obras")
    .insert({ nome: dados.nome.trim(), endereco: dados.endereco.trim(), user_id: uid, status: "em_andamento", progresso: 0 })
    .select(COLUNAS_OBRA)
    .single();
  if (error) erroDaBase(error);
  return data as Obra;
}

export async function mudarEstadoObra(id: string, status: EstadoObra): Promise<void> {
  const { error } = await supabase
    .from("obras")
    .update({ status, ...(status === "concluida" ? { progresso: 100 } : {}) })
    .eq("id", id);
  if (error) erroDaBase(error);
}

function normalizarRegisto(r: Record<string, unknown>): Registo {
  const fotos = Array.isArray(r.fotos)
    ? (r.fotos as unknown[]).flatMap((f) =>
        typeof f === "string"
          ? [{ url: f, legenda: "" }]
          : f && typeof f === "object" && typeof (f as Foto).url === "string"
            ? [{ url: (f as Foto).url, legenda: String((f as Foto).legenda ?? "") }]
            : [],
      )
    : [];
  const lista = <T,>(v: unknown, chave: "funcao" | "nome"): T[] =>
    Array.isArray(v)
      ? (v as Record<string, unknown>[]).flatMap((x) =>
          x && typeof x[chave] === "string" && (x[chave] as string).trim()
            ? [{ [chave]: x[chave], quantidade: Math.max(1, Math.floor(Number(x.quantidade) || 1)) } as T]
            : [],
        )
      : [];
  return {
    ...(r as unknown as Registo),
    observacoes: (r.observacoes as string | null) ?? null,
    fotos,
    profissionais: lista<Pessoa>(r.profissionais, "funcao"),
    equipamentos: lista<Equipamento>(r.equipamentos, "nome"),
  };
}

export async function listarRegistos(obraId: string): Promise<Registo[]> {
  const { data, error } = await supabase
    .from("diario_log")
    .select(COLUNAS_REGISTO)
    .eq("obra_id", obraId)
    .order("data", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) erroDaBase(error);
  return (data ?? []).map((r) => normalizarRegisto(r as Record<string, unknown>));
}

export const hoje = () => format(new Date(), "yyyy-MM-dd");

/** Um registo por dia: se já existe o de hoje, atualiza-o; senão cria. */
export async function guardarRegisto(
  obraId: string,
  campos: {
    clima: Clima;
    atividades_realizadas: string;
    observacoes: string;
    fotos: Foto[];
    /** Só no Diário completo. Ausente = não mexe no que está gravado. */
    profissionais?: Pessoa[];
    equipamentos?: Equipamento[];
  },
  existente?: Registo | null,
): Promise<Registo> {
  const linha = {
    clima: campos.clima,
    atividades_realizadas: campos.atividades_realizadas.trim(),
    observacoes: campos.observacoes.trim() || null,
    fotos: campos.fotos.slice(0, MAX_FOTOS),
    ...(campos.profissionais ? { profissionais: campos.profissionais } : {}),
    ...(campos.equipamentos ? { equipamentos: campos.equipamentos.length ? campos.equipamentos : null } : {}),
  };
  const consulta = existente
    ? supabase.from("diario_log").update(linha).eq("id", existente.id)
    : supabase.from("diario_log").insert({ ...linha, obra_id: obraId, data: hoje() });
  const { data, error } = await consulta
    .select(COLUNAS_REGISTO)
    .single();
  if (error) erroDaBase(error);
  return normalizarRegisto(data as Record<string, unknown>);
}

/** Comprime e envia a fotografia para diario-fotos/<obra_id>/… (regra de pastas do U1). */
export async function enviarFoto(obraId: string, ficheiro: File): Promise<string> {
  const { compressImageToBlob } = await import("@/lib/imageCompression");
  const blob = await compressImageToBlob(ficheiro);
  const caminho = `${obraId}/${Date.now()}-${Math.random().toString(36).slice(2, 9)}.jpg`;
  const { error } = await supabase.storage
    .from("diario-fotos")
    .upload(caminho, blob, { contentType: "image/jpeg", cacheControl: "3600" });
  if (error) erroDaBase(error);
  return supabase.storage.from("diario-fotos").getPublicUrl(caminho).data.publicUrl;
}

/** Nome da obra a partir do orçamento: cliente e local, como o profissional os escreveu. */
export function nomeObraDoOrcamento(o: { cliente_nome: string; local_obra: string; numero?: number }): string {
  const partes = [o.cliente_nome.trim(), o.local_obra.trim()].filter(Boolean);
  const nome = partes.length ? partes.join(" · ") : `Orçamento n.º ${o.numero ?? ""}`.trim();
  return nome.slice(0, 120);
}

/**
 * U8 · «Começar a obra»: cria a obra do Diário e liga-a ao orçamento aprovado.
 * Se a ligação falhar (ex.: migração ainda não aplicada), a obra fica criada na mesma.
 */
export async function comecarObraDoOrcamento(o: {
  id: string;
  cliente_nome: string;
  local_obra: string;
  numero?: number;
}): Promise<Obra> {
  const obra = await criarObra({ nome: nomeObraDoOrcamento(o), endereco: o.local_obra });
  await supabase.from("orcamentos").update({ obra_id: obra.id }).eq("id", o.id);
  return obra;
}
