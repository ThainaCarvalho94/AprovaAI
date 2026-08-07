# Learning Engine — Cérebro Oficial do Mentor Concursos

Única fonte oficial de inteligência, recomendações e métricas da plataforma.

Nenhum módulo de produto deve implementar algoritmo próprio de prioridade, domínio, missão, revisão ou preparação.

Documento canônico completo: [`LEARNING_ENGINE_ARCHITECTURE.md`](./LEARNING_ENGINE_ARCHITECTURE.md).

---

## Arquitetura final (LE-11 / LE-12)

```
Applications (Dashboard, Sessão, Coach, IA, Mind Map, Questões, Flashcards, …)
        │  import exclusivo de @/learning_engine
        ▼
┌───────────────────────────────────────────────────────────┐
│  API PÚBLICA  (@/learning_engine)                         │
│  · learningEngineService / updateLearningState            │
│  · createLearningEngine / fulfillDashboard (PR-CI-04)    │
│  · fulfillStudySession (PR-CI-05; Guided via mode)       │
│  · useMentorSlice / useSessionSlice                        │
│  · useActiveLearningSession (PR-S2-02)                    │
│  · useDueFlashcards (PR-S2-04)                            │
│  · useStatistics* (PR-S2-07)                              │
│  · useReviewContext / useMindMapContext / useAiContext    │
│  · Lifecycle da Missão                                    │
└───────────────────────────────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────────────────────────────┐
│  LEARNING ENGINE (interno)                                │
│  · services/ · factories/ · hooks/ · utils/ · repos/ …    │
└───────────────────────────────────────────────────────────┘
        │                              │
        ▼                              ▼
┌──────────────────────┐    ┌──────────────────────────────┐
│  INTERNAL PORTS      │    │  Consumer Runtime (PR-CI-05)  │
│  study · questions · │    │  → Dashboard + Session wired │
│  flashcards · …      │    │  → Knowledge Services        │
└──────────────────────┘    └──────────────────────────────┘
        │
        ▼
Adapters → Product Services / Repositories → Persistência
```

Sprint 2 encerrada tecnicamente em **PR-S2-08** (cleanup). Gate seguinte: **AV-02 Final**.

Sprint 4 (Consumer Integration): `createLearningEngine().fulfillDashboard()` / `fulfillStudySession()` / `fulfillCoach()` / `fulfillReview()` / `fulfillPractice()` / `fulfillMentor()` orquestram Dashboard, Study Session, Coach, Review, Practice e Mentor AI (PR-CI-11 · `consumer-integration-complete` · AT-CI-00…10). Guided Study = capability da Session (`mode: 'guided'`). Product consumers importam exclusivamente `@/learning_engine`. LE não importa `@/knowledge_layer` direto (CI encapsula KS).

---

## Pipeline

```
Questões (por tentativa) / Flashcards (por revisão) / Sessão (completeStudySession)
    ↓
updateLearningState (pipeline LE-03)
    ↓
Snapshot + Preparation + Missão + Mission Card
    ↓
Mentor Slice  ←── API pública principal (React Query)
    ├── useSessionSlice()      (+ runtime)
    ├── useReviewContext()
    ├── useAiContext()
    └── useMindMapContext()   (+ árvore do Assunto)
```

### Exceção documentada — `finishPracticeSession`

`useFinishPracticeSession` **não** chama `updateLearningState()`.

Cada resposta já passou por `submitQuestionAttempt` → `updateLearningState`. O finish apenas encerra a sessão de prática e invalida o cache React Query.

Outras exceções de escrita:

| Porta | `updateLearningState`? | Nota |
|-------|------------------------|------|
| `submitQuestionAttempt` | Sim, se `userContestId` | Sem concurso → skip |
| `reviewFlashcard` | Sim, se `userContestId` | Sem concurso → skip |
| `completeStudySession` | Sempre | Inclui complete mission quando há `recommendationId` |
| `finishPracticeSession` | **Não** | Já atualizado por tentativa |
| `restartPracticeSession` | **Não** | Só reinicia fila + invalida RQ |

---

## Fluxo

```
Escrita  →  updateLearningState  →  invalidateAfterLearningUpdate
                                         ↓
Leitura  →  learningEngineKeys.mentorSlice  →  slices / contexts
```

---

## APIs públicas

| API | Uso |
|-----|-----|
| `learningEngineService` | Fachada única de I/O e orquestração |
| `updateLearningState` | Pipeline de escrita (atalho do service) |
| `useMentorSlice()` | ViewModel completo do Mentor |
| `useSessionSlice()` | Sessão + Guided runtime + lifecycle da missão (LE-12 / PR-S2-03) |
| `useActiveLearningSession()` | Descoberta de sessão ativa (LE-12 / PR-S2-02) |
| `learningEngineService.getActiveSession()` | Mesma descoberta fora de React |
| `useDueFlashcards()` | Fila de flashcards due (LE-12 / PR-S2-04) |
| `learningEngineService.listDueFlashcards()` | Mesma fila fora de React |
| `useStatisticsSummary()` / `useWeekHours()` / `useAccuracyBySubject()` | Métricas agregadas Statistics (LE-12 / PR-S2-07) |
| `learningEngineService.getStatisticsSummary|WeekHours|AccuracyBySubject()` | Mesmas métricas fora de React |
| `useReviewContext()` | Revisões oficiais — tópicos (LE-09) |
| `useMindMapContext()` | Inteligência do Mapa Mental (LE-08) |
| `useAiContext()` | Contexto para IA (LE-07) |
| Lifecycle da Missão | `start/pause/resume/complete/expire/cancel` no service; ações também em `useSessionSlice` |

