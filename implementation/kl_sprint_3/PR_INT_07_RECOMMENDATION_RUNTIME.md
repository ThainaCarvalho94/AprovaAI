# PR-INT-07 — Recommendation Runtime

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-03 |
| **PR** | PR-INT-07 |
| **Alias** | Recommendation Runtime |
| **Sprint** | Sprint 3 — Knowledge Intelligence |
| **Tipo** | Recommendation Capability Runtime (REC.OUTCOME) |
| **Status** | Implementado |
| **Depende de** | PR-INT-06 · AV-INT-01 |
| **Próximo** | PR-INT-08 — Derived Intelligence Lifecycle |
| **Arquitetura** | [`../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md`](../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md) (KL-INT-01) · [`../../knowledge_layer/intelligence/KNOWLEDGE_RECOMMENDATION_CAPABILITY.md`](../../knowledge_layer/intelligence/KNOWLEDGE_RECOMMENDATION_CAPABILITY.md) (KL-06.2) |

---

## Objetivo

Implementar o Recommendation Runtime responsável por transformar um `KlSignalBundleView` em recomendações estruturadas (`KlRecommendationView`).

Recommendation **nunca** interpreta Assembled Context.  
Consome **exclusivamente** os sinais produzidos pelo Intelligence.

---

## Escopo

1. `RecommendationService` (`recommend` · `evaluateSignals` · `buildRecommendations`)
2. `KlRecommendationView` / `KlRecommendationItem` / `KlSignalEvaluation`
3. Contrato `RecommendationStrategyProvider` (sem IA)
4. Wiring em `createIntelligenceRuntime`
5. AT-INT-06 + inclusão em `test:kl`

## Fora de escopo / O que NÃO muda

- IA / LLM / prompts
- Learning Engine / Mentor AI
- Intelligence Outcomes persistidos
- Extensão da API pública `@/knowledge_layer` (PR-INT-09)
- Search Runtime / Foundation Runtime
- Derived Intelligence Lifecycle (PR-INT-08)
- Consumo direto de Assembled Context / Retrieval / Search / `kl_core` / `kl_search`
- Execução pedagógica de recomendações

---

## Fluxo da Recommendation

```
KlSignalBundleView
  │
  ├─► evaluateSignals()        → KlSignalEvaluation
  │
  └─► buildRecommendations()   → KlRecommendationItem[]
          │
          ▼
    recommend()
          │
          ▼
    KlRecommendationView
```

Regras estruturais determinísticas (sem NL):

| Tipo | Fundamento |
|------|------------|
| `prioritize` | SIG.PRIORITY |
| `address_weakness` | SIG.WEAKNESS (+ kind) |
| `reinforce` | SIG.REVIEW |
| `follow_ranking` | SIG.RANKING (rank = 1) |
| `improve_grounding` | confidence band `low` / `none` |

---

## Dependency Direction

```
Knowledge Recommendation
    ↓
KlSignalBundleView  (produto dos Signal Families A+B)
    ↓ (somente leitura estrutural)
KlInterpretationView → Assembled Context (fora deste estágio)
```

Recommendation **nunca** importa `search/**`, não lê `kl_search` / `kl_core` e não escreve Outcomes.

---

## Critérios de aceite

- [x] `RecommendationService` implementado
- [x] `KlRecommendationView` criado
- [x] Nenhuma IA
- [x] Nenhum Learning Engine
- [x] Nenhum Mentor AI
- [x] Foundation preservada
- [x] Search preservado
- [x] Suíte `test:kl` verde (AT-INT-06 incluso)

---

## Artefatos

| Artefato | Caminho |
|----------|---------|
| RecommendationService | `knowledge_layer/intelligence/services/recommendation.service.ts` |
| RecommendationServicePort | `knowledge_layer/intelligence/ports/recommendation.port.ts` |
| RecommendationStrategyProvider | `knowledge_layer/intelligence/internal/recommendation-strategy.provider.ts` |
| KlRecommendationView / Need / Item | `knowledge_layer/intelligence/ports/public-types.ts` |
| Factory | `knowledge_layer/intelligence/factories/create-intelligence-runtime.ts` |
| Runtime meta | `knowledge_layer/intelligence/runtime-meta.ts` |
| Teste | `npm run test:kl-intelligence-recommendation` |

---

## Testes

| ID | Nome | Suite |
|----|------|-------|
| AT-INT-06 | Recommendation · Signal Bundle only · determinismo · isolamento | `test:kl-intelligence-recommendation` |
| AT-INT-05 | Signals B preservados | `test:kl-intelligence-signals-b` |
| AT-INT-04 | Signals A preservados | `test:kl-intelligence-signals` |
| AT-INT-00 | Boundary Intelligence preservada | `test:kl-intelligence-boundary` |
| AT-INT-01…03 | Persistência / Org / Interpretation | suites existentes |

---

## Conformidade AV-INT-01

| Observação / regra | Status |
|--------------------|--------|
| G-INT-01 runtime sob `intelligence/**` | ✅ |
| G-INT-02 sem LE/Mentor | ✅ |
| G-INT-04 Recommendation capability dentro do BC Intelligence | ✅ |
| G-INT-06 Outcomes/Recommendations sem tabela | ✅ |
| INT-10 / R5 — Recommendation consome apenas Intelligence Outcome (Signal Bundle) | ✅ |
| INT-11/12/18 — sem LE/Mentor wiring | ✅ |
| Sem Locate/Select a partir de Recommendation | ✅ |
| Search/Foundation intocados | ✅ |
| Sem IA nesta PR | ✅ |

---

## Readiness para PR-INT-08

Recommendation Runtime + AT-INT-06 verdes autorizam **PR-INT-08 — Derived Intelligence Lifecycle** (Summary / Graph View), sem alterar Recommendation, Search ou Foundation.

---

*Mentor Concursos — Knowledge Layer · PR-INT-07 · Sprint 3*
