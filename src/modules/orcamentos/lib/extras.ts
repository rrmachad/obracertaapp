import { supabase } from "./supabase";

/** Order bumps do front: chave do direito (entitlements.product_key) gravada pelo webhook da Hotmart. */
export type ChaveExtra = "clientes" | "materiais";

/** Ficheiro de cada extra na pasta privada «extras» do Storage (a pasta tem o nome do direito). */
export const FICHEIRO_EXTRA: Partial<Record<ChaveExtra, { caminho: string; nome: string }>> = {
  clientes: { caminho: "clientes/kit-clientes-diretos.pdf", nome: "Kit-Clientes-Diretos.pdf" },
};

const CHAVES: readonly ChaveExtra[] = ["clientes", "materiais"];

/** Extras que a conta tem ativos. Em erro devolve vazio: um extra que não aparece é melhor do que a lista partida. */
export async function listarExtras(): Promise<Set<ChaveExtra>> {
  const { data, error } = await supabase
    .from("entitlements")
    .select("product_key")
    .in("product_key", CHAVES as string[])
    .eq("status", "active");
  if (error || !data) return new Set();
  return new Set(data.map((d) => d.product_key as ChaveExtra));
}

/** Link temporário (5 min) para descarregar o ficheiro do extra. Só funciona com o direito ativo (regra no Storage). */
export async function linkDoExtra(chave: ChaveExtra): Promise<string | null> {
  const f = FICHEIRO_EXTRA[chave];
  if (!f) return null;
  const { data, error } = await supabase.storage.from("extras").createSignedUrl(f.caminho, 300, { download: f.nome });
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}
