import jsPDF from 'jspdf';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Locale } from 'date-fns';
import { DiarioLog, ClimaTipo, Profissional, FotoComLegenda, Equipamento } from '@/types/database';

// Textos do PDF. O padrão é português do Brasil; quem quiser outro idioma passa
// `textos` (parcial) e `locale` em PDFOptions. Os {{marcadores}} são trocados por valores.
export interface TextosRelatorio {
  clima: Record<ClimaTipo, string>;
  tituloDiario: string;
  tituloSemanal: string;
  rotuloData: string;
  rotuloClima: string;
  atividadesRealizadas: string;
  profissionais: string;
  totalProfissionais: string;
  maquinasEquipamentos: string;
  totalEquipamentos: string;
  observacoes: string;
  fotos: string;
  registroFotografico: string;
  periodo: string;
  resumoSemana: string;
  diasTrabalhados: string;
  totalPresencas: string;
  efetivoSemana: string;
  presencas: string;
  climaSemana: string;
  climaDias: string;
  atividadesDiarias: string;
  observacaoDia: string;
  equipamentosDia: string;
  paginaDeTotal: string;
  formatoDataDiario: string;
  formatoDataSemanalDia: string;
  formatoDataFoto: string;
  formatoDataPeriodo: string;
}

export const TEXTOS_PT_BR: TextosRelatorio = {
  clima: {
    ensolarado: 'Ensolarado',
    parcialmente_nublado: 'Parcialmente nublado',
    nublado: 'Nublado',
    chuvoso: 'Chuvoso',
  },
  tituloDiario: 'DIÁRIO DE OBRA',
  tituloSemanal: 'RELATÓRIO SEMANAL',
  rotuloData: 'Data',
  rotuloClima: 'Clima',
  atividadesRealizadas: 'ATIVIDADES REALIZADAS',
  profissionais: 'PROFISSIONAIS',
  totalProfissionais: 'Total: {{n}} profissionais',
  maquinasEquipamentos: 'MÁQUINAS E EQUIPAMENTOS',
  totalEquipamentos: 'Total: {{n}} equipamento(s)',
  observacoes: 'OBSERVAÇÕES',
  fotos: 'FOTOS',
  registroFotografico: 'REGISTRO FOTOGRÁFICO',
  periodo: 'Período: {{inicio}} a {{fim}}',
  resumoSemana: 'RESUMO DA SEMANA',
  diasTrabalhados: '• Dias trabalhados: {{n}} de 7',
  totalPresencas: '• Total de presenças: {{n}}',
  efetivoSemana: 'EFETIVO DA SEMANA',
  presencas: '• {{funcao}}: {{n}} presença(s)',
  climaSemana: 'CLIMA DA SEMANA',
  climaDias: '• {{clima}}: {{n}} dia(s)',
  atividadesDiarias: 'ATIVIDADES DIÁRIAS',
  observacaoDia: 'Obs: {{texto}}',
  equipamentosDia: 'Equipamentos: {{lista}}',
  paginaDeTotal: 'Página {{i}} de {{n}}',
  formatoDataDiario: "EEEE, dd 'de' MMMM 'de' yyyy",
  formatoDataSemanalDia: 'EEEE, dd/MM',
  formatoDataFoto: 'EEEE, dd/MM/yyyy',
  formatoDataPeriodo: 'dd/MM/yyyy',
};

function resolverTextos(options?: PDFOptions): TextosRelatorio {
  return {
    ...TEXTOS_PT_BR,
    ...options?.textos,
    clima: { ...TEXTOS_PT_BR.clima, ...options?.textos?.clima },
  };
}

function preencher(modelo: string, valores: Record<string, string | number>): string {
  return modelo.replace(/\{\{(\w+)\}\}/g, (_, chave) => String(valores[chave] ?? ''));
}

// Usado pelo relatório mensal e pelos textos de compartilhamento (sempre em pt-BR).
const climaLabels: Record<ClimaTipo, string> = TEXTOS_PT_BR.clima;

// Helper function to add text with word wrap
function addWrappedText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const lines = doc.splitTextToSize(text, maxWidth);
  doc.text(lines, x, y);
  return y + lines.length * lineHeight;
}

