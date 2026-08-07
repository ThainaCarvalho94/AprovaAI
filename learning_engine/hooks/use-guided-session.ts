'use client'

/**
 * LE-12 / PR-S2-03 — Runtime do Estudo Guiado (interno ao Learning Engine).
 * Não faz parte da API pública — Applications usam useSessionSlice().
 * Persistência e regras passam por learningEngineService.guidedSession (port).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  GUIDED_STEP_DEFINITIONS,
  MICRO_ACHIEVEMENT_MS,
} from '@/constants/study-steps'
import { learningEngineService } from '@/learning_engine/services/learning-engine.service'
import type { GuidedStepAvailability } from '@/learning_engine/internal/guided-session.port'
import { useAuth } from '@/modules/auth'
import type {
  GuidedSessionDraft,
  GuidedSessionMetrics,
  GuidedStudyStepId,
  StudySessionStatus,
  StudyTimerSelection,
} from '@/types'

export type MicroAchievement = {
  icon: string
  label: string
} | null

function computeElapsed(draft: GuidedSessionDraft | null): {
  elapsedSeconds: number
  pausedSeconds: number
} {
  if (!draft) return { elapsedSeconds: 0, pausedSeconds: 0 }
  const runningMs =
    draft.timer.status === 'running' && draft.timer.runningSince
      ? Date.now() - draft.timer.runningSince
      : 0
  return {
    elapsedSeconds: Math.floor((draft.timer.accumulatedMs + runningMs) / 1000),
    pausedSeconds: Math.floor(draft.timer.pausedMs / 1000),
  }
}

const port = () => learningEngineService.guidedSession

/**
 * Orquestra o Estudo Guiado: etapas, timer persistente, notas e métricas.
 * Sem regra de negócio na UI — delega ao port via learningEngineService.
 * Draft particionado por userId (PLA-02) — fail closed sem identidade.
 */
