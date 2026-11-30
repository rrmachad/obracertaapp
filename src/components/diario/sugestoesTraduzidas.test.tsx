import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import i18next from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { ProfissionaisInput } from './ProfissionaisInput';
import { EquipamentosInput } from './EquipamentosInput';

// O Select do Radix só desenha as opções quando está aberto; aqui as listamos direto.
vi.mock('@/components/ui/select', () => ({
  Select: ({ children }: any) => <div>{children}</div>,
  SelectTrigger: ({ children }: any) => <div>{children}</div>,
  SelectValue: () => null,
  SelectContent: ({ children }: any) => <ul>{children}</ul>,
  SelectItem: ({ children, value }: any) => <li data-testid="opcao" data-value={value}>{children}</li>,
}));

function criarI18n(resources: Record<string, unknown>) {
  const instancia = i18next.createInstance();
  instancia.use(initReactI18next).init({
    lng: 'pt',
    fallbackLng: 'pt',
    resources: { pt: { translation: resources } },
    initImmediate: false,
    interpolation: { escapeValue: false },
  });
  return instancia;
}

const opcoes = () => screen.getAllByTestId('opcao').map((el) => el.getAttribute('data-value')).filter((v) => v !== '__other__');

describe('sugestões de funções e equipamentos', () => {
  it('Profissionais: sem a chave, usa a lista em português embutida', () => {
    render(<I18nextProvider i18n={criarI18n({})}><ProfissionaisInput value={[]} onChange={() => {}} /></I18nextProvider>);
    const lista = opcoes();
    expect(lista).toContain('Pedreiro');
    expect(lista).toHaveLength(20);
  });

  it('Profissionais: com a chave, usa a lista traduzida', () => {
    const i18n = criarI18n({ dialogs: { roleSuggestions: ['Mason', 'Plumber'] } });
    render(<I18nextProvider i18n={i18n}><ProfissionaisInput value={[]} onChange={() => {}} /></I18nextProvider>);
    expect(opcoes()).toEqual(['Mason', 'Plumber']);
  });

  it('Profissionais: chave que não é lista cai na lista embutida', () => {
    const i18n = criarI18n({ dialogs: { roleSuggestions: 'texto solto' } });
    render(<I18nextProvider i18n={i18n}><ProfissionaisInput value={[]} onChange={() => {}} /></I18nextProvider>);
    expect(opcoes()).toHaveLength(20);
  });

  it('Equipamentos: sem a chave, usa a lista em português embutida', () => {
    render(<I18nextProvider i18n={criarI18n({})}><EquipamentosInput value={[]} onChange={() => {}} /></I18nextProvider>);
    const lista = opcoes();
    expect(lista).toContain('Betoneira');
    expect(lista).toHaveLength(20);
  });

  it('Equipamentos: com a chave, usa a lista traduzida', () => {
    const i18n = criarI18n({ dialogs: { equipmentSuggestions: ['Mixer', 'Crane'] } });
    render(<I18nextProvider i18n={i18n}><EquipamentosInput value={[]} onChange={() => {}} /></I18nextProvider>);
    expect(opcoes()).toEqual(['Mixer', 'Crane']);
  });
});