// Abre uma página nova quando o texto chegou perto do rodapé (onde fica "Página i de n").
function garantirEspaco(doc: jsPDF, y: number, margemInferior = 25): number {
  if (y > doc.internal.pageSize.getHeight() - margemInferior) {
    doc.addPage();
    return 20;
  }
  return y;
}

// Como addWrappedText, mas passa para a próxima página quando o parágrafo não cabe.
function addWrappedTextPaginado(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const lines: string[] = doc.splitTextToSize(text, maxWidth);
  for (const line of lines) {
    y = garantirEspaco(doc, y);
    doc.text(line, x, y);
    y += lineHeight;
  }
  return y;
}

// Helper function to add logo to PDF
async function addLogoToPDF(
  doc: jsPDF,
  logoUrl: string,
  x: number,
  y: number,
  maxWidth: number,
  maxHeight: number
): Promise<number> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const ratio = Math.min(maxWidth / img.width, maxHeight / img.height);
      const width = img.width * ratio;
      const height = img.height * ratio;
      
      try {
        doc.addImage(img, 'PNG', x, y, width, height);
        resolve(y + height + 10);
      } catch {
        // If image fails to add, just return current y
        resolve(y);
      }
    };
    img.onerror = () => {
      resolve(y);
    };
    img.src = logoUrl;
  });
}

export interface PDFOptions {
  logoUrl?: string;
  empresaNome?: string;
  textos?: Partial<TextosRelatorio>;
  locale?: Locale;
  /** Opcional (módulo PT): fotos por linha e título sempre junto da 1.ª linha. Sem isto, fica como sempre foi. */
  fotos?: OpcoesFotos;
}

export interface OpcoesFotos {
  colunas?: number;
  manterTitulo?: boolean;
}

interface DailyReportData {
  data: string;
  clima: ClimaTipo;
  atividades_realizadas: string;
  observacoes?: string | null;
  profissionais?: Profissional[] | null;
  equipamentos?: Equipamento[] | null;
  fotos?: FotoComLegenda[] | null;
}

// Helper function to load image as base64
async function loadImageAsBase64(url: string): Promise<{ data: string; width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const data = canvas.toDataURL('image/jpeg', 0.8);
          resolve({ data, width: img.width, height: img.height });
        } else {
          resolve(null);
        }
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

// Helper function to add page numbers to all pages
function addPageNumbers(doc: jsPDF, textos: TextosRelatorio = TEXTOS_PT_BR) {
  const pageCount = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(128);
    doc.text(
      preencher(textos.paginaDeTotal, { i, n: pageCount }),
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }
  doc.setTextColor(0);
}

