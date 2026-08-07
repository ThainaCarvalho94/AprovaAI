# Learning Engine — Architecture (LE-11)

Documento canônico da arquitetura consolidada do Learning Engine.

Complementa o [`README.md`](./README.md). Não descreve algoritmos internos — apenas fronteiras, ownership e contratos.

---

## Visão Geral

O Learning Engine é o cérebro oficial do Mentor Concursos: recomendações, missão, preparação, revisões, coach e contextos para IA / Mind Map / Sessão.

Fluxo arquitetural oficial (LE-12 / PR-S2-08):

```
Applications (modules / app / components)
        ↓
Public Learning Engine API  (@/learning_engine)
        ↓
Learning Engine (service / hooks / utils / repository)
        ↓
Internal Ports  (learning_engine/internal/*.port)
        ↓
Adapters  (guided-session.service, study.service, …)
        ↓
Product Services / Repositories
        ↓
Persistência
```

**Princípio:** nenhum caminho alternativo para runtime pedagógico; Applications importam exclusivamente `@/learning_engine`.

---

## Pipeline

Pipeline oficial de escrita: `learningEngineService.updateLearningState` (LE-03).

Passos (imutáveis nesta história):

1. Completar missão (quando aplicável)
2. Invalidar cache de snapshot em memória
3. Carregar snapshot fresco
4–5. Preparation Index + Learning Metrics
6. Hidratar Daily Mission do dia
7. Mission Card

### Portas de escrita e `updateLearningState`

| Porta pública | Chama `updateLearningState`? | Exceção |
|---------------|------------------------------|---------|
| `submitQuestionAttempt` | Sim | Skip se `!userContestId` |
| `reviewFlashcard` | Sim | Skip se `!userContestId` |
| `completeStudySession` | Sempre | — |
| `finishPracticeSession` (módulo Questões) | **Não** | Cada tentativa já atualizou o LE; finish só fecha a sessão e invalida RQ |
| `restartPracticeSession` | **Não** | Reinicia fila + invalida RQ |

---

## Slices

| Slice | Papel | Consumo |
|-------|--------|---------|
| **Mentor Slice** | ViewModel completo (dashboard + session + missão + prep + reviews + coach) | `useMentorSlice()` — query canônica |
| **Dashboard Slice** | Nested em `mentor.dashboard` | Via Mentor Slice |
| **Session Slice** | Nested em `mentor.session` + runtime (timer/etapas) | `useSessionSlice()` |

Builders internos: `utils/mentor-slice.ts`, `dashboard-slice.ts`, `session-slice.ts`.

---

## Contexts

| Context | Hook / Service | Fonte |
|---------|----------------|-------|
| **Review Context** | `useReviewContext` / `getReviewContext` | select / map da Mentor Slice |
| **Mind Map Context** | `useMindMapContext` | Mentor Slice + árvore Subjects |
| **AI Context** | `useAiContext` / `getAiContext` | map da Mentor Slice |

Sem consultas LE duplicadas; sem algoritmos locais nos módulos de produto.

---

## API Pública

Importar **somente** de `@/learning_engine`:

```ts
import {
  learningEngineService,
  updateLearningState,
  useMentorSlice,
  useSessionSlice,
  useReviewContext,
  useMindMapContext,
  useAiContext,
  type MentorSlice,
  type SessionSlice,
  type ReviewContext,
  type MindMapContext,
  type AiLearningContext,
} from '@/learning_engine'
```

| Export | Tipo |
|--------|------|
| `learningEngineService` | Fachada I/O |
| `updateLearningState` | Atalho do pipeline |
| `useMentorSlice` | Hook leitura |
| `useSessionSlice` | Hook sessão + lifecycle |
| `useStatisticsSummary` / `useWeekHours` / `useAccuracyBySubject` | Métricas agregadas (PR-S2-07) |
| `useReviewContext` | Hook revisões |
| `useMindMapContext` | Hook mind map |
| `useAiContext` | Hook IA |
| tipos de `types/public` | Contratos |

