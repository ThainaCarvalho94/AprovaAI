/**
 * consumer_integration/ports/public-types — DTOs estruturais (PR-CI-01…PR-CI-09).
 *
 * Contratos de identidade / necessidade / view. Sem runtime, sem aggregates,
 * sem rows físicas, sem SQL, sem estado canônico KL.
 *
 * PR-CI-04: DashboardConsumerView agrega apenas DTOs públicos de consumo.
 * PR-CI-05: StudySessionConsumerView (+ Guided Study como capability da Session).
 * PR-CI-06: CoachConsumerView / CoachView — DTOs públicos de consumo.
 * PR-CI-07: ReviewConsumerView / ReviewView — DTOs públicos de consumo.
 * PR-CI-08: PracticeConsumerView / PracticeView — DTOs públicos de consumo.
 * PR-CI-09: MentorConsumerView / MentorView — DTOs públicos de consumo.
 * Sem InterpretationView · SignalBundle · SearchResult · Aggregates · Repositories.
 */

/** Escopo estrutural de um pedido de consumidor. */
export type ConsumerScope = {
  workspace_id: string
  user_id: string | null
  scope: string | null
}

/** Capacidades agregadas que o Dashboard pode solicitar (intenções de consumo). */
export type DashboardCapability =
  | 'mission'
  | 'recommendations'
  | 'priorities'
  | 'progress'
  | 'pending_reviews'
  | 'indicators'
  | 'summary'
  | 'runtime_status'

/** Need estrutural — Dashboard. */
export type DashboardConsumerNeed = {
  intent: string
  scope: ConsumerScope
  /** Capacidades agregadas. Omitido = conjunto completo. */
  capabilities?: readonly DashboardCapability[]
}

/** DTO público — missão estrutural (sem regra pedagógica). */
export type DashboardMissionDto = {
  empty: boolean
  label: string | null
}

/** DTO público — item de recomendação de consumo (sem RecommendationItem interno). */
export type DashboardRecommendationDto = {
  recommendation_type: string
  recommendation_reason: string
  confidence: string
  empty: boolean
}

/** DTO público — prioridade agregada. */
export type DashboardPriorityDto = {
  priority_rank: number
  concept_key: string | null
  empty: boolean
}

/** DTO público — progresso estrutural. */
export type DashboardProgressDto = {
  empty: boolean
}

/** DTO público — revisão pendente estrutural. */
export type DashboardPendingReviewDto = {
  empty: boolean
  review_key: string | null
}

/** DTO público — indicadores de estudo estruturais. */
export type DashboardIndicatorsDto = {
  empty: boolean
}

/** DTO público — sumário estrutural. */
export type DashboardSummaryDto = {
  summary_id: string | null
  empty: boolean
  citation_anchor_count: number
}

/** DTO público — status de runtime visível ao consumidor. */
export type DashboardRuntimeStatusDto = {
  knowledge_services: boolean
  recommendation_runtime: boolean
  derived_runtime: boolean
  retrieval_runtime: boolean
  public_door: string
  phase: string
  status: string
}

/** View agregadora — Dashboard (somente DTOs públicos). */
export type DashboardConsumerView = {
  mission: DashboardMissionDto
  recommendations: readonly DashboardRecommendationDto[]
  priorities: readonly DashboardPriorityDto[]
  progress: DashboardProgressDto
  pending_reviews: readonly DashboardPendingReviewDto[]
  indicators: DashboardIndicatorsDto
  summary: DashboardSummaryDto
  runtime_status: DashboardRuntimeStatusDto
  metadata: {
    wired: true
    learning_engine: true
    knowledge_services: true
    consumer: 'dashboard'
    capabilities: readonly DashboardCapability[]
  }
}

/** Capacidades agregadas que a Study Session pode solicitar (intenções de consumo). */
export type StudySessionCapability =
  | 'mission'
  | 'assembled_context'
  | 'recommendations'
  | 'summary'
  | 'review'
  | 'evidence'
  | 'graph'
  | 'runtime_status'
  | 'guided_study'

/** Need estrutural — Study Session. */
export type StudySessionNeed = {
  intent: string
  scope: ConsumerScope
  session_id: string | null
  /** Capacidades agregadas. Omitido = conjunto completo (modo standard). */
  capabilities?: readonly StudySessionCapability[]
  /**
   * Modo operacional. `guided` = Guided Study (capability interna da Session;
   * G-CI-06 — sem consumer/runtime independente).
   */
  mode?: 'standard' | 'guided'
}

/** DTO público — missão estrutural da sessão. */
export type StudySessionMissionDto = {
  empty: boolean
  label: string | null
  session_id: string | null
}