### Exemplos

```ts
import {
  learningEngineService,
  updateLearningState,
  useActiveLearningSession,
  useDueFlashcards,
  useMentorSlice,
  useSessionSlice,
  useStatisticsSummary,
  useWeekHours,
  useAccuracyBySubject,
  useReviewContext,
  useMindMapContext,
  useAiContext,
} from '@/learning_engine'

// Dashboard
const mentor = useMentorSlice()
const reviews = useReviewContext()

// Sessão / Coach
const session = useSessionSlice()

// Mind Map
const mindMap = useMindMapContext(topicId, mode)

// IA
const ai = useAiContext()
// ou: await learningEngineService.getAiContext(contestId, userId)

// Escrita (Questões / Flashcards / Sessão)
await updateLearningState({ userContestId, userId })
// ou: learningEngineService.submitQuestionAttempt / reviewFlashcard / completeStudySession
```

---

## APIs internas

| Área | Conteúdo | Regra |
|------|----------|--------|
| `utils/` | Algoritmos, builders de slices/contexts | Somente dentro do LE |
| `repositories/` | `loadSnapshot`, cache, missões persistidas | Somente dentro do LE |
| `constants/` | Pesos, thresholds, XP | Somente dentro do LE |
| `services/` / `hooks/` / `types/` | Implementação | Não importar de fora — use o barrel |
| `LearningEngineSnapshot` | Modelo interno de dados | Não consumir na UI; usar slices/contexts |

---

## Regras obrigatórias

1. **Código novo** importa apenas de `@/learning_engine` (API pública).
2. **Proibido** importar `utils/`, `repositories/`, `constants/`, `internal/`, `services/`, `hooks/`, `types/` fora do módulo (ESLint `no-restricted-imports`).
3. **Repositories** nunca fora do Learning Engine — use `learningEngineService.getSnapshot` / `invalidateSnapshotCache`.
4. **Algoritmos** não são reimplementados em módulos de produto.
5. **React Query:** ownership de leitura = `learningEngineKeys.mentorSlice` (sem dualidade com snapshot RQ).
6. Labels de UI (`formatMinutesLabel`, etc.) ficam em `@/lib/format`, não no LE.
7. **LE-12 freeze:** Applications não importam `repositories/**`, `dashboard.service`, `intelligenceRepository`, `guidedSessionRepository`, `study.repository` nem Supabase pedagógico.
8. **`recommendation.service` não existe** e não deve ser criado — recomendações só via `@/learning_engine`.
9. **`dashboard.service` foi removido (PR-S2-05)** — Dashboard via Mentor Slice / Review Context.
10. **Ports internos (PR-S2-06):** `learning-engine.service` / repository não importam `studyService`, `questionsService`, `flashcardsService`, `knowledgeRepository` nem `intelligenceRepository` — só via `learning_engine/internal/*.port`.
11. **`statistics.service` foi removido (PR-S2-07)** — Statistics via `useStatistics*` / `getStatistics*`; streak/meta do snapshot (SoT compartilhada com Dashboard).
12. **PR-S2-08:** sem shims de migração, sem query keys legadas (`statisticsKeys` / `flashcardsKeys.due` / `studyKeys.todayStats|activeSession`); grandfather ESLint só BP-16 e BP-17.
13. **IA:** leitura de contexto só via `useAiContext` / `learningEngineService.getAiContext`; `ai.service` = transporte LLM.

---

## Snapshot / cache (LE-11)

```
React Query: learningEngineKeys.mentorSlice   ← única query pública
        ↓
learningEngineService.getMentorSlice
        ↓
buildMentorSlice (interno; usa snapshot do repository)

useReviewContext / useAiContext → select sobre mentorSlice
useSessionSlice → mentor.session + runtime (via learningEngineService.guidedSession)
useMindMapContext → mentor + árvore subjects
```

Ownership detalhado: `lib/react-query/CACHE_OWNERSHIP.md`.

Invalidação: `learningEngineService.invalidateSnapshotCache` + `learningEngineKeys.all` (via `invalidateAfterLearningUpdate` / troca de concurso).

Prefetch de missão: `learningEngineKeys.mentorSlice` (não snapshot).

---

## Regra de ouro

> Toda recomendação (Missão, Próximo Estudo, Prioridades, Coach, Revisões, Preparation Index, Plano Diário) sai exclusivamente do Learning Engine — e todo código novo entra **somente** pela API pública acima.