---

## API Interna

Bloqueada por ESLint `no-restricted-imports` fora de `learning_engine/**`:

- `@/learning_engine/utils` (+ `/*`)
- `@/learning_engine/repositories` (+ `/*`)
- `@/learning_engine/constants` (+ `/*`)
- `@/learning_engine/internal` (+ `/*`)
- `@/learning_engine/services` (+ `/*`)
- `@/learning_engine/hooks` (+ `/*`)
- `@/learning_engine/types` (+ `/*`, incluindo `types/public`)

Configuração: `eslint.config.mjs` (LE-11 + LE-12).

---

## Freeze de fronteira (LE-12 / PR-S2-01)

Proteção arquitetural contra **novos** bypasses durante a Sprint 2.
Não elimina bypasses inventariados no Architecture Audit LE-12.

### Applications (`modules/**`, `app/**`, `components/**`) — proibido importar

| Alvo | Motivo |
|------|--------|
| `@/repositories` / `@/repositories/**` | Sem acesso direto a persistência |
| `intelligenceRepository` | Interno ao LE via `intelligencePort` (PR-S2-06) |
| `guidedSessionRepository` | Sessão via Session Slice / Platform Reset |
| `study.repository` | Sessão ativa / stats via LE |
| `@/services/dashboard.service` / `dashboardService` | **Removido em PR-S2-05** — Mentor Slice |
| `@/services/statistics.service` / `statisticsService` | **Removido em PR-S2-07** — `useStatistics*` / snapshot |
| `@/services/recommendation.service` | **Não existe e não deve ser criado** |
| `@/lib/supabase/client` / `server` | Supabase pedagógico fora de Applications |
| Internos do LE (`utils`, `services`, `hooks`, `types`, `repositories`, `internal`, `constants`) | Só barrel `@/learning_engine` |

### Exceções grandfather (únicas restantes)

| Arquivo | Bypass | Status |
|---------|--------|--------|
| `modules/subjects/hooks/use-subjects.ts` | BP-16 subjects.repository (Subjects Ownership) | **Mantido** — fora do runtime pedagógico |
| `modules/auth/**` | BP-17 Supabase Auth | **Mantido** — Authentication ownership |

Grandfathers pedagógicos P0/P1 da Sprint 2 foram eliminados (BP-01…BP-11, BP-20). Cleanup P2 em PR-S2-08: BP-07, BP-08 (ADR), BP-13, BP-15, BP-21.

### Bypasses fechados em PR-S2-08 (cleanup)

| ID | Resolução |
|----|-----------|
| BP-07 | Removido `useStudyTodayStats` / `getTodayStats` (código morto; métricas via Mentor Slice) |
| BP-08 | ADR — Questions permanece bounded practice domain (`startSession` no módulo; `submit`/`finish` documentados) |
| BP-13 | `ai.service` = transporte LLM; sem `getAiContext` público; UI lê via `useAiContext` |
| BP-15 | Removido `useStudyTimer` local (zero consumidores; timer = Guided Session LE) |
| BP-21 | Removidos `listActiveStudyPlan` / `listContentGraphRecommendations` (superfície morta) |

### Guided Session Runtime (LE-12 / PR-S2-03)

```
useSessionSlice → learningEngineService.guidedSession → guidedSessionPort
  → guidedSessionRepository / guidedSessionService
```

- `useGuidedSession` é **interno** ao LE (`learning_engine/hooks/`) — não exportado no barrel.
- Applications usam somente `useSessionSlice` via `@/learning_engine`.
- Reset de drafts: `platform/session/**` → `guidedSessionRepository.clear`.

### `recommendation.service`

**Oficialmente inexistente.** Recomendações (missão, daily plan, review schedule, learning path) são ownership exclusivo do Learning Engine (`study_recommendations_user` + builders públicos). Criar `services/recommendation.service` é regressão arquitetural — bloqueado por ESLint.

