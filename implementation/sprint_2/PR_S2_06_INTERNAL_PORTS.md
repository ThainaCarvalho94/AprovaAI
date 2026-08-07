# PR-S2-06 — Internal Ports do Learning Engine

| Campo | Valor |
|-------|-------|
| **Epic** | LE-12 |
| **PR** | PR-S2-06 |
| **Sprint** | Sprint 2 |
| **Tipo** | Refactor de dependências internas (elimina BP-10 + BP-11) |
| **Status** | Implementado |
| **Depende de** | PR-S2-01 … PR-S2-05, AV-02A |

---

## Objetivo

Eliminar acoplamento interno do Learning Engine a serviços/repos de produto,
substituindo dependências diretas por **ports/adapters** em `learning_engine/internal`.

Esta PR **não** altera comportamento funcional nem API pública.

Elimina:

| Bypass | Antes |
|--------|--------|
| **BP-10** | `learning-engine.service` → `studyService` / `questionsService` / `flashcardsService` / `knowledgeRepository` (+ `knowledgeService`) |
| **BP-11** | `learning-engine.repository` → `intelligenceRepository` (+ `knowledgeRepository`) em `@/repositories` |

---

## Fluxo (após)

```
Learning Engine (service / repository)
        ↓
Internal Ports (learning_engine/internal/*.port)
        ↓
Adapters (product services / repositories)
        ↓
Persistência
```

Ports:

| Port | Encapsula |
|------|-----------|
| `studyPort` | `studyService` (findActive / start / finish) |
| `questionsPort` | `questionsService.submitAttempt` |
| `flashcardsPort` | `flashcardsService.listDue` / `review` |
| `knowledgePort` | `knowledgeRepository` + `knowledgeService.getTopicTree` |
| `intelligencePort` | `intelligenceRepository.loadSnapshot` |
| `guidedSessionPort` | já existia (PR-S2-03) |

---

## O que mudou

1. Novos ports em `learning_engine/internal/`
2. `learning-engine.service` importa apenas ports (não `@/services/study|questions|flashcards|knowledge`)
3. `learning-engine.repository` usa `intelligencePort` + `knowledgePort`
4. ESLint: dentro do LE (exceto `internal/` e `*.test.ts`), imports de produto são erro
5. Teste `npm run test:internal-ports`

## O que NÃO mudou

- API pública `@/learning_engine`
- Session Lifecycle (`platform/session/**`)
- Statistics / Questions runtime / Authentication
- Comportamento funcional (Active Session, Guided Session, Review Schedule, Mentor, Dashboard, Coach)

---

## Critérios de aceite

- [x] BP-10 eliminado
- [x] BP-11 eliminado
- [x] `learning-engine.service` não importa serviços de produto diretamente
- [x] `intelligenceRepository` não é dependência direta do repository LE
- [x] Nenhuma API pública muda
- [x] Nenhum comportamento funcional muda
- [x] Session Lifecycle inalterado
