/**
 * Learning Engine — consome apenas o modelo Contest
 * (contest_subjects / contest_topics / contest_subtopics / subject_progress)
 * via ports internos (PR-S2-06) → adapters de produto → persistência.
 */
import { flashcardsPort } from '@/learning_engine/internal/flashcards.port'
import { guidedSessionPort } from '@/learning_engine/internal/guided-session.port'
import { knowledgePort } from '@/learning_engine/internal/knowledge.port'
import { questionsPort } from '@/learning_engine/internal/questions.port'
import { statisticsPort } from '@/learning_engine/internal/statistics.port'
import { studyPort } from '@/learning_engine/internal/study.port'
import {
  formatHoursLabel,
  formatInteger,
  secondsToHours,
} from '@/lib/format/dashboard'
import {
  invalidateLearningEngineSnapshotCache,
  isValidPersonalizedCacheUserId,
  learningEngineRepository,
} from '@/learning_engine/repositories/learning-engine.repository'
import type {
  AiLearningContext,
  DailyMission,
  DailyPlan,
  EstimatedCompletion,
  LearningEngineSnapshot,
  MasteryResult,
  MindMapContext,
  NextStudy,
  PreparationIndex,
  PriorityResult,
  RecommendationStatus,
  RecommendedSession,
  ReviewContext,
  ReviewSchedule,
  StrengthContent,
  StudyMomentum,
} from '@/learning_engine/types'
import type {
  AccuracyStat,
  FinishContestStudySessionInput,
  FlashcardProgress,
  ReviewFlashcard,
  ReviewFlashcardInput,
  StartOrResumeStudySessionResult,
  StartStudySessionInput,
  StatisticsPeriod,
  StatisticsSummary,
  StudySessionRecord,
  StudyTimerSelection,
  SubmitQuestionAttemptInput,
  SubmitQuestionAttemptResult,
  WeekDayStat,
} from '@/types'
import {
  assertDailyMissionStatusTransition,
  buildAiContextFromMentor,
  buildEmptyAiContext,
  buildMindMapContext as composeMindMapContext,
  buildEmptyMindMapContext,
  buildReviewContextFromMentor,
  buildReviewContextFromSnapshot,
  buildEmptyReviewContext,
  buildDailyMission,
  buildDailyPlan,
  buildFrozenMissionPayload,
  buildMissionCard,
  buildRecommendedSession,
  buildReviewSchedule,
  buildSessionSummary,
  calculateEstimatedCompletion as estimateCompletionFromSnapshot,
  calculateMastery as masteryFromInput,
  calculatePreparationIndex as preparationFromSnapshot,
  calculatePriority as priorityFromInput,
  calculateStudyMomentum as momentumFromSnapshot,
  getStrongSubjects as strongFromSnapshot,
  getWeakSubjects as weakFromSnapshot,
  hydrateDailyMissionFromRecommendation,
  pickNextStudy,
  manualMatterOptionsFromSnapshot,
  toLearningMetricsRow,
  buildMentorSlice,
  buildEmptyMentorSlice,
  buildEmptyDashboardSlice,
  buildEmptySessionSlice,
  type CoachFeedback,
  type DashboardSlice,
  type ManualMatterOption,
  type MentorSlice,
  type MissionCard,
  type SessionPracticeMetrics,
  type SessionSlice,
  type SessionSummary,
  type UpdateLearningStateInput,
  type UpdateLearningStateResult,
} from '@/learning_engine/utils'
import type { MindMapViewMode } from '@/types/mindmap'

export type {
  UpdateLearningStateInput,
  UpdateLearningStateResult,
  SessionPracticeMetrics,
  DashboardSlice,
  SessionSlice,
  MentorSlice,
}

async function resolveSnapshot(
  userContestId?: string | null,
  userId?: string,
  snapshot?: LearningEngineSnapshot,
): Promise<LearningEngineSnapshot> {
  if (snapshot) return snapshot
  // Cache personalizado exige userId válido (fail closed); o repository não usa chave genérica.
  return learningEngineRepository.loadSnapshot(userContestId, userId)
}

/**
 * Mentor Inteligente — fachada determinística do Learning Engine.
 * Nenhuma regra de negócio deve viver na UI; tudo passa por estes serviços.
 * Questões, Flashcards e Sessão alimentam este motor; recomendações saem só daqui.
 */
