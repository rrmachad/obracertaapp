import { pt } from "date-fns/locale";
import type { PDFOptions, TextosRelatorio } from "@/lib/relatorioExport";

// Textos dos relatórios do Diário em português de Portugal (o gerador é o mesmo do app do Brasil, U2).
export const TEXTOS_PT_PT: TextosRelatorio = {
  clima: {
    ensolarado: "Sol",
    parcialmente_nublado: "Sol e nuvens",
    nublado: "Nublado",
    chuvoso: "Chuva",
  },
  tituloDiario: "DIÁRIO DE OBRA",
  tituloSemanal: "RELATÓRIO SEMANAL",
  rotuloData: "Data",
  rotuloClima: "Tempo",
  atividadesRealizadas: "TRABALHOS FEITOS",
  profissionais: "EQUIPA",
  totalProfissionais: "Total: {{n}} pessoa(s)",
  maquinasEquipamentos: "MÁQUINAS E EQUIPAMENTOS",
  totalEquipamentos: "Total: {{n}} equipamento(s)",
  observacoes: "OBSERVAÇÕES",
  fotos: "FOTOGRAFIAS",
  registroFotografico: "REGISTO FOTOGRÁFICO",
  periodo: "Período: {{inicio}} a {{fim}}",
  resumoSemana: "RESUMO DA SEMANA",
  diasTrabalhados: "• Dias de trabalho: {{n}} de 7",
  totalPresencas: "• Total de presenças: {{n}}",
  efetivoSemana: "EQUIPA DA SEMANA",
  presencas: "• {{funcao}}: {{n}} presença(s)",
  climaSemana: "TEMPO NA SEMANA",
  climaDias: "• {{clima}}: {{n}} dia(s)",
  atividadesDiarias: "TRABALHOS DE CADA DIA",
  observacaoDia: "Obs.: {{texto}}",
  equipamentosDia: "Equipamentos: {{lista}}",
  paginaDeTotal: "Página {{i}} de {{n}}",
  formatoDataDiario: "EEEE, dd 'de' MMMM 'de' yyyy",
  formatoDataSemanalDia: "EEEE, dd/MM",
  formatoDataFoto: "EEEE, dd/MM/yyyy",
  formatoDataPeriodo: "dd/MM/yyyy",
};

/** Opções do PDF: textos pt-PT; nome e logótipo da empresa só no Diário completo. */
export function opcoesPdf(perfil: { empresa_nome?: string; empresa_logo_url?: string } | null, completo: boolean): PDFOptions {
  return {
    textos: TEXTOS_PT_PT,
    locale: pt,
    empresaNome: perfil?.empresa_nome || undefined,
    logoUrl: completo ? perfil?.empresa_logo_url || undefined : undefined,
    // 3 fotos por linha (cabem mais na página 1) e o título «Fotografias» nunca fica sozinho no fim da página.
    fotos: { colunas: 3, manterTitulo: true },
  };
}