/** DTO público — contexto montado (sem AssembledContext/SearchResult internos). */
export type StudySessionAssembledContextDto = {
  empty: boolean
  document_count: number
  chunk_count: number
  citation_count: number
  consumer_profile: string | null
}

/** DTO público — item de recomendação de consumo. */
export type StudySessionRecommendationDto = {
  recommendation_type: string
  recommendation_reason: string
  confidence: string
  empty: boolean
}

/** DTO público — sumário estrutural. */
export type StudySessionSummaryDto = {
  summary_id: string | null
  empty: boolean
  citation_anchor_count: number
}

/** DTO público — orientação de revisão estrutural. */
export type StudySessionReviewDto = {
  empty: boolean
  review_key: string | null
  concept_key: string | null
}

/** DTO público — evidência estrutural. */
export type StudySessionEvidenceDto = {
  empty: boolean
  evidence_key: string | null
  kind: string | null
}

/** DTO público — grafo estrutural (quando disponível na API pública). */
export type StudySessionGraphDto = {
  graph_view_id: string | null
  empty: boolean
  relation_key_count: number
}

/** DTO público — status de runtime visível à sessão. */
export type StudySessionRuntimeStatusDto = {
  knowledge_services: boolean
  recommendation_runtime: boolean
  derived_runtime: boolean
  retrieval_runtime: boolean
  context_runtime: boolean
  public_door: string
  phase: string
  status: string
}

/**
 * View agregadora — Study Session (somente DTOs públicos).
 * Alias documental: StudySessionView.
 */
export type StudySessionConsumerView = {
  mission: StudySessionMissionDto
  assembled_context: StudySessionAssembledContextDto
  recommendations: readonly StudySessionRecommendationDto[]
  summary: StudySessionSummaryDto
  review: readonly StudySessionReviewDto[]
  evidence: readonly StudySessionEvidenceDto[]
  graph: StudySessionGraphDto
  runtime_status: StudySessionRuntimeStatusDto
  metadata: {
    wired: true
    learning_engine: true
    knowledge_services: true
    consumer: 'study_session'
    mode: 'standard' | 'guided'
    guided_study: boolean
    session_id: string | null
    capabilities: readonly StudySessionCapability[]
  }
}

/** Alias público — StudySessionView (PR-CI-05). */
export type StudySessionView = StudySessionConsumerView

/**
 * Need estrutural — Guided Study.
 * Capability da Study Session (G-CI-06); não constitui consumer independente.
 */
export type GuidedStudyNeed = {
  intent: string
  scope: ConsumerScope
  session_id: string | null
  /** Subconjunto de capabilities da Session. Omitido = perfil guided. */
  capabilities?: readonly StudySessionCapability[]
}

/**
 * View estrutural — Guided Study.
 * Projeção da StudySessionView com metadata de capability interna.
 */
export type GuidedStudyConsumerView = {
  mission: StudySessionMissionDto
  assembled_context: StudySessionAssembledContextDto
  recommendations: readonly StudySessionRecommendationDto[]
  summary: StudySessionSummaryDto
  review: readonly StudySessionReviewDto[]
  evidence: readonly StudySessionEvidenceDto[]
  graph: StudySessionGraphDto
  runtime_status: StudySessionRuntimeStatusDto
  metadata: {
    wired: true
    learning_engine: true
    knowledge_services: true
    consumer: 'guided_study'
    via_study_session: true
    mode: 'guided'
    session_id: string | null
    capabilities: readonly StudySessionCapability[]
  }
}

/** Capacidades agregadas que o Coach pode solicitar (intenções de consumo). */
export type CoachCapability =
  | 'recommendations'
  | 'evidence'
  | 'graph'
  | 'summary'
  | 'runtime_status'
  | 'confidence'
  | 'priority'
  | 'weakness'

/** Need estrutural — Coach. */
export type CoachNeed = {
  intent: string
  scope: ConsumerScope
  /** Capacidades agregadas. Omitido = conjunto completo. */
  capabilities?: readonly CoachCapability[]
}

/** DTO público — item de recomendação de consumo. */
export type CoachRecommendationDto = {
  recommendation_type: string
  recommendation_reason: string
  confidence: string
  empty: boolean
}

/** DTO público — evidência estrutural. */
export type CoachEvidenceDto = {
  empty: boolean
  evidence_key: string | null
  kind: string | null
}

/** DTO público — grafo estrutural. */
export type CoachGraphDto = {
  graph_view_id: string | null
  empty: boolean
  relation_key_count: number
}

/** DTO público — sumário estrutural. */
export type CoachSummaryDto = {
  summary_id: string | null
  empty: boolean
  citation_anchor_count: number
}

/** DTO público — confiança estrutural (projeção de consumo). */
export type CoachConfidenceDto = {
  empty: boolean
  confidence: string | null
  recommendation_type: string | null
}

