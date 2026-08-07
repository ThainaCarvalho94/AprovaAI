import nextVitals from 'eslint-config-next/core-web-vitals'

/**
 * LE-11 — fronteira do Learning Engine: só `@/learning_engine` fora do módulo.
 * LE-12 / PR-S2-01 — freeze de fronteira: Applications não importam
 * repositories pedagógicos, dashboard.service (removido), recommendation.service
 * nem Supabase pedagógico.
 *
 * Grandfather restante: BP-16 (Subjects), BP-17 (Auth).
 * BP-01/BP-02 eliminados em PR-S2-03; BP-03/BP-04 em PR-S2-02;
 * BP-06 eliminado em PR-S2-04; BP-05/BP-20 eliminados em PR-S2-05;
 * BP-10/BP-11 eliminados em PR-S2-06 (ports internos);
 * BP-09 eliminado em PR-S2-07 (Statistics Runtime via LE).
 *
 * PR-KL-01 — Boundary Freeze Knowledge Layer: fora de knowledge_layer/**
 * importe apenas de `@/knowledge_layer`. KL não importa `@/learning_engine`.
 * PR-USER-02 — exceção: `knowledge_layer/product_flow/**` (composição) pode
 * importar os barrels públicos `@/knowledge_layer` e `@/learning_engine`.
 */

function restrictedImports(paths, patterns) {
  return ['error', { paths, patterns }]
}

const le11Paths = [
  {
    name: '@/learning_engine/utils',
    message:
      'API interna. Importe apenas de @/learning_engine (Mentor/Session/Contexts/Service).',
  },
  {
    name: '@/learning_engine/repositories',
    message:
      'API interna. Importe apenas de @/learning_engine (learningEngineService).',
  },
  {
    name: '@/learning_engine/constants',
    message: 'API interna. Importe apenas de @/learning_engine.',
  },
  {
    name: '@/learning_engine/internal',
    message: 'API interna. Importe apenas de @/learning_engine.',
  },
  {
    name: '@/learning_engine/services',
    message: 'Use learningEngineService via @/learning_engine.',
  },
  {
    name: '@/learning_engine/factories',
    message:
      'PR-CI-03: use createLearningEngine via @/learning_engine (barrel).',
  },
  {
    name: '@/learning_engine/hooks',
    message: 'Use os hooks públicos via @/learning_engine.',
  },
  {
    name: '@/learning_engine/types',
    message: 'Importe tipos públicos via @/learning_engine.',
  },
  {
    name: '@/learning_engine/types/public',
    message: 'Importe tipos públicos via @/learning_engine.',
  },
]

const le11Patterns = [
  {
    group: [
      '@/learning_engine/utils/*',
      '@/learning_engine/repositories/*',
      '@/learning_engine/constants/*',
      '@/learning_engine/internal/*',
      '@/learning_engine/services/*',
      '@/learning_engine/factories/*',
      '@/learning_engine/hooks/*',
      '@/learning_engine/types/*',
    ],
    message:
      'LE-11: módulos externos devem importar apenas de @/learning_engine.',
  },
]

/** Pedagógico — proibido fora das camadas donas (services/repositories/LE/Platform). */
const le12PedagogicalPaths = [
  {
    name: '@/repositories/intelligence.repository',
    message:
      'LE-12: intelligenceRepository é interno ao Learning Engine. Use @/learning_engine.',
  },
  {
    name: '@/repositories/guided-session.repository',
    message:
      'LE-12: guidedSessionRepository não é API de Applications. Use @/learning_engine (Session Slice) ou Platform Session Reset.',
  },
  {
    name: '@/repositories/study.repository',
    message:
      'LE-12: study.repository não é API de Applications. Use learningEngineService / Session Slice.',
  },
  {
    name: '@/services/guided-session.service',
    message:
      'LE-12 / PR-S2-03: guidedSessionService é adapter interno do Learning Engine. Use useSessionSlice via @/learning_engine.',
  },
  {
    name: '@/services/dashboard.service',
    message:
      'LE-12 / PR-S2-05: dashboard.service foi removido. Use useMentorSlice / useReviewContext via @/learning_engine.',
  },
  {
    name: '@/services/statistics.service',
    message:
      'LE-12 / PR-S2-07: statistics.service foi removido. Use useStatisticsSummary / useWeekHours / useAccuracyBySubject via @/learning_engine.',
  },
  {
    name: '@/services/recommendation.service',
    message:
      'LE-12: recommendation.service não existe e não deve ser criado. Recomendações vêm exclusivamente de @/learning_engine.',
  },
  {
    name: '@/services',
    importNames: ['dashboardService'],
    message:
      'LE-12 / PR-S2-05: dashboardService foi removido. Use useMentorSlice / useReviewContext via @/learning_engine.',
  },
  {
    name: '@/services',
    importNames: ['statisticsService'],
    message:
      'LE-12 / PR-S2-07: statisticsService foi removido. Use useStatisticsSummary / useWeekHours / useAccuracyBySubject via @/learning_engine.',
  },
  {
    name: '@/services',
    importNames: ['guidedSessionService'],
    message:
      'LE-12 / PR-S2-03: guidedSessionService é adapter interno do Learning Engine. Use useSessionSlice via @/learning_engine.',
  },
]

