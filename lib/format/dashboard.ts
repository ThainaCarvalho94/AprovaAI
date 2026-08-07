const ptBR = 'pt-BR'

export function getGreeting(date = new Date()): string {
  const hour = date.getHours()
  if (hour < 12) return 'Bom dia,'
  if (hour < 18) return 'Boa tarde,'
  return 'Boa noite,'
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function secondsToHours(seconds: number): number {
  return Math.round((seconds / 3600) * 10) / 10
}

export function minutesToHours(minutes: number): number {
  return Math.round((minutes / 60) * 10) / 10
}

export function formatHoursLabel(hours: number): string {
  return `${hours.toLocaleString(ptBR, {
    minimumFractionDigits: hours % 1 === 0 ? 0 : 1,
    maximumFractionDigits: 1,
  })}h`
}

export function formatHoursNumber(hours: number): string {
  return hours.toLocaleString(ptBR, {
    minimumFractionDigits: hours % 1 === 0 ? 0 : 1,
    maximumFractionDigits: 1,
  })
}

export function formatInteger(value: number): string {
  return value.toLocaleString(ptBR)
}

export function formatPercent(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)))
}

export function todayIsoDate(timeZone = 'America/Sao_Paulo'): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

export function daysAgoIsoDate(days: number, timeZone = 'America/Sao_Paulo'): string {
  const now = new Date()
  now.setDate(now.getDate() - days)
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

export function formatReviewWhen(
  dueAt: string,
  timeZone = 'America/Sao_Paulo',
): string {
  const due = new Date(dueAt)
  const now = new Date()

  const dueDay = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(due)

  const today = todayIsoDate(timeZone)
  const tomorrowDate = new Date()
  tomorrowDate.setDate(now.getDate() + 1)
  const tomorrow = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(tomorrowDate)

  const time = new Intl.DateTimeFormat(ptBR, {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
  }).format(due)

  if (due.getTime() <= now.getTime()) {
    return `Agora`
  }

  if (dueDay === today) {
    return `Hoje, ${time}`
  }

  if (dueDay === tomorrow) {
    return `Amanhã, ${time}`
  }

  const dayLabel = new Intl.DateTimeFormat(ptBR, {
    timeZone,
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(due)

  return `${dayLabel}, ${time}`
}