// Helper function to add photos to PDF with captions
async function addPhotosToPDF(
  doc: jsPDF,
  photos: FotoComLegenda[],
  startY: number,
  margin: number,
  maxWidth: number,
  pageHeight: number,
  lineHeight: number,
  showHeader: boolean = true,
  textos: TextosRelatorio = TEXTOS_PT_BR,
  opcoes: OpcoesFotos = {}
): Promise<number> {
  if (!photos || photos.length === 0) return startY;

  let y = startY;
  const cols = Math.max(1, Math.floor(opcoes.colunas ?? 2));
  const photoMaxWidth = (maxWidth - 10 * (cols - 1)) / cols; // `cols` photos per row with gap
  const photoMaxHeight = 60;
  const captionHeight = 12; // Space for caption

  // Pré-carregadas só com manterTitulo, para saber a altura da 1.ª linha antes de escrever o título.
  const preCarregadas = opcoes.manterTitulo ? await Promise.all(photos.map((f) => loadImageAsBase64(f.url))) : null;
  if (opcoes.manterTitulo && preCarregadas) {
    const primeira = preCarregadas.find(Boolean);
    const alturaLinha = primeira
      ? primeira.height * Math.min(photoMaxWidth / primeira.width, photoMaxHeight / primeira.height)
      : photoMaxHeight;
    if (y + (showHeader ? lineHeight : 0) + alturaLinha > pageHeight - 30) {
      doc.addPage();
      y = 20;
    }
  }

  if (showHeader) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(textos.fotos, margin, y);
    y += lineHeight;
  }

  let photoX = margin;
  let rowMaxHeight = 0;
  const captionsForRow: { x: number; y: number; width: number; text: string }[] = [];

  for (let i = 0; i < photos.length; i++) {
    const photo = photos[i];
    const imageData = preCarregadas ? preCarregadas[i] : await loadImageAsBase64(photo.url);

    if (imageData) {
      // Calculate scaled dimensions
      const ratio = Math.min(photoMaxWidth / imageData.width, photoMaxHeight / imageData.height);
      const scaledWidth = imageData.width * ratio;
      const scaledHeight = imageData.height * ratio;
      const totalHeight = scaledHeight + (photo.legenda ? captionHeight : 0);

      // Check if we need a new page
      if (y + totalHeight > pageHeight - 30) {
        // Add captions before page break
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        captionsForRow.forEach((cap) => {
          if (cap.text) {
            const lines = doc.splitTextToSize(cap.text, cap.width);
            doc.text(lines[0] || '', cap.x, cap.y);
          }
        });
        captionsForRow.length = 0;

        doc.addPage();
        y = 20;
        photoX = margin;
        rowMaxHeight = 0;
      }

      // Add the image with a subtle border
      try {
        // Draw border around image
        doc.setDrawColor(200);
        doc.setLineWidth(0.3);
        doc.rect(photoX - 1, y - 1, scaledWidth + 2, scaledHeight + 2);
        
        doc.addImage(imageData.data, 'JPEG', photoX, y, scaledWidth, scaledHeight);
        rowMaxHeight = Math.max(rowMaxHeight, scaledHeight);

        // Store caption for later (after row is complete)
        if (photo.legenda) {
          captionsForRow.push({
            x: photoX,
            y: y + scaledHeight + 4,
            width: scaledWidth,
            text: photo.legenda,
          });
        }

        // Move to next position
        if (i % cols !== cols - 1) {
          photoX = margin + ((i % cols) + 1) * (photoMaxWidth + 10);
        } else {
          // End of row - add captions
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(8);
          doc.setTextColor(80);
          captionsForRow.forEach((cap) => {
            if (cap.text) {
              const lines = doc.splitTextToSize(cap.text, cap.width);
              doc.text(lines[0] || '', cap.x, cap.y);
            }
          });
          doc.setTextColor(0);
          const linhaTemLegenda = captionsForRow.length > 0;
          captionsForRow.length = 0;

          photoX = margin;
          y += rowMaxHeight + (linhaTemLegenda ? captionHeight : 5);
          rowMaxHeight = 0;
        }
      } catch {
        // Skip image if it fails to add
      }
    }
  }

  // If last row had an odd number of photos, add remaining captions and move y down
  if (photos.length % cols !== 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(80);
    captionsForRow.forEach((cap) => {
      if (cap.text) {
        const lines = doc.splitTextToSize(cap.text, cap.width);
        doc.text(lines[0] || '', cap.x, cap.y);
      }
    });
    doc.setTextColor(0);
    y += rowMaxHeight + captionHeight;
  }

  return y + lineHeight;
}

// Helper function to add date separator for photo sections
function addPhotoDateSeparator(
  doc: jsPDF,
  dataFormatada: string,
  y: number,
  margin: number,
  maxWidth: number
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Draw a subtle background bar
  doc.setFillColor(245, 245, 245);
  doc.rect(margin, y - 4, maxWidth, 8, 'F');
  
  // Draw left and right lines
  doc.setDrawColor(180);
  doc.setLineWidth(0.5);
  doc.line(margin, y, margin + 30, y);
  doc.line(pageWidth - margin - 30, y, pageWidth - margin, y);
  
  // Add date text in the center
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(60);
  doc.text(dataFormatada, pageWidth / 2, y + 1, { align: 'center' });
  doc.setTextColor(0);
  
  return y + 10;
}

interface ReportStats {
  diasTrabalhados: number;
  totalProfissionais: number;
  profissionais: Record<string, number>;
  clima: Record<ClimaTipo, number>;
}

interface WeeklyReportData {
  obraNome: string;
  periodo: { inicio: Date; fim: Date };
  estatisticas: ReportStats;
  registros: DiarioLog[];
}

export interface MonthlyReportData {
  obraNome: string;
  mes: Date;
  estatisticas: ReportStats & { diasNoMes: number };
  registros: DiarioLog[];
}

