import type { MensagemBonus } from "../conteudos/mensagens";
import { formatarData } from "./calculo";
import type { Orcamento, Perfil } from "./dados";
import { formatarEuro } from "./moeda";

const minuscula = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const euro = (v: number) => formatarEuro(v).replace(/[\u00a0\u202f]/g, " ");

/** Item que permite a «Variante A»: tem mínimo e premium de referência e o preço está entre os dois. */
export function itemComReferencia(orc: Orcamento) {
  return orc.itens.find(
    (i) =>
      i.preco_min_ref != null &&
      i.preco_premium_ref != null &&
      i.preco_unitario >= i.preco_min_ref &&
      i.preco_unitario <= i.preco_premium_ref,
  );
}

/** Valores para trocar nos [ ] das mensagens, a partir de um orçamento e do perfil. Só põe o que se sabe. */
export function valoresDoOrcamento(orc: Orcamento, perfil: Perfil | null): Record<string, string> {
  const v: Record<string, string> = {};
  const nome = orc.cliente_nome.trim().split(/\s+/)[0];
  if (nome) v["Nome"] = nome;
  const servicos = orc.itens.map((i) => minuscula(i.descricao.trim())).filter(Boolean);
  if (servicos.length) v["serviço"] = (servicos.length > 2 ? servicos.slice(0, 2).join(", ") + " e outros trabalhos" : servicos.join(" e "));
  if (orc.total != null) v["valor total"] = euro(orc.total);
  v["IVA"] = orc.iva_regime === "isento" ? "isento de IVA (art. 53.º do CIVA)" : "IVA incluído";
  v["incluído / por sua conta"] = orc.inclui_material ? "incluído" : "por sua conta";
  if (orc.valido_ate) v["validade"] = formatarData(orc.valido_ate);
  if (orc.local_obra.trim()) v["local"] = orc.local_obra.trim();
  const profissional = perfil?.empresa_nome.trim();
  if (profissional) v["o seu nome"] = profissional;
  const ref = itemComReferencia(orc);
  if (ref) {
    v["mínimo"] = euro(ref.preco_min_ref!);
    v["premium"] = euro(ref.preco_premium_ref!);
    v["preço de mão de obra"] = euro(ref.preco_unitario);
    v["unidade"] = ref.unidade;
    if (servicos.length > 1) v["serviço"] = minuscula(ref.descricao.trim());
  }
  return v;
}

/** Troca os [ ] conhecidos; os outros ficam para o profissional completar. */
export function preencher(texto: string, valores: Record<string, string>): string {
  return texto.replace(/\[([^\]]+)\]/g, (original, chave: string) => valores[chave] ?? original);
}

/** Com um orçamento aberto, a Variante A só aparece se houver um serviço com o preço dentro da referência. */
export function mensagensVisiveis(todas: MensagemBonus[], orc: Orcamento | null): MensagemBonus[] {
  if (!orc) return todas;
  return todas.filter((m) => m.n !== 9 || !!itemComReferencia(orc));
}