/** DTO público — prioridade estrutural. */
export type CoachPriorityDto = {
  priority_rank: number
  concept_key: string | null
  empty: boolean
}

/** DTO público — fraqueza estrutural. */
export type CoachWeaknessDto = {
  empty: boolean
  weakness_key: string | null
  concept_key: string | null
}

/** DTO público — status de runtime visível ao Coach. */
export type CoachRuntimeStatusDto = {
  knowledge_services: boolean
  recommendation_runtime: boolean
  derived_runtime: boolean
  retrieval_runtime: boolean
  public_door: string
  phase: string
  status: string
}

/**
 * View agregadora — Coach (somente DTOs públicos).
 * Alias documental: CoachView.
 */
export type CoachConsumerView = {
  recommendations: readonly CoachRecommendationDto[]
  evidence: readonly CoachEvidenceDto[]
  graph: CoachGraphDto
  summary: CoachSummaryDto
  confidence: readonly CoachConfidenceDto[]
  priority: readonly CoachPriorityDto[]
  weakness: readonly CoachWeaknessDto[]
  runtime_status: CoachRuntimeStatusDto
  metadata: {
    wired: true
    learning_engine: true
    knowledge_services: true
    consumer: 'coach'
    capabilities: readonly CoachCapability[]
  }
}

/** Alias público — CoachView (PR-CI-06). */
export type CoachView = CoachConsumerView

/** Capacidades agregadas que o Review pode solicitar (intenções de consumo). */
export type ReviewCapability =
  | 'review_guidance'
  | 'confidence'
  | 'recommendations'
  | 'evidence'
  | 'summary'
  | 'runtime_status'

/** Need estrutural — Review. */
export type ReviewNeed = {
  intent: string
  scope: ConsumerScope
  /** Capacidades agregadas. Omitido = conjunto completo. */
  capabilities?: readonly ReviewCapability[]
}

/** DTO público — orientação de revisão (review guidance). */
export type ReviewGuidanceDto = {
  empty: boolean
  review_key: string | null
  guidance: string | null
  recommendation_type: string | null
}

/** DTO público — confiança estrutural (projeção de consumo). */
export type ReviewConfidenceDto = {
  empty: boolean
  confidence: string | null
  recommendation_type: string | null
}

/** DTO público — item de recomendação de consumo. */
export type ReviewRecommendationDto = {
  recommendation_type: string
  recommendation_reason: string
  confidence: string
  empty: boolean
}

/** DTO público — evidência estrutural. */
export type ReviewEvidenceDto = {
  empty: boolean
  evidence_key: string | null
  kind: string | null
}

/** DTO público — sumário estrutural. */
export type ReviewSummaryDto = {
  summary_id: string | null
  empty: boolean
  citation_anchor_count: number
}

/** DTO público — status de runtime visível ao Review. */
export type ReviewRuntimeStatusDto = {
  knowledge_services: boolean
  recommendation_runtime: boolean
  derived_runtime: boolean
  retrieval_runtime: boolean
  public_door: string
  phase: string
  status: string
}

/**
 * View agregadora — Review (somente DTOs públicos).
 * Alias documental: ReviewView.
 */
export type ReviewConsumerView = {
  review: readonly ReviewGuidanceDto[]
  confidence: readonly ReviewConfidenceDto[]
  recommendations: readonly ReviewRecommendationDto[]
  evidence: readonly ReviewEvidenceDto[]
  summary: ReviewSummaryDto
  runtime_status: ReviewRuntimeStatusDto
  metadata: {
    wired: true
    learning_engine: true
    knowledge_services: true
    consumer: 'review'
    capabilities: readonly ReviewCapability[]
  }
}

/** Alias público — ReviewView (PR-CI-07). */
export type ReviewView = ReviewConsumerView

/** Capacidades agregadas que o Practice pode solicitar (intenções de consumo). */
export type PracticeCapability =
  | 'recommendations'
  | 'weakness'
  | 'priority'
  | 'evidence'
  | 'summary'
  | 'runtime_status'

/** Need estrutural — Practice. */
export type PracticeNeed = {
  intent: string
  scope: ConsumerScope
  /** Capacidades agregadas. Omitido = conjunto completo. */
  capabilities?: readonly PracticeCapability[]
}

/** DTO público — item de recomendação de consumo. */
export type PracticeRecommendationDto = {
  recommendation_type: string
  recommendation_reason: string
  confidence: string
  empty: boolean
}

/** DTO público — fraqueza estrutural. */
export type PracticeWeaknessDto = {
  empty: boolean
  weakness_key: string | null
  concept_key: string | null
}

/** DTO público — prioridade estrutural. */
export type PracticePriorityDto = {
  priority_rank: number
  concept_key: string | null
  empty: boolean
}

