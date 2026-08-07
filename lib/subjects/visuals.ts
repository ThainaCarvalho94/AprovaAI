import {
  Scale,
  BookText,
  Brain,
  Calculator,
  Landmark,
  Globe,
  BookOpen,
  type LucideIcon,
} from 'lucide-react'

const ICON_MAP: Record<string, LucideIcon> = {
  scale: Scale,
  'book-text': BookText,
  booktext: BookText,
  brain: Brain,
  calculator: Calculator,
  landmark: Landmark,
  globe: Globe,
  'book-open': BookOpen,
  bookopen: BookOpen,
}

const TINT_MAP: Record<string, string> = {
  'chart-1': 'text-chart-1 bg-chart-1/12',
  'chart-2': 'text-chart-2 bg-chart-2/15',
  'chart-3': 'text-chart-3 bg-chart-3/15',
  'chart-4': 'text-chart-4 bg-chart-4/15',
  'chart-5': 'text-chart-5 bg-chart-5/15',
}

const DEFAULT_ICONS = [
  'scale',
  'landmark',
  'book-text',
  'brain',
  'calculator',
  'globe',
] as const

const DEFAULT_TINTS = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5'] as const

export function resolveSubjectIcon(iconKey: string | null | undefined): LucideIcon {
  if (!iconKey) return BookText
  return ICON_MAP[iconKey] ?? ICON_MAP[iconKey.toLowerCase()] ?? BookText
}

export function resolveSubjectTint(tintKey: string | null | undefined): string {
  if (!tintKey) return TINT_MAP['chart-1']
  return TINT_MAP[tintKey] ?? TINT_MAP[tintKey.toLowerCase()] ?? TINT_MAP['chart-1']
}

/** Escolhe ícone/tint estáveis a partir do nome (novas matérias). */
export function pickSubjectVisualKeys(name: string, offset = 0) {
  const hash = Array.from(name).reduce((acc, char) => acc + char.charCodeAt(0), 0) + offset
  return {
    iconKey: DEFAULT_ICONS[hash % DEFAULT_ICONS.length],
    tintKey: DEFAULT_TINTS[hash % DEFAULT_TINTS.length],
  }
}
