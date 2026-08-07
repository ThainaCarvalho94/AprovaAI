# Ownership de Query Keys — Contest / Matérias

Hierarquia canônica (cada dado tem um único proprietário; demais módulos só consomem):

```
Contest (contestsKeys)
  ↓
Subjects (subjectsKeys)          ← lista de matérias + assuntos flat
  ↓
Knowledge (knowledgeKeys)        ← árvores, subassuntos, objetivos
  ↓
Official Content (officialContentKeys)
  ↓
Learning Engine (learningEngineKeys.mentorSlice)  ← recomendações / mentor (LE-11)
  ↓
Dashboard / Sessão / Mind Map / IA / Coach        ← consumidores
```

---

## subjectsKeys

| Key | Dono | Consumidores | TTL | Dependências |
|-----|------|--------------|-----|--------------|
| `matters(userId, contestId)` | SubjectsRepository → mattersService → `useContestMatters` | Matérias, Mind Map | 60s | Contest ativo |
| `topics(userId, contestSubjectId)` | `useContestMatter` (seed a partir de matters) | Lista de assuntos | 60s | matters |
| `topic(userId, topicId)` | `useContestTopic` (seed a partir de matters / topicTree) | Subassunto (resolve matéria) | 60s | matters ou knowledge |

**Não unificar com Mentor Slice:** o LE guarda matters/topics em DTO reduzido (sem ícones, statusLabel, nested topics completos). Fonte oficial da UI Matérias permanece `subjectsKeys.matters`.

Coalesce de rede: `subjectsRepository.listMatters` compartilha promise/TTL com o caminho do LE (evita SELECT paralelo).

---

## knowledgeKeys

| Key | Dono | Consumidores | TTL | Dependências |
|-----|------|--------------|-----|--------------|
| `topicTrees(userId, contestSubjectId)` | KnowledgeRepository | Prefetch / listagens | 60s | Subjects matter |
| `topicTree(userId, topicId)` | `useContestTopicTree` | Detalhe do assunto, Mind Map | 60s | — |
| `subtopics(userId, topicId)` | `useContestSubtopics` (seed do tree) | Sessão de estudos | 60s | topicTree |
| `subtopic(userId, subtopicId)` | `useContestSubtopic` | Detalhe subassunto, sessão | 60s | topicTree |
| `objectives(userId, subtopicId)` | `useContestObjectives` (seed) | Derivados | 60s | subtopic |

Write-through: ao carregar `topicTree`, seeds em `subjectsKeys.topic`, `subtopics`, `subtopic`, `objectives`.

---

## officialContentKeys

| Key | Dono | Consumidores | TTL |
|-----|------|--------------|-----|
| `content(officialSubtopicId)` (+ theory, examples, …) | contentService / seções | Subassunto, sessão | global 60s |

---

## learningEngineKeys (LE-11 / LE-12)

| Key | Dono | Consumidores | TTL |
|-----|------|--------------|-----|
| `mentorSlice(userId, contestId)` | `getMentorSlice` | Query pública do Mentor — Dashboard / Sessão / Coach / Home / Mind Map / Widgets / Mobile / IA | 30s |
| `activeSession(userId, contestId, scopeId)` | `getActiveSession` / `useActiveLearningSession` | Topic / Subtopic Detail / prefetch (LE-12 / PR-S2-02) | 60s |
| `dueFlashcards(userId, contestId, deckId?)` | `listDueFlashcards` / `useDueFlashcards` | Flashcards screen / Guided flashcards step (LE-12 / PR-S2-04) | default |
| `statisticsSummary` / `statisticsWeekHours` / `statisticsAccuracyBySubject` | `getStatistics*` / `useStatistics*` | Statistics screen (LE-12 / PR-S2-07) | default |
| `snapshot` | Repository (memória) — **não usar na UI** | Interno do service | 30s repo |
| `aiContext` / `mindMapContext` / `reviewContext` | docs / invalidação ampla | Hooks leem `mentorSlice` via select / composição | — |

`useAiContext` / `useReviewContext` usam a mesma `mentorSlice` + `select`.

`useDueFlashcards` é query própria (`dueFlashcards`) — fila SRS de cards; não deriva do Mentor Slice.

`useMindMapContext` reutiliza `useMentorSlice` + árvore Subjects.

`useSessionSlice` lê `mentor.session` + aplica runtime.