// Generate PDF for a single daily report
export async function generateDailyReportPDF(
  registro: DailyReportData,
  obraNome: string,
  options?: PDFOptions
): Promise<jsPDF> {
  const textos = resolverTextos(options);
  const locale = options?.locale ?? ptBR;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const maxWidth = pageWidth - margin * 2;
  const lineHeight = 7;
  let y = 20;

  // Add logo if provided
  if (options?.logoUrl) {
    y = await addLogoToPDF(doc, options.logoUrl, margin, y, 40, 25);
  }

  // Company name
  if (options?.empresaNome) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(128);
    doc.text(options.empresaNome, pageWidth / 2, y, { align: 'center' });
    doc.setTextColor(0);
    y += 8;
  }

  // Header
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(textos.tituloDiario, pageWidth / 2, y, { align: 'center' });
  y += 10;

  doc.setFontSize(14);
  doc.text(obraNome.toUpperCase(), pageWidth / 2, y, { align: 'center' });
  y += 15;

  // Date and Weather
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  const dataFormatada = format(
    new Date(registro.data + 'T12:00:00'),
    textos.formatoDataDiario,
    { locale }
  );
  doc.text(`${textos.rotuloData}: ${dataFormatada}`, margin, y);
  y += lineHeight;

  doc.text(`${textos.rotuloClima}: ${textos.clima[registro.clima]}`, margin, y);
  y += lineHeight * 2;

  // Line separator
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Activities
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  y = garantirEspaco(doc, y);
  doc.text(textos.atividadesRealizadas, margin, y);
  y += lineHeight;

  doc.setFont('helvetica', 'normal');
  y = addWrappedTextPaginado(doc, registro.atividades_realizadas, margin, y, maxWidth, lineHeight);
  y += lineHeight;

  // Professionals
  if (registro.profissionais && registro.profissionais.length > 0) {
    y = garantirEspaco(doc, y, 45);
    doc.setFont('helvetica', 'bold');
    doc.text(textos.profissionais, margin, y);
    y += lineHeight;

    doc.setFont('helvetica', 'normal');
    const totalProfissionais = registro.profissionais.reduce((sum, p) => sum + p.quantidade, 0);
    doc.text(preencher(textos.totalProfissionais, { n: totalProfissionais }), margin, y);
    y += lineHeight;

    registro.profissionais.forEach((prof) => {
      y = garantirEspaco(doc, y);
      doc.text(`• ${prof.quantidade} ${prof.funcao}`, margin + 5, y);
      y += lineHeight;
    });
    y += lineHeight / 2;
  }

  // Equipment
  if (registro.equipamentos && registro.equipamentos.length > 0) {
    y = garantirEspaco(doc, y, 45);
    doc.setFont('helvetica', 'bold');
    doc.text(textos.maquinasEquipamentos, margin, y);
    y += lineHeight;

    doc.setFont('helvetica', 'normal');
    const totalEquip = registro.equipamentos.reduce((sum, e) => sum + e.quantidade, 0);
    doc.text(preencher(textos.totalEquipamentos, { n: totalEquip }), margin, y);
    y += lineHeight;

    registro.equipamentos.forEach((equip) => {
      y = garantirEspaco(doc, y);
      doc.text(`• ${equip.quantidade} ${equip.nome}`, margin + 5, y);
      y += lineHeight;
    });
    y += lineHeight / 2;
  }

  // Observations
  if (registro.observacoes) {
    y = garantirEspaco(doc, y, 45);
    doc.setFont('helvetica', 'bold');
    doc.text(textos.observacoes, margin, y);
    y += lineHeight;

    doc.setFont('helvetica', 'normal');
    y = addWrappedTextPaginado(doc, registro.observacoes, margin, y, maxWidth, lineHeight);
    y += lineHeight;
  }

  // Photos
  if (registro.fotos && registro.fotos.length > 0) {
    const pageHeight = doc.internal.pageSize.getHeight();
    y = await addPhotosToPDF(doc, registro.fotos, y, margin, maxWidth, pageHeight, lineHeight, true, textos, options?.fotos);
  }

  // Add page numbers to all pages
  addPageNumbers(doc, textos);

  return doc;
}