export const learningEngineService = {
  /** Snapshot compartilhado — fonte única para métricas e recomendações. */
  async getSnapshot(
    userContestId?: string | null,
    userId?: string,
  ): Promise<LearningEngineSnapshot> {
    return learningEngineRepository.loadSnapshot(userContestId, userId)
  },

  invalidateSnapshotCache(
    userContestId?: string | null,
    userId?: string,
  ): void {
    invalidateLearningEngineSnapshotCache(userContestId, userId)
  },

  /**
   * LE-06 — Mentor Slice oficial (API pública principal).
   * Alimentada pelas mesmas saídas de updateLearningState
   * (snapshot + preparation + mission + missionCard) — sem recalcular o pipeline.
   * Uma carga de snapshot; Dashboard + Session compostas no service.
   */
  async getMentorSlice(
    userContestId?: string | null,
    userId?: string,
  ): Promise<MentorSlice> {
    if (!isValidPersonalizedCacheUserId(userId)) {
      return buildEmptyMentorSlice()
    }
    try {
      const snapshot = await this.getSnapshot(userContestId, userId)
      const contestId = snapshot.contest.userContestId
      const [mission, preparation] = await Promise.all([
        this.getDailyMission(contestId, snapshot.userId, true, snapshot),
        this.calculatePreparationIndex(
          contestId,
          snapshot.userId,
          true,
          snapshot,
        ),
      ])
      const missionCard =
        mission != null ? buildMissionCard({ snapshot, mission }) : null
      return buildMentorSlice({
        snapshot,
        mission,
        preparation,
        missionCard,
      })
    } catch {
      return buildEmptyMentorSlice({ userId })
    }
  },

  /**
   * LE-04 — Dashboard Slice (compat). Prefer getMentorSlice().dashboard.
   * Reutiliza a mesma carga da Mentor Slice — sem consulta duplicada.
   */
  async getDashboardSlice(
    userContestId?: string | null,
    userId?: string,
  ): Promise<DashboardSlice> {
    try {
      const mentor = await this.getMentorSlice(userContestId, userId)
      return mentor.dashboard
    } catch {
      return buildEmptyDashboardSlice({ userId })
    }
  },

  /**
   * LE-05 — Session Slice (compat). Prefer getMentorSlice().session.
   * Reutiliza a mesma carga da Mentor Slice — sem consulta duplicada.
   */
  async getSessionSlice(
    userContestId?: string | null,
    userId?: string,
  ): Promise<SessionSlice> {
    try {
      const mentor = await this.getMentorSlice(userContestId, userId)
      return mentor.session
    } catch {
      return buildEmptySessionSlice({ userId })
    }
  },

  async calculateDailyPlan(
    userContestId?: string | null,
    userId?: string,
    snapshot?: LearningEngineSnapshot,
  ): Promise<DailyPlan> {
    const snap = await resolveSnapshot(userContestId, userId, snapshot)
    return buildDailyPlan(snap)
  },

  async getNextStudy(
    userContestId?: string | null,
    userId?: string,
    snapshot?: LearningEngineSnapshot,
  ): Promise<NextStudy | null> {
    const snap = await resolveSnapshot(userContestId, userId, snapshot)
    return pickNextStudy(snap)
  },

  async calculatePriority(input: {
    matterWeight: number
    progressPercent: number
    lastStudiedAt: string | null
    daysRemainingExam: number | null
    userLevelScore: number
    accuracyPercent: number
    questionsAnswered: number
  }): Promise<PriorityResult> {
    return priorityFromInput(input)
  },

  async calculateMasteryForTopic(
    topicId: string,
    userContestId?: string | null,
    userId?: string,
    snapshot?: LearningEngineSnapshot,
  ): Promise<MasteryResult | null> {
    const snap = await resolveSnapshot(userContestId, userId, snapshot)
    const topic = snap.topics.find((t) => t.id === topicId)
    if (!topic) return null
    return masteryFromInput({
      contentId: topic.id,
      contentName: topic.name,
      level: 'topic',
      hoursStudied: topic.hoursStudied,
      questionsAnswered: topic.questionsAnswered,
      correctAnswers: topic.correctAnswers,
      accuracyPercent: topic.accuracyPercent,
      flashcardsCount: topic.flashcardsCount,
      lastActivityAt: topic.lastReview,
      completionPercent: topic.completionPercent,
    })
  },

  async calculateReviewSchedule(
    userContestId?: string | null,
    userId?: string,
    snapshot?: LearningEngineSnapshot,
  ): Promise<ReviewSchedule> {
    const snap = await resolveSnapshot(userContestId, userId, snapshot)
    return buildReviewSchedule(snap)
  },

  async recommendSession(
    userContestId?: string | null,
    userId?: string,
    snapshot?: LearningEngineSnapshot,
  ): Promise<RecommendedSession | null> {
    const snap = await resolveSnapshot(userContestId, userId, snapshot)
    return buildRecommendedSession(snap)
  },

  async calculateEstimatedCompletion(
    userContestId?: string | null,
    userId?: string,
    snapshot?: LearningEngineSnapshot,
  ): Promise<EstimatedCompletion> {
    const snap = await resolveSnapshot(userContestId, userId, snapshot)
    return estimateCompletionFromSnapshot(snap)
  },

  async getWeakSubjects(
    userContestId?: string | null,
    userId?: string,
    limit = 5,
    snapshot?: LearningEngineSnapshot,
  ): Promise<StrengthContent[]> {
    const snap = await resolveSnapshot(userContestId, userId, snapshot)
    return weakFromSnapshot(snap, limit)
  },

  async getStrongSubjects(
    userContestId?: string | null,
    userId?: string,
    limit = 5,
    snapshot?: LearningEngineSnapshot,
  ): Promise<StrengthContent[]> {
    const snap = await resolveSnapshot(userContestId, userId, snapshot)
    return strongFromSnapshot(snap, limit)
  },

  async getStudyMomentum(
    userContestId?: string | null,
    userId?: string,
    snapshot?: LearningEngineSnapshot,
  ): Promise<StudyMomentum> {
    const snap = await resolveSnapshot(userContestId, userId, snapshot)
    return momentumFromSnapshot(snap)
  },

  async calculatePreparationIndex(
    userContestId?: string | null,
    userId?: string,
    persist = true,
    snapshot?: LearningEngineSnapshot,
  ): Promise<PreparationIndex> {
    const snap = await resolveSnapshot(userContestId, userId, snapshot)
    const preparation = preparationFromSnapshot(snap)

    if (persist) {
      const metrics = toLearningMetricsRow(preparation, snap)
      await learningEngineRepository.upsertLearningMetrics(
        snap.contest.userContestId,
        metrics,
        snap.userId,
      )
    }

    return preparation
  },

  /**
   * Missão do Dia — fonte oficial imutável durante o dia.
   * 1ª consulta: gera, persiste o snapshot completo e retorna.
   * Demais: carrega o registro persistido sem recalcular conteúdo.
   */
  async getDailyMission(
    userContestId?: string | null,
    userId?: string,
    persist = true,
    snapshot?: LearningEngineSnapshot,
  ): Promise<DailyMission | null> {
    const snap = await resolveSnapshot(userContestId, userId, snapshot)

    const existing = await learningEngineRepository.getTodayMissionRecommendation(
      snap.contest.userContestId,
      snap.userId,
    )

    if (existing) {
      return hydrateDailyMissionFromRecommendation(existing, snap)
    }

    const session = buildRecommendedSession(snap)
    const mission = buildDailyMission(snap, session)
    if (!mission) return null

    if (persist) {
      const id = await learningEngineRepository.saveRecommendation({
        userId: snap.userId,
        userContestId: snap.contest.userContestId,
        kind: 'daily_mission',
        contestSubjectId: mission.matterId,
        contestTopicId: mission.topicId,
        contestSubtopicId: mission.subtopicId,
        matterName: mission.matterName,
        topicName: mission.topicName,
        subtopicName: mission.subtopicName,
        priorityScore: session?.priorityScore ?? 0,
        recommendedMinutes: mission.studyMinutes,
        recommendedQuestions: mission.questionsCount,
        recommendedFlashcards: mission.flashcardsCount,
        status: 'pending',
        reason: session?.reason ?? 'Missão do Dia',
        payload: buildFrozenMissionPayload(mission),
      })
      invalidateLearningEngineSnapshotCache(
        snap.contest.userContestId,
        snap.userId,
      )
      return { ...mission, id }
    }

    return mission
  },

  /**
   * API oficial de status da Missão do Dia (máquina de estados LE-02).
   * Única fachada que decide e aplica transições — repository só persiste.
   * Fluxo: pending → in_progress ⇄ paused → done | expired | cancelled
   */
  async updateDailyMissionStatus(
    recommendationId: string,
    status: RecommendationStatus,
    userId?: string,
  ): Promise<DailyMission | null> {
    const row = await learningEngineRepository.getRecommendationById(
      recommendationId,
      userId,
    )
    if (!row || row.kind !== 'daily_mission') {
      throw new Error('Missão do Dia não encontrada.')
    }

    const from = row.status as RecommendationStatus
    assertDailyMissionStatusTransition(from, status)

    if (from !== status) {
      await learningEngineRepository.markRecommendationStatus(
        recommendationId,
        status,
        userId,
      )
    }

    const updated = await learningEngineRepository.getRecommendationById(
      recommendationId,
      userId,
    )
    if (!updated) return null

    invalidateLearningEngineSnapshotCache(undefined, userId)

    return hydrateDailyMissionFromRecommendation(updated, null)
  },

  /** pending → in_progress */
  async startMission(
    recommendationId: string,
    userId?: string,
  ): Promise<DailyMission | null> {
    return this.updateDailyMissionStatus(recommendationId, 'in_progress', userId)
  },

  /** in_progress → paused */
  async pauseMission(
    recommendationId: string,
    userId?: string,
  ): Promise<DailyMission | null> {
    return this.updateDailyMissionStatus(recommendationId, 'paused', userId)
  },

  /** paused → in_progress */
  async resumeMission(
    recommendationId: string,
    userId?: string,
  ): Promise<DailyMission | null> {
    return this.updateDailyMissionStatus(recommendationId, 'in_progress', userId)
  },

  /** in_progress | paused → done */
  async completeMission(
    recommendationId: string,
    userId?: string,
  ): Promise<DailyMission | null> {
    return this.updateDailyMissionStatus(recommendationId, 'done', userId)
  },

  /** pending | in_progress | paused → expired */
  async expireMission(
    recommendationId: string,
    userId?: string,
  ): Promise<DailyMission | null> {
    return this.updateDailyMissionStatus(recommendationId, 'expired', userId)
  },

  /** pending | in_progress | paused → cancelled (opcional) */
  async cancelMission(
    recommendationId: string,
    userId?: string,
  ): Promise<DailyMission | null> {
    return this.updateDailyMissionStatus(recommendationId, 'cancelled', userId)
  },

  /** Aliases legíveis / compatíveis com LE-01. */
  startDailyMission(
    recommendationId: string,
    userId?: string,
  ): Promise<DailyMission | null> {
    return this.startMission(recommendationId, userId)
  },

  pauseDailyMission(
    recommendationId: string,
    userId?: string,
  ): Promise<DailyMission | null> {
    return this.pauseMission(recommendationId, userId)
  },

  resumeDailyMission(
    recommendationId: string,
    userId?: string,
  ): Promise<DailyMission | null> {
    return this.resumeMission(recommendationId, userId)
  },

  completeDailyMission(
    recommendationId: string,
    userId?: string,
  ): Promise<DailyMission | null> {
    return this.completeMission(recommendationId, userId)
  },

  expireDailyMission(
    recommendationId: string,
    userId?: string,
  ): Promise<DailyMission | null> {
    return this.expireMission(recommendationId, userId)
  },

  cancelDailyMission(
    recommendationId: string,
    userId?: string,
  ): Promise<DailyMission | null> {
    return this.cancelMission(recommendationId, userId)
  },

  /**
   * Ativa a missão para a Study Session: start (pending) ou resume (paused).
   * Idempotente se já estiver in_progress.
   */
  async activateMissionForSession(
    recommendationId: string,
    userId?: string,
  ): Promise<DailyMission | null> {
    const row = await learningEngineRepository.getRecommendationById(
      recommendationId,
      userId,
    )
    if (!row || row.kind !== 'daily_mission') {
      throw new Error('Missão do Dia não encontrada.')
    }

    const status = row.status as RecommendationStatus
    if (status === 'paused') {
      return this.resumeMission(recommendationId, userId)
    }
    if (status === 'pending' || status === 'in_progress') {
      return this.startMission(recommendationId, userId)
    }
    return hydrateDailyMissionFromRecommendation(row, null)
  },

  async getMissionCard(
    userContestId?: string | null,
    userId?: string,
    snapshot?: LearningEngineSnapshot,
  ): Promise<MissionCard | null> {
    const snap = await resolveSnapshot(userContestId, userId, snapshot)

    const existing = await learningEngineRepository.getTodayMissionRecommendation(
      snap.contest.userContestId,
      snap.userId,
    )

    // Só na primeira geração: garante subassuntos do tópico escolhido.
    if (!existing) {
      const next = pickNextStudy(snap)
      if (next?.topicId && !next.subtopicId) {
        try {
          let loaded = snap.subtopicsByTopicId[next.topicId] ?? []
          if (loaded.length === 0) {
            const rows = await knowledgePort.listSubtopics(
              next.topicId,
              snap.userId,
            )
            loaded = rows.map((s) => ({
              id: s.id,
              name: s.name,
              masteryPercent: s.masteryPercent,
              hoursStudied: s.hoursStudied,
              questionsAnswered: s.questionsAnswered,
              correctAnswers: s.correctAnswers,
              accuracyPercent: s.accuracyPercent,
              flashcardsReviewed: s.flashcardsReviewed,
              lastStudiedAt: s.lastStudiedAt,
              estimatedMinutes: s.estimatedMinutes,
            }))
            snap.subtopicsByTopicId[next.topicId] = loaded
          }
        } catch {
          // mantém missão no nível de assunto
        }
      }
    }

    const mission = await this.getDailyMission(
      snap.contest.userContestId,
      snap.userId,
      true,
      snap,
    )
    if (!mission) return null

    return buildMissionCard({ snapshot: snap, mission })
  },

  async listManualMatterOptions(
    userContestId: string,
    userId?: string,
  ): Promise<ManualMatterOption[]> {
    // Reutiliza o snapshot agregado (já carrega matérias/tópicos) — sem segundo listMatters.
    const snapshot = await learningEngineRepository.loadSnapshot(userContestId, userId)
    return manualMatterOptionsFromSnapshot(snapshot)
  },

  selectionFromMissionCard(card: MissionCard, userContestId: string): StudyTimerSelection {
    return {
      sessionId: null,
      userContestId,
      contestSubjectId: card.matterId,
      contestTopicId: card.topicId,
      contestSubtopicId: card.subtopicId,
      matterName: card.matterName,
      topicName: card.topicName,
      subtopicName: card.subtopicName,
      title: null,
      objective: card.objective,
      plannedMinutes: card.recommendedMinutes,
      source: card.source,
      recommendationId: card.recommendationId,
      masteryPercent: card.masteryPercent,
      matterWeight: card.matterWeight,
    }
  },

  async buildManualSelection(input: {
    userContestId: string
    matterId: string
    topicId: string
    subtopicId?: string | null
    userId?: string
  }): Promise<StudyTimerSelection> {
    const snapshot = await learningEngineRepository.loadSnapshot(
      input.userContestId,
      input.userId,
    )
    const matter = snapshot.matters.find((m) => m.id === input.matterId)
    const topic = snapshot.topics.find((t) => t.id === input.topicId)
    if (!matter || !topic) {
      throw new Error('Selecione matéria e assunto válidos do concurso ativo.')
    }

    let subtopics = snapshot.subtopicsByTopicId[input.topicId] ?? []
    if (subtopics.length === 0) {
      try {
        const loaded = await knowledgePort.listSubtopics(
          input.topicId,
          snapshot.userId,
        )
        subtopics = loaded.map((s) => ({
          id: s.id,
          name: s.name,
          masteryPercent: s.masteryPercent,
          hoursStudied: s.hoursStudied,
          questionsAnswered: s.questionsAnswered,
          correctAnswers: s.correctAnswers,
          accuracyPercent: s.accuracyPercent,
          flashcardsReviewed: s.flashcardsReviewed,
          lastStudiedAt: s.lastStudiedAt,
          estimatedMinutes: s.estimatedMinutes,
        }))
      } catch {
        subtopics = []
      }
    }

    const sub =
      input.subtopicId != null
        ? subtopics.find((s) => s.id === input.subtopicId) ?? null
        : [...subtopics].sort((a, b) => a.masteryPercent - b.masteryPercent)[0] ??
          null

    const focusName = sub?.name ?? topic.name
    const mastery = sub?.masteryPercent ?? topic.completionPercent
    const minutes = Math.max(
      20,
      Math.min(
        sub?.estimatedMinutes ?? topic.estimatedMinutes ?? 40,
        snapshot.contest.dailyGoalMinutes || 40,
      ),
    )

    return {
      sessionId: null,
      userContestId: input.userContestId,
      contestSubjectId: matter.id,
      contestTopicId: topic.id,
      contestSubtopicId: sub?.id ?? null,
      matterName: matter.name,
      topicName: topic.name,
      subtopicName: sub?.name ?? null,
      title: null,
      objective: `Aprender ${focusName} com foco no edital do concurso.`,
      plannedMinutes: minutes,
      source: 'manual',
      recommendationId: null,
      masteryPercent: Math.round(mastery),
      matterWeight: matter.weight,
    }
  },

  /**
   * Garante contestSubtopicId (escolhe o mais fraco se a seleção veio só com assunto).
   */
  async ensureSelectionSubtopic(
    selection: StudyTimerSelection,
    userId?: string,
  ): Promise<StudyTimerSelection> {
    if (selection.contestSubtopicId || !selection.contestTopicId) return selection

    try {
      const subtopics = await knowledgePort.listSubtopics(
        selection.contestTopicId,
        userId,
      )
      if (subtopics.length === 0) return selection
      const weakest = [...subtopics].sort(
        (a, b) => a.masteryPercent - b.masteryPercent,
      )[0]
      return {
        ...selection,
        contestSubtopicId: weakest.id,
        subtopicName: weakest.name,
        masteryPercent: weakest.masteryPercent,
      }
    } catch {
      return selection
    }
  },

  /**
   * LE-12 / PR-S2-03 — Port interno do Guided Session runtime.
   * Persistência de draft + regras de etapas via adapter.
   * Applications usam apenas useSessionSlice(); não importam repository/service.
   * Fluxo: useSessionSlice → learningEngineService.guidedSession → port → repository.
   * Reset de drafts permanece no Session Lifecycle (platform/session).
   */
  guidedSession: guidedSessionPort,

  /**
   * LE-12 / PR-S2-02 — Descoberta de sessão ativa (API pública).
   * Applications NÃO devem chamar studyService.findActiveSession nem study.repository.
   * Fluxo: studyPort → studyService → study.repository → study_sessions.
   */
  async getActiveSession(
    input: {
      userContestId: string
      contestSubtopicId?: string | null
      contestTopicId?: string | null
    },
    userId?: string,
  ): Promise<StudySessionRecord | null> {
    return studyPort.findActiveSession(input, userId)
  },

  /**
   * Inicia missão: resolve subassunto, reabre sessão ativa do mesmo subassunto
   * ou cria nova (status=active). O timer é iniciado pelo hook de Estudo Guiado.
   */
  async startOrResumeStudySession(
    selection: StudyTimerSelection,
    userId?: string,
  ): Promise<StartOrResumeStudySessionResult> {
    const resolved = await this.ensureSelectionSubtopic(selection, userId)

    let existing: StudySessionRecord | null = null
    try {
      existing = await this.getActiveSession(
        {
          userContestId: resolved.userContestId,
          contestSubtopicId: resolved.contestSubtopicId,
          contestTopicId: resolved.contestTopicId,
        },
        userId,
      )
    } catch {
      // Coluna status pode ainda não existir — o RPC também retoma sessão ativa.
      existing = null
    }

    if (existing) {
      if (resolved.recommendationId) {
        await this.activateMissionForSession(
          resolved.recommendationId,
          userId,
        ).catch(() => null)
      }
      invalidateLearningEngineSnapshotCache(resolved.userContestId, userId)
      const nextSelection: StudyTimerSelection = {
        ...resolved,
        sessionId: existing.id,
        plannedMinutes:
          existing.plannedDurationSeconds != null && existing.plannedDurationSeconds > 0
            ? Math.round(existing.plannedDurationSeconds / 60)
            : resolved.plannedMinutes,
      }
      return { session: existing, selection: nextSelection, resumed: true }
    }

    const session = await this.startRecommendedSession(resolved, userId)
    // Status da missão só via LearningEngineService (RPCs não alteram mais).
    if (resolved.recommendationId) {
      await this.activateMissionForSession(
        resolved.recommendationId,
        userId,
      ).catch(() => null)
    }
    invalidateLearningEngineSnapshotCache(resolved.userContestId, userId)
    const resumed =
      Boolean(session.startedAt) &&
      Date.now() - Date.parse(session.startedAt) > 5_000

    return {
      session,
      selection: { ...resolved, sessionId: session.id },
      resumed,
    }
  },

  /**
   * Fluxo Matérias → Sessão: monta seleção a partir do subassunto escolhido
   * e cria/retoma a Study Session (status=active).
   */
  async launchFromContent(
    input: {
      userContestId: string
      contestSubjectId: string
      contestTopicId: string
      contestSubtopicId: string
      userId?: string
    },
  ): Promise<StartOrResumeStudySessionResult> {
    const selection = await this.buildManualSelection({
      userContestId: input.userContestId,
      matterId: input.contestSubjectId,
      topicId: input.contestTopicId,
      subtopicId: input.contestSubtopicId,
      userId: input.userId,
    })
    return this.startOrResumeStudySession(selection, input.userId)
  },

  async startRecommendedSession(
    selection: StudyTimerSelection,
    userId?: string,
  ): Promise<StudySessionRecord> {
    const input: StartStudySessionInput = {
      userContestId: selection.userContestId,
      contestSubjectId: selection.contestSubjectId,
      contestTopicId: selection.contestTopicId,
      contestSubtopicId: selection.contestSubtopicId,
      startedAt: new Date().toISOString(),
      plannedMinutes: selection.plannedMinutes,
      source: selection.source,
      recommendationId: selection.recommendationId,
      title:
        selection.title ??
        [selection.matterName, selection.topicName, selection.subtopicName]
          .filter(Boolean)
          .join(' · '),
      targetQuestions: null,
      targetFlashcards: null,
    }
    return studyPort.startSession(input, userId)
  },

  /**
   * LE-03 — Pipeline oficial de atualização do estado de aprendizagem.
   *
   * Fluxo: Contest Progress → Learning Metrics → Preparation Index →
   * Daily Mission → Mission Card → (consumidores: Dashboard / Coach / RQ).
   *
   * Questões, Flashcards e Sessão devem chamar apenas esta API após o write de domínio.
   * Não recalcula algoritmos novos — reutiliza preparação e máquina LE-02 atuais.
   */
  async updateLearningState(
    input: UpdateLearningStateInput,
  ): Promise<UpdateLearningStateResult> {
    // 1) Missão (quando necessário) — máquina de estados LE-02
    if (
      input.mission?.action === 'complete' &&
      input.mission.recommendationId
    ) {
      await this.completeMission(
        input.mission.recommendationId,
        input.userId,
      ).catch(() => null)
    }

    // 2) Invalidar snapshot em memória
    invalidateLearningEngineSnapshotCache(input.userContestId, input.userId)

    // 3) Snapshot fresco (já reflete Contest Progress das RPCs)
    const snapshot = await learningEngineRepository.loadSnapshot(
      input.userContestId,
      input.userId,
    )

    // 4–5) Preparation Index + Learning Metrics (algoritmo/persistência atuais)
    const preparation = await this.calculatePreparationIndex(
      snapshot.contest.userContestId,
      snapshot.userId,
      true,
      snapshot,
    )

    // 6) Daily Mission — hidrata a do dia (não gera nova como efeito colateral)
    const existing =
      await learningEngineRepository.getTodayMissionRecommendation(
        snapshot.contest.userContestId,
        snapshot.userId,
      )
    const mission = existing
      ? hydrateDailyMissionFromRecommendation(existing, snapshot)
      : null

    // 7) Mission Card (slice consumido pelo Dashboard / Mentor)
    const missionCard = mission
      ? buildMissionCard({ snapshot, mission })
      : null

    return { snapshot, preparation, mission, missionCard }
  },

  /**
   * Resposta de questão → updateLearningState() (pipeline oficial LE-03).
   */
  async submitQuestionAttempt(
    input: SubmitQuestionAttemptInput,
    userId?: string,
  ): Promise<SubmitQuestionAttemptResult> {
    const result = await questionsPort.submitAttempt(input, userId)
    if (input.userContestId) {
      await this.updateLearningState({
        userContestId: input.userContestId,
        userId,
      }).catch(() => null)
    }
    return result
  },

  /**
   * LE-12 / PR-S2-04 — Fila de flashcards due (Review Schedule API pública).
   * Applications NÃO devem chamar flashcardsService.listDue nem ler flashcard_progress.
   * Fluxo: flashcardsPort → flashcardsService → flashcard_progress (due_at).
   * CRUD de decks/cards permanece no módulo Flashcards.
   */
  async listDueFlashcards(
    userId?: string,
    options?: { deckId?: string; limit?: number; userContestId?: string | null },
  ): Promise<ReviewFlashcard[]> {
    return flashcardsPort.listDue(userId, options)
  },

  /**
   * Revisão de flashcard → updateLearningState() (pipeline oficial LE-03).
   */
  async reviewFlashcard(
    input: ReviewFlashcardInput,
    userId?: string,
  ): Promise<FlashcardProgress> {
    const result = await flashcardsPort.review(input, userId)
    if (input.userContestId) {
      await this.updateLearningState({
        userContestId: input.userContestId,
        userId,
      }).catch(() => null)
    }
    return result
  },

  /**
   * Encerrar sessão → updateLearningState() (completa missão + pipeline LE-03).
   */
  async completeStudySession(input: {
    finish: FinishContestStudySessionInput
    selection: StudyTimerSelection
    userContestId: string
    userId?: string
    practiceMetrics?: SessionPracticeMetrics
  }): Promise<{
    session: StudySessionRecord
    summary: SessionSummary
    coach: CoachFeedback
  }> {
    const practice = input.practiceMetrics ?? {
      questionsAnswered: input.finish.feedback?.questionsAnswered ?? 0,
      questionsCorrect: input.finish.feedback?.questionsCorrect ?? 0,
      flashcardsReviewed: input.finish.feedback?.flashcardsReviewed ?? 0,
    }

    const finish: FinishContestStudySessionInput = {
      ...input.finish,
      feedback: input.finish.feedback
        ? {
            ...input.finish.feedback,
            questionsAnswered: practice.questionsAnswered,
            questionsCorrect: practice.questionsCorrect,
            flashcardsReviewed: practice.flashcardsReviewed,
          }
        : {
            difficulty: 'normal',
            objectiveResult: 'yes',
            focusRating: 4,
            questionsAnswered: practice.questionsAnswered,
            questionsCorrect: practice.questionsCorrect,
            flashcardsReviewed: practice.flashcardsReviewed,
          },
    }

    const session = await studyPort.finishContestSession(finish, input.userId)

    const learningState = await this.updateLearningState({
      userContestId: input.userContestId,
      userId: input.userId,
      mission: input.selection.recommendationId
        ? {
            recommendationId: input.selection.recommendationId,
            action: 'complete',
          }
        : undefined,
    })

    const { snapshot, preparation } = learningState
    const completion = estimateCompletionFromSnapshot(snapshot)
    const weak = weakFromSnapshot(snapshot, 3)
    const next = pickNextStudy(snapshot)
    const xpReward = Math.round(40 + (input.selection.plannedMinutes || 25) * 2)

    const summary = buildSessionSummary({
      snapshot,
      topicName:
        input.selection.subtopicName ??
        input.selection.topicName ??
        input.selection.matterName,
      durationSeconds: input.finish.durationSeconds,
      masteryBefore: input.selection.masteryPercent,
      xpReward,
      questionsAnswered: practice.questionsAnswered,
      questionsCorrect: practice.questionsCorrect,
      flashcardsReviewed: practice.flashcardsReviewed,
      preparation,
      completion,
      weak,
      next,
    })

    return {
      session,
      summary,
      coach: summary.coach,
    }
  },

  async getNextReview(
    userContestId?: string | null,
    userId?: string,
    snapshot?: LearningEngineSnapshot,
  ): Promise<
    | ReviewSchedule['today'][number]
    | ReviewSchedule['critical'][number]
    | null
  > {
    const ctx = await this.getReviewContext(userContestId, userId, snapshot)
    const head = ctx.pendingReviews[0] ?? ctx.reviewQueue[0] ?? null
    if (!head) return null
    return {
      matterId: head.matterId,
      matterName: head.matterName,
      topicId: head.topicId,
      topicName: head.topicName,
      subtopicId: head.subtopicId,
      subtopicName: head.subtopicName,
      matterWeight: head.matterWeight,
      masteryPercent: head.masteryPercent,
      priorityScore: head.priorityScore,
    }
  },

  /**
   * LE-09 — Review Context oficial (API pública).
   * Reutiliza getMentorSlice — mesmas revisões do Mentor, sem consulta paralela.
   * Preferir getReviewContext() / useReviewContext() nos consumidores.
   */
  async buildReviewContext(
    userContestId?: string | null,
    userId?: string,
    snapshot?: LearningEngineSnapshot,
  ): Promise<ReviewContext> {
    try {
      if (snapshot) {
        return buildReviewContextFromSnapshot(snapshot)
      }
      const mentor = await this.getMentorSlice(userContestId, userId)
      return buildReviewContextFromMentor(mentor)
    } catch {
      return buildEmptyReviewContext()
    }
  },

  /**
   * LE-09 — alias oficial de buildReviewContext.
   */
  async getReviewContext(
    userContestId?: string | null,
    userId?: string,
    snapshot?: LearningEngineSnapshot,
  ): Promise<ReviewContext> {
    return this.buildReviewContext(userContestId, userId, snapshot)
  },

  /**
   * LE-07 — AI Context oficial (API pública).
   * Reutiliza getMentorSlice — mesmas informações do Mentor, sem consulta paralela.
   * Preferir getAiContext() / useAiContext() nos consumidores de IA.
   */
  async buildAiContext(
    userContestId?: string | null,
    userId?: string,
  ): Promise<AiLearningContext> {
    try {
      const mentor = await this.getMentorSlice(userContestId, userId)
      return buildAiContextFromMentor(mentor)
    } catch {
      return buildEmptyAiContext({ userId })
    }
  },

  /**
   * LE-07 — alias oficial de buildAiContext (padrão getDashboardSlice / getSessionSlice).
   */
  async getAiContext(
    userContestId?: string | null,
    userId?: string,
  ): Promise<AiLearningContext> {
    return this.buildAiContext(userContestId, userId)
  },

  /**
   * LE-08 — Mind Map Context oficial (API pública).
   * Reutiliza getMentorSlice + snapshot (matters) — sem consulta paralela de LE.
   * Árvore do Assunto via knowledge (dados estruturais; sem heurística).
   * Preferir getMindMapContext() / useMindMapContext() nos consumidores do mapa.
   */
  async buildMindMapContext(
    topicId: string,
    mode: MindMapViewMode = 'progress',
    userContestId?: string | null,
    userId?: string,
  ): Promise<MindMapContext> {
    try {
      const [mentor, snapshot, topicTree] = await Promise.all([
        this.getMentorSlice(userContestId, userId),
        this.getSnapshot(userContestId, userId),
        knowledgePort.getTopicTree(topicId, userId),
      ])
      return composeMindMapContext({
        mentor,
        topicTree,
        mode,
        matters: snapshot.matters.map((m, index) => ({
          id: m.id,
          name: m.name,
          progressPercent: m.progressPercent,
          isEnabled: m.isEnabled,
          sortOrder: index,
        })),
      })
    } catch {
      return buildEmptyMindMapContext({ userId, mode })
    }
  },

  /**
   * LE-08 — alias oficial de buildMindMapContext.
   */
  async getMindMapContext(
    topicId: string,
    mode: MindMapViewMode = 'progress',
    userContestId?: string | null,
    userId?: string,
  ): Promise<MindMapContext> {
    return this.buildMindMapContext(topicId, mode, userContestId, userId)
  },

  /**
   * LE-12 / PR-S2-07 — Resumo agregado de Statistics (API pública).
   * Totais de período via statisticsPort; streak + meta diária do snapshot
   * (mesma SoT do Dashboard / Mentor Slice). Elimina BP-09.
   */
  async getStatisticsSummary(
    period: StatisticsPeriod = 'week',
    userContestId?: string | null,
    userId?: string,
  ): Promise<StatisticsSummary> {
    const [aggregates, snapshot] = await Promise.all([
      statisticsPort.getPeriodAggregates(period, userId, userContestId),
      this.getSnapshot(userContestId, userId).catch(() => null),
    ])

    const streakDays = snapshot?.streakDays ?? 0
    const targetMinutes =
      snapshot?.today.dailyGoalMinutes ||
      snapshot?.contest.dailyGoalMinutes ||
      180

    return {
      totalTime: formatHoursLabel(secondsToHours(aggregates.totalStudySeconds)),
      accuracyRate:
        aggregates.accuracyPercent === null
          ? '—'
          : `${aggregates.accuracyPercent}%`,
      questions: formatInteger(aggregates.totalQuestions),
      streak: streakDays === 1 ? '1 dia' : `${formatInteger(streakDays)} dias`,
      dailyGoalLabel: `Meta ${formatHoursLabel(secondsToHours(targetMinutes * 60))}/dia`,
      totalStudySeconds: aggregates.totalStudySeconds,
      totalQuestions: aggregates.totalQuestions,
      totalCorrect: aggregates.totalCorrect,
      accuracyPercent: aggregates.accuracyPercent,
      streakDays,
    }
  },

  /**
   * LE-12 / PR-S2-07 — Série de horas dos últimos 7 dias (chart Statistics).
   */
  async getStatisticsWeekHours(
    userContestId?: string | null,
    userId?: string,
  ): Promise<WeekDayStat[]> {
    return statisticsPort.getWeekHours(userId, userContestId)
  },

  /**
   * LE-12 / PR-S2-07 — Acurácia por matéria no período.
   */
  async getStatisticsAccuracyBySubject(
    period: StatisticsPeriod = 'week',
    userContestId?: string | null,
    userId?: string,
  ): Promise<AccuracyStat[]> {
    return statisticsPort.getAccuracyBySubject(period, userId, userContestId)
  },
}
