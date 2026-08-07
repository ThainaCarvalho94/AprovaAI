# PR-INT-04 — Assembled Context Port & Interpretation Core

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-03 |
| **PR** | PR-INT-04 |
| **Alias** | Assembled Context Port & Interpretation Core |
| **Sprint** | Sprint 3 — Knowledge Intelligence |
| **Tipo** | Interpretation Core (Assembled Context only) |
| **Status** | Implementado |
| **Depende de** | PR-INT-01 · PR-INT-03 · AV-INT-01 |
| **Próximo** | PR-INT-05 — Signal Families ✅ |
| **Arquitetura** | [`../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md`](../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md) (KL-INT-01) |

---

## Objetivo

Implementar o Interpretation Core responsável por consumir exclusivamente um `KlAssembledContextView` e produzir uma representação interpretada do contexto.

O Interpretation Core **não** toma decisões, **não** recomenda e **não** prioriza. Ele apenas interpreta e estrutura informações para as próximas capabilities.

---

## Escopo

1. `AssembledContextPort` (+ adapter in-memory)
2. `InterpretationService` (`interpret` → `normalize` → `extractKnowledge` → `buildInterpretation`)
3. `KlInterpretationView` (conceitos · relações · refs · evidências · metadados)
4. Contratos de `InterpretationStrategyProvider` (sem IA)
5. Wiring em `createIntelligenceRuntime`
6. AT-INT-03 + inclusão em `test:kl`

## Fora de escopo / O que NÃO muda

- Signals / SIG.GENERIC (PR-INT-05)
- Recommendation / Ranking / Priority
- IA / LLM / Learning Engine / Mentor AI
- Search Runtime / Foundation Runtime
- Extensão da API pública `@/knowledge_layer` (PR-INT-09)
- Acesso direto a Retrieval / Search Index / Embedding / `kl_core` / `kl_search`

---

## Fluxo de interpretação

```
KlInterpretationNeed
  │  (assembled_context? | AssembledContextPort.ensure)
  ▼
KlAssembledContextView
  ▼
normalize()
  ▼
KlNormalizedAssembledContext
  ▼
extractKnowledge()
  ▼
KlExtractedKnowledge
  ▼
buildInterpretation()
  ▼
KlInterpretationView
```

---

## Dependency Direction

```
Knowledge Intelligence (Interpretation)
    ↓
AssembledContextPort  →  Assembled Context (produto do Search Runtime)
    ↓ (somente leitura estrutural; sem Locate/Select)
Search Runtime / KS   (fora deste módulo — injetado na composição)
```

Intelligence **nunca** importa `search/**`, não lê `kl_search` e não escreve `kl_core` / `kl_search` / `kl_intelligence` nesta PR.

---

## Critérios de aceite

- [x] `InterpretationService` implementado
- [x] `KlInterpretationView` criado (sem Signals / prioridade / recomendações)
- [x] Entrada exclusiva via Assembled Context
- [x] Nenhuma integração com Recommendation
- [x] Nenhuma integração com Signals
- [x] Foundation e Search preservados
- [x] Suíte `test:kl` verde (AT-INT-03 incluso)

---

## Artefatos

| Artefato | Caminho |
|----------|---------|
| InterpretationService | `knowledge_layer/intelligence/services/interpretation.service.ts` |
| InterpretationServicePort | `knowledge_layer/intelligence/ports/interpretation.port.ts` |
| AssembledContextPort + in-memory | `knowledge_layer/intelligence/internal/assembled-context.port.ts` |
| InterpretationStrategyProvider | `knowledge_layer/intelligence/internal/interpretation-strategy.provider.ts` |
| Assembled Context types (anti-corruption) | `knowledge_layer/intelligence/ports/assembled-context.types.ts` |
| Factory | `knowledge_layer/intelligence/factories/create-intelligence-runtime.ts` |
| Runtime meta | `knowledge_layer/intelligence/runtime-meta.ts` |
| Teste | `npm run test:kl-intelligence-interpretation` |

---

## Testes

| ID | Nome | Suite |
|----|------|-------|
| AT-INT-03 | Interpretation · Assembled Context only · determinismo · isolamento | `test:kl-intelligence-interpretation` |
| AT-INT-00 | Boundary Intelligence preservada | `test:kl-intelligence-boundary` |
| AT-INT-01 | Persistência física `kl_intelligence` | `test:kl-intelligence-persistence` |
| AT-INT-02 | Org. lifecycle | `test:kl-intelligence-org` |

---

## Conformidade AV-INT-01

| Observação / regra | Status |
|--------------------|--------|
| G-INT-01 runtime sob `intelligence/**` | ✅ |
| G-INT-02 sem LE/Mentor | ✅ |
| G7 AssembledContextPort; sem Locate/Select | ✅ |
| INT-01 interpretação só via Assembled Context | ✅ |
| INT-02 nunca Locate | ✅ |
| INT-03 nunca Select | ✅ |
| INT-04 sem write `kl_core` / `kl_search` | ✅ |
| INT-05 sem leitura `kl_search` | ✅ |
| Search/Foundation intocados | ✅ |
| Sem IA / Recommendation / Signals nesta PR | ✅ |

---

## Readiness para PR-INT-05

Interpretation Core + AssembledContextPort + AT-INT-03 verdes autorizam **PR-INT-05 — Signal Families** (Ranking · Confidence · Evidence), consumindo `KlInterpretationView` sem reabrir Locate/Select nem Foundation/Search.

---

*Mentor Concursos — Knowledge Layer · PR-INT-04 · Sprint 3*
