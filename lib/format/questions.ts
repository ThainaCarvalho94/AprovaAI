import { DIFFICULTY_LABELS } from '@/constants/subjects'
import type { QuestionDifficulty } from '@/types'

export function difficultyLabel(difficulty: QuestionDifficulty): string {
  return DIFFICULTY_LABELS[difficulty] ?? difficulty
}

export function examLabel(sourceLabel: string | null, examBoard: string | null, year: number | null) {
  if (sourceLabel?.trim()) return sourceLabel
  if (examBoard && year) return `${examBoard} • ${year}`
  if (examBoard) return examBoard
  if (year) return String(year)
  return 'Questão'
}

export function sessionAccuracy(correct: number, wrong: number): number | null {
  const total = correct + wrong
  if (total <= 0) return null
  return Math.round((correct / total) * 100)
}