const le12PedagogicalPatterns = [
  {
    group: [
      '@/repositories/intelligence.repository*',
      '@/repositories/guided-session.repository*',
      '@/repositories/study.repository*',
      '@/services/guided-session.service*',
      '@/services/dashboard.service*',
      '@/services/statistics.service*',
      '@/services/recommendation.service*',
      '**/recommendation.service',
      '**/recommendation.service.*',
    ],
    message:
      'LE-12: import pedagógico proibido. Use apenas a API pública @/learning_engine.',
  },
]

/** Applications — sem repositories/**, sem Supabase pedagógico, sem LE interno. */
const le12AppPaths = [
  ...le11Paths,
  ...le12PedagogicalPaths,
  {
    name: '@/repositories',
    message:
      'LE-12: Applications não importam @/repositories. Use services de domínio ou @/learning_engine.',
  },
  {
    name: '@/lib/supabase/client',
    message:
      'LE-12: Supabase pedagógico proibido em Applications. Auth usa createClient; métricas/recs/sessão via @/learning_engine.',
  },
  {
    name: '@/lib/supabase/server',
    message:
      'LE-12: Supabase pedagógico proibido em Applications. Use @/learning_engine ou services de domínio.',
  },
]

const le12AppPatterns = [
  ...le11Patterns,
  ...le12PedagogicalPatterns,
  {
    group: ['@/repositories/*', '@/repositories/**'],
    message:
      'LE-12: Applications não importam repositories/**. Use @/learning_engine ou a camada de services.',
  },
]

/** PR-S2-02 — Subjects não importa studyService (active session via LE). */
const le12SubjectsNoStudyServicePaths = [
  {
    name: '@/services/study.service',
    message:
      'LE-12 / PR-S2-02: Subjects não usa studyService. Use learningEngineService.getActiveSession / useActiveLearningSession via @/learning_engine.',
  },
  {
    name: '@/services',
    importNames: ['studyService'],
    message:
      'LE-12 / PR-S2-02: Subjects não usa studyService. Use learningEngineService.getActiveSession / useActiveLearningSession via @/learning_engine.',
  },
]

/** Grandfather BP-16 — Subjects Ownership (fora do runtime pedagógico LE). */
const le12GrandfatherSubjectsPaths = [
  ...le12AppPaths,
  ...le12SubjectsNoStudyServicePaths,
]
const le12GrandfatherSubjectsPatterns = [
  ...le11Patterns,
  ...le12PedagogicalPatterns,
  {
    group: [
      '@/repositories/*',
      '@/repositories/**',
      '!@/repositories/subjects.repository',
      '!@/repositories/subjects.repository.*',
    ],
    message:
      'LE-12: Applications não importam repositories/** (exceto Subjects Ownership — subjects.repository).',
  },
]

/** Grandfather BP-17 — Auth ownership (Supabase Auth, não pedagógico). */
const le12GrandfatherAuthPaths = le12AppPaths.filter(
  (p) =>
    p.name !== '@/lib/supabase/client' && p.name !== '@/lib/supabase/server',
)
const le12GrandfatherAuthPatterns = le12AppPatterns

/**
 * PR-KL-01 / PR-KL-07 — Boundary Freeze + Public Surface Enforcement.
 * Fora de knowledge_layer/** a única superfície permitida é `@/knowledge_layer`.
 * AT-09: bloquear core/internal/processing/repositories/domain/persistence e
 * caminhos defensivos (aggregates/entities/storage) + docs runtime-adjacentes.
 */
const klInternalSegments = [
  'internal',
  'repositories',
  'core',
  'processing',
  'services',
  'ports',
  'factories',
  'types',
  'constants',
  'utils',
  'tests',
  'domain',
  'persistence',
  'architecture',
  'search',
  'intelligence',
  'acquisition',
  'product_publication',
  'product_flow',
  'integration',
  'reviews',
  'aggregates',
  'entities',
  'storage',
]

