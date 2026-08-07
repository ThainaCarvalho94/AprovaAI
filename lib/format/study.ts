const ptBR = 'pt-BR'

/** Formata segundos como mm:ss ou h:mm:ss. */
export function formatTimerDisplay(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const seconds = safe % 60

  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')

  if (hours > 0) {
    return `${hours}:${mm}:${ss}`
  }

  return `${mm}:${ss}`
}

/** Label compacta de horas estudadas (ex.: 1h48, 32min). */
export function formatStudyHoursCompact(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  if (safe < 60) return `${safe}s`
  if (safe < 3600) {
    const minutes = Math.floor(safe / 60)
    return `${minutes}min`
  }

  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  if (minutes === 0) return `${hours}h`
  return `${hours}h${String(minutes).padStart(2, '0')}`
}

export function formatStatusLabel(status: 'idle' | 'running' | 'paused'): string {
  switch (status) {
    case 'running':
      return 'Em foco'
    case 'paused':
      return 'Pausado'
    default:
      return 'Pronto para começar'
  }
}

export function formatLocaleNumber(value: number): string {
  return value.toLocaleString(ptBR)
}

/** Label compacta de minutos (ex.: 45 min, 1h, 1h30). */
export function formatMinutesLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (m === 0) return `${h}h`
  return `${h}h${String(m).padStart(2, '0')}`
}
