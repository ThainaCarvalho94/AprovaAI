# PR-S2-03 — Guided Session Runtime sob o Learning Engine

| Campo | Valor |
|-------|-------|
| **Epic** | LE-12 |
| **PR** | PR-S2-03 |
| **Sprint** | Sprint 2 |
| **Tipo** | Consolidação de runtime (elimina BP-01 / BP-02) |
| **Status** | Implementado |
| **Depende de** | PR-S2-01 (Boundary Freeze), PR-S2-02 (Active Session) |

---

## Objetivo

Fazer com que **todo o runtime do Guided Session** seja acessado exclusivamente pela API pública do Learning Engine.

Elimina:

| Bypass | Antes |
|--------|--------|
| **BP-01** | `modules/study/hooks/use-guided-session.ts` → `guidedSessionRepository` + `guidedSessionService` |
| **BP-02** | `useSessionSlice` → `guidedSessionRepository` + `guidedSessionService` |

---

## Fluxo

```
Applications (Study Session screen)
        ↓
useSessionSlice()                    ← API pública @/learning_engine
        ↓
learningEngineService.guidedSession
        ↓
guidedSessionPort                    ← interno ao LE (internal/)
        ↓
guidedSessionRepository / guidedSessionService
        ↓
Persistência (localStorage particionado por userId)
```

Reset de drafts: Session Lifecycle (`platform/session/**`) continua chamando `guidedSessionRepository.clear` diretamente.

---

## O que mudou

1. `learning_engine/internal/guided-session.port.ts` — adapter/port interno
2. `learningEngineService.guidedSession` — fachada do port na API do service
3. `useGuidedSession` movido para `learning_engine/hooks/` (interno; não exportado no barrel)
4. `useSessionSlice` usa apenas `learningEngineService.guidedSession` + hook interno
5. Removido `modules/study/hooks/use-guided-session.ts` e exports em `modules/study`
6. ESLint: removido grandfather BP-01; bloqueio de `guidedSessionService` em Applications
7. Docs + testes (`npm run test:guided-session-port`)

## O que NÃO mudou

- Active Session (PR-S2-02)
- Review Schedule
- ~~`dashboard.service`~~ (PR-S2-05)
- Statistics
- Session Lifecycle (`platform/session/**`) — ainda limpa drafts no reset
- Comportamento funcional (timer, etapas, notas, métricas, retomada, isolamento)

---

## Critérios de aceite

- [x] BP-01 eliminado
- [x] BP-02 eliminado
- [x] `useSessionSlice()` sem imports de repository
- [x] `useGuidedSession()` exclusivamente interno ao LE (sem repository/service direto)
- [x] Applications usam apenas APIs públicas de `@/learning_engine`
- [x] Comportamento funcional idêntico
- [x] Session Lifecycle continua responsável pelo reset de drafts
