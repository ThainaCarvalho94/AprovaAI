# PR-INT-01 — Intelligence Boundary & Module Skeleton

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-03 |
| **PR** | PR-INT-01 |
| **Sprint** | Sprint 3 — Knowledge Intelligence |
| **Tipo** | Proteção arquitetural (sem mudança de comportamento de produto) |
| **Status** | Implementado |
| **Depende de** | AV-INT-01 (PASS WITH OBSERVATIONS) |
| **Próximo** | PR-INT-02 *(implementado)* |
| **Arquitetura** | [`../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md`](../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md) (KL-INT-01) |

---

## Objetivo

Criar a cerca arquitetural do bounded context **Knowledge Intelligence** e o skeleton do módulo — equivalente a PR-KL-01 (Foundation) e PR-SR-01 (Search).

Esta PR **não** implementa interpretação, recommendation, ranking, IA, persistência nem integração com Learning Engine / Mentor AI.

---

## Escopo

1. Pacote runtime sob `knowledge_layer/intelligence/**`
2. Runtime metadata `intelligence-runtime-skeleton` (`KNOWLEDGE_INTELLIGENCE_RUNTIME`)
3. Ports públicos internos (contratos tipados)
4. Services placeholders (`NOT_WIRED`)
5. Factory `createIntelligenceRuntime()` (composição-only)
6. DTOs estruturais
7. AT-INT-00 + `test:kl-intelligence-boundary` na suite `test:kl`
8. Docs: este arquivo · Epic Plan · README

## Fora de escopo / O que NÃO muda

- Nenhuma migration / DDL `kl_intelligence`
- Nenhum algoritmo de inteligência / ranking / recommendation
- Nenhuma IA / LLM / prompt
- Nenhum wiring com Search Runtime (Assembled Context = PR-INT-04)
- Nenhum wiring com Learning Engine / Mentor AI
- Barrel público `@/knowledge_layer` **não** exporta Intelligence
- Foundation Runtime e Search Runtime permanecem intocados

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Bounded context | `knowledge_layer/intelligence/` |
| Runtime meta | `runtime-meta.ts` · `KNOWLEDGE_INTELLIGENCE_RUNTIME` |
| Ports | `Intelligence` · `Recommendation` · `Signals` · `Ranking` · `Evidence` · `Confidence` · `Priority` · `Weakness` · `Review` |
| Services | Placeholders `NOT_WIRED` (9 services) |
| Factory | `createIntelligenceRuntime()` |
| DTOs | `KlInterpretation*` · `KlRecommendation*` · `KlSignalView` · `KlEvidenceView` · `KlConfidenceView` · `KlPriorityView` · `KlWeaknessView` · `KlReviewView` |
| Internal | Reservado (`KL_INTELLIGENCE_INTERNAL`) |
| Teste | `npm run test:kl-intelligence-boundary` (AT-INT-00) |
| Suite | `test:kl` inclui AT-INT-00 |
| Docs | Este arquivo · Epic Plan · README |

---

## Runtime Metadata

```ts
KNOWLEDGE_INTELLIGENCE_RUNTIME = {
  status: 'intelligence-runtime-skeleton',
  phase: 'PR-INT-01',
  wired: false,
  foundation: 'foundation-runtime-complete',
  search: 'search-runtime-complete',
  // …
}
```

---

## Dependency Direction

```
Consumers
    ↓
Knowledge Services
    ↓
Knowledge Intelligence   ← este módulo (skeleton)
    ↓
Search Runtime           ← intocado
    ↓
Foundation Runtime       ← intocado
```

Intelligence **não** importa: `learning_engine`, mentor, `kl_core`, `kl_processing`, `search/**` (repos/providers/internals), consumers.

---

## Critérios de aceite

- [x] Módulo Intelligence criado
- [x] Namespace isolado
- [x] Ports públicos internos
- [x] Services placeholders (`NOT_WIRED`)
- [x] Runtime metadata `intelligence-runtime-skeleton`
- [x] Nenhum algoritmo / persistência / IA
- [x] Nenhuma integração Search / LE / Mentor
- [x] Barrel público sem leak de Intelligence
- [x] Foundation + Search preservados
- [x] Suíte `test:kl` verde (AT-INT-00 incluso)

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-INT-00 | Intelligence Boundary | `test:kl-intelligence-boundary` |

---

## Conformidade AV-INT-01

| Observação / regra | Status |
|--------------------|--------|
| G-INT-01 Runtime sob `intelligence/**` | ✅ |
| G-INT-02 Sem LE/Mentor wiring | ✅ |
| Boundary; zero import LE/Mentor | ✅ |
| Search/Foundation intocados | ✅ |
| Zero DDL nesta PR | ✅ |
| Porta única `@/knowledge_layer` (sem export INT) | ✅ |

---

## Readiness para PR-INT-02

Skeleton + AT-INT-00 verdes autorizam **PR-INT-02 — Physical Persistence `kl_intelligence`** (migration/org. facts; sem interpretação).

---

*Mentor Concursos — Knowledge Layer · PR-INT-01 · Sprint 3*
