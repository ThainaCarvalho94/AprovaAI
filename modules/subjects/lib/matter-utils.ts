import type {
  ContestMatter,
  ContestTopic,
  MatterFilter,
  MatterSort,
  TopicFilter,
  TopicSort,
} from '@/types'

function difficultyRank(difficulty: ContestMatter['difficulty']): number {
  switch (difficulty) {
    case 'hard':
      return 3
    case 'medium':
      return 2
    case 'easy':
    default:
      return 1
  }
}

export function matchesMatterFilter(matter: ContestMatter, filter: MatterFilter): boolean {
  switch (filter) {
    case 'Não iniciadas':
      return matter.progressPercent <= 0
    case 'Em andamento':
      return matter.progressPercent > 0 && matter.progressPercent < 100
    case 'Concluídas':
      return matter.progressPercent >= 100
    case 'Maior prioridade':
      return matter.priority >= 4
    case 'Maior dificuldade':
      return matter.difficulty === 'hard'
    case 'Todas':
    default:
      return true
  }
}

export function sortMatters(items: ContestMatter[], sort: MatterSort): ContestMatter[] {
  const next = [...items]
  next.sort((a, b) => {
    switch (sort) {
      case 'Prioridade':
        return b.priority - a.priority || a.name.localeCompare(b.name, 'pt-BR')
      case 'Peso':
        return b.weight - a.weight || a.name.localeCompare(b.name, 'pt-BR')
      case 'Progresso':
        return b.progressPercent - a.progressPercent || a.name.localeCompare(b.name, 'pt-BR')
      case 'Mais estudado':
        return b.hoursStudied - a.hoursStudied || a.name.localeCompare(b.name, 'pt-BR')
      case 'Menos estudado':
        return a.hoursStudied - b.hoursStudied || a.name.localeCompare(b.name, 'pt-BR')
      case 'Nome':
      default:
        return a.name.localeCompare(b.name, 'pt-BR')
    }
  })
  return next
}

export function matchesTopicFilter(topic: ContestTopic, filter: TopicFilter): boolean {
  switch (filter) {
    case 'Não iniciados':
      return topic.status === 'not_started'
    case 'Em andamento':
      return topic.status === 'started' || topic.status === 'in_progress'
    case 'Concluídos':
      return topic.status === 'completed'
    case 'Maior prioridade':
      return topic.priority >= 4
    case 'Maior dificuldade':
      return topic.difficulty === 'hard'
    case 'Todos':
    default:
      return true
  }
}

export function sortTopics(items: ContestTopic[], sort: TopicSort): ContestTopic[] {
  const next = [...items]
  next.sort((a, b) => {
    switch (sort) {
      case 'Prioridade':
        return b.priority - a.priority || a.name.localeCompare(b.name, 'pt-BR')
      case 'Peso':
        return b.weight - a.weight || a.name.localeCompare(b.name, 'pt-BR')
      case 'Progresso':
        return b.completionPercent - a.completionPercent || a.name.localeCompare(b.name, 'pt-BR')
      case 'Mais estudado':
        return b.hoursStudied - a.hoursStudied || a.name.localeCompare(b.name, 'pt-BR')
      case 'Menos estudado':
        return a.hoursStudied - b.hoursStudied || a.name.localeCompare(b.name, 'pt-BR')
      case 'Nome':
      default:
        return a.name.localeCompare(b.name, 'pt-BR')
    }
  })
  return next
}

export function formatHours(hours: number): string {
  if (hours <= 0) return '0h'
  if (hours < 1) return `${Math.round(hours * 60)}min`
  const rounded = Math.round(hours * 10) / 10
  return `${rounded}h`
}

export function formatLastReview(iso: string | null): string {
  if (!iso) return 'Nunca'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Nunca'
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export { difficultyRank }
