import type {
  MindMapNodeVisualStatus,
} from '@/types/mindmap'

export const NODE_STATUS_LABEL: Record<MindMapNodeVisualStatus, string> = {
  not_started: 'Não iniciado',
  in_progress: 'Em andamento',
  completed: 'Concluído',
  review_pending: 'Revisão pendente',
}

export const NODE_STATUS_DOT: Record<MindMapNodeVisualStatus, string> = {
  not_started: '⚪',
  in_progress: '🟡',
  completed: '🟢',
  review_pending: '🔴',
}

export function examStarsLabel(stars: 1 | 2 | 3 | 4 | 5): string {
  if (stars >= 5) return 'Muito cobrado'
  if (stars >= 3) return 'Médio'
  return 'Pouco cobrado'
}

export function starsString(stars: 1 | 2 | 3 | 4 | 5): string {
  return '★'.repeat(stars) + '☆'.repeat(5 - stars)
}
