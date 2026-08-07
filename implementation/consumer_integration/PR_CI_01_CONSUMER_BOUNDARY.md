# PR-CI-01 — Consumer Boundary

| Campo | Valor |
|-------|-------|
| **Epic** | CI-IMPLEMENTATION-01 |
| **PR** | PR-CI-01 |
| **Sprint** | Sprint 4 — Consumer Integration |
| **Tipo** | Proteção arquitetural (sem mudança de comportamento de produto) |
| **Status** | Implementado |
| **Depende de** | AV-CI-01 (PASS WITH OBSERVATIONS) |
| **Próximo** | PR-CI-02 — Knowledge Services Integration |
| **Arquitetura** | [`../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md`](../../knowledge_layer/integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md) (CI-01) |

---

## Objetivo

Criar a cerca arquitetural do módulo oficial **Consumer Integration** e o skeleton — equivalente a PR-KL-01 (Foundation), PR-SR-01 (Search) e PR-INT-01 (Intelligence).

Este módulo organiza exclusivamente os consumidores do produto.

Esta PR **não** implementa integrações funcionais, wiring Learning Engine / Knowledge Services, Dashboard, Session, Coach, Review, Practice nem Mentor AI.

---

## Escopo

1. Pacote runtime sob `consumer_integration/**`
2. Runtime metadata `consumer-integration-skeleton` (`CONSUMER_INTEGRATION_RUNTIME`)
3. Ports públicos (contratos tipados)
4. Consumers placeholders (`NOT_WIRED`)
5. Factory `createConsumerIntegrationRuntime()` (composição-only)
6. DTOs estruturais
7. AT-CI-00 + `test:kl-ci-boundary` na suite `test:kl`
8. Docs: este arquivo · Epic Plan · README · Runtime Metadata

## Fora de escopo / O que NÃO muda

- Nenhuma integração funcional
- Nenhum wiring Learning Engine ↔ Knowledge Services
- Nenhum Dashboard / Session / Coach / Mentor operacional
- Nenhuma migration / DDL `kl_*`
- Nenhum redesign Foundation / Search / Intelligence
- Learning Engine e Knowledge Services permanecem intocados
- Barrel público `@/knowledge_layer` **não** exporta Consumer Integration

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Módulo | `consumer_integration/` |
| Runtime meta | `runtime-meta.ts` · `CONSUMER_INTEGRATION_RUNTIME` |
| Ports | `Dashboard` · `StudySession` · `GuidedStudy` · `Coach` · `Review` · `Practice` · `Mentor` |
| Consumers | Placeholders `NOT_WIRED` (7 consumers) |
| Factory | `createConsumerIntegrationRuntime()` |
| DTOs | `DashboardConsumerNeed/View` · `StudySessionNeed` · `GuidedStudyNeed` · `CoachNeed` · `ReviewNeed` · `PracticeNeed` · `MentorNeed` (+ views) |
| Internal | Reservado (`CI_INTERNAL`) |
| Teste | `npm run test:kl-ci-boundary` (AT-CI-00) |
| Suite | `test:kl` inclui AT-CI-00 |
| Docs | Este arquivo · Epic Plan · README |

---

## Runtime Metadata

```ts
CONSUMER_INTEGRATION_RUNTIME = {
  status: 'consumer-integration-skeleton',
  phase: 'PR-CI-01',
  wired: false,
  consumersWired: false,
  foundation: 'foundation-runtime-complete',
  search: 'search-runtime-complete',
  intelligence: 'intelligence-runtime-complete',
  // …
}
```

Alinhamento Epic §9: pós PR-CI-01 o status de skeleton congela o boundary; `consumersWired` permanece `false` até wiring validado (PR-CI-10/11).

---

## Dependency Direction

```
Consumers                          ← este módulo (skeleton)
    ↓
Learning Engine                    ← intocado
    ↓
Knowledge Services                 ← intocado
    ↓
Knowledge Intelligence             ← intocado
    ↓
Search Runtime                     ← intocado
    ↓
Foundation Runtime                 ← intocado
```

Consumer Integration **não** importa: `@/knowledge_layer` (Search / Intelligence / Foundation / services), `@/learning_engine`, mentor.

Nunca:

- Consumers → Search  
- Consumers → Intelligence  
- Consumers → Foundation  

---

## Critérios de aceite

- [x] Módulo Consumer Integration criado
- [x] Runtime metadata `consumer-integration-skeleton`
- [x] Consumers placeholders (`NOT_WIRED`)
- [x] Ports públicos
- [x] Nenhum wiring
- [x] Nenhuma integração funcional
- [x] Foundation + Search + Intelligence + LE + KS preservados
- [x] Suíte `test:kl` verde (AT-CI-00 incluso)

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-CI-00 | Consumer Boundary | `test:kl-ci-boundary` |

Valida: boundary · runtime metadata · NOT_WIRED · factories · barrel · imports proibidos · preservação da arquitetura aprovada.

---

## Conformidade AV-CI-01

| Observação / regra | Status |
|--------------------|--------|
| G-CI-01 Product Consumers nunca acessam `@/knowledge_layer` | ✅ (módulo isolado; wiring produto em PRs futuras) |
| G-CI-02 LE único orquestrador pedagógico | ✅ (sem wiring; direção preservada) |
| G-CI-04 Foundation / Search / Intelligence intocados | ✅ |
| G-CI-05 Sem migrations KL | ✅ |
| G-CI-06 Guided Study sob Study Session | ✅ (port GuidedStudy no boundary) |
| G-CI-09 `consumersWired` só após wiring validado | ✅ `false` |
| Zero integração funcional nesta PR | ✅ |

---

## Readiness para PR-CI-02

Skeleton + AT-CI-00 verdes autorizaram **PR-CI-02 — Knowledge Services Integration** — ver [`PR_CI_02_KNOWLEDGE_SERVICES_INTEGRATION.md`](./PR_CI_02_KNOWLEDGE_SERVICES_INTEGRATION.md).

---

*Mentor Concursos — Consumer Integration · PR-CI-01 · Sprint 4*
