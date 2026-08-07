# PR-INT-06 — Signal Families B

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-03 |
| **PR** | PR-INT-06 |
| **Alias** | Signal Families — Priority · Weakness · Review |
| **Sprint** | Sprint 3 — Knowledge Intelligence |
| **Tipo** | Signal Families Runtime (observações estruturais) |
| **Status** | Implementado |
| **Depende de** | PR-INT-05 · AV-INT-01 |
| **Próximo** | PR-INT-07 — Recommendation Runtime |
| **Arquitetura** | [`../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md`](../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md) (KL-INT-01) |

---

## Objetivo

Implementar a segunda família de sinais estruturados derivados do `KlInterpretationView` (e da composição parcial A no bundle).

Signals representam **observações**. Não representam decisões finais.

---

## Escopo

1. `SignalsService` (`buildPrioritySignals` · `buildWeaknessSignals` · `buildReviewSignals` · `buildSignalBundle` completo)
2. `KlSignalBundleView` completo (Evidence · Confidence · Ranking · Priority · Weakness · Review)
3. Facades `PriorityService` / `WeaknessService` / `ReviewService`
4. Contratos `SignalStrategyProvider` estendidos (sem IA)
5. Wiring em `createIntelligenceRuntime`
6. AT-INT-05 + inclusão em `test:kl`

## Fora de escopo / O que NÃO muda

- Recommendation (PR-INT-07)
- Intelligence Outcomes
- IA / LLM / Learning Engine / Mentor AI
- Search Runtime / Foundation Runtime
- Extensão da API pública `@/knowledge_layer` (PR-INT-09)
- Persistência de Outcomes / Signals (efêmeros)
- Consumo direto de Assembled Context / Search / `kl_core` / `kl_search`
- Spaced repetition / mastery (LE)

---

## Fluxo dos Signals B

```
KlInterpretationView
  │
  ├─► (Families A — já existentes)
  │     buildEvidenceSignals()   → SIG.EVIDENCE[]
  │     buildConfidenceSignals() → SIG.CONFIDENCE[]
  │     buildRankingSignals()    → SIG.RANKING[]
  │
  ├─► buildPrioritySignals()     → SIG.PRIORITY[]
  ├─► buildWeaknessSignals()     → SIG.WEAKNESS[]
  └─► buildReviewSignals()       → SIG.REVIEW[]
          │
          ▼
    buildSignalBundle()
          │
          ▼
    KlSignalBundleView (completo)
```

Famílias são independentes: cada `build*Signals` pode ser chamado isoladamente; o bundle apenas compõe A + B.

---

## Dependency Direction

```
Knowledge Intelligence (Signals B)
    ↓
KlInterpretationView  (produto do Interpretation Core)
    ↓ (somente leitura estrutural)
Interpretation Core → Assembled Context (fora deste estágio)
```

Signals **nunca** importam `search/**`, não leem `kl_search` / `kl_core` e não escrevem Outcomes.

---

## Critérios de aceite

- [x] Priority implementado
- [x] Weakness implementado
- [x] Review implementado
- [x] `KlSignalBundleView` completo
- [x] Nenhuma Recommendation
- [x] Nenhuma IA
- [x] Foundation preservada
- [x] Search preservado
- [x] Suíte `test:kl` verde (AT-INT-05 incluso)

---

## Artefatos

| Artefato | Caminho |
|----------|---------|
| SignalsService | `knowledge_layer/intelligence/services/signals.service.ts` |
| SignalsServicePort | `knowledge_layer/intelligence/ports/signals.port.ts` |
| Priority / Weakness / Review facades | `knowledge_layer/intelligence/services/{priority,weakness,review}.service.ts` |
| SignalStrategyProvider | `knowledge_layer/intelligence/internal/signal-strategy.provider.ts` |
| KlSignalBundleView | `knowledge_layer/intelligence/ports/public-types.ts` |
| Factory | `knowledge_layer/intelligence/factories/create-intelligence-runtime.ts` |
| Runtime meta | `knowledge_layer/intelligence/runtime-meta.ts` |
| Teste | `npm run test:kl-intelligence-signals-b` |

---

## Testes

| ID | Nome | Suite |
|----|------|-------|
| AT-INT-05 | Signals B · InterpretationView only · famílias · determinismo · isolamento | `test:kl-intelligence-signals-b` |
| AT-INT-04 | Signals A preservados | `test:kl-intelligence-signals` |
| AT-INT-00 | Boundary Intelligence preservada | `test:kl-intelligence-boundary` |
| AT-INT-01…03 | Persistência / Org / Interpretation | suites existentes |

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
| Sem IA / Recommendation nesta PR | ✅ |

---

## Readiness para PR-INT-07

Signal Families A + B + AT-INT-05 verdes autorizam **PR-INT-07 — Recommendation Runtime**, consumindo Intelligence Outcomes / Signal Bundle sem IA nem LE.

---

*Mentor Concursos — Knowledge Layer · PR-INT-06 · Sprint 3*