// Generate PDF for weekly report
export async function generateWeeklyReportPDF(
  data: WeeklyReportData,
  options?: PDFOptions
): Promise<jsPDF> {
  const textos = resolverTextos(options);
  const locale = options?.locale ?? ptBR;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const maxWidth = pageWidth - margin * 2;
  const lineHeight = 7;
  let y = 20;

  // Add logo if provided
  if (options?.logoUrl) {
    y = await addLogoToPDF(doc, options.logoUrl, margin, y, 40, 25);
  }

  // Company name
  if (options?.empresaNome) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(128);
    doc.text(options.empresaNome, pageWidth / 2, y, { align: 'center' });
    doc.setTextColor(0);
    y += 8;
  }

  // Header
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(textos.tituloSemanal, pageWidth / 2, y, { align: 'center' });
  y += 10;

  doc.setFontSize(14);
  doc.text(data.obraNome.toUpperCase(), pageWidth / 2, y, { align: 'center' });
  y += 10;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(
    preencher(textos.periodo, {
      inicio: format(data.periodo.inicio, textos.formatoDataPeriodo),
      fim: format(data.periodo.fim, textos.formatoDataPeriodo),
    }),
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 15;

  // Line separator
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Statistics
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(textos.resumoSemana, margin, y);
  y += lineHeight;

  doc.setFont('helvetica', 'normal');
  doc.text(preencher(textos.diasTrabalhados, { n: data.estatisticas.diasTrabalhados }), margin, y);
  y += lineHeight;
  doc.text(preencher(textos.totalPresencas, { n: data.estatisticas.totalProfissionais }), margin, y);
  y += lineHeight * 1.5;

  // Professionals breakdown
  if (Object.keys(data.estatisticas.profissionais).length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.text(textos.efetivoSemana, margin, y);
    y += lineHeight;

    doc.setFont('helvetica', 'normal');
    Object.entries(data.estatisticas.profissionais).forEach(([funcao, qtd]) => {
      doc.text(preencher(textos.presencas, { funcao, n: qtd }), margin, y);
      y += lineHeight;
    });
    y += lineHeight / 2;
  }

  // Weather summary
  doc.setFont('helvetica', 'bold');
  doc.text(textos.climaSemana, margin, y);
  y += lineHeight;

  doc.setFont('helvetica', 'normal');
  Object.entries(data.estatisticas.clima)
    .filter(([, count]) => count > 0)
    .forEach(([clima, count]) => {
      doc.text(preencher(textos.climaDias, { clima: textos.clima[clima as ClimaTipo], n: count }), margin, y);
      y += lineHeight;
    });
  y += lineHeight;

  // Line separator
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Daily activities
  doc.setFont('helvetica', 'bold');
  doc.text(textos.atividadesDiarias, margin, y);
  y += lineHeight * 1.5;

  data.registros.forEach((registro, regIdx) => {
    // Check if we need a new page
    if (y > pageHeight - 60) {
      doc.addPage();
      y = 20;
    }

    const dataFormatada = format(
      new Date(registro.data + 'T12:00:00'),
      textos.formatoDataSemanalDia,
      { locale }
    );

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(`${dataFormatada.toUpperCase()} - ${textos.clima[registro.clima]}`, margin, y);
    y += lineHeight;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    y = addWrappedText(doc, registro.atividades_realizadas, margin, y, maxWidth, 6);

    if (registro.observacoes) {
      doc.setFont('helvetica', 'italic');
      y = addWrappedText(doc, preencher(textos.observacaoDia, { texto: registro.observacoes }), margin, y, maxWidth, 6);
    }

    // Equipment per day
    if (registro.equipamentos && registro.equipamentos.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const equipText = registro.equipamentos.map(e => `${e.quantidade}x ${e.nome}`).join(', ');
      y = addWrappedText(doc, preencher(textos.equipamentosDia, { lista: equipText }), margin + 5, y, maxWidth - 5, 5);
    }

    y += lineHeight;
  });

  // Add photos section at the end
  const registrosComFotos = data.registros.filter(r => r.fotos && r.fotos.length > 0);
  if (registrosComFotos.length > 0) {
    doc.addPage();
    y = 20;

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(textos.registroFotografico, pageWidth / 2, y, { align: 'center' });
    y += lineHeight * 2;

    for (const registro of registrosComFotos) {
      if (y > pageHeight - 80) {
        doc.addPage();
        y = 20;
      }

      const dataFormatada = format(
        new Date(registro.data + 'T12:00:00'),
        textos.formatoDataFoto,
        { locale }
      );

      // Add styled date separator
      y = addPhotoDateSeparator(doc, dataFormatada.toUpperCase(), y, margin, maxWidth);
      y += 5;

      y = await addPhotosToPDF(doc, registro.fotos, y, margin, maxWidth, pageHeight, lineHeight, false, textos, options?.fotos);
      y += lineHeight;
    }
  }

  // Add page numbers to all pages
  addPageNumbers(doc, textos);

  return doc;
}

