# PR-INT-08 — Derived Intelligence Lifecycle (Summary · Graph View)

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-03 |
| **PR** | PR-INT-08 |
| **Alias** | Derived Intelligence Lifecycle |
| **Sprint** | Sprint 3 — Knowledge Intelligence |
| **Tipo** | Intelligence Derived Artifacts Runtime |
| **Status** | Implementado |
| **Depende de** | PR-INT-03 · PR-INT-07 · AV-INT-01 |
| **Próximo** | PR-INT-09 — Knowledge Services Extension |
| **Arquitetura** | [`../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md`](../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md) (KL-INT-01) · [`../../knowledge_layer/processing/DERIVED_ARTIFACT_ARCHITECTURE.md`](../../knowledge_layer/processing/DERIVED_ARTIFACT_ARCHITECTURE.md) (KL-04.3) |

---

## Objetivo

Implementar o runtime responsável por gerar e manter os derivados organizacionais do Intelligence: **Summary** e **Graph View**.

Derivados são regeneráveis, append-only por projeção, sem autoridade canônica.  
Não representam verdade. Não alteram Foundation, Search, Recommendation ou Outcomes.

---

## Escopo

1. `DerivedIntelligenceService` (`buildSummary` · `buildGraphView` · `activate` · `obsolete` · `rebuild`)
2. `KlSummaryView` / `KlGraphView` + needs discriminados
3. Contrato `DerivedStrategyProvider` (estrutural — sem IA)
4. Adapter in-memory `DerivedRepositoryPort` (activateExclusive por projeção)
5. Wiring em `createIntelligenceRuntime`
6. AT-INT-07 + inclusão em `test:kl`

## Fora de escopo / O que NÃO muda

- IA / LLM / prompts / texto sintético
- Learning Engine / Mentor AI
- Persistência de Outcomes
- Extensão da API pública `@/knowledge_layer` (PR-INT-09)
- Search Runtime / Foundation Runtime
- Recommendation Runtime (intocado)
- Mutação de `kl_core` / `kl_search`
- Consumo direto de Assembled Context / Search Runtime

---

## 1. Lifecycle dos derivados

```
KlInterpretationView (+ KlRecommendationView opcional)
        │
        ├─► buildSummary()      → KlSummaryView (pending, built)
        │         │
        │         └─► activate({ kind: 'summary', id })
        │                   → active (obsoleta active anterior da projeção)
        │
        └─► buildGraphView()    → KlGraphView (pending, built)
                  │
                  └─► activate({ kind: 'graph_view', id })
                            → active (obsoleta active anterior da projeção)

obsolete({ kind, id })  → status obsolete (histórico preservado)
rebuild({ kind, … })    → build → activate (append-only; anterior → obsolete)
```

| Regra | Contrato |
|-------|----------|
| Projeção | `(workspace_id, scope, generation)` |
| Um ativo | No máximo um `active` por projeção e kind |
| Append-only | Rebuild cria nova linha; nunca muta payload canônico |
| Descarte | `obsolete` ≠ delete Subject/Topic/Concept/Relation / kl_core |
| Falha | Não invalida Version `ready` nem Publication |

---

## 2. Services

| Service | Métodos | Responsabilidade |
|---------|---------|------------------|
| `DerivedIntelligenceService` | `buildSummary` · `buildGraphView` · `activate` · `obsolete` · `rebuild` | Lifecycle Summary / Graph View |
| Alias | `IntelligenceDerivedService` (KL-INT-01 §7.5) | Mesma factory |

Entrada exclusiva: `KlInterpretationView` · `KlRecommendationView` (opcional).  
Não executa Recommendation, Signals, Search, Assembled Context.

---

## 3. Providers

| Provider | Kind | IA |
|----------|------|----|
| `DerivedStrategyProvider` | `structural` | Não |
| `createStructuralDerivedStrategy()` | identidade / extensão | Não |

Hooks opcionais `buildSummary?` / `buildGraphView?`.  
Default determinístico vive no service (âncoras de citation/chunk · relation_keys).

---

## 4. Estruturas Summary e Graph View

| Estrutura | Persistência | View runtime | Conteúdo nesta PR |
|-----------|--------------|--------------|-------------------|
| **Summary** | `kl_intelligence.summary` | `KlSummaryView` | identidade · status · `citation_anchor_ids` · metadata (sem texto sintético) |
| **Graph View** | `kl_intelligence.graph_view` | `KlGraphView` | identidade · status · `relation_keys` em metadata (sem payload bruto / Asset) |

DDL físico já materializado em PR-INT-02 — esta PR não adiciona migration.

---

## 5. Testes adicionados

| ID | Nome | Suite |
|----|------|-------|
| AT-INT-07 | Derived lifecycle · append-only · um ativo · rebuild · isolamento | `test:kl-intelligence-derived` |
| AT-INT-00…06 | Boundary / Persistence / Org / Interpretation / Signals / Recommendation | suites existentes (fase PR-INT-08) |

---

## 6. Conformidade com AV-INT-01

| Observação / regra | Status |
|--------------------|--------|
| G-INT-01 runtime sob `intelligence/**` | ✅ |
| G-INT-02 sem LE/Mentor | ✅ |
| Intelligence Derived em `kl_intelligence` (não `kl_core`/`kl_search`) | ✅ |
| INT-16 — descarte Summary/Graph ≠ delete canônico/org | ✅ |
| LLM-01 — summarization real fora do core (stub estrutural) | ✅ |
| Outcomes / Signals / Recommendation sem tabela | ✅ |
| Sem Locate/Select a partir de Derived | ✅ |
| Search/Foundation/Recommendation intocados | ✅ |
| Sem IA nesta PR | ✅ |

---

## 7. Readiness para PR-INT-09

Derived Intelligence Lifecycle + AT-INT-07 verdes autorizam **PR-INT-09 — Knowledge Services Extension** (thin ports públicos `intelligence` / `recommendation`), sem alterar Foundation, Search ou a semântica interna dos derivados.

---

## Critérios de aceite

- [x] `DerivedIntelligenceService` implementado
- [x] Summary implementado
- [x] Graph View implementado
- [x] Lifecycle completo (`build` · `activate` · `obsolete` · `rebuild`)
- [x] Foundation preservada
- [x] Search preservado
- [x] Suíte `test:kl` verde (AT-INT-07 incluso)

---

## Artefatos

| Artefato | Caminho |
|----------|---------|
| DerivedIntelligenceService | `knowledge_layer/intelligence/services/derived-intelligence.service.ts` |
| DerivedIntelligenceServicePort | `knowledge_layer/intelligence/ports/derived.port.ts` |
| DerivedStrategyProvider | `knowledge_layer/intelligence/internal/derived-strategy.provider.ts` |
| DerivedRepositoryPort | `knowledge_layer/intelligence/internal/derived-repository.port.ts` |
| KlSummaryView / KlGraphView | `knowledge_layer/intelligence/ports/public-types.ts` |
| Factory | `knowledge_layer/intelligence/factories/create-intelligence-runtime.ts` |
| Runtime meta | `knowledge_layer/intelligence/runtime-meta.ts` |
| Teste | `npm run test:kl-intelligence-derived` |

---

*Mentor Concursos — Knowledge Layer · PR-INT-08 · Sprint 3*
