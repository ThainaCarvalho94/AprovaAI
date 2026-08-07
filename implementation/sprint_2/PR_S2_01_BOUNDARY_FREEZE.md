# PR-S2-01 — Freeze das fronteiras do Learning Engine

| Campo | Valor |
|-------|-------|
| **Epic** | LE-12 |
| **PR** | PR-S2-01 |
| **Sprint** | Sprint 2 |
| **Tipo** | Proteção arquitetural (sem mudança de comportamento) |
| **Status** | Implementado |

---

## Objetivo

Criar proteções arquiteturais para impedir que **novos** bypasses sejam introduzidos durante a Sprint 2.

Esta PR **não** elimina os 21 bypasses inventariados no Architecture Audit LE-12.
Esta PR **apenas** impede regressões.

---

## O que mudou

1. **ESLint** (`eslint.config.mjs`) — regras LE-12 de fronteira
2. **Documentação** — `recommendation.service` inexistente; freeze oficial
3. **`dashboard.service`** — marcado `@deprecated`
4. **Barrels** — repositories pedagógicos removidos do barrel `@/repositories`; comentários LE-12 nos barrels do LE

## O que NÃO mudou

- Nenhum algoritmo, tela, teste funcional ou fluxo de runtime
- Session Lifecycle (`platform/session/**`) intocado
- Bypasses existentes permanecem (grandfather ESLint)

---

## Regras de fronteira (ESLint)

### LE-11 (mantido) — fora de `learning_engine/**`

Proibido importar internos do Learning Engine:

- `@/learning_engine/utils` (+ `/*`)
- `@/learning_engine/repositories` (+ `/*`)
- `@/learning_engine/constants` (+ `/*`)
- `@/learning_engine/internal` (+ `/*`)
- `@/learning_engine/services` (+ `/*`)
- `@/learning_engine/hooks` (+ `/*`)
- `@/learning_engine/types` (+ `/*`, incl. `types/public`)

### LE-12 — pedagógico (camadas externas, exceto donos)

Proibido (exceto `services/**`, `repositories/**`, `platform/session/**`, `learning_engine/**`):

- `@/repositories/intelligence.repository`
- `@/repositories/guided-session.repository`
- `@/repositories/study.repository`
- `@/services/dashboard.service` / `dashboardService` via `@/services`
- `@/services/recommendation.service` e padrões `**/recommendation.service*`

### LE-12 — Applications (`modules/**`, `app/**`, `components/**`)

Além do acima, proibido:

- `@/repositories` e `@/repositories/**`
- `@/lib/supabase/client` e `@/lib/supabase/server` (Supabase pedagógico)

### API permitida para runtime pedagógico

Somente contratos públicos de `@/learning_engine`:

- `learningEngineService`
- `updateLearningState`
- `clearLearningEngineSnapshotCache`
- `useMentorSlice` / `useSessionSlice`
- `useActiveLearningSession` / `getActiveSession` (PR-S2-02)
- `useReviewContext` / `useMindMapContext` / `useAiContext`
- tipos públicos do barrel

---

## Grandfather (bypasses existentes)

| ID | Arquivo | Import permitido só neste arquivo | Próxima PR |
|----|---------|-----------------------------------|------------|
| BP-01 | `modules/study/hooks/use-guided-session.ts` | `guidedSessionRepository` | **Eliminado em PR-S2-03** |
| BP-16 | `modules/subjects/hooks/use-subjects.ts` | `subjects.repository` | Subjects Ownership |
| BP-17 | `modules/auth/**` | Supabase Auth client | Fora do LE |

---

## `recommendation.service`

**Não existe no codebase e não deverá ser criado.**

Recomendações são ownership exclusivo do Learning Engine:

- persistência de missão/recs de usuário no LE repository
- Knowledge Layer / `intelligenceRepository` apenas como adapter interno do LE
- consumidores usam `learningEngineService` / Mentor Slice / contexts

Criar `services/recommendation.service.ts` é regressão — bloqueado por ESLint.

---

## `dashboard.service`

**Deprecated** desde PR-S2-01.

- Marcado com `@deprecated` no arquivo e no barrel `services/index.ts`
- Imports bloqueados por ESLint em Applications e camadas externas
- Removido em **PR-S2-05**

Use `useMentorSlice` / `useReviewContext`.

---

## Critérios de aceite

- [x] ESLint impede novos imports proibidos
- [x] Nenhum código funcional de produto alterado (apenas docs, ESLint, deprecation, barrels)
- [x] Nenhum comportamento de runtime alterado
- [x] Nenhuma tela alterada
- [x] Session Lifecycle intocado
- [x] Bypasses existentes não corrigidos (somente freeze)
