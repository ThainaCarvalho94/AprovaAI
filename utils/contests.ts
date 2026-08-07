import type { StudyHoursOption } from '@/types'

const HOURS_TO_MINUTES: Record<StudyHoursOption, number> = {
  '30min': 30,
  '1h': 60,
  '2h': 120,
  '3h': 180,
  '4h': 240,
  '4h_plus': 300,
}

export function studyHoursToMinutes(option: StudyHoursOption): number {
  return HOURS_TO_MINUTES[option] ?? 120
}

export function formatContestLabel(input: {
  name: string
  organizationAcronym?: string | null
  positionName?: string
}): string {
  const org = input.organizationAcronym ?? input.name
  if (!input.positionName) return org
  return `${input.positionName} — ${org}`
}

export function daysUntil(date: string | null): number | null {
  if (!date) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(`${date}T00:00:00`)
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}
