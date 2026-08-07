import {
  Home,
  BookOpen,
  ListChecks,
  Sparkles,
  User,
  Layers,
  BarChart3,
  Trophy,
} from 'lucide-react'
import type { Screen } from '@/types'

export const BOTTOM_NAV_ITEMS = [
  { key: 'dashboard' as const satisfies Screen, label: 'Home', icon: Home },
  { key: 'study' as const satisfies Screen, label: 'Estudos', icon: BookOpen },
  { key: 'questions' as const satisfies Screen, label: 'Questões', icon: ListChecks },
  { key: 'ai' as const satisfies Screen, label: 'IA', icon: Sparkles },
  { key: 'profile' as const satisfies Screen, label: 'Perfil', icon: User },
] as const

export const DASHBOARD_SHORTCUTS = [
  { key: 'subjects' as const satisfies Screen, label: 'Matérias', icon: BookOpen },
  { key: 'flashcards' as const satisfies Screen, label: 'Flashcards', icon: Layers },
  { key: 'my-contests' as const satisfies Screen, label: 'Concursos', icon: Trophy },
  { key: 'stats' as const satisfies Screen, label: 'Estatísticas', icon: BarChart3 },
] as const

export const FLASHCARD_FILTERS = ['Todos', 'Para revisar', 'Favoritos'] as const

export const AI_SUGGESTIONS = [
  'Criar um resumo',
  'Gerar 5 questões',
  'Explicar de novo',
  'Fazer um plano de estudos',
] as const