### `dashboard.service`

**Removido** (LE-12 / PR-S2-05). Dashboard UI consome exclusivamente Mentor Slice / Review Context. Recriar o serviço é regressão — bloqueado por ESLint.

### `statistics.service`

**Removido** (LE-12 / PR-S2-07 / BP-09). Statistics consome `useStatisticsSummary` / `useWeekHours` / `useAccuracyBySubject` via `@/learning_engine`. Streak e meta diária vêm do snapshot (mesma SoT do Dashboard). Agregados de período passam por `statisticsPort`. Recriar o serviço é regressão — bloqueado por ESLint.

---

## Fluxo de Atualização

```
Ação do usuário (questão / flashcard / fim de sessão de estudo)
        ↓
learningEngineService.<porta>
        ↓
updateLearningState()          ← quando aplicável (ver tabela Pipeline)
        ↓
invalidateSnapshotCache (memória)
        ↓
invalidateAfterLearningUpdate  ← learningEngineKeys.all + subjects + extras
        ↓
React Query refetch mentorSlice
        ↓
UI (Dashboard / Sessão / Contexts) atualizada
```

Troca de concurso: `invalidateContestScopedQueries` → limpa Maps + `learningEngineKeys.all`.

---

## Ownership

| Dado | Dono | Consumidores |
|------|------|--------------|
| Snapshot bruto | Repository (Map TTL) + service | Interno; UI não lê |
| Mentor Slice | `learningEngineKeys.mentorSlice` | Toda UI do Mentor |
| Matters / trees | `subjectsKeys` / `knowledgeKeys` | Matérias, Mind Map estrutura |
| Official content | `officialContentKeys` | Sessão / subassunto |

Detalhe: `lib/react-query/CACHE_OWNERSHIP.md`.

---

## React Query (LE-11 / LE-12)

**Queries públicas de leitura:** `learningEngineKeys.mentorSlice`, `activeSession`, `dueFlashcards` e `statistics*`.

| Aspecto | Regra |
|---------|--------|
| Ownership Mentor | `mentorSlice` |
| Ownership sessão ativa | `activeSession` (PR-S2-02) — via `getActiveSession` / `useActiveLearningSession` |
| Ownership fila due | `dueFlashcards` (PR-S2-04) — via `listDueFlashcards` / `useDueFlashcards` |
| Ownership Statistics | `statisticsSummary` / `statisticsWeekHours` / `statisticsAccuracyBySubject` (PR-S2-07) |
| Prefetch (missão) | `activeSession` + `mentorSlice` via `prefetchStudySession` |
| Invalidation | `learningEngineKeys.all` (+ `mentorSlice` em progresso de subjects) |
| Snapshot RQ | Não usar na UI (key residual apenas documental) |
| Contexts | select / composição sobre `mentorSlice` — sem keys próprias ativas |

Eliminada a dualidade `snapshot` RQ ↔ `mentorSlice` nos consumidores e no prefetch.
Eliminados BP-03 / BP-04: Applications não consultam `studyService.findActiveSession`.
Eliminado BP-06: Applications não consultam `flashcardsService.listDue`.
Eliminado BP-09: Applications não consultam `statisticsService` / `user_daily_stats`.
Eliminados BP-10 / BP-11 (PR-S2-06): LE service/repo não importam study/questions/flashcards/knowledge/intelligence — só via `learning_engine/internal/*.port`.

---

## Exemplos

### Dashboard

```ts
const mentor = useMentorSlice()
const review = useReviewContext()
// mentor.data.dashboard / mentor.data.missionCard / review.data.nextReviews
```

### Sessão / Coach

```ts
const session = useSessionSlice()
// session.data (SessionSlice com runtime)
// session.actions.startFromMission / finish / pause / resume
```

### Statistics

