# ADR — Exceções de fronteira remanescentes (PR-S2-08)

| Campo | Valor |
|-------|-------|
| **Epic** | LE-12 |
| **PR** | PR-S2-08 |
| **Status** | Aceito |
| **Data** | 2026-07-31 |

---

## Contexto

O cleanup final da Sprint 2 fecha BP-07 / BP-13 / BP-15 / BP-21 por remoção de código.
**BP-08** permanece como caminho de produto intencional e precisa de contrato explícito.

---

## BP-08 — Questions como bounded practice domain

### Decisão

O módulo Questions continua responsável por:

| Operação | Owner | Notas |
|----------|-------|--------|
| `questionsService.startSession` / restart | Questions (content/practice) | Monta fila de prática; não orquestra missão |
| `learningEngineService.submitQuestionAttempt` | Learning Engine | Pipeline pedagógico + `updateLearningState` |
| `questionsService.finishSession` | Questions | Exceção LE-11: não chama `updateLearningState` (tentativas já passaram pelo LE) |

### Consequências

- Applications de Questions **não** passam `startSession` pelo Session Slice.
- Estado de missão / Mentor Slice atualiza-se nas tentativas (submit), não no start.
- Portar `startSession` para o LE fica fora do escopo Sprint 2 (sem mudança funcional nesta PR).
- ESLint continua a bloquear imports pedagógicos proibidos; Questions usa `questionsService` (domínio de produto permitido via services).

### Alternativa rejeitada nesta PR

Mover `startSession` para Internal Port + Session Slice — exigiria mudança de contrato de UI/RQ e está fora do critério “nenhuma alteração funcional”.

---

## BP-13 — ai.service como transporte LLM

### Decisão

- Leitura de contexto pedagógico: exclusivamente `useAiContext` / `learningEngineService.getAiContext`.
- `ai.service` injeta contexto LE nos providers LLM; **não** expõe `getAiContext` como API de Applications.
- UI atual (`ai-chat-screen`) consome apenas stubs (`getMessages`).

---

## Grandfathers permanentes (fora do runtime pedagógico)

| ID | Owner |
|----|--------|
| BP-16 | Subjects Ownership (`subjects.repository`) |
| BP-17 | Authentication (Supabase Auth) |
