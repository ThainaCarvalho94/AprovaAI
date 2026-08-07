# PR-S2-02 — Active Study Session sob o Learning Engine

| Campo | Valor |
|-------|-------|
| **Epic** | LE-12 |
| **PR** | PR-S2-02 |
| **Sprint** | Sprint 2 |
| **Tipo** | Consolidação de runtime (elimina BP-03 / BP-04) |
| **Status** | Implementado |
| **Depende de** | PR-S2-01 (Boundary Freeze) |

---

## Objetivo

Fazer com que **toda descoberta de sessão ativa** ocorra exclusivamente pela API pública do Learning Engine.

Elimina:

| Bypass | Antes |
|--------|--------|
| **BP-03** | `useActiveStudySession` → `studyService.findActiveSession` |
| **BP-04** | `prefetchStudySession` → `studyService.findActiveSession` |

---

## API pública (nova)

```ts
import {
  learningEngineService,
  useActiveLearningSession,
} from '@/learning_engine'

// Fora de React
await learningEngineService.getActiveSession(
  { userContestId, contestSubtopicId, contestTopicId },
  userId,
)

// Em telas
const { data: active } = useActiveLearningSession({
  contestSubtopicId,
  contestTopicId,
})
```

React Query: `learningEngineKeys.activeSession(userId, contestId, scopeId)`.

---

## Fluxo

```
Applications (Subjects / Study UI)
        ↓
useActiveLearningSession / prefetchStudySession
        ↓
learningEngineService.getActiveSession
        ↓
studyService.findActiveSession   (adapter interno do LE)
        ↓
study.repository → study_sessions
```

---

## O que mudou

1. `learningEngineService.getActiveSession()` — fachada pública
2. `useActiveLearningSession()` — hook público
3. `learningEngineKeys.activeSession` — ownership RQ
4. `startOrResumeStudySession` usa `this.getActiveSession`
5. Prefetch e telas Topic/Subtopic consomem só `@/learning_engine`
6. `useActiveStudySession` vira shim de compatibilidade → LE
7. ESLint: Subjects não importa `studyService`
8. Docs + testes (`npm run test:active-session`)

## O que NÃO mudou

- Guided Session (PR-S2-03)
- Review Schedule
- ~~`dashboard.service`~~ (PR-S2-05)
- Session Lifecycle (`platform/session/**`)
- Comportamento funcional de retomada / criação de sessão

---

## Critérios de aceite

- [x] BP-03 eliminado
- [x] BP-04 eliminado
- [x] Subjects não conhece `studyService`
- [x] Prefetch usa só API pública do LE
- [x] Nenhuma tela consulta `study_sessions` / `study.repository` / `findActiveSession`
- [x] Comportamento funcional idêntico
- [x] Session Lifecycle inalterado
