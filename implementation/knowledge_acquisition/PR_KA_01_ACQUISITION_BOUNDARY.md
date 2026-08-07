# PR-KA-01 — Acquisition Runtime Boundary & Module Skeleton

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-IMPLEMENTATION-01 |
| **PR** | PR-KA-01 |
| **Sprint** | Sprint 2 — Acquisition Runtime |
| **Tipo** | Proteção arquitetural (sem mudança de comportamento de produto) |
| **Status** | Implementado |
| **Depende de** | AV-KA-01 (PASS WITH OBSERVATIONS) |
| **Próximo** | PR-KA-02 — Acquisition Job + Upload/DnD channel (orientação Epic §11) |
| **Arquitetura** | [`../../knowledge_layer/acquisition/KA-01_KNOWLEDGE_ACQUISITION_ARCHITECTURE.md`](../../knowledge_layer/acquisition/KA-01_KNOWLEDGE_ACQUISITION_ARCHITECTURE.md) (KA-01) |

---

## Objetivo

Criar a cerca arquitetural do módulo oficial **Acquisition Runtime** e o skeleton — equivalente a PR-KL-01 (Foundation), PR-SR-01 (Search), PR-INT-01 (Intelligence) e PR-CI-01 (Consumer Integration).

Esta PR **não** implementa upload, OCR, processamento, publicação, migrations nem wiring funcional.

---

## Escopo

1. Pacote runtime sob `knowledge_layer/acquisition/**`
2. Runtime metadata `acquisition-runtime-skeleton` (`KNOWLEDGE_ACQUISITION_RUNTIME`)
3. Ports públicos (contratos tipados)
4. Services placeholders (`NOT_WIRED`)
5. Factory `createAcquisitionRuntime()` (composição-only)
6. DTOs estruturais
7. AT-KA-00 + `test:kl-acquisition-boundary` na suite `test:kl`
8. Docs: este arquivo · Epic Plan · README · Runtime Metadata

## Fora de escopo / O que NÃO muda

- Nenhum upload / canal operacional
- Nenhum OCR / parser
- Nenhum Normalize / Extract / Version / Chunk
- Nenhuma Publication de produto
- Nenhuma migration / DDL `kl_*`
- Nenhum redesign Foundation / Search / Intelligence / Consumer Integration / LE / KS
- Barrel público `@/knowledge_layer` **não** exporta Acquisition Runtime

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Módulo | `knowledge_layer/acquisition/` |
| Runtime meta | `runtime-meta.ts` · `KNOWLEDGE_ACQUISITION_RUNTIME` |
| Ports | Acquisition · Source · Validation · Normalization · Extraction · PublicationPreparation |
| Services | Placeholders `NOT_WIRED` (6 services) |
| Factory | `createAcquisitionRuntime()` |
| DTOs | `AcquisitionRequest` · `AcquisitionJobView` · `SourceDescriptor` · `ValidationResult` · `NormalizationResult` · `ExtractionPlan` · `PublicationPreparation` |
| Internal | Reservado (`KL_ACQUISITION_INTERNAL`) |
| Teste | `npm run test:kl-acquisition-boundary` (AT-KA-00) |
| Suite | `test:kl` inclui AT-KA-00 |
| Docs | Este arquivo · Epic Plan · README |

---

## Runtime Metadata

```ts
KNOWLEDGE_ACQUISITION_RUNTIME = {
  status: 'acquisition-runtime-skeleton',
  phase: 'PR-KA-01',
  wired: false,
  foundation: 'foundation-runtime-complete',
  search: 'search-runtime-complete',
  intelligence: 'intelligence-runtime-complete',
  consumerIntegration: 'consumer-integration-complete',
  // …
}
```

---

## Dependency Direction

```
Acquisition Platform                 ← este módulo (skeleton)
        ↓
Knowledge Layer                      ← intocado
        ↓
Search Runtime                       ← intocado
        ↓
Knowledge Intelligence               ← intocado
        ↓
Learning Engine / Consumers          ← intocados (via CI / KS)
```

Acquisition **não** importa: `core/`, `processing/`, `repositories/`, `search/`, `intelligence/`, `consumer_integration`, `learning_engine`, mentor.

Nunca:

- Acquisition → Search / Intelligence / LE / Mentor
- Consumers → Acquisition internals como verdade
- Acquire implícito = Publish

---

## Critérios de aceite

- [x] Módulo Acquisition Runtime criado
- [x] Runtime metadata `acquisition-runtime-skeleton`
- [x] Services placeholders (`NOT_WIRED`)
- [x] Ports públicos
- [x] Nenhum wiring
- [x] Nenhuma capability funcional
- [x] Foundation + Search + Intelligence + CI preservados
- [x] Suíte `test:kl` inclui AT-KA-00

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-KA-00 | Acquisition Boundary | `test:kl-acquisition-boundary` |

Valida: boundary · runtime metadata · NOT_WIRED · factories · barrel · imports proibidos · preservação dos runtimes aprovados.

---

## Conformidade AV-KA-01

| Observação / regra | Status |
|--------------------|--------|
| Runtimes permanentes intocados | ✅ |
| Acquisition nunca faz Search / Recommendation / Interpretation / Learning / Consumers / Mentor | ✅ (skeleton isolado) |
| Acquire ≠ Publish | ✅ (PublicationPreparation ≠ authorize) |
| Sem migrations / upload nesta etapa de boundary | ✅ |
| Dependency Direction Acquisition → KL → Search → Intelligence → LE | ✅ |
| Zero lógica funcional nesta PR | ✅ |

---

## Readiness para PR-KA-02

Skeleton + AT-KA-00 verdes autorizam **PR-KA-02** (orientação Epic §11: Acquisition Job + Upload/DnD channel) — sem reabrir Foundation / Search / Intelligence / CI.

---

*Mentor Concursos — Knowledge Acquisition · PR-KA-01 · Sprint 2*