// Generate PDF for monthly report
export async function generateMonthlyReportPDF(
  data: MonthlyReportData,
  options?: PDFOptions
): Promise<jsPDF> {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const maxWidth = pageWidth - margin * 2;
  const lineHeight = 7;
  let y = 20;

  // Add logo if provided
  if (options?.logoUrl) {
    y = await addLogoToPDF(doc, options.logoUrl, margin, y, 40, 25);
  }

  // Company name
  if (options?.empresaNome) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(128);
    doc.text(options.empresaNome, pageWidth / 2, y, { align: 'center' });
    doc.setTextColor(0);
    y += 8;
  }

  // Header
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('RELATÓRIO MENSAL', pageWidth / 2, y, { align: 'center' });
  y += 10;

  doc.setFontSize(14);
  doc.text(data.obraNome.toUpperCase(), pageWidth / 2, y, { align: 'center' });
  y += 10;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(
    format(data.mes, "MMMM 'de' yyyy", { locale: ptBR }).toUpperCase(),
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 15;

  // Line separator
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Statistics
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('RESUMO DO MÊS', margin, y);
  y += lineHeight;

  doc.setFont('helvetica', 'normal');
  doc.text(`• Dias trabalhados: ${data.estatisticas.diasTrabalhados} de ${data.estatisticas.diasNoMes}`, margin, y);
  y += lineHeight;
  doc.text(`• Total de presenças: ${data.estatisticas.totalProfissionais}`, margin, y);
  y += lineHeight * 1.5;

  // Professionals breakdown
  if (Object.keys(data.estatisticas.profissionais).length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.text('EFETIVO DO MÊS', margin, y);
    y += lineHeight;

    doc.setFont('helvetica', 'normal');
    Object.entries(data.estatisticas.profissionais).forEach(([funcao, qtd]) => {
      doc.text(`• ${funcao}: ${qtd} presença(s)`, margin, y);
      y += lineHeight;
    });
    y += lineHeight / 2;
  }

  // Weather summary
  doc.setFont('helvetica', 'bold');
  doc.text('CLIMA DO MÊS', margin, y);
  y += lineHeight;

  doc.setFont('helvetica', 'normal');
  Object.entries(data.estatisticas.clima)
    .filter(([, count]) => count > 0)
    .forEach(([clima, count]) => {
      doc.text(`• ${climaLabels[clima as ClimaTipo]}: ${count} dia(s)`, margin, y);
      y += lineHeight;
    });
  y += lineHeight;

  // Line separator
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Daily activities
  doc.setFont('helvetica', 'bold');
  doc.text('ATIVIDADES DIÁRIAS', margin, y);
  y += lineHeight * 1.5;

  data.registros.forEach((registro) => {
    // Check if we need a new page
    if (y > pageHeight - 60) {
      doc.addPage();
      y = 20;
    }

    const dataFormatada = format(
      new Date(registro.data + 'T12:00:00'),
      "EEEE, dd/MM",
      { locale: ptBR }
    );

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(`${dataFormatada.toUpperCase()} - ${climaLabels[registro.clima]}`, margin, y);
    y += lineHeight;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    y = addWrappedText(doc, registro.atividades_realizadas, margin, y, maxWidth, 6);

    if (registro.observacoes) {
      doc.setFont('helvetica', 'italic');
      y = addWrappedText(doc, `Obs: ${registro.observacoes}`, margin, y, maxWidth, 6);
    }

    // Equipment per day
    if (registro.equipamentos && registro.equipamentos.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const equipText = registro.equipamentos.map(e => `${e.quantidade}x ${e.nome}`).join(', ');
      y = addWrappedText(doc, `Equipamentos: ${equipText}`, margin + 5, y, maxWidth - 5, 5);
    }

    y += lineHeight;
  });

  // Add photos section at the end
  const registrosComFotos = data.registros.filter(r => r.fotos && r.fotos.length > 0);
  if (registrosComFotos.length > 0) {
    doc.addPage();
    y = 20;

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('REGISTRO FOTOGRÁFICO', pageWidth / 2, y, { align: 'center' });
    y += lineHeight * 2;

    for (const registro of registrosComFotos) {
      if (y > pageHeight - 80) {
        doc.addPage();
        y = 20;
      }

      const dataFormatada = format(
        new Date(registro.data + 'T12:00:00'),
        "EEEE, dd/MM/yyyy",
        { locale: ptBR }
      );

      // Add styled date separator
      y = addPhotoDateSeparator(doc, dataFormatada.toUpperCase(), y, margin, maxWidth);
      y += 5;

      y = await addPhotosToPDF(doc, registro.fotos, y, margin, maxWidth, pageHeight, lineHeight, false);
      y += lineHeight;
    }
  }

  // Add page numbers to all pages
  addPageNumbers(doc);

  return doc;
}

