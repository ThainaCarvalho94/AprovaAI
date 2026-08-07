export function clamp(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, value))
}

export function round1(value: number): number {
  return Math.round(value * 10) / 10
}

export function round0(value: number): number {
  return Math.round(value)
}

export function daysBetween(isoDate: string | null, now = new Date()): number | null {
  if (!isoDate) return null
  const then = new Date(isoDate)
  if (Number.isNaN(then.getTime())) return null
  return (now.getTime() - then.getTime()) / 86_400_000
}

export function todayIsoDate(now = new Date()): string {
  return now.toISOString().slice(0, 10)
}

export function addDaysIso(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00.000Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** Reexport interno — apresentação também em `@/lib/format/study`. */
export { formatMinutesLabel } from '@/lib/format/study'
