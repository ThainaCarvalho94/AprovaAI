# PR-INT-05 — Signal Families Runtime

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-03 |
| **PR** | PR-INT-05 |
| **Alias** | Signal Families — Ranking · Confidence · Evidence |
| **Sprint** | Sprint 3 — Knowledge Intelligence |
| **Tipo** | Signal Families Runtime (observações estruturais) |
| **Status** | Implementado |
| **Depende de** | PR-INT-04 · AV-INT-01 |
| **Próximo** | PR-INT-06 — Signal Families B ✅ |
| **Arquitetura** | [`../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md`](../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md) (KL-INT-01) |

---

## Objetivo

Implementar o runtime responsável por derivar sinais estruturados a partir do `KlInterpretationView`.

Signals representam **observações**. Não representam decisões.

---

## Escopo

1. `SignalsService` (`buildEvidenceSignals` · `buildConfidenceSignals` · `buildRankingSignals` · `buildSignalBundle`)
2. `KlSignalBundleView` (Evidence · Confidence · Ranking)
3. Facades `EvidenceService` / `ConfidenceService` / `RankingService`
4. Contratos `SignalStrategyProvider` (sem IA)
5. Wiring em `createIntelligenceRuntime`
6. AT-INT-04 + inclusão em `test:kl`

## Fora de escopo / O que NÃO muda

- Recommendation (PR-INT-07)
- Priority · Weakness · Review (PR-INT-06)
- IA / LLM / Learning Engine / Mentor AI
- Search Runtime / Foundation Runtime
- Extensão da API pública `@/knowledge_layer` (PR-INT-09)
- Persistência de Outcomes / Signals (efêmeros)
- Consumo direto de Assembled Context / Search / `kl_core` / `kl_search`

---

## Fluxo dos Signals

```
KlInterpretationView
  │
  ├─► buildEvidenceSignals()   → SIG.EVIDENCE[]
  ├─► buildConfidenceSignals() → SIG.CONFIDENCE[]
  └─► buildRankingSignals()    → SIG.RANKING[]
          │
          ▼
    buildSignalBundle()
          │
          ▼
    KlSignalBundleView
```

Famílias são independentes: cada `build*Signals` pode ser chamado isoladamente; o bundle apenas compõe.

---

## Dependency Direction

```
Knowledge Intelligence (Signals)
    ↓
KlInterpretationView  (produto do Interpretation Core)
    ↓ (somente leitura estrutural)
Interpretation Core → Assembled Context (fora deste estágio)
```

Signals **nunca** importam `search/**`, não leem `kl_search` / `kl_core` e não escrevem Outcomes.

---

## Critérios de aceite

- [x] Signal Families A implementadas (Evidence · Confidence · Ranking)
- [x] `KlSignalBundleView` criado
- [x] Nenhuma Recommendation
- [x] Nenhuma Priority
- [x] Foundation preservada
- [x] Search preservado
- [x] Suíte `test:kl` verde (AT-INT-04 incluso)

---

## Artefatos

| Artefato | Caminho |
|----------|---------|
| SignalsService | `knowledge_layer/intelligence/services/signals.service.ts` |
| SignalsServicePort | `knowledge_layer/intelligence/ports/signals.port.ts` |
| Evidence / Confidence / Ranking facades | `knowledge_layer/intelligence/services/{evidence,confidence,ranking}.service.ts` |
| SignalStrategyProvider | `knowledge_layer/intelligence/internal/signal-strategy.provider.ts` |
| KlSignalBundleView | `knowledge_layer/intelligence/ports/public-types.ts` |
| Factory | `knowledge_layer/intelligence/factories/create-intelligence-runtime.ts` |
| Runtime meta | `knowledge_layer/intelligence/runtime-meta.ts` |
| Teste | `npm run test:kl-intelligence-signals` |

---

## Testes

| ID | Nome | Suite |
|----|------|-------|
| AT-INT-04 | Signals · InterpretationView only · famílias · determinismo · isolamento | `test:kl-intelligence-signals` |
| AT-INT-00 | Boundary Intelligence preservada | `test:kl-intelligence-boundary` |
| AT-INT-01 | Persistência física `kl_intelligence` | `test:kl-intelligence-persistence` |
| AT-INT-02 | Org. lifecycle | `test:kl-intelligence-org` |
| AT-INT-03 | Interpretation Core | `test:kl-intelligence-interpretation` |

---

## Conformidade AV-INT-01

| Observação / regra | Status |
|--------------------|--------|
| G-INT-01 runtime sob `intelligence/**` | ✅ |
| G-INT-02 sem LE/Mentor | ✅ |
| G-INT-05 Signal Families extensíveis sem nova porta | ✅ |
| G-INT-06 Outcomes/Signals sem tabela | ✅ |
| INT-01 interpretação só via Assembled Context (preservada) | ✅ |
| Signals só via KlInterpretationView | ✅ |
| Sem Locate/Select a partir de Intelligence | ✅ |
| Search/Foundation intocados | ✅ |
| Sem IA / Recommendation / Priority nesta PR | ✅ |

---

## Readiness para PR-INT-06

Signal Families A + AT-INT-04 verdes autorizam **PR-INT-06 — Signal Families B** (Priority · Weakness · Review), consumindo `KlInterpretationView` / bundle sem Recommendation nem IA.

---

*Mentor Concursos — Knowledge Layer · PR-INT-05 · Sprint 3*
