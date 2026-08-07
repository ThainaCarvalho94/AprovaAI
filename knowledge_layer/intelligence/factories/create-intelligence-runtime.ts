/**
 * knowledge_layer/intelligence/factories — composição do Intelligence Runtime.
 *
 * PR-INT-01: composição estrutural.
 * PR-INT-03: injeta OrganizationalKnowledgeService (repo in-memory).
 * PR-INT-04: injeta AssembledContextPort + InterpretationService.
 * PR-INT-05: injeta SignalsService + Signal Families A (Evidence/Confidence/Ranking).
 * PR-INT-06: injeta Signal Families B (Priority/Weakness/Review).
 * PR-INT-07: injeta RecommendationService (KlSignalBundleView only).
 * PR-INT-08: injeta DerivedIntelligenceService (Summary · Graph View).
 * PR-INT-11: composição preservada sob intelligence-runtime-complete.
 * Apenas compõe dependências. Sem regras de negócio. Sem SQL.
 * Applications NÃO importam este diretório — usam `@/knowledge_layer`.
 */

import {
  createInMemoryAssembledContextPort,
  createInMemoryDerivedRepository,
  createInMemoryOrganizationalRepository,
} from '../internal'
import type {
  AssembledContextPort,
  DerivedRepositoryPort,
  DerivedStrategyProvider,
  InterpretationStrategyProvider,
  OrganizationalRepositoryPort,
  RecommendationStrategyProvider,
  SignalStrategyProvider,
} from '../internal'
import type { IntelligenceRuntimeServices } from '../ports'
import {
  createConfidenceService,
  createDerivedIntelligenceService,
  createEvidenceService,
  createIntelligenceService,
  createOrganizationalKnowledgeService,
  createPriorityService,
  createRankingService,
  createRecommendationService,
  createReviewService,
  createSignalsService,
  createWeaknessService,
} from '../services'

/** Dependências opcionais — defaults in-memory (sem I/O externo). */
export type IntelligenceRuntimeDeps = {
  organizationalRepository?: OrganizationalRepositoryPort
  /** Injetável para testes determinísticos do lifecycle org. / derived. */
  createId?: () => string
  /** Port de Assembled Context (default in-memory). */
  assembledContext?: AssembledContextPort
  /** Contrato de estratégia futura de interpretação — sem IA. */
  interpretationStrategy?: InterpretationStrategyProvider
  /** Contrato de estratégia futura de sinais — sem IA. */
  signalStrategy?: SignalStrategyProvider
  /** Contrato de estratégia futura de recommendation — sem IA. */
  recommendationStrategy?: RecommendationStrategyProvider
  /** Port de derivados Summary / Graph View (default in-memory). */
  derivedRepository?: DerivedRepositoryPort
  /** Contrato de estratégia futura de derivados — sem IA. */
  derivedStrategy?: DerivedStrategyProvider
}

/**
 * Factory estrutural: compõe o bundle interno do Intelligence Runtime.
 * Organizational Knowledge wired (PR-INT-03).
 * Interpretation Core wired (PR-INT-04).
 * Signal Families A wired (PR-INT-05).
 * Signal Families B wired (PR-INT-06).
 * Recommendation Runtime wired (PR-INT-07).
 * Derived Intelligence Lifecycle wired (PR-INT-08).
 */
export function createIntelligenceRuntime(
  deps: IntelligenceRuntimeDeps = {},
): IntelligenceRuntimeServices {
  const organizationalRepository =
    deps.organizationalRepository ?? createInMemoryOrganizationalRepository()
  const assembledContext =
    deps.assembledContext ?? createInMemoryAssembledContextPort()
  const derivedRepository =
    deps.derivedRepository ?? createInMemoryDerivedRepository()
  const signals = createSignalsService({
    strategy: deps.signalStrategy,
  })

  return {
    organizational: createOrganizationalKnowledgeService({
      repository: organizationalRepository,
      createId: deps.createId,
    }),
    intelligence: createIntelligenceService({
      assembledContext,
      strategy: deps.interpretationStrategy,
    }),
    recommendation: createRecommendationService({
      strategy: deps.recommendationStrategy,
    }),
    derived: createDerivedIntelligenceService({
      repository: derivedRepository,
      strategy: deps.derivedStrategy,
      createId: deps.createId,
    }),
    signals,
    ranking: createRankingService({ signals }),
    evidence: createEvidenceService({ signals }),
    confidence: createConfidenceService({ signals }),
    priority: createPriorityService({ signals }),
    weakness: createWeaknessService({ signals }),
    review: createReviewService({ signals }),
  }
}
