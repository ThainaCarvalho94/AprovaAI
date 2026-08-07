# PR-S2-08 — Final Cleanup & Architecture Hardening

| Campo | Valor |
|-------|-------|
| **Epic** | LE-12 |
| **PR** | PR-S2-08 |
| **Sprint** | Sprint 2 |
| **Tipo** | Cleanup final (sem mudança funcional) |
| **Status** | Implementado |
| **Depende de** | PR-S2-01 … PR-S2-07 |
| **Próximo gate** | AV-02 Final |

---

## Objetivo

Encerrar tecnicamente a Sprint 2: remover código legado, shims temporários, query keys obsoletas e superfície morta, sincronizar documentação e deixar a arquitetura pronta para AV-02 Final — **sem alterar comportamento**.

---

## Escopo executado

1. Remoção de shims / hooks mortos (Study + re-export due Flashcards)
2. Remoção de `getTodayStats` (service/repository) e tipo `StudyTodayStats`
3. Remoção de métodos mortos em `intelligenceRepository` (BP-21)
4. Limpeza React Query (`statisticsKeys`, `flashcardsKeys.due`, `studyKeys.todayStats|activeSession`)
5. `guidedSessionService` fora do barrel `@/services` (adapter só via port)
6. `ai.service` sem `getAiContext` público (BP-13)
7. ADR para BP-08 (Questions bounded domain)
8. Docs: ARCHITECTURE, README, CACHE_OWNERSHIP, Sprint

---

## Bypasses fechados

| ID | Ação |
|----|------|
| BP-07 | Código morto removido |
| BP-08 | ADR — exceção documentada |
| BP-13 | `ai.service` = transporte LLM |
| BP-15 | `useStudyTimer` removido |
| BP-21 | Métodos mortos removidos |

Grandfather restante: **BP-16** (Subjects), **BP-17** (Auth).

---

## Fluxo oficial

```
Applications → Public LE API → Learning Engine → Internal Ports
  → Adapters → Product Services / Repositories → Persistência
```

---

## Não alterado

- Contratos públicos do Learning Engine
- Session Lifecycle / Authentication
- Contratos Knowledge Layer
- Regras de negócio / algoritmos