/** DTO público — evidência estrutural. */
export type PracticeEvidenceDto = {
  empty: boolean
  evidence_key: string | null
  kind: string | null
}

/** DTO público — sumário estrutural. */
export type PracticeSummaryDto = {
  summary_id: string | null
  empty: boolean
  citation_anchor_count: number
}

/** DTO público — status de runtime visível ao Practice. */
export type PracticeRuntimeStatusDto = {
  knowledge_services: boolean
  recommendation_runtime: boolean
  derived_runtime: boolean
  retrieval_runtime: boolean
  public_door: string
  phase: string
  status: string
}

/**
 * View agregadora — Practice (somente DTOs públicos).
 * Alias documental: PracticeView.
 */
export type PracticeConsumerView = {
  recommendations: readonly PracticeRecommendationDto[]
  weakness: readonly PracticeWeaknessDto[]
  priority: readonly PracticePriorityDto[]
  evidence: readonly PracticeEvidenceDto[]
  summary: PracticeSummaryDto
  runtime_status: PracticeRuntimeStatusDto
  metadata: {
    wired: true
    learning_engine: true
    knowledge_services: true
    consumer: 'practice'
    capabilities: readonly PracticeCapability[]
  }
}

/** Alias público — PracticeView (PR-CI-08). */
export type PracticeView = PracticeConsumerView

/** Capacidades agregadas que o Mentor AI pode solicitar (intenções de consumo). */
export type MentorCapability =
  | 'assembled_context'
  | 'recommendations'
  | 'evidence'
  | 'graph'
  | 'summary'
  | 'runtime_status'
  | 'confidence'
  | 'priority'
  | 'weakness'
  | 'review'

/** Need estrutural — Mentor AI. */
export type MentorNeed = {
  intent: string
  scope: ConsumerScope
  /** Capacidades agregadas. Omitido = conjunto completo. */
  capabilities?: readonly MentorCapability[]
}

/** DTO público — contexto montado (sem AssembledContext interno). */
export type MentorAssembledContextDto = {
  empty: boolean
  document_count: number
  chunk_count: number
  citation_count: number
  consumer_profile: string | null
}

/** DTO público — item de recomendação de consumo. */
export type MentorRecommendationDto = {
  recommendation_type: string
  recommendation_reason: string
  confidence: string
  empty: boolean
}

/** DTO público — evidência estrutural. */
export type MentorEvidenceDto = {
  empty: boolean
  evidence_key: string | null
  kind: string | null
}

/** DTO público — grafo estrutural. */
export type MentorGraphDto = {
  graph_view_id: string | null
  empty: boolean
  relation_key_count: number
}

/** DTO público — sumário estrutural. */
export type MentorSummaryDto = {
  summary_id: string | null
  empty: boolean
  citation_anchor_count: number
}

/** DTO público — confiança estrutural (projeção de consumo). */
export type MentorConfidenceDto = {
  empty: boolean
  confidence: string | null
  recommendation_type: string | null
}

/** DTO público — prioridade estrutural. */
export type MentorPriorityDto = {
  priority_rank: number
  concept_key: string | null
  empty: boolean
}

/** DTO público — fraqueza estrutural. */
export type MentorWeaknessDto = {
  empty: boolean
  weakness_key: string | null
  concept_key: string | null
}

/** DTO público — orientação de revisão (review guidance). */
export type MentorReviewDto = {
  empty: boolean
  review_key: string | null
  guidance: string | null
  recommendation_type: string | null
}

/** DTO público — status de runtime visível ao Mentor AI. */
export type MentorRuntimeStatusDto = {
  knowledge_services: boolean
  recommendation_runtime: boolean
  derived_runtime: boolean
  retrieval_runtime: boolean
  /** Context Assembly é superfície pública KS junto com Retrieval. */
  context_runtime: boolean
  public_door: string
  phase: string
  status: string
}

/**
 * View agregadora — Mentor AI (somente DTOs públicos).
 * Alias documental: MentorView.
 */
export type MentorConsumerView = {
  assembled_context: MentorAssembledContextDto
  recommendations: readonly MentorRecommendationDto[]
  evidence: readonly MentorEvidenceDto[]
  graph: MentorGraphDto
  summary: MentorSummaryDto
  confidence: readonly MentorConfidenceDto[]
  priority: readonly MentorPriorityDto[]
  weakness: readonly MentorWeaknessDto[]
  review: readonly MentorReviewDto[]
  runtime_status: MentorRuntimeStatusDto
  metadata: {
    wired: true
    learning_engine: true
    knowledge_services: true
    consumer: 'mentor'
    capabilities: readonly MentorCapability[]
  }
}

/** Alias público — MentorView (PR-CI-09). */
export type MentorView = MentorConsumerView
