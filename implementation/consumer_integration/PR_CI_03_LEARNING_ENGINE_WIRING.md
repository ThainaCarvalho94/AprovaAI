# PR-CI-03 — Learning Engine Wiring

| Campo | Valor |
|-------|-------|
| **Epic** | CI-IMPLEMENTATION-01 |
| **PR** | PR-CI-03 |
| **Sprint** | Sprint 4 — Consumer Integration |
| **Tipo** | Wiring estrutural (sem mudança de comportamento de produto) |
| **Status** | Implementado |
| **Depende de** | PR-CI-02 |
| **Próximo** | PR-CI-04 — Dashboard Integration |
| **Arquitetura** | [`../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md`](../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md) (CI-01) |

---

## Objetivo

Conectar oficialmente o Learning Engine ao Consumer Integration.

O Learning Engine passa a ser o único ponto de orquestração dos consumers.

Esta PR **não** implementa Dashboard, Study Session, Coach, Review, Practice nem Mentor AI. Sem algoritmos pedagógicos. Sem alteração Foundation / Search / Intelligence.

---

## Escopo

1. Port `ConsumerRuntimePort` (bundle tipado do Consumer Runtime)
2. Factory `createLearningEngine()` injeta `createConsumerIntegrationRuntime()`
3. Composição LE → CI → KS (sem ciclos)
4. Runtime metadata `learning-engine-ks-wired`
5. AT-CI-02 + atualização AT-CI-00 / AT-CI-01
6. Docs: este arquivo · Epic Plan · README

## Fora de escopo / O que NÃO muda

- Dashboard / Session / Coach / Review / Practice / Mentor AI operacionais
- Algoritmos / lógica pedagógica do Learning Engine
- Migrations / DDL `kl_*`
- Redesign Foundation / Search / Intelligence
- Consumers permanecem `NOT_WIRED`
- Learning Engine não importa `@/knowledge_layer` diretamente

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Port | `ports/consumer-runtime.port.ts` (`ConsumerRuntimePort`) |
| Factory LE | `createLearningEngine({ consumerRuntime? })` |
| Factory CI | `createConsumerIntegrationRuntime()` (inalterada na lógica; injetada pelo LE) |
| Metadata | `learning-engine-ks-wired` · `learningEngine: true` · `knowledgeServices: true` · `consumersWired: false` |
| Teste | `npm run test:kl-ci-le` (AT-CI-02) |
| Suite | `test:kl` inclui AT-CI-00 + AT-CI-01 + AT-CI-02 |

---

## Wiring

```
createLearningEngine()
        ↓
createConsumerIntegrationRuntime()  →  ConsumerRuntimePort
        ↓
createKnowledgeServicesAdapter()    →  createKnowledgeServices()
        ↓
consumers({ knowledgeServices })    →  fulfill = NOT_WIRED
```

Sem algoritmos. Sem lógica nova.

---

## Dependency Direction

```
Consumers
    ↓
Learning Engine
    ↓
Consumer Integration
    ↓
Knowledge Services (@/knowledge_layer)
    ↓
Knowledge Intelligence
    ↓
Search Runtime
    ↓
Foundation Runtime
```

Nunca:

- Consumers → Knowledge Services  
- Learning Engine → Knowledge Services  
- Learning Engine → Search Runtime  
- Learning Engine → Intelligence Runtime  
- Learning Engine → Foundation Runtime  
- Consumer Integration → Learning Engine (ciclo)

---

## Runtime Metadata

```ts
CONSUMER_INTEGRATION_RUNTIME = {
  status: 'learning-engine-ks-wired',
  phase: 'PR-CI-03',
  wired: false,
  consumersWired: false,
  knowledgeServices: true,
  learningEngine: true,
  foundation: 'foundation-runtime-complete',
  search: 'search-runtime-complete',
  intelligence: 'intelligence-runtime-complete',
}
```

---

## Critérios de aceite

- [x] Learning Engine conectado
- [x] Consumer Runtime injetado
- [x] Nenhum algoritmo alterado
- [x] Nenhum consumer funcional (`NOT_WIRED`)
- [x] Suíte `test:kl` verde (AT-CI-00 + AT-CI-01 + AT-CI-02)

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-CI-00 | Consumer Boundary (atualizado) | `test:kl-ci-boundary` |
| AT-CI-01 | Knowledge Services Integration (atualizado) | `test:kl-ci-ks` |
| AT-CI-02 | Learning Engine Wiring | `test:kl-ci-le` |

AT-CI-02 valida: LE depende apenas de Consumer Runtime · LE ↛ KS direto · CI encapsula KL · direção de dependência · consumers NOT_WIRED.

---

## Conformidade AV-CI-01

| Observação / regra | Status |
|--------------------|--------|
| G-CI-01 Product Consumers nunca acessam `@/knowledge_layer` | ✅ (via LE) |
| G-CI-02 LE único orquestrador pedagógico | ✅ (LE → CI) |
| G-CI-04 Foundation / Search / Intelligence intocados | ✅ |
| G-CI-05 Sem migrations KL | ✅ |
| G-CI-09 `consumersWired` só após wiring validado | ✅ `false` |
| Porta única `@/knowledge_layer` | ✅ (CI encapsula; LE ↛ KS) |
| Zero lógica pedagógica nesta PR | ✅ |

---

## Readiness para PR-CI-04

Wiring LE → CI + AT-CI-02 verdes autorizaram **PR-CI-04 — Dashboard Consumer Integration** — ver [`PR_CI_04_DASHBOARD_CONSUMER_INTEGRATION.md`](./PR_CI_04_DASHBOARD_CONSUMER_INTEGRATION.md).

---

*Mentor Concursos — Consumer Integration · PR-CI-03 · Sprint 4*