// Download PDF file
export function downloadPDF(doc: jsPDF, filename: string) {
  doc.save(filename);
}

// Generate shareable text for daily report
export function generateDailyShareText(
  registro: DailyReportData,
  obraNome: string
): string {
  const linhas: string[] = [];
  const dataFormatada = format(
    new Date(registro.data + 'T12:00:00'),
    "EEEE, dd/MM/yyyy",
    { locale: ptBR }
  );

  linhas.push(`📋 DIÁRIO DE OBRA - ${obraNome.toUpperCase()}`);
  linhas.push(`📅 ${dataFormatada}`);
  linhas.push(`🌤️ Clima: ${climaLabels[registro.clima]}`);
  linhas.push('');
  linhas.push('📝 ATIVIDADES:');
  linhas.push(registro.atividades_realizadas);

  if (registro.profissionais && registro.profissionais.length > 0) {
    linhas.push('');
    linhas.push('👷 PROFISSIONAIS:');
    registro.profissionais.forEach((prof) => {
      linhas.push(`• ${prof.quantidade} ${prof.funcao}`);
    });
  }

  if (registro.equipamentos && registro.equipamentos.length > 0) {
    linhas.push('');
    linhas.push('🔧 EQUIPAMENTOS:');
    registro.equipamentos.forEach((equip) => {
      linhas.push(`• ${equip.quantidade} ${equip.nome}`);
    });
  }

  if (registro.observacoes) {
    linhas.push('');
    linhas.push('📌 OBSERVAÇÕES:');
    linhas.push(registro.observacoes);
  }

  return linhas.join('\n');
}

// Generate shareable text for weekly report
export function generateWeeklyShareText(data: WeeklyReportData): string {
  const linhas: string[] = [];

  linhas.push(`📋 RELATÓRIO SEMANAL - ${data.obraNome.toUpperCase()}`);
  linhas.push(`Período: ${format(data.periodo.inicio, 'dd/MM/yyyy')} a ${format(data.periodo.fim, 'dd/MM/yyyy')}`);
  linhas.push('');
  linhas.push('═'.repeat(30));
  linhas.push('');
  linhas.push(`📅 RESUMO:`);
  linhas.push(`• Dias trabalhados: ${data.estatisticas.diasTrabalhados} de 7`);
  linhas.push(`• Total de presenças: ${data.estatisticas.totalProfissionais}`);
  linhas.push('');

  if (Object.keys(data.estatisticas.profissionais).length > 0) {
    linhas.push(`👷 EFETIVO DA SEMANA:`);
    Object.entries(data.estatisticas.profissionais).forEach(([funcao, qtd]) => {
      linhas.push(`• ${funcao}: ${qtd} presença(s)`);
    });
    linhas.push('');
  }

  linhas.push(`🌤️ CLIMA:`);
  Object.entries(data.estatisticas.clima)
    .filter(([, count]) => count > 0)
    .forEach(([clima, count]) => {
      linhas.push(`• ${climaLabels[clima as ClimaTipo]}: ${count} dia(s)`);
    });
  linhas.push('');
  linhas.push('═'.repeat(30));
  linhas.push('');
  linhas.push('📝 ATIVIDADES DIÁRIAS:');

  data.registros.forEach((registro) => {
    const diaFormatado = format(
      new Date(registro.data + 'T12:00:00'),
      "EEEE, dd/MM",
      { locale: ptBR }
    );
    linhas.push('');
    linhas.push(`📌 ${diaFormatado.toUpperCase()}`);
    linhas.push(registro.atividades_realizadas);
    if (registro.equipamentos && registro.equipamentos.length > 0) {
      linhas.push(`Equipamentos: ${registro.equipamentos.map(e => `${e.quantidade}x ${e.nome}`).join(', ')}`);
    }
    if (registro.observacoes) {
      linhas.push(`Obs: ${registro.observacoes}`);
    }
  });

  return linhas.join('\n');
}

