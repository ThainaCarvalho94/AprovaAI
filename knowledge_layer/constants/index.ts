/**
 * knowledge_layer/constants — constantes internas do runtime.
 *
 * PR-KL-02: mapa de schemas/estruturas físicas (KL-03.3).
 * PR-SR-02: mapa kl_search (derivados de recuperação).
 * PR-INT-02: mapa kl_intelligence (org. + derivados).
 */

export {
  KL_CANONICAL_DOMAIN_ENTITIES,
  KL_CORE_STRUCTURES,
  KL_DEFERRED_SCHEMAS,
  KL_DERIVED_STRUCTURES,
  KL_FORBIDDEN_SCHEMAS,
  KL_FOUNDATION_SCHEMAS,
  KL_INTELLIGENCE_DERIVED_STRUCTURES,
  KL_INTELLIGENCE_FORBIDDEN_STRUCTURES,
  KL_INTELLIGENCE_ORG_STRUCTURES,
  KL_INTELLIGENCE_SCHEMAS,
  KL_INTELLIGENCE_STRUCTURES,
  KL_PROCESSING_STRUCTURES,
  KL_SEARCH_SCHEMAS,
  KL_SEARCH_STRUCTURES,
} from './schemas'
export type {
  KlCoreStructure,
  KlFoundationSchema,
  KlIntelligenceDerivedStructure,
  KlIntelligenceOrgStructure,
  KlIntelligenceSchema,
  KlIntelligenceStructure,
  KlProcessingStructure,
  KlSearchSchema,
  KlSearchStructure,
} from './schemas'

export const KL_CONSTANTS = {
  area: 'constants',
  phase: 'PR-INT-02',
  status: 'intelligence-persistence',
} as const
