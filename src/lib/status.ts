import type { DisplayStatus, Overall, Summary } from '../types/api';

export interface StatusMeta {
  label: string;
  shortLabel: string;
  /** Símbolo textual: cor NUNCA é o único canal. */
  symbol: string;
  shape: 'circle' | 'square' | 'diamond' | 'triangle';
  className: string;
  description: string;
}

export const STATUS_META: Record<DisplayStatus, StatusMeta> = {
  possui: {
    label: 'Possui',
    shortLabel: 'Possui',
    symbol: '✓',
    shape: 'circle',
    className: 'status-possui',
    description: 'O recurso de acessibilidade está disponível e foi confirmado.',
  },
  nao_possui: {
    label: 'Não possui',
    shortLabel: 'Não possui',
    symbol: '✕',
    shape: 'square',
    className: 'status-nao-possui',
    description: 'O recurso não está disponível no local.',
  },
  nao_confirmado: {
    label: 'Não confirmado',
    shortLabel: 'Não confirmado',
    symbol: '?',
    shape: 'diamond',
    className: 'status-nao-confirmado',
    description: 'Ainda não há informação suficiente sobre este recurso.',
  },
  incerto: {
    label: 'Incerto',
    shortLabel: 'Incerto',
    symbol: '!',
    shape: 'triangle',
    className: 'status-incerto',
    description:
      'Estado do resumo: “possui” e “não possui” estão próximos; precisa de nova conferência.',
  },
};

/**
 * Visual do marcador. `incerto` aparece apenas quando a API sinalizou divergência
 * entre “possui” e “não possui” — nunca como resposta individual de critério.
 */
export function statusForSummary(
  summary: Pick<Summary, 'overall' | 'possui' | 'naoPossui'>,
): DisplayStatus {
  switch (summary.overall) {
    case 'acessivel':
      return 'possui';
    case 'sem_info':
      return 'nao_confirmado';
    case 'divergente':
      return 'incerto';
    case 'parcial':
      return summary.possui >= summary.naoPossui ? 'possui' : 'nao_possui';
  }
}

export const OVERALL_META: Record<Overall, { label: string; className: string }> = {
  acessivel: { label: 'Acessível', className: 'overall-acessivel' },
  parcial: { label: 'Parcialmente acessível', className: 'overall-parcial' },
  sem_info: { label: 'Sem informações', className: 'overall-sem-info' },
  divergente: { label: 'Informações divergentes', className: 'overall-divergente' },
};