const kl01Paths = klInternalSegments.map((segment) => ({
  name: `@/knowledge_layer/${segment}`,
  message:
    'PR-KL-01 / PR-KL-07 (AT-09): API interna. Importe apenas de @/knowledge_layer.',
}))

const kl01Patterns = [
  {
    group: klInternalSegments.map(
      (segment) => `@/knowledge_layer/${segment}/*`,
    ),
    message:
      'PR-KL-01 / PR-KL-07 (AT-09): importe apenas de @/knowledge_layer.',
  },
]

/** PR-KL-01 — Knowledge Layer não conhece Learning Engine (KL ↛ LE). */
const klNoLePaths = [
  {
    name: '@/learning_engine',
    message:
      'PR-KL-01: Knowledge Layer não conhece Learning Engine (KL ↛ LE).',
  },
]

const klNoLePatterns = [
  {
    group: ['@/learning_engine/*', '@/learning_engine/**'],
    message:
      'PR-KL-01: Knowledge Layer não importa @/learning_engine (KL ↛ LE).',
  },
]

const eslintConfig = [
  ...nextVitals,
  {
    ignores: ['.next/**', 'node_modules/**', 'supabase/**'],
  },

  // LE-11 + freeze pedagógico + KL Boundary Freeze (camadas externas)
  {
    rules: {
      'no-restricted-imports': restrictedImports(
        [...le11Paths, ...le12PedagogicalPaths, ...kl01Paths],
        [...le11Patterns, ...le12PedagogicalPatterns, ...kl01Patterns],
      ),
    },
  },

  // Camadas donas podem importar repositories pedagógicos / services de infraestrutura
  {
    files: [
      'services/**/*.{js,jsx,ts,tsx}',
      'repositories/**/*.{js,jsx,ts,tsx}',
      'platform/session/**/*.{js,jsx,ts,tsx}',
    ],
    rules: {
      'no-restricted-imports': restrictedImports(
        [...le11Paths, ...kl01Paths],
        [...le11Patterns, ...kl01Patterns],
      ),
    },
  },

  // Applications — freeze completo (PR-S2-01) + KL Boundary Freeze (PR-KL-01)
  {
    files: [
      'modules/**/*.{js,jsx,ts,tsx}',
      'app/**/*.{js,jsx,ts,tsx}',
      'components/**/*.{js,jsx,ts,tsx}',
    ],
    rules: {
      'no-restricted-imports': restrictedImports(
        [...le12AppPaths, ...kl01Paths],
        [...le12AppPatterns, ...kl01Patterns],
      ),
    },
  },

  // LE-12 / PR-S2-02 — Subjects não usa studyService (active session via LE)
  {
    files: ['modules/subjects/**/*.{js,jsx,ts,tsx}'],
    rules: {
      'no-restricted-imports': restrictedImports(
        [...le12AppPaths, ...le12SubjectsNoStudyServicePaths, ...kl01Paths],
        [...le12AppPatterns, ...kl01Patterns],
      ),
    },
  },

  // Grandfather BP-16 — Subjects Ownership (Sprint 1; depois de subjects/**)
  {
    files: ['modules/subjects/hooks/use-subjects.ts'],
    rules: {
      'no-restricted-imports': restrictedImports(
        [...le12GrandfatherSubjectsPaths, ...kl01Paths],
        [...le12GrandfatherSubjectsPatterns, ...kl01Patterns],
      ),
    },
  },

  // Grandfather BP-17 — Auth (fora do LE pedagógico)
  {
    files: ['modules/auth/**/*.{js,jsx,ts,tsx}'],
    rules: {
      'no-restricted-imports': restrictedImports(
        [...le12GrandfatherAuthPaths, ...kl01Paths],
        [...le12GrandfatherAuthPatterns, ...kl01Patterns],
      ),
    },
  },

  // Dentro do Learning Engine, imports internos são permitidos —
  // exceto serviços/repos de produto (PR-S2-06: só via learning_engine/internal).
  // PR-KL-01: LE também não importa internos da Knowledge Layer.
  {
    files: ['learning_engine/**/*.{js,jsx,ts,tsx}'],
    ignores: [
      'learning_engine/internal/**/*.{js,jsx,ts,tsx}',
      'learning_engine/**/*.test.ts',
    ],
    rules: {
      'no-restricted-imports': restrictedImports(
        [
          {
            name: '@/services/study.service',
            message:
              'LE-12 / PR-S2-06: use studyPort em learning_engine/internal (BP-10).',
          },
          {
            name: '@/services/questions.service',
            message:
              'LE-12 / PR-S2-06: use questionsPort em learning_engine/internal (BP-10).',
          },
          {
            name: '@/services/flashcards.service',
            message:
              'LE-12 / PR-S2-06: use flashcardsPort em learning_engine/internal (BP-10).',
          },
          {
            name: '@/services/knowledge.service',
            message:
              'LE-12 / PR-S2-06: use knowledgePort em learning_engine/internal (BP-10).',
          },
          {
            name: '@/repositories/knowledge.repository',
            message:
              'LE-12 / PR-S2-06: use knowledgePort em learning_engine/internal (BP-10).',
          },
          {
            name: '@/repositories/intelligence.repository',
            message:
              'LE-12 / PR-S2-06: use intelligencePort em learning_engine/internal (BP-11).',
          },
          {
            name: '@/services',
            importNames: [
              'studyService',
              'questionsService',
              'flashcardsService',
              'knowledgeService',
            ],
            message:
              'LE-12 / PR-S2-06: serviços de produto só via ports em learning_engine/internal.',
          },
          {
            name: '@/repositories',
            importNames: ['knowledgeRepository', 'intelligenceRepository'],
            message:
              'LE-12 / PR-S2-06: repositories de produto só via ports em learning_engine/internal.',
          },
          ...kl01Paths,
        ],
        [
          {
            group: [
              '@/services/study.service*',
              '@/services/questions.service*',
              '@/services/flashcards.service*',
              '@/services/knowledge.service*',
              '@/repositories/knowledge.repository*',
              '@/repositories/intelligence.repository*',
            ],
            message:
              'LE-12 / PR-S2-06: dependências de produto só via learning_engine/internal/*.port.',
          },
          ...kl01Patterns,
        ],
      ),
    },
  },

  // Adapters internos e testes LE: produto OK; internos KL ainda bloqueados.
  {
    files: [
      'learning_engine/internal/**/*.{js,jsx,ts,tsx}',
      'learning_engine/**/*.test.ts',
    ],
    rules: {
      'no-restricted-imports': restrictedImports(kl01Paths, kl01Patterns),
    },
  },

  // Knowledge Layer runtime — internos OK; não importa Learning Engine (KL ↛ LE).
  {
    files: ['knowledge_layer/**/*.{js,jsx,ts,tsx}'],
    ignores: ['knowledge_layer/product_flow/**/*.{js,jsx,ts,tsx}'],
    rules: {
      'no-restricted-imports': restrictedImports(klNoLePaths, klNoLePatterns),
    },
  },

  // PR-USER-02 — Product Flow composition: só barrels públicos KS + LE.
  // Sem internals LE, sem CI direto, sem segmentos internos KL de outros BCs.
  {
    files: ['knowledge_layer/product_flow/**/*.{js,jsx,ts,tsx}'],
    rules: {
      'no-restricted-imports': restrictedImports(
        [
          ...le11Paths,
          {
            name: '@/consumer_integration',
            message:
              'PR-USER-02: Product Flow não importa Consumer Integration direto. Use @/learning_engine.',
          },
          {
            name: '@/knowledge_layer/core',
            message:
              'PR-USER-02: Product Flow só porta pública @/knowledge_layer.',
          },
          {
            name: '@/knowledge_layer/search',
            message:
              'PR-USER-02: Product Flow só porta pública @/knowledge_layer.',
          },
          {
            name: '@/knowledge_layer/intelligence',
            message:
              'PR-USER-02: Product Flow só porta pública @/knowledge_layer.',
          },
          {
            name: '@/knowledge_layer/acquisition',
            message:
              'PR-USER-02: Product Flow só porta pública @/knowledge_layer.',
          },
          {
            name: '@/knowledge_layer/product_publication',
            message:
              'PR-USER-02: Product Flow só porta pública @/knowledge_layer.',
          },
        ],
        [
          ...le11Patterns,
          {
            group: ['@/consumer_integration/*', '@/consumer_integration/**'],
            message:
              'PR-USER-02: Product Flow não importa Consumer Integration. Use @/learning_engine.',
          },
          {
            group: [
              '@/knowledge_layer/core/*',
              '@/knowledge_layer/search/*',
              '@/knowledge_layer/intelligence/*',
              '@/knowledge_layer/acquisition/*',
              '@/knowledge_layer/product_publication/*',
              '@/knowledge_layer/processing/*',
              '@/knowledge_layer/repositories/*',
              '@/knowledge_layer/internal/*',
            ],
            message:
              'PR-USER-02: Product Flow só portas públicas @/knowledge_layer e @/learning_engine.',
          },
        ],
      ),
    },
  },
]

export default eslintConfig
