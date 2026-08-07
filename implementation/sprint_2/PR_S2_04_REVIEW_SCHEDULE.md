# PR-S2-04 — Review Schedule unificado sob o Learning Engine

| Campo | Valor |
|-------|-------|
| **Epic** | LE-12 |
| **PR** | PR-S2-04 |
| **Sprint** | Sprint 2 |
| **Tipo** | Consolidação de runtime (elimina BP-06) |
| **Status** | Implementado |
| **Depende de** | PR-S2-01, PR-S2-02, PR-S2-03 |

---

## Objetivo

Fazer com que **toda descoberta de flashcards pendentes (due)** utilize exclusivamente a API pública do Learning Engine.

Elimina:

| Bypass | Antes |
|--------|--------|
| **BP-06** | `useDueFlashcards` → `flashcardsService.listDue` → `flashcard_progress` |

---

## API pública (nova)

```ts
import {
  learningEngineService,
  useDueFlashcards,
  useReviewContext,
} from '@/learning_engine'

// Tópicos (LE-09 — já existente)
const reviews = useReviewContext()

// Fila de cards due (PR-S2-04)
const { data: due } = useDueFlashcards(deckId, { enabled: true })

// Fora de React
await learningEngineService.listDueFlashcards(userId, {
  deckId,
  userContestId,
})
```

React Query: `learningEngineKeys.dueFlashcards(userId, contestId, deckId?)`.

Review Schedule SoT (duas camadas, ambas no LE):

| Camada | API | Shape |
|--------|-----|-------|
| Tópicos | `useReviewContext` / `getReviewContext` | critical / today / upcoming |
| Cards SRS | `useDueFlashcards` / `listDueFlashcards` | `ReviewFlashcard[]` |

---

## Fluxo

```
Applications (FlashcardsScreen / FlashcardsStep / Dashboard)
        ↓
useReviewContext()          ← tópicos (já LE)
useDueFlashcards()          ← cards due (PR-S2-04)
        ↓
learningEngineService
        ↓
Review Schedule API (listDueFlashcards / getReviewContext)
        ↓
adapter interno (flashcardsService.listDue)
        ↓
Persistência (flashcard_progress)
```

---

## O que mudou

1. `learningEngineService.listDueFlashcards()` — fachada pública
2. `useDueFlashcards()` — hook público em `@/learning_engine`
3. `learningEngineKeys.dueFlashcards` — ownership RQ
4. Callers (Flashcards screen + Guided flashcards step) consomem só `@/learning_engine`
5. Shim em `modules/flashcards/hooks` reexporta o hook do LE
6. CRUD de decks/cards permanece em `flashcardsService` / hooks do módulo
7. Docs + testes (`npm run test:review-schedule`)

## O que NÃO mudou

- Session Lifecycle (`platform/session/**`)
- ~~`dashboard.service`~~ (PR-S2-05)
- Statistics (PR-S2-07)
- Internal Ports (PR-S2-06)
- Questions
- Comportamento funcional da fila due / revisão SRS

---

## Critérios de aceite

- [x] BP-06 eliminado
- [x] `useDueFlashcards` deixa de acessar `flashcardsService.listDue()`
- [x] Review Schedule possui uma única Source of Truth (LE)
- [x] CRUD de Flashcards permanece no módulo Flashcards
- [x] Comportamento funcional idêntico
- [x] Session Lifecycle inalterado
