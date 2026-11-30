import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { generateDailyReportPDF, generateWeeklyReportPDF } from './relatorioExport';

// Campos que mudam a cada geração (data de criação e identificador do arquivo).
function normalizar(bruto: string): string {
  return bruto
    .replace(/\/CreationDate \(D:[^)]*\)/g, '/CreationDate (D:X)')
    .replace(/\/ModDate \(D:[^)]*\)/g, '/ModDate (D:X)')
    .replace(/\/ID \[[^\]]*\]/g, '/ID [X]');
}

const diario = {
  data: '2026-03-10',
  clima: 'ensolarado' as const,
  atividades_realizadas: 'Concretagem da laje do segundo pavimento e conferência das armaduras.',
  observacoes: 'Chuva prevista para o fim da tarde.',
  profissionais: [
    { funcao: 'Pedreiro', quantidade: 3 },
    { funcao: 'Servente', quantidade: 2 },
  ],
  equipamentos: [{ nome: 'Betoneira', quantidade: 1 }],
  fotos: [],
};

const semanal = {
  obraNome: 'Residencial Aurora',
  periodo: { inicio: new Date(2026, 2, 9), fim: new Date(2026, 2, 15) },
  estatisticas: {
    diasTrabalhados: 2,
    totalProfissionais: 8,
    profissionais: { Pedreiro: 5, Servente: 3 },
    clima: { ensolarado: 1, parcialmente_nublado: 0, nublado: 1, chuvoso: 0 },
  },
  registros: [
    {
      id: 'a', obra_id: 'o', user_id: 'u', data: '2026-03-10', clima: 'ensolarado',
      atividades_realizadas: 'Concretagem da laje.', observacoes: 'Sem ocorrências.',
      profissionais: [{ funcao: 'Pedreiro', quantidade: 3 }],
      equipamentos: [{ nome: 'Betoneira', quantidade: 1 }],
      fotos: [],
    },
    {
      id: 'b', obra_id: 'o', user_id: 'u', data: '2026-03-11', clima: 'nublado',
      atividades_realizadas: 'Alvenaria do térreo.', observacoes: null,
      profissionais: [{ funcao: 'Servente', quantidade: 3 }],
      equipamentos: [],
      fotos: [],
    },
  ],
} as any;

describe('relatorioExport (PDF)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 2, 20, 12, 0, 0));
  });
  afterEach(() => vi.useRealTimers());

  it('diário de obra: saída estável', async () => {
    const doc = await generateDailyReportPDF(diario, 'Residencial Aurora', { empresaNome: 'Construtora Exemplo' });
    expect(normalizar(doc.output())).toMatchSnapshot();
  });

  it('relatório semanal: saída estável', async () => {
    const doc = await generateWeeklyReportPDF(semanal, { empresaNome: 'Construtora Exemplo' });
    expect(normalizar(doc.output())).toMatchSnapshot();
  });

  it('aceita textos e idioma de data diferentes', async () => {
    const { enUS } = await import('date-fns/locale');
    const doc = await generateDailyReportPDF(diario, 'Aurora Residence', {
      textos: { tituloDiario: 'SITE DIARY', rotuloData: 'Date', formatoDataDiario: 'EEEE, MMMM dd, yyyy' },
      locale: enUS,
    });
    const saida = doc.output();
    expect(saida).toContain('SITE DIARY');
    expect(saida).toContain('Date: Tuesday, March 10, 2026');
    expect(saida).not.toContain('Terça');
  });

  it('diário com texto longo continua na página seguinte', async () => {
    const longo = Array.from({ length: 60 }, (_, i) => `Etapa ${i + 1}: execução e conferência dos serviços do dia.`).join(' ');
    const doc = await generateDailyReportPDF({ ...diario, atividades_realizadas: longo, observacoes: longo }, 'Residencial Aurora');
    expect(doc.getNumberOfPages()).toBeGreaterThan(1);
    expect(doc.output()).toContain(`Página ${doc.getNumberOfPages()} de ${doc.getNumberOfPages()}`);
  });
});