```ts
const summary = useStatisticsSummary(period) // PR-S2-07 — API pública LE
const week = useWeekHours()
const accuracy = useAccuracyBySubject(period)
// streak / meta: mesma SoT do Mentor (snapshot)
```

### Questões / Flashcards

```ts
await learningEngineService.submitQuestionAttempt({ ...input, userContestId }, userId)
await learningEngineService.reviewFlashcard({ ...input, userContestId }, userId)
const due = useDueFlashcards(deckId) // fila Review Schedule (PR-S2-04)
// depois: invalidateAfterLearningUpdate(...)
// CRUD de decks/cards: módulo Flashcards (flashcardsService)
```

### IA

```ts
const { data } = useAiContext()
// ou
const ctx = await learningEngineService.getAiContext(contestId, userId)
```

---

## Boas práticas

1. Nunca importar caminhos internos do LE de `modules/` ou `lib/` (exceto o barrel).
2. Não recalcular prioridade / mastery / missão / revisão fora do LE.
3. Preferir hooks públicos; service para mutations e server-side.
4. Após escrita, usar `invalidateAfterLearningUpdate` (não invalidar keys ad hoc).
5. Prefetch só `mentorSlice`, não snapshot.
6. Tipos de produto: importar de `@/learning_engine`, não de `types/public` direto.

---

## Extensão para IA

- Entrada única de leitura: `useAiContext` / `learningEngineService.getAiContext` / `AiLearningContext`.
- `ai.service` é transporte LLM (injeta contexto LE nos providers); Applications não leem contexto via `aiService`.
- `buildAiContestContextFromLearning` mapeia para o DTO do provider (`lib/ai`).
- Proibido: repositories, snapshot bruto, intelligence legado.
- Conteúdo oficial continua via `contentService.getAiContext` (domínio de conteúdo, não LE).

---

## Extensão Mobile

- Mesma API pública (`@/learning_engine`).
- Consumir `useMentorSlice` / `useSessionSlice` / contexts.
- Não duplicar query keys; ownership permanece `mentorSlice`.
- Offline futuro: cachear Mentor Slice serializado, não o snapshot interno.

---

## Architecture Gate (LE-11)

O Learning Engine está **oficialmente consolidado** quando:

- [x] Fronteira ESLint impede APIs internas
- [x] Hooks / adapters / exports deprecated removidos
- [x] Consumidores usam apenas a API pública
- [x] React Query sem dualidade snapshot ↔ mentorSlice na UI
- [x] Pipeline e exceções documentados
- [x] README + este documento alinhados

Comportamento de algoritmos, DB, missão imutável e builders de slice/context **não** foi alterado nesta história — apenas consolidação arquitetural.

## Architecture Gate (LE-12 / PR-S2-01 — Freeze)

- [x] ESLint impede novos imports proibidos em Applications
- [x] `dashboard.service` removido (PR-S2-05)
- [x] `statistics.service` removido (PR-S2-07 / BP-09) — Statistics via API pública LE
- [x] `recommendation.service` documentado como inexistente / proibido
- [x] Barrels públicos revisados (só contratos públicos / sem reexport pedagógico)
- [x] Session Lifecycle (`platform/session/**`) intocado
- [x] Freeze protege contra regressão; bypasses P0/P1 eliminados nas PRs-S2-02…07

## Architecture Gate (LE-12 / PR-S2-08 — Final Cleanup)

- [x] Shims temporários de migração removidos (`useActiveStudySession`, due re-export, timer/todayStats mortos)
- [x] Query keys legadas removidas (`statisticsKeys`, `flashcardsKeys.due`, `studyKeys.activeSession` / `todayStats`)
- [x] `intelligenceRepository` sem métodos mortos (BP-21)
- [x] BP-07 / BP-08 / BP-13 / BP-15 / BP-21 fechados ou ADR
- [x] ESLint: somente grandfather BP-16 e BP-17
- [x] Fluxo oficial Applications → LE API → Ports → Adapters → Persistência
- [x] Pronto para **AV-02 Final**
