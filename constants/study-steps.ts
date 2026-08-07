import type { GuidedStudyStepId, GuidedStepDefinition } from '@/types/study'

/** Ordem canônica do Estudo Guiado. */
export const GUIDED_STEP_ORDER: GuidedStudyStepId[] = [
  'intro',
  'objectives',
  'theory',
  'examples',
  'comparisons',
  'mistakes',
  'summary_content',
  'law',
  'jurisprudence',
  'mindmap',
  'videos',
  'questions',
  'flashcards',
  'checklist',
  'coach',
]

export const GUIDED_STEP_DEFINITIONS: Record<GuidedStudyStepId, GuidedStepDefinition> = {
  intro: {
    id: 'intro',
    label: 'Introdução',
    shortLabel: 'Intro',
    achievementLabel: 'Introdução concluída',
    achievementIcon: '✅',
    optional: false,
  },
  objectives: {
    id: 'objectives',
    label: 'Objetivos',
    shortLabel: 'Objetivos',
    achievementLabel: 'Objetivos revisados',
    achievementIcon: '🎯',
    optional: true,
  },
  theory: {
    id: 'theory',
    label: 'Teoria',
    shortLabel: 'Teoria',
    achievementLabel: 'Teoria concluída',
    achievementIcon: '📖',
    optional: true,
  },
  examples: {
    id: 'examples',
    label: 'Exemplos',
    shortLabel: 'Exemplos',
    achievementLabel: 'Exemplos estudados',
    achievementIcon: '💡',
    optional: true,
  },
  comparisons: {
    id: 'comparisons',
    label: 'Comparações',
    shortLabel: 'Comparações',
    achievementLabel: 'Comparações revisadas',
    achievementIcon: '🔀',
    optional: true,
  },
  mistakes: {
    id: 'mistakes',
    label: 'Pegadinhas',
    shortLabel: 'Pegadinhas',
    achievementLabel: 'Pegadinhas revisadas',
    achievementIcon: '⚠',
    optional: true,
  },
  summary_content: {
    id: 'summary_content',
    label: 'Resumo',
    shortLabel: 'Resumo',
    achievementLabel: 'Resumo concluído',
    achievementIcon: '📚',
    optional: true,
  },
  law: {
    id: 'law',
    label: 'Lei',
    shortLabel: 'Lei',
    achievementLabel: 'Lei revisada',
    achievementIcon: '⚖',
    optional: true,
  },
  jurisprudence: {
    id: 'jurisprudence',
    label: 'Jurisprudência',
    shortLabel: 'Juris.',
    achievementLabel: 'Jurisprudência revisada',
    achievementIcon: '🏛',
    optional: true,
  },
  mindmap: {
    id: 'mindmap',
    label: 'Mapa Mental',
    shortLabel: 'Mapa',
    achievementLabel: 'Mapa Mental concluído',
    achievementIcon: '🧠',
    optional: true,
  },
  videos: {
    id: 'videos',
    label: 'Vídeos',
    shortLabel: 'Vídeos',
    achievementLabel: 'Vídeos revisados',
    achievementIcon: '▶',
    optional: true,
  },
  questions: {
    id: 'questions',
    label: 'Questões',
    shortLabel: 'Questões',
    achievementLabel: 'Questões finalizadas',
    achievementIcon: '🎯',
    optional: false,
  },
  flashcards: {
    id: 'flashcards',
    label: 'Flashcards',
    shortLabel: 'Flashcards',
    achievementLabel: 'Flashcards revisados',
    achievementIcon: '🗂',
    optional: false,
  },
  checklist: {
    id: 'checklist',
    label: 'Checklist',
    shortLabel: 'Checklist',
    achievementLabel: 'Missão completa',
    achievementIcon: '✓',
    optional: false,
  },
  coach: {
    id: 'coach',
    label: 'Coach',
    shortLabel: 'Coach',
    achievementLabel: 'Sessão finalizada',
    achievementIcon: '⭐',
    optional: false,
  },
}

/**
 * Prefixo da chave particionada por userId (v3).
 * Chave completa: `${GUIDED_SESSION_STORAGE_KEY_PREFIX}:${userId}`
 */
export const GUIDED_SESSION_STORAGE_KEY_PREFIX = 'mentor:guided-session-draft:v3'

/** Chave global legada v2 — migrada ou removida no load (nunca reutilizada sem ownership). */
export const GUIDED_SESSION_LEGACY_GLOBAL_STORAGE_KEY =
  'mentor:guided-session-draft:v2'

/** Chaves legadas pré-v2 — removidas automaticamente no load. */
export const GUIDED_SESSION_LEGACY_STORAGE_KEYS = [
  'mentor:guided-session-draft:v1',
] as const

/** Constrói a chave de armazenamento particionada por userId. */
export function buildGuidedSessionStorageKey(userId: string): string {
  return `${GUIDED_SESSION_STORAGE_KEY_PREFIX}:${userId}`
}

export const GUIDED_CHECKLIST_ITEMS = [
  { id: 'theory', label: 'Li toda a teoria' },
  { id: 'examples', label: 'Estudei os exemplos' },
  { id: 'mindmap', label: 'Revisei o mapa mental' },
  { id: 'questions', label: 'Resolvi questões' },
  { id: 'flashcards', label: 'Revisei Flashcards' },
  { id: 'mission', label: 'Completei a missão' },
] as const

export const MICRO_ACHIEVEMENT_MS = 2200