A **Mentor Slice** monta o ViewModel completo no service a partir das saídas de `updateLearningState` (snapshot + preparation + mission + card).

**Dashboard Slice** e **Session Slice** permanecem como ViewModels aninhados (`mentor.dashboard` / `mentor.session`) — sem alterar algoritmos.

**Regra:** nunca carregar novo snapshot em memória se já houver entrada fresh no Map do repositório; UI sempre via `mentorSlice`.

### snapshotCache (Map em memória) — fail closed

Owner: `learning_engine/repositories/snapshot-cache.ts` (via `learningEngineRepository.loadSnapshot`).

| Regra | Obrigação |
|-------|-----------|
| Chave | `${userId}:${userContestId ?? 'active'}` — **somente** com `userId` válido |
| Proibido | Segmentos de usuário `session`, `anonymous`, `default` (e string vazia) |
| Sem userId válido | Não lê nem grava o Map (fail closed); loader pode correr sem cache |
| Dual-key | Após resolve, a chave de request é removida se diferir da chave canônica |
| Invalidação particionada | Exige `userId` válido; sem dono → noop (exceto clear total sem args) |
| Clear total | `clearLearningEngineSnapshotCache()` / `invalidateSnapshotCache()` sem args — Session Reset (PR futura) |

Hooks LE (`useMentorSlice` / `useAiContext` / `useReviewContext`) **não** disparam query sem `userId` e **não** usam `anonymous` na query key.

---

## dashboardKeys

**Removidas em PR-S2-05 (BP-20).** Profile, dailyGoal, quickStats e revisões vêm de `learningEngineKeys.mentorSlice` / Review Context. Não reintroduzir keys `dashboard`.

---

## studyKeys

Namespace residual (`studyKeys.all`) para invalidação Contest/sessão. **Sem queries oficiais.**

| Key (removida) | Status |
|----------------|--------|
| `todayStats` | **Removida em PR-S2-08 (BP-07)** — métricas do dia via Mentor Slice |
| `activeSession` | **Removida em PR-S2-08** — use `learningEngineKeys.activeSession` |

---

## statisticsKeys

**Removidas em PR-S2-08.** Ownership canônico exclusivo: `learningEngineKeys.statistics*`. Não reintroduzir namespace `statistics` paralelo.

---

## Prefetch inteligente

| Evento | Prefetch |
|--------|----------|
| Abrir Matéria | `subjectsKeys.topics` (já seed) + `knowledgeKeys.topicTree` dos primeiros assuntos |
| Abrir Topic | `knowledgeKeys.topicTree` / subtopics |
| Abrir Subtopic | `officialContentKeys.content` |
| Iniciar Missão / abrir subassunto | **`learningEngineKeys.activeSession`** + **`learningEngineKeys.mentorSlice`** |

---

## Invalidação

| Evento | Escopo |
|--------|--------|
| Troca de concurso | `invalidateContestScopedQueries` (nuclear + limpa Maps) |
| Sessão / questões / flashcards | `invalidateAfterLearningUpdate` → `learningEngineKeys.all` + subjects + extras |
| Progresso subjects | `invalidateSubjectsProgress` também invalida `mentorSlice` do escopo |
| Session Reset (etapa 1) | `resetAppQueryClient()` → `queryClient.clear()` — owner React Query; orquestração em PR futura |

### QueryClient — Session Reset etapa 1

Owner: `lib/react-query/app-query-client.ts` (vinculado em `QueryProvider`).

| API | Papel |
|-----|-------|
| `bindAppQueryClient` | Registra o singleton do provider |
| `getAppQueryClient` | Leitura do client fora da árvore React (orquestrador futuro) |
| `resetAppQueryClient` | Clear total do cache de consultas (PLA-02 §8 #1); idempotente |

Não limpa Maps do LE, localStorage, drafts nem holders — ownership exclusivo do cache RQ.

---

## O que NÃO unificar

1. **`subjectsKeys.matters` ↔ `learningEngineKeys.mentorSlice`** — shapes diferentes; LE precisa de stats/perfil/missão além de matérias.
2. **Dashboard profile/stats** — só via Mentor Slice (`learningEngineKeys.mentorSlice`); sem `dashboardKeys`.
3. **Snapshot em memória do repository** — não é query React Query da UI; não reintroduzir dualidade RQ.