export function useGuidedSession(availability: GuidedStepAvailability | null) {
  const { user, isLoading: authLoading } = useAuth()
  const userId = user?.id

  const [draft, setDraft] = useState<GuidedSessionDraft | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [pausedSeconds, setPausedSeconds] = useState(0)
  const [achievement, setAchievement] = useState<MicroAchievement>(null)
  const achievementTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pauseStartedRef = useRef<number | null>(null)

  const persist = useCallback(
    (next: GuidedSessionDraft | null) => {
      setDraft(next)
      if (!userId) {
        // Fail closed: sem userId não salva nem compartilha.
        return
      }
      if (next) port().saveDraft(userId, next)
      else port().clearDraft(userId)
    },
    [userId],
  )

  // Hydrate: valida userId, ownership e integridade; falha → estado vazio.
  useEffect(() => {
    if (authLoading) return

    if (!userId) {
      setDraft(null)
      setElapsedSeconds(0)
      setPausedSeconds(0)
      pauseStartedRef.current = null
      port().loadDraft(undefined)
      setHydrated(true)
      return
    }

    const saved = port().loadDraft(userId)
    if (saved) {
      setDraft(saved)
      const { elapsedSeconds: e, pausedSeconds: p } = computeElapsed(saved)
      setElapsedSeconds(e)
      setPausedSeconds(p)
    } else {
      setDraft(null)
      setElapsedSeconds(0)
      setPausedSeconds(0)
      pauseStartedRef.current = null
    }
    setHydrated(true)
  }, [userId, authLoading])

  useEffect(() => {
    if (!draft || draft.timer.status !== 'running') return
    const tick = () => {
      const { elapsedSeconds: e, pausedSeconds: p } = computeElapsed(draft)
      setElapsedSeconds(e)
      setPausedSeconds(p)
    }
    tick()
    const id = setInterval(tick, 250)
    return () => clearInterval(id)
  }, [draft])

  useEffect(() => {
    return () => {
      if (achievementTimerRef.current) clearTimeout(achievementTimerRef.current)
    }
  }, [])

  // Quando o bundle oficial chega (ou muda), reposiciona etapas vazias/puladas.
  useEffect(() => {
    if (!availability || !hydrated || !userId) return
    setDraft((current) => {
      if (!current) return current
      const nextStepId = port().reconcileCurrentStep(current, availability)
      if (nextStepId === current.currentStepId) return current
      const next = {
        ...current,
        userId,
        currentStepId: nextStepId,
        updatedAt: new Date().toISOString(),
      }
      port().saveDraft(userId, next)
      return next
    })
  }, [availability, hydrated, userId])

  const showAchievement = useCallback((stepId: GuidedStudyStepId) => {
    const def = GUIDED_STEP_DEFINITIONS[stepId]
    setAchievement({ icon: def.achievementIcon, label: def.achievementLabel })
    if (achievementTimerRef.current) clearTimeout(achievementTimerRef.current)
    achievementTimerRef.current = setTimeout(() => setAchievement(null), MICRO_ACHIEVEMENT_MS)
  }, [])

  const start = useCallback(
    (
      selection: StudyTimerSelection,
      sessionId: string,
      options?: { startedAt?: string; resumeFromStartedAt?: boolean },
    ) => {
      if (!userId) return
      const availabilityForStart =
        availability ?? port().structuralStepAvailability()
      const next = port().createGuidedDraft({
        userId,
        sessionId,
        selection: { ...selection, sessionId },
        availability: availabilityForStart,
        startedAt: options?.startedAt,
        resumeFromStartedAt: options?.resumeFromStartedAt,
      })
      persist(next)
      const { elapsedSeconds: e, pausedSeconds: p } = computeElapsed(next)
      setElapsedSeconds(e)
      setPausedSeconds(p)
      pauseStartedRef.current = null
    },
    [availability, persist, userId],
  )

  /**
   * Abre missão: reutiliza draft local da mesma sessionId ou cria um novo
   * (com timer rodando). Sem segundo clique para iniciar o cronômetro.
   */
  const startOrResume = useCallback(
    (input: {
      selection: StudyTimerSelection
      sessionId: string
      startedAt: string
      resumed: boolean
    }) => {
      if (!userId) return { reusedLocal: false }

      const local = port().loadDraft(userId)
      if (
        port().shouldReuseLocalDraft(
          local,
          input.sessionId,
          input.selection.userContestId,
          userId,
        )
      ) {
        const reused = {
          ...local!,
          userId,
          selection: { ...input.selection, sessionId: input.sessionId },
          updatedAt: new Date().toISOString(),
        }
        persist(reused)
        const { elapsedSeconds: e, pausedSeconds: p } = computeElapsed(reused)
        setElapsedSeconds(e)
        setPausedSeconds(p)
        pauseStartedRef.current = null
        return { reusedLocal: true }
      }

      start(input.selection, input.sessionId, {
        startedAt: input.startedAt,
        resumeFromStartedAt: input.resumed,
      })
      return { reusedLocal: false }
    },
    [persist, start, userId],
  )

  const restoreCompatible = useCallback(
    (userContestId: string) => {
      if (!draft || !userId) return false
      if (draft.userId !== userId) return false
      return draft.userContestId === userContestId && Boolean(draft.sessionId)
    },
    [draft, userId],
  )

  const pause = useCallback(() => {
    if (!draft || draft.timer.status !== 'running' || !draft.timer.runningSince) return
    const now = Date.now()
    const accumulatedMs = draft.timer.accumulatedMs + (now - draft.timer.runningSince)
    pauseStartedRef.current = now
    persist({
      ...draft,
      timer: {
        ...draft.timer,
        status: 'paused',
        accumulatedMs,
        runningSince: null,
      },
    })
    setElapsedSeconds(Math.floor(accumulatedMs / 1000))
  }, [draft, persist])

  const resume = useCallback(() => {
    if (!draft || draft.timer.status !== 'paused') return
    const now = Date.now()
    let pausedMs = draft.timer.pausedMs
    if (pauseStartedRef.current) {
      pausedMs += now - pauseStartedRef.current
      pauseStartedRef.current = null
    }
    persist({
      ...draft,
      timer: {
        ...draft.timer,
        status: 'running',
        pausedMs,
        runningSince: now,
      },
    })
    setPausedSeconds(Math.floor(pausedMs / 1000))
  }, [draft, persist])

  const completeStep = useCallback(
    (stepId?: GuidedStudyStepId) => {
      if (!draft || !availability) return
      const id = stepId ?? draft.currentStepId
      showAchievement(id)
      const next = port().completeStepInDraft(draft, id, availability)
      persist(next)
    },
    [draft, availability, persist, showAchievement],
  )

  const goToStep = useCallback(
    (stepId: GuidedStudyStepId) => {
      if (!draft || !availability) return
      const steps = port().buildGuidedSteps({
        availability,
        completedStepIds: draft.completedStepIds,
        currentStepId: draft.currentStepId,
      })
      const target = steps.find((s) => s.id === stepId)
      if (!target) return
      if (target.status === 'locked') return
      persist({ ...draft, currentStepId: stepId })
    },
    [draft, availability, persist],
  )

  const goBack = useCallback(() => {
    if (!draft || !availability) return
    const prev = port().previousAvailableStep(draft.currentStepId, availability)
    if (prev) persist({ ...draft, currentStepId: prev })
  }, [draft, availability, persist])

  const setNote = useCallback(
    (note: string) => {
      if (!draft) return
      persist(port().updateNoteInDraft(draft, draft.currentStepId, note))
    },
    [draft, persist],
  )

  const patchMetrics = useCallback(
    (patch: Partial<GuidedSessionMetrics>) => {
      if (!draft) return
      const nextMetrics = { ...draft.metrics, ...patch }
      const unchanged = (Object.keys(patch) as (keyof GuidedSessionMetrics)[]).every(
        (key) => {
          const prev = draft.metrics[key]
          const next = nextMetrics[key]
          if (Array.isArray(prev) && Array.isArray(next)) {
            return (
              prev.length === next.length &&
              prev.every((value, index) => value === next[index])
            )
          }
          if (
            key === 'checklist' &&
            prev &&
            next &&
            typeof prev === 'object' &&
            typeof next === 'object'
          ) {
            const prevObj = prev as Record<string, boolean>
            const nextObj = next as Record<string, boolean>
            const keys = new Set([...Object.keys(prevObj), ...Object.keys(nextObj)])
            for (const k of keys) {
              if (Boolean(prevObj[k]) !== Boolean(nextObj[k])) return false
            }
            return true
          }
          return prev === next
        },
      )
      if (unchanged) return
      persist({
        ...draft,
        metrics: nextMetrics,
      })
    },
    [draft, persist],
  )

  const toggleChecklistItem = useCallback(
    (itemId: string, value?: boolean) => {
      if (!draft) return
      const current = Boolean(draft.metrics.checklist[itemId])
      persist({
        ...draft,
        metrics: {
          ...draft.metrics,
          checklist: {
            ...draft.metrics.checklist,
            [itemId]: value ?? !current,
          },
        },
      })
    },
    [draft, persist],
  )

  const clear = useCallback(() => {
    persist(null)
    setElapsedSeconds(0)
    setPausedSeconds(0)
    setAchievement(null)
    pauseStartedRef.current = null
  }, [persist])

  const steps = useMemo(() => {
    if (!draft || !availability) return []
    return port().buildGuidedSteps({
      availability,
      completedStepIds: draft.completedStepIds,
      currentStepId: draft.currentStepId,
    })
  }, [draft, availability])

  const progressPercent = useMemo(
    () => port().stepProgressPercent(steps),
    [steps],
  )

  const stepIndex = useMemo(
    () => port().currentStepIndex(steps),
    [steps],
  )

  const plannedSeconds = Math.max(1, (draft?.selection.plannedMinutes ?? 25) * 60)
  const remainingSeconds = Math.max(0, plannedSeconds - elapsedSeconds)
  const timeProgress = Math.min(1, elapsedSeconds / plannedSeconds)
  const status: StudySessionStatus = draft?.timer.status ?? 'idle'

  return {
    hydrated,
    draft,
    selection: draft?.selection ?? null,
    currentStepId: draft?.currentStepId ?? null,
    steps,
    progressPercent,
    stepIndex,
    status,
    elapsedSeconds,
    pausedSeconds,
    remainingSeconds,
    plannedSeconds,
    timeProgress,
    notes: draft?.notes ?? {},
    currentNote: draft ? (draft.notes[draft.currentStepId] ?? '') : '',
    metrics: draft?.metrics ?? port().emptyMetrics(),
    achievement,
    isActive: Boolean(draft),
    start,
    startOrResume,
    restoreCompatible,
    pause,
    resume,
    completeStep,
    goToStep,
    goBack,
    setNote,
    patchMetrics,
    toggleChecklistItem,
    clear,
    mergedNotes: draft ? port().mergeNotesText(draft.notes) : null,
  }
}
