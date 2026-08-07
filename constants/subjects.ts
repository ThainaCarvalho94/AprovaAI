export const MATTER_FILTERS = [
  'Todas',
  'Não iniciadas',
  'Em andamento',
  'Concluídas',
  'Maior prioridade',
  'Maior dificuldade',
] as const

export const MATTER_SORT_OPTIONS = [
  'Nome',
  'Prioridade',
  'Peso',
  'Progresso',
  'Mais estudado',
  'Menos estudado',
] as const

export const TOPIC_FILTERS = [
  'Todos',
  'Não iniciados',
  'Em andamento',
  'Concluídos',
  'Maior prioridade',
  'Maior dificuldade',
] as const

export const TOPIC_SORT_OPTIONS = [
  'Nome',
  'Prioridade',
  'Peso',
  'Progresso',
  'Mais estudado',
  'Menos estudado',
] as const

export const PRIORITY_LABELS: Record<number, string> = {
  1: 'Muito baixa',
  2: 'Baixa',
  3: 'Média',
  4: 'Alta',
  5: 'Muito alta',
}

export const DIFFICULTY_LABELS: Record<'easy' | 'medium' | 'hard', string> = {
  easy: 'Fácil',
  medium: 'Média',
  hard: 'Difícil',
}

export const TOPIC_STATUS_LABELS: Record<
  'not_started' | 'started' | 'in_progress' | 'completed',
  string
> = {
  not_started: 'Não iniciado',
  started: 'Iniciado',
  in_progress: 'Em andamento',
  completed: 'Concluído',
}

export const SUBTOPIC_STATUS_LABELS: Record<
  'not_started' | 'in_progress' | 'completed' | 'mastered',
  string
> = {
  not_started: 'Não iniciado',
  in_progress: 'Em andamento',
  completed: 'Concluído',
  mastered: 'Dominado',
}
