# PR-USER-02 — Product Flow Boundary & Contracts

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-03 / PRODUCT-IMPLEMENTATION-03 |
| **PR** | PR-USER-02 |
| **Sprint** | Sprint 2 — Pipeline Composition Boundary |
| **Tipo** | Proteção arquitetural / composição (sem execução de pipeline) |
| **Status** | Implementado |
| **Depende de** | AV-USER-01 (PASS WITH OBSERVATIONS) |
| **Próximo** | PR-USER-03 — End-to-End Pipeline Projection ✅ |
| **Arquitetura** | [`../../knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md`](../../knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md) (USER-01 / PR-USER-01) |

---

## Objetivo

Materializar a **camada de composição** do Product Flow que orquestra os runtimes permanentes já existentes — **sem** implementar upload, processamento, IA, UI, Event Bus ou novo runtime/BC.

Esta PR cria a cerca arquitetural e os contratos tipados da cadeia:

```
Import → Acquisition → Publication → Search → Intelligence
  → Learning Engine → Consumer Integration → Consumers
```

Somente **validação de contratos**. Nenhuma execução de etapa.

---

## Escopo

1. Pacote de composição sob `knowledge_layer/product_flow/**`
2. Metadata `product-flow-skeleton` (`PRODUCT_FLOW_META`)
3. Ports públicos (contratos tipados)
4. Services de orquestração/validação (sem execução)
5. Factory `createProductFlow({ knowledgeServices, learningEngine })`
6. DTOs estruturais
7. AT-USER-00 + `test:kl-product-flow-boundary` na suite `test:kl`
8. Docs: este arquivo · Epic Plan · README · Acceptance · Conformity Matrix

## Fora de escopo / O que NÃO muda

- Nenhum novo runtime / bounded context
- Nenhuma alteração Foundation / Search / Intelligence / CI / Acquisition / Product Publication / LE
- Nenhum upload / OCR / processamento / filas / workers
- Nenhum Event Bus
- Nenhuma UI
- Nenhuma migration / DDL
- Barrel público `@/knowledge_layer` **não** exporta Product Flow

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Módulo | `knowledge_layer/product_flow/` |
| Composition meta | `runtime-meta.ts` · `PRODUCT_FLOW` |
| Ports | ProductFlow · PipelineCoordinator · LearningRefresh · KnowledgePipeline |
| Services | ProductFlow · PipelineCoordinator · ProductFlowValidation (+ adapters de porta) |
| Factory | `createProductFlow()` |
| DTOs | `ProductFlowNeed` · `PipelineStateView` · `PipelineStepView` · `PipelineStatusView` · `LearningRefreshNeed` · `ProductFlowMetadata` |
| Internal | Reservado (`KL_PRODUCT_FLOW_INTERNAL`) |
| Teste | `npm run test:kl-product-flow-boundary` (AT-USER-00) |
| Suite | `test:kl` inclui AT-USER-00 |
| Docs | Este arquivo · Epic Plan · README · Acceptance · Conformity Matrix |

---

## Runtime Metadata

```ts
PRODUCT_FLOW_META = {
  status: 'product-flow-skeleton',
  phase: 'PR-USER-02',
  knowledgeServices: true,
  learningEngine: true,
  pipeline: true,
  execution: false,
  events: false,
  ui: false,
  // …
}
```

---

## Dependency Direction

```
Product Flow (composição)          ← este módulo (skeleton)
        ↓
@/knowledge_layer (KnowledgeServices)  ← intocado
@/learning_engine (LearningEngine)     ← intocado
        ↓
Runtimes permanentes encapsulados
```

Product Flow **não** importa: `core/`, `processing/`, `repositories/`, `search/`, `intelligence/`, `acquisition/`, `product_publication/`, `consumer_integration`, mentor, nem `create*Runtime` internos.

Nunca:

- Product → Acquisition / Foundation / Search / Intelligence internals
- Product Flow → CI direto (só via `@/learning_engine`)
- Segunda porta pública de conhecimento
- Bypass / dependência inversa

---

## Critérios de aceite

- [x] Camada Product Flow criada (composição, não runtime/BC)
- [x] Metadata `product-flow-skeleton`
- [x] Services orquestram / validam apenas
- [x] Ports públicos
- [x] Factory recebe só KS + LE
- [x] Nenhuma execução de etapa
- [x] Runtimes permanentes + Acquisition + PUB preservados
- [x] Suíte `test:kl` inclui AT-USER-00

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-USER-00 | Product Flow Boundary | `test:kl-product-flow-boundary` |

Valida: boundary · Dependency Direction · imports proibidos · somente portas públicas · factory · metadata · nenhuma execução · nenhum runtime interno.

---

## Conformidade AV-USER-01

| Observação / regra | Status |
|--------------------|--------|
| Composição (não novo BC/runtime) materializada | ✅ |
| Dependency Direction Product→KS/LE→…→Consumers | ✅ (contratos; sem bypass) |
| Portas públicas exclusivas `@/knowledge_layer` + `@/learning_engine` | ✅ |
| Runtimes permanentes + Acquisition + PUB intocados | ✅ |
| Sem upload / OCR / processing / UI / migrations / Event Bus | ✅ |
| Acquire ≠ Publish ≠ Search ≠ INT ≠ LE ≠ Consumers ≠ UI | ✅ |
| Zero lógica de execução nesta PR | ✅ |
| Roadmap PR-USER-03+ habilitado em desenho | ✅ |

---

## Readiness para PR-USER-03

Skeleton + AT-USER-00 verdes autorizam **PR-USER-03 — End-to-End Pipeline Projection** — projeção pública dos estados `requested`…`consumed` correlacionando superfícies já existentes via portas públicas; sem novo Aggregate, schema ou Event Bus.

---

*Mentor Concursos — Real User Knowledge Pipeline · PR-USER-02 · Sprint 2*
