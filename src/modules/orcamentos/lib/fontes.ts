// Fonte e data de cada preço de referência (tabela precos_ref): quantos sítios foram consultados,
// quais (links) e quando. Serve para o profissional defender o preço perante o cliente.

export type Confianca = "alta" | "media" | "baixa" | "sem fonte";

export interface Site {
  nome: string;
  url: string;
}

export interface FontePreco {
  /** Número de fontes independentes consultadas (pode ser maior do que os sites listados). */
  n: number;
  sites: Site[];
  /** Data de referência, yyyy-MM-dd. */
  data: string;
  confianca: Confianca;
}

/** Serviços cujo preço de referência leva uma nota à vista (textos em orc.avisoPreco). */
const COM_AVISO = new Set(["substituicao_janela", "rodape_mdf"]);

/** Chave i18n da nota do preço deste serviço, ou null. */
export function avisoDoPreco(chave: string | null): string | null {
  return chave && COM_AVISO.has(chave) ? `orc.avisoPreco.${chave}` : null;
}

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

/** «novembro de 2026» a partir de 2026-11-30. Devolve "" se a data não for válida. */
export function mesAno(data: string): string {
  const m = /^(\d{4})-(\d{2})/.exec(data ?? "");
  if (!m) return "";
  const mes = Number(m[2]);
  if (mes < 1 || mes > 12) return "";
  return `${MESES[mes - 1]} de ${m[1]}`;
}

/** Nome curto e legível de um site: habitissimo.pt, zaask.pt (sem www). */
export function nomeDoSite(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** Lê o texto «url | url | url» da coluna fontes. Ignora o que não for http(s) e repetidos. */
export function lerSites(fontes: string | null | undefined): Site[] {
  const vistos = new Set<string>();
  const sites: Site[] = [];
  for (const parte of (fontes ?? "").split("|")) {
    const url = parte.trim();
    if (!/^https?:\/\//i.test(url)) continue;
    const nome = nomeDoSite(url);
    if (!nome || vistos.has(url)) continue;
    vistos.add(url);
    sites.push({ nome, url });
  }
  return sites;
}

/** Monta a fonte de um preço; null se não houver data nem fontes para mostrar. */
export function lerFonte(linha: {
  n_fontes?: number | string | null;
  fontes?: string | null;
  data_referencia?: string | null;
  confianca?: string | null;
}): FontePreco | null {
  const sites = lerSites(linha.fontes);
  const nBase = Number(linha.n_fontes);
  const n = Math.max(Number.isFinite(nBase) ? nBase : 0, sites.length);
  const data = linha.data_referencia ?? "";
  if (!n || !mesAno(data)) return null;
  const c = linha.confianca;
  const confianca: Confianca = c === "alta" || c === "media" || c === "baixa" ? c : "sem fonte";
  return { n, sites, data, confianca };
}