// Generate shareable text for monthly report
export function generateMonthlyShareText(data: MonthlyReportData): string {
  const linhas: string[] = [];

  linhas.push(`📋 RELATÓRIO MENSAL - ${data.obraNome.toUpperCase()}`);
  linhas.push(`${format(data.mes, "MMMM 'de' yyyy", { locale: ptBR }).toUpperCase()}`);
  linhas.push('');
  linhas.push('═'.repeat(30));
  linhas.push('');
  linhas.push(`📅 RESUMO:`);
  linhas.push(`• Dias trabalhados: ${data.estatisticas.diasTrabalhados} de ${data.estatisticas.diasNoMes}`);
  linhas.push(`• Total de presenças: ${data.estatisticas.totalProfissionais}`);
  linhas.push('');

  if (Object.keys(data.estatisticas.profissionais).length > 0) {
    linhas.push(`👷 EFETIVO DO MÊS:`);
    Object.entries(data.estatisticas.profissionais).forEach(([funcao, qtd]) => {
      linhas.push(`• ${funcao}: ${qtd} presença(s)`);
    });
    linhas.push('');
  }

  linhas.push(`🌤️ CLIMA:`);
  Object.entries(data.estatisticas.clima)
    .filter(([, count]) => count > 0)
    .forEach(([clima, count]) => {
      linhas.push(`• ${climaLabels[clima as ClimaTipo]}: ${count} dia(s)`);
    });
  linhas.push('');
  linhas.push('═'.repeat(30));
  linhas.push('');
  linhas.push('📝 ATIVIDADES DIÁRIAS:');

  data.registros.forEach((registro) => {
    const diaFormatado = format(
      new Date(registro.data + 'T12:00:00'),
      "EEEE, dd/MM",
      { locale: ptBR }
    );
    linhas.push('');
    linhas.push(`📌 ${diaFormatado.toUpperCase()}`);
    linhas.push(registro.atividades_realizadas);
    if (registro.equipamentos && registro.equipamentos.length > 0) {
      linhas.push(`Equipamentos: ${registro.equipamentos.map(e => `${e.quantidade}x ${e.nome}`).join(', ')}`);
    }
    if (registro.observacoes) {
      linhas.push(`Obs: ${registro.observacoes}`);
    }
  });

  return linhas.join('\n');
}

// Share via Web Share API
export async function shareContent(
  title: string,
  text: string,
  url?: string
): Promise<boolean> {
  if (navigator.share) {
    try {
      await navigator.share({
        title,
        text,
        url,
      });
      return true;
    } catch (error) {
      // User cancelled or share failed
      if ((error as Error).name !== 'AbortError') {
        console.error('Error sharing:', error);
      }
      return false;
    }
  }
  return false;
}

// Check if Web Share API is available
export function canShare(): boolean {
  return typeof navigator.share === 'function';
}

// Share via WhatsApp (fallback)
export function shareViaWhatsApp(text: string) {
  const encodedText = encodeURIComponent(text);
  window.open(`https://wa.me/?text=${encodedText}`, '_blank');
}

// Share via Email (fallback)
export function shareViaEmail(subject: string, body: string) {
  const encodedSubject = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(body);
  window.location.href = `mailto:?subject=${encodedSubject}&body=${encodedBody}`;
}
