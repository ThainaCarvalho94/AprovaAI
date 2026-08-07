'use client'

/**
 * LE-06 / LE-12 / PR-S2-03 — Session Slice (Mentor Slice + Guided runtime).
 * Base: useMentorSlice → .session; runtime via learningEngineService.guidedSession.
 * Tela não monta ViewModels; Applications não importam repository/service.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useActiveContest } from '@/modules/contests'
import {
  useContestMatter,
  useContestSubtopic,
  useContestSubtopics,
  useContent,
} from '@/modules/subjects/hooks'
import { useAuth } from '@/modules/auth'
import { useStudyLaunch } from '@/modules/study/context/study-launch-provider'
import { learningEngineService } from '@/learning_engine/services'
import {
  applySessionRuntime,
  buildEmptySessionSlice,
  type SessionSlice,
  type SessionSummary,
} from '@/learning_engine/utils'
import type {
  GuidedStudyStepId,
  StudySessionFeedback,
  StudySessionPhase,
  StudyTimerSelection,
} from '@/types'
import { useGuidedSession } from './use-guided-session'
import {
  useCompleteStudySession,
  useLaunchStudyFromContent,
  useMentorSlice,
  usePauseDailyMission,
  useResumeDailyMission,
  useStartStudySession,
} from './use-learning-engine'

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message) return error.message
  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as { message?: unknown }).message
    if (typeof message === 'string' && message.trim()) return message
  }
  return fallback
}

export type UseSessionSliceResult = {
  /** ViewModel completo pronto para renderização. */
  data: SessionSlice
  isLoading: boolean
  isFetching: boolean
  isError: boolean
  error: Error | null
  refetch: () => void
  contestId: string | null
  contestName: string | null
  busy: boolean
  errorMessage: string | null
  showReasons: boolean
  notesOpen: boolean
  exitOpen: boolean
  achievement: { icon: string; label: string } | null
  manual: {
    matterId: string
    topicId: string
    subtopicId: string
    topics: NonNullable<ReturnType<typeof useContestMatter>['data']>['topics']
    topicsLoading: boolean
    subtopics: NonNullable<ReturnType<typeof useContestSubtopics>['data']>
    subtopicsLoading: boolean
    selection: StudyTimerSelection | null
    setMatterId: (id: string) => void
    setTopicId: (id: string) => void
    setSubtopicId: (id: string) => void
  }
  actions: {
    toggleReasons: () => void
    openNotes: () => void
    closeNotes: () => void
    openExit: () => void
    closeExit: () => void
    setPhase: (phase: StudySessionPhase) => void
    startFromMission: () => Promise<void>
    startFromManual: () => Promise<void>
    pause: () => void
    resume: () => void
    finish: () => Promise<void>
    exit: () => void
    nextMission: () => Promise<void>
    goToStep: (stepId: GuidedStudyStepId) => void
    completeStep: (stepId?: GuidedStudyStepId) => void
    goBack: () => void
    setNote: (note: string) => void
    patchMetrics: ReturnType<typeof useGuidedSession>['patchMetrics']
    toggleChecklistItem: (id: string) => void
  }
}

/**
 * LE-06 — API pública da Sessão de Estudos.
 * Base: Mentor Slice (useMentorSlice → .session).
 * Runtime: timer/etapas/conteúdo via applySessionRuntime.
 */
