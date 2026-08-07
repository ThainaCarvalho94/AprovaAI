# PR-S2-07 — Statistics Runtime sob o Learning Engine

| Campo | Valor |
|-------|-------|
| **Epic** | LE-12 |
| **PR** | PR-S2-07 |
| **Sprint** | Sprint 2 |
| **Tipo** | Eliminação de bypass (BP-09) |
| **Status** | Implementado |
| **Depende de** | PR-S2-01 … PR-S2-06 |

---

## Objetivo

Eliminar o bypass **BP-09**: a UI de Statistics lia métricas pedagógicas agregadas via `statisticsService` → Supabase (`user_daily_stats`, `question_attempts`, goals/streak) sem passar pelo Learning Engine.

Toda métrica pedagógica agregada passa a ser obtida exclusivamente pela API pública do Learning Engine.

---

## Fluxo antigo (BP-09)

```
StatisticsScreen
        ↓
modules/statistics/hooks (useStatistics*)
        ↓
statisticsService (@/services)
        ↓
Supabase (user_daily_stats / question_attempts / profiles / goals)
```

Dashboard já lia Mentor Slice; Statistics lia caminho paralelo → risco de números divergentes.

---

## Fluxo novo

```
Applications (StatisticsScreen)
        ↓
useStatisticsSummary / useWeekHours / useAccuracyBySubject
        ↓
@/learning_engine (API pública)
        ↓
learningEngineService.getStatistics*
        ↓
statisticsPort (internal) + snapshot (streak / meta)
        ↓
Persistência (user_daily_stats / question_attempts)
```

```
Dashboard → useMentorSlice → snapshot (streak / meta / today)
Statistics summary → getStatisticsSummary → mesmo snapshot (streak / meta)
                     + statisticsPort (agregados de período)
```

---

## O que mudou

1. Novo `learning_engine/internal/statistics.port.ts` — SELECTs de período
2. `learningEngineService.getStatisticsSummary|WeekHours|AccuracyBySubject`
3. Hooks públicos LE: `useStatisticsSummary`, `useWeekHours`, `useAccuracyBySubject`
4. `modules/statistics/hooks` vira shim de `@/learning_engine`
5. Removido `services/statistics.service.ts` e export em `services/index.ts`
6. Query keys: `learningEngineKeys.statistics*`; `statisticsKeys` deprecated (invalidação residual)
7. ESLint: bloqueia reintrodução de `statistics.service` / `statisticsService`
8. Teste: `npm run test:statistics-runtime`

## O que NÃO mudou

- Session Lifecycle (`platform/session/**`)
- Internal Ports existentes (apenas **adicionado** `statisticsPort`)
- Questions Runtime / Authentication
- Contratos UI em `@/types/statistics`
- Comportamento funcional dos agregados de período / chart / acurácia

---

## Critérios de aceite

- [x] BP-09 eliminado — sem `statistics.service` / SELECT pedagógico na UI
- [x] Statistics usa exclusivamente APIs públicas do Learning Engine
- [x] Dashboard e Statistics compartilham SoT (snapshot) para streak / meta
- [x] Nenhuma API pública existente quebrada (apenas adições)
- [x] Comportamento funcional dos agregados permanece idêntico
