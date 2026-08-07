# PR-S2-05 — Remover `dashboard.service`

| Campo | Valor |
|-------|-------|
| **Epic** | LE-12 |
| **PR** | PR-S2-05 |
| **Sprint** | Sprint 2 |
| **Tipo** | Eliminação de bypass (BP-05 + BP-20) |
| **Status** | Implementado |
| **Depende de** | PR-S2-01 … PR-S2-04 |

---

## Objetivo

Eliminar o serviço legado de métricas de dashboard e o dual ownership residual de React Query (`dashboardKeys`).

A UI do Dashboard já consome exclusivamente Mentor Slice / Review Context.

Elimina:

| Bypass | Antes |
|--------|--------|
| **BP-05** | `dashboard.service` → Supabase (`profiles`, goals, `user_daily_stats`) + LE só em `getNextReviews` |
| **BP-20** | `invalidateAfterLearningUpdate` / `invalidateContestScopedQueries` ainda limpavam `dashboardKeys` |

---

## O que mudou

1. Removido `services/dashboard.service.ts` e export em `services/index.ts`
2. Removido `dashboardKeys` de `query-keys.ts` e do barrel `@/lib/react-query`
3. `invalidateAfterLearningUpdate` — sem `dashboardKeys` / extras `dashboardProfile` / `dashboardAll`
4. `invalidateContestScopedQueries` — sem `dashboardKeys`
5. Callers limpos (`use-questions`, `useCompleteStudySession`)
6. ESLint: mensagens atualizadas para “removido” (bloqueio de reintrodução)
7. Docs + teste `npm run test:dashboard-service-removed`

## O que NÃO mudou

- Tipos em `@/types/dashboard` (usados pelo Mentor Slice / Review Context)
- Helpers em `@/lib/format/dashboard`
- Session Lifecycle (`platform/session/**`)
- Statistics (`statistics.service` — PR-S2-07)
- Internal Ports (PR-S2-06)
- Comportamento funcional do Dashboard (já lia Mentor Slice)

---

## Fluxo (após)

```
Applications (DashboardScreen)
        ↓
useMentorSlice / useReviewContext
        ↓
learningEngineKeys.mentorSlice
        ↓
learningEngineService
```

Sem `dashboard.service`. Sem `dashboardKeys`.

---

## Critérios de aceite

- [x] BP-05 eliminado — arquivo `dashboard.service.ts` inexistente
- [x] BP-20 eliminado — sem `dashboardKeys` em invalidação LE / contest
- [x] Nenhum import de `dashboardService` / `@/services/dashboard.service`
- [x] Stats de Dashboard só via Mentor Slice
- [x] Session Lifecycle inalterado
- [x] ESLint impede recriação / reimportação
