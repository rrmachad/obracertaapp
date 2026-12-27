// PDF do orçamento (A4, jsPDF com a Helvetica de base, codificação WinAnsi).
// A WinAnsi tem «€», acentos portugueses, «²», «º», «—» e aspas; o resto é trocado por texto seguro.
import type { jsPDF as JsPDF } from "jspdf";
import { calcularTotais, dataEmissao, formatarData, formatarQuantidade, materialParaIva, mencaoIva, totalLinha } from "../lib/calculo";
import type { Orcamento, Perfil } from "../lib/dados";
import { itensValidos } from "../lib/dados";
import { formatarEuro } from "../lib/moeda";
import { linhasPagamento } from "../lib/pagamento";
import { limparPassos } from "../lib/passos";

// Caracteres fora do Latin-1 que a WinAnsi (cp1252) inclui.
const EXTRA_WINANSI = new Set("€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ");

/** Deixa só caracteres que a fonte de base consegue desenhar. */
export function textoPdf(texto: string): string {
  let saida = "";
  for (const c of texto.replace(/[\u00a0\u202f\t]/g, " ").replace(/\r/g, "")) {
    const code = c.codePointAt(0) ?? 0;
    if (c === "\n" || (code >= 32 && code < 127) || (code >= 160 && code <= 255) || EXTRA_WINANSI.has(c)) {
      saida += c;
      continue;
    }
    const semAcento = c.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (semAcento && [...semAcento].every((x) => (x.codePointAt(0) ?? 0) < 256)) saida += semAcento;
    else if (c === "≈") saida += "~";
    // Emojis e outros símbolos: omitidos.
  }
  return saida;
}

/** «Inclui: a · b · c» partido em linhas: quebra entre passos e só parte um passo que não caiba numa linha. */
function linhasDoIncluido(doc: JsPDF, passos: string[] | undefined, largura: number): string[] {
  const limpos = limparPassos(limparPassos(passos).map(textoPdf));
  const linhas: string[] = [];
  let atual = "Inclui: ";
  limpos.forEach((p, i) => {
    const pedaco = i < limpos.length - 1 ? `${p} ·` : p;
    const junto = /\s$/.test(atual) || !atual ? atual + pedaco : `${atual} ${pedaco}`;
    if (doc.getTextWidth(junto) <= largura) {
      atual = junto;
      return;
    }
    if (atual && atual !== "Inclui: ") {
      linhas.push(atual);
      atual = "";
    }
    const partes = doc.splitTextToSize(atual + pedaco, largura) as string[];
    linhas.push(...partes.slice(0, -1));
    atual = partes[partes.length - 1];
  });
  return limpos.length ? [...linhas, atual] : [];
}

const euro = (v: number) => textoPdf(formatarEuro(v));

/**
 * Descarrega o logótipo e reduz-o a um JPEG pequeno (máx. 360 px, fundo branco), para o PDF
 * ficar leve no WhatsApp. Devolve null se não conseguir (o PDF segue sem logótipo).
 */
export async function carregarImagem(url: string): Promise<{ dados: string; formato: "PNG" | "JPEG"; w: number; h: number } | null> {
  if (!url) return null;
  try {
    const r = await fetch(url, { mode: "cors" });
    if (!r.ok) return null;
    const blob = await r.blob();
    const fonte = URL.createObjectURL(blob);
    try {
      const img: HTMLImageElement = await new Promise((res, rej) => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = rej;
        i.src = fonte;
      });
      const escala = Math.min(1, 360 / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round((img.naturalWidth || 1) * escala));
      c.height = Math.max(1, Math.round((img.naturalHeight || 1) * escala));
      const ctx = c.getContext("2d");
      if (!ctx) return null;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      return { dados: c.toDataURL("image/jpeg", 0.85), formato: "JPEG", w: c.width, h: c.height };
    } finally {
      URL.revokeObjectURL(fonte);
    }
  } catch {
    return null;
  }
}

export interface OpcoesPdf {
  /** Logótipo já carregado (para não haver espera entre o toque e a partilha). */
  logo?: Awaited<ReturnType<typeof carregarImagem>>;
  hoje?: Date;
}

const MARGEM = 15;
const LARGURA = 210;
const ALTURA = 297;
const LARANJA: [number, number, number] = [234, 88, 12];
const CINZA: [number, number, number] = [110, 110, 110];
const PRETO: [number, number, number] = [25, 25, 25];

export async function gerarPdfOrcamento(orc: Orcamento, perfil: Perfil, opcoes: OpcoesPdf = {}): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  desenhar(doc, orc, perfil, opcoes);
  return doc.output("blob");
}