export function useSessionSlice(): UseSessionSliceResult {
  const { user } = useAuth()
  const userId = user?.id
  const { activeContest } = useActiveContest()
  const contestId = activeContest?.id ?? null
  const contestName = activeContest?.name ?? null

  const mentorQuery = useMentorSlice()
  const { pendingLaunch, clearPendingLaunch } = useStudyLaunch()

  const startSession = useStartStudySession()
  const launchFromContent = useLaunchStudyFromContent()
  const completeSession = useCompleteStudySession()
  const pauseMission = usePauseDailyMission()
  const resumeMission = useResumeDailyMission()

  const [phase, setPhase] = useState<StudySessionPhase>('mission')
  const [showReasons, setShowReasons] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [summary, setSummary] = useState<SessionSummary | null>(null)
  const [notesOpen, setNotesOpen] = useState(false)
  const [exitOpen, setExitOpen] = useState(false)

  const [matterId, setMatterId] = useState('')
  const [topicId, setTopicId] = useState('')
  const [subtopicId, setSubtopicId] = useState('')
  const [manualSelection, setManualSelection] = useState<StudyTimerSelection | null>(
    null,
  )

  const matterDetail = useContestMatter(matterId || null)
  const topics = matterDetail.data?.topics ?? []
  const subtopicsQuery = useContestSubtopics(topicId || null)
  const subtopics = subtopicsQuery.data ?? []

  const restoredDraftSubtopicId = useMemo(() => {
    return learningEngineService.guidedSession.loadDraftSubtopicId(userId)
  }, [userId])

  const [contentSubtopicId, setContentSubtopicId] = useState<string | null>(
    restoredDraftSubtopicId,
  )

  const subtopicQuery = useContestSubtopic(contentSubtopicId)
  const officialSubtopicId = subtopicQuery.data?.officialSubtopicId ?? null
  const contentQuery = useContent(officialSubtopicId)

  const contentSettled = useMemo(() => {
    if (!contentSubtopicId) return true
    if (subtopicQuery.isLoading && !subtopicQuery.data) return false
    if (subtopicQuery.isError) return true
    if (!officialSubtopicId) return true
    if (contentQuery.isLoading && !contentQuery.data) return false
    return contentQuery.isSuccess || contentQuery.isError || Boolean(contentQuery.data)
  }, [
    contentSubtopicId,
    subtopicQuery.isLoading,
    subtopicQuery.data,
    subtopicQuery.isError,
    officialSubtopicId,
    contentQuery.isLoading,
    contentQuery.data,
    contentQuery.isSuccess,
    contentQuery.isError,
  ])

  const availability = useMemo(() => {
    if (!contentSettled) {
      return learningEngineService.guidedSession.structuralStepAvailability()
    }
    return learningEngineService.guidedSession.resolveStepAvailability(
      contentQuery.data ?? null,
    )
  }, [contentSettled, contentQuery.data])

  const guided = useGuidedSession(availability)
  const consumingLaunchRef = useRef(false)
  const startOrResumeGuided = guided.startOrResume
  const launchMutate = launchFromContent.mutateAsync

  const handlePause = useCallback(() => {
    guided.pause()
    const recommendationId = guided.draft?.selection?.recommendationId
    if (recommendationId) {
      void pauseMission.mutateAsync(recommendationId).catch(() => null)
    }
  }, [guided, pauseMission])

  const handleResume = useCallback(() => {
    guided.resume()
    const recommendationId = guided.draft?.selection?.recommendationId
    if (recommendationId) {
      void resumeMission.mutateAsync(recommendationId).catch(() => null)
    }
  }, [guided, resumeMission])

  useEffect(() => {
    const fromDraft = guided.selection?.contestSubtopicId ?? null
    const next = fromDraft ?? restoredDraftSubtopicId
    if (next !== contentSubtopicId) setContentSubtopicId(next)
  }, [guided.selection?.contestSubtopicId, restoredDraftSubtopicId, contentSubtopicId])

  useEffect(() => {
    setTopicId('')
    setSubtopicId('')
    setManualSelection(null)
  }, [matterId])

  useEffect(() => {
    setSubtopicId('')
    setManualSelection(null)
  }, [topicId])

  useEffect(() => {
    if (!contestId || !matterId || !topicId) {
      setManualSelection(null)
      return
    }
    let cancelled = false
    void learningEngineService
      .buildManualSelection({
        userContestId: contestId,
        matterId,
        topicId,
        subtopicId: subtopicId || null,
      })
      .then((selection) => {
        if (!cancelled) setManualSelection(selection)
      })
      .catch(() => {
        if (!cancelled) setManualSelection(null)
      })
    return () => {
      cancelled = true
    }
  }, [contestId, matterId, topicId, subtopicId])

  const handleStartNow = useCallback(
    async (selection: StudyTimerSelection) => {
      if (!contestId) {
        setErrorMessage('Selecione um concurso ativo para estudar.')
        return
      }
      setErrorMessage(null)
      setSummary(null)
      setShowReasons(false)

      try {
        const result = await startSession.mutateAsync(selection)
        setContentSubtopicId(result.selection.contestSubtopicId)
        startOrResumeGuided({
          selection: result.selection,
          sessionId: result.session.id,
          startedAt: result.session.startedAt,
          resumed: result.resumed,
        })
        setPhase('guided')
      } catch (err) {
        setErrorMessage(getErrorMessage(err, 'Não foi possível iniciar a sessão.'))
        setPhase('mission')
      }
    },
    [contestId, startOrResumeGuided, startSession],
  )

  useEffect(() => {
    if (!contestId || !guided.hydrated || !pendingLaunch) return
    if (consumingLaunchRef.current) return

    consumingLaunchRef.current = true
    const intent = pendingLaunch
    clearPendingLaunch()

    void (async () => {
      setErrorMessage(null)
      setSummary(null)
      try {
        const result = await launchMutate(intent)
        setContentSubtopicId(result.selection.contestSubtopicId)
        startOrResumeGuided({
          selection: result.selection,
          sessionId: result.session.id,
          startedAt: result.session.startedAt,
          resumed: result.resumed,
        })
        setPhase('guided')
      } catch (err) {
        setErrorMessage(getErrorMessage(err, 'Não foi possível iniciar a sessão.'))
        setPhase('mission')
        consumingLaunchRef.current = false
      }
    })()
  }, [
    contestId,
    guided.hydrated,
    pendingLaunch,
    clearPendingLaunch,
    launchMutate,
    startOrResumeGuided,
  ])

  useEffect(() => {
    if (!contestId || !guided.hydrated) return
    if (pendingLaunch || consumingLaunchRef.current) return
    if (guided.isActive && guided.restoreCompatible(contestId) && phase === 'mission') {
      setPhase('guided')
    }
  }, [
    contestId,
    guided.hydrated,
    guided.isActive,
    guided.restoreCompatible,
    phase,
    pendingLaunch,
  ])

  useEffect(() => {
    if (phase !== 'guided') return
    function onKeyDown(event: KeyboardEvent) {
      const tag = (event.target as HTMLElement | null)?.tagName
      if (tag === 'TEXTAREA' || tag === 'INPUT') return
      if (event.key === 'Escape') {
        setExitOpen(true)
        return
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'n') {
        event.preventDefault()
        setNotesOpen(true)
        return
      }
      if (event.key === ' ' && tag === 'BODY') {
        event.preventDefault()
        if (guided.status === 'running') handlePause()
        else if (guided.status === 'paused') handleResume()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [phase, guided, handlePause, handleResume])

  const busy =
    startSession.isPending ||
    launchFromContent.isPending ||
    completeSession.isPending

  const handleFinish = useCallback(async () => {
    if (!guided.draft?.selection?.sessionId) {
      setErrorMessage('Nenhuma sessão em andamento.')
      return
    }
    if (guided.elapsedSeconds < 1) {
      setErrorMessage('Estude pelo menos 1 segundo antes de finalizar.')
      return
    }

    const feedback: StudySessionFeedback = {
      difficulty: 'normal',
      objectiveResult: 'yes',
      focusRating: 4,
      note: guided.mergedNotes,
      interruptionCount: 0,
      questionsAnswered: guided.metrics.questionsAnswered,
      questionsCorrect: guided.metrics.questionsCorrect,
      flashcardsReviewed: guided.metrics.flashcardsReviewed,
    }

    setErrorMessage(null)
    try {
      guided.pause()
      const result = await completeSession.mutateAsync({
        finish: {
          sessionId: guided.draft.selection.sessionId,
          durationSeconds: guided.elapsedSeconds,
          feedback,
          notes: guided.mergedNotes,
        },
        selection: guided.draft.selection,
        practiceMetrics: {
          questionsAnswered: guided.metrics.questionsAnswered,
          questionsCorrect: guided.metrics.questionsCorrect,
          flashcardsReviewed: guided.metrics.flashcardsReviewed,
        },
      })
      setSummary(result.summary)
      if (guided.currentStepId === 'checklist') {
        guided.completeStep('checklist')
      } else {
        guided.goToStep('coach')
      }
    } catch (err) {
      guided.resume()
      setErrorMessage(getErrorMessage(err, 'Não foi possível finalizar a sessão.'))
    }
  }, [guided, completeSession])

  const handleExit = useCallback(() => {
    guided.clear()
    setSummary(null)
    setExitOpen(false)
    setPhase('mission')
    consumingLaunchRef.current = false
    void mentorQuery.refetch()
  }, [guided, mentorQuery])

  const handleNextMission = useCallback(async () => {
    if (!summary?.nextStudy || !contestId) {
      handleExit()
      return
    }
    const card = await learningEngineService.getMissionCard(contestId)
    if (!card) {
      handleExit()
      return
    }
    guided.clear()
    setSummary(null)
    const selection = learningEngineService.selectionFromMissionCard(card, contestId)
    await handleStartNow(selection)
  }, [summary, contestId, handleExit, guided, handleStartNow])

  const startFromMission = useCallback(async () => {
    const card = mentorQuery.data?.missionCard
    if (!card || !contestId) return
    await handleStartNow(
      learningEngineService.selectionFromMissionCard(card, contestId),
    )
  }, [mentorQuery.data, contestId, handleStartNow])

  const startFromManual = useCallback(async () => {
    if (!manualSelection) return
    await handleStartNow(manualSelection)
  }, [manualSelection, handleStartNow])

  const canGoBack = Boolean(
    guided.currentStepId &&
      learningEngineService.guidedSession.previousAvailableStep(
        guided.currentStepId,
        availability,
      ),
  )

  const missingOfficialLink =
    Boolean(contentSubtopicId) &&
    !subtopicQuery.isLoading &&
    !officialSubtopicId

  const launching =
    launchFromContent.isPending ||
    (consumingLaunchRef.current && phase !== 'guided')

  const data = useMemo((): SessionSlice => {
    const base = mentorQuery.data?.session ?? buildEmptySessionSlice()
    const resolvedPhase: StudySessionPhase = launching
      ? 'guided'
      : phase === 'guided' && (!guided.hydrated || !guided.selection)
        ? 'guided'
        : phase

    return applySessionRuntime(base, {
      phase: resolvedPhase,
      selection: guided.selection,
      currentStepId: guided.currentStepId,
      steps: guided.steps,
      canGoBack,
      timerStatus: guided.status,
      elapsedSeconds: guided.elapsedSeconds,
      remainingSeconds: guided.remainingSeconds,
      notes: guided.notes,
      currentNote: guided.currentNote,
      metrics: guided.metrics,
      officialContent: contentQuery.data ?? null,
      missingOfficialLink,
      contentReady: contentSettled,
      guidedHydrated: guided.hydrated,
      isGuidedActive: guided.isActive,
      sessionLifecycleStatus: guided.isActive ? 'active' : 'idle',
      sessionSummary: summary,
    })
  }, [
    mentorQuery.data,
    launching,
    phase,
    guided.hydrated,
    guided.selection,
    guided.currentStepId,
    guided.steps,
    guided.status,
    guided.elapsedSeconds,
    guided.remainingSeconds,
    guided.notes,
    guided.currentNote,
    guided.metrics,
    guided.isActive,
    canGoBack,
    contentQuery.data,
    missingOfficialLink,
    contentSettled,
    summary,
  ])

  return {
    data,
    isLoading: mentorQuery.isLoading,
    isFetching: mentorQuery.isFetching,
    isError: mentorQuery.isError,
    error: mentorQuery.error,
    refetch: () => {
      void mentorQuery.refetch()
    },
    contestId,
    contestName,
    busy,
    errorMessage,
    showReasons,
    notesOpen,
    exitOpen,
    achievement: guided.achievement,
    manual: {
      matterId,
      topicId,
      subtopicId,
      topics,
      topicsLoading: matterDetail.isLoading,
      subtopics,
      subtopicsLoading: subtopicsQuery.isLoading,
      selection: manualSelection,
      setMatterId,
      setTopicId,
      setSubtopicId,
    },
    actions: {
      toggleReasons: () => setShowReasons((v) => !v),
      openNotes: () => setNotesOpen(true),
      closeNotes: () => setNotesOpen(false),
      openExit: () => setExitOpen(true),
      closeExit: () => setExitOpen(false),
      setPhase,
      startFromMission,
      startFromManual,
      pause: handlePause,
      resume: handleResume,
      finish: handleFinish,
      exit: handleExit,
      nextMission: handleNextMission,
      goToStep: guided.goToStep,
      completeStep: guided.completeStep,
      goBack: guided.goBack,
      setNote: guided.setNote,
      patchMetrics: guided.patchMetrics,
      toggleChecklistItem: guided.toggleChecklistItem,
    },
  }
}