/** Exposto para testes: desenha no documento e devolve o número de páginas. */
export function desenhar(doc: JsPDF, orc: Orcamento, perfil: Perfil, opcoes: OpcoesPdf = {}): number {
  const itens = itensValidos(orc.itens);
  const totais = calcularTotais(itens, orc.iva_regime, materialParaIva(orc));
  const t = (s: string) => textoPdf(s);
  const direita = LARGURA - MARGEM;
  let y = MARGEM;

  // ---- Cabeçalho: logótipo + profissional (esquerda), título (direita)
  let xTexto = MARGEM;
  const logo = opcoes.logo;
  if (logo) {
    const maxW = 32;
    const maxH = 22;
    const escala = Math.min(maxW / logo.w, maxH / logo.h);
    const w = logo.w * escala;
    const h = logo.h * escala;
    try {
      doc.addImage(logo.dados, logo.formato, MARGEM, y, w, h);
      xTexto = MARGEM + w + 4;
    } catch {
      /* imagem inválida: segue sem logótipo */
    }
  }

  doc.setTextColor(...PRETO);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  const nomeProf = perfil.empresa_nome.trim() || "Orçamento";
  doc.text(doc.splitTextToSize(t(nomeProf), 95)[0], xTexto, y + 5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...CINZA);
  const contactos = [
    perfil.nif.trim() && `NIF ${perfil.nif.trim()}`,
    perfil.whatsapp.trim() && `Tel. ${perfil.whatsapp.trim()}`,
    perfil.email_contacto.trim(),
    [perfil.morada.trim(), perfil.localidade.trim()].filter(Boolean).join(", "),
  ].filter(Boolean) as string[];
  let yc = y + 10;
  for (const c of contactos) {
    for (const l of doc.splitTextToSize(t(c), 100).slice(0, 2)) {
      doc.text(l, xTexto, yc);
      yc += 4;
    }
  }

  doc.setTextColor(...LARANJA);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  const adenda = !!orc.adenda_de;
  doc.text(adenda ? "ADENDA" : "ORÇAMENTO", direita, y + 6, { align: "right" });
  doc.setTextColor(...PRETO);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const dataDoc = dataEmissao(orc, opcoes.hoje);
  doc.text(t(`N.º ${orc.numero ?? "—"}`), direita, y + 12, { align: "right" });
  doc.text(t(`Data: ${formatarData(dataDoc)}`), direita, y + 17, { align: "right" });
  if (orc.valido_ate) doc.text(t(`Válido até: ${formatarData(orc.valido_ate)}`), direita, y + 22, { align: "right" });
  if (adenda && orc.adenda_numero) {
    doc.setFont("helvetica", "bold");
    doc.text(t(`Ao orçamento n.º ${orc.adenda_numero}`), direita, y + 27, { align: "right" });
    doc.setFont("helvetica", "normal");
  }

  y = Math.max(yc, y + (adenda && orc.adenda_numero ? 31 : 26), logo ? y + 24 : 0) + 2;
  doc.setDrawColor(...LARANJA);
  doc.setLineWidth(0.6);
  doc.line(MARGEM, y, direita, y);
  y += 7;

  // ---- Cliente
  doc.setFontSize(8);
  doc.setTextColor(...CINZA);
  doc.text("CLIENTE", MARGEM, y);
  y += 5;
  doc.setTextColor(...PRETO);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text(t(orc.cliente_nome.trim() || "—"), MARGEM, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const dadosCliente = [orc.cliente_telefone.trim(), orc.cliente_email.trim()].filter(Boolean).join("  ·  ");
  if (dadosCliente) {
    y += 5;
    doc.text(t(dadosCliente), MARGEM, y);
  }
  if (orc.local_obra.trim()) {
    y += 5;
    doc.text(t(`Local da obra: ${orc.local_obra.trim()}`), MARGEM, y);
  }
  y += 9;

  // ---- Tabela
  const col = { desc: MARGEM + 2, qtd: 128, un: 131, preco: 165, total: direita - 2 };
  const cabecalhoTabela = () => {
    doc.setFillColor(245, 240, 235);
    doc.rect(MARGEM, y - 5, direita - MARGEM, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...PRETO);
    doc.text("Descrição", col.desc, y);
    doc.text("Qtd.", col.qtd, y, { align: "right" });
    doc.text("Un.", col.un, y);
    doc.text("Preço unit.", col.preco, y, { align: "right" });
    doc.text("Total", col.total, y, { align: "right" });
    doc.setFont("helvetica", "normal");
    y += 8;
  };
  const rodapeAltura = 18;
  const quebra = (precisa: number, comCabecalho: boolean) => {
    if (y + precisa > ALTURA - rodapeAltura) {
      doc.addPage();
      y = MARGEM + 5;
      if (comCabecalho) cabecalhoTabela();
    }
  };

  cabecalhoTabela();
  doc.setFontSize(9.5);
  itens.forEach((item, i) => {
    const linhas = doc.splitTextToSize(t(item.descricao.trim()), col.qtd - col.desc - 14) as string[];
    // Passos incluídos: letra menor, por baixo da descrição e a toda a largura. Sem passos, a linha fica como sempre foi.
    const letra = doc.getFontSize();
    doc.setFontSize(8);
    const incluido = linhasDoIncluido(doc, item.incluido, col.total - col.desc);
    doc.setFontSize(letra);
    const altura = linhas.length * 4.4 + 3 + (incluido.length ? incluido.length * 3.6 + 0.6 : 0);
    quebra(altura, true);
    if (i % 2 === 1) {
      doc.setFillColor(250, 248, 246);
      doc.rect(MARGEM, y - 4.5, direita - MARGEM, altura, "F");
    }
    doc.setTextColor(...PRETO);
    doc.text(linhas, col.desc, y);
    doc.text(t(formatarQuantidade(item.quantidade)), col.qtd, y, { align: "right" });
    doc.text(t(item.unidade), col.un, y);
    doc.text(euro(item.preco_unitario), col.preco, y, { align: "right" });
    doc.text(euro(totalLinha(item)), col.total, y, { align: "right" });
    if (incluido.length) {
      const tamanho = doc.getFontSize();
      doc.setFontSize(8);
      doc.setTextColor(...CINZA);
      incluido.forEach((l, n) => doc.text(l, col.desc, y + linhas.length * 4.4 + n * 3.6));
      doc.setFontSize(tamanho);
      doc.setTextColor(...PRETO);
    }
    y += altura;
  });
  if (!itens.length) {
    doc.setTextColor(...CINZA);
    doc.text("Sem serviços.", col.desc, y);
    y += 7;
  }

  // ---- Totais
  quebra(30, false);
  doc.setDrawColor(220, 215, 210);
  doc.setLineWidth(0.3);
  doc.line(110, y - 2, direita, y - 2);
  y += 4;
  const linhaTotal = (rotulo: string, valor: string, forte = false) => {
    doc.setFont("helvetica", forte ? "bold" : "normal");
    doc.setFontSize(forte ? 12 : 10);
    doc.setTextColor(...(forte ? LARANJA : PRETO));
    doc.text(t(rotulo), 150, y, { align: "right" });
    doc.text(valor, col.total, y, { align: "right" });
    y += forte ? 8 : 6;
  };
  linhaTotal("Subtotal (sem IVA)", euro(totais.subtotal));
  linhaTotal(
    orc.iva_regime === "isento" ? "IVA (isento)" : totais.materialA23 > 0 ? `IVA (${totais.taxa}% e 23%)` : `IVA (${totais.taxa}%)`,
    euro(totais.iva),
  );
  linhaTotal("Total", euro(totais.total), true);
  y += 4;

  // ---- Notas
  const notas = [
    adenda
      ? orc.adenda_numero
        ? `Trabalhos a mais, não incluídos no orçamento n.º ${orc.adenda_numero}.`
        : "Trabalhos a mais, não incluídos no orçamento inicial."
      : "",
    orc.inclui_material ? "Inclui material." : "Preços de mão de obra. Não inclui material.",
    orc.valido_ate ? `${adenda ? "Adenda válida" : "Orçamento válido"} até ${formatarData(orc.valido_ate)} (${orc.validade_dias} dias).` : "",
    mencaoIva(orc.iva_regime, totais.materialA23, euro) ?? "",
  ].filter(Boolean);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...PRETO);
  for (const n of notas) {
    const linhas = doc.splitTextToSize(t(n), direita - MARGEM) as string[];
    quebra(linhas.length * 4.5, false);
    doc.text(linhas, MARGEM, y);
    y += linhas.length * 4.5 + 1;
  }
  const pagamento = linhasPagamento(totais.total, perfil);
  if (pagamento.length) {
    y += 3;
    quebra(10 + pagamento.length * 4.5, false);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...PRETO);
    doc.text("Pagamento", MARGEM, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    for (const p of pagamento) {
      const linhas = doc.splitTextToSize(t(p), direita - MARGEM) as string[];
      quebra(linhas.length * 4.5, false);
      doc.text(linhas, MARGEM, y);
      y += linhas.length * 4.5;
    }
  }
  if (orc.observacoes.trim()) {
    y += 3;
    quebra(10, false);
    doc.setFont("helvetica", "bold");
    doc.text("Observações", MARGEM, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    for (const l of doc.splitTextToSize(t(orc.observacoes.trim()), direita - MARGEM) as string[]) {
      quebra(5, false);
      doc.text(l, MARGEM, y);
      y += 4.5;
    }
  }

  // ---- Rodapé em todas as páginas
  const total = doc.getNumberOfPages();
  for (let p = 1; p <= total; p++) {
    doc.setPage(p);
    doc.setFontSize(7.5);
    doc.setTextColor(...CINZA);
    doc.setFont("helvetica", "normal");
    doc.text(t("Orçamento feito com Obra Certa · obracerta.pro"), MARGEM, ALTURA - 8);
    doc.text(`${p}/${total}`, direita, ALTURA - 8, { align: "right" });
  }
  return total;
}

