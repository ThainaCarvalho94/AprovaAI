# PR-KL-01 — Boundary Freeze & Module Skeleton

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-01 |
| **PR** | PR-KL-01 |
| **Sprint** | Sprint 1 |
| **Tipo** | Proteção arquitetural (sem mudança de comportamento de produto) |
| **Status** | Implementado |
| **Depende de** | G-01, G-02, G-03 (fechados) |
| **Próximo** | PR-KL-02 |

---

## Objetivo

Criar a cerca arquitetural do Knowledge Layer runtime e o skeleton do módulo, **antes** de qualquer persistência ou superfície de consumo — equivalente a PR-S2-01 da LE-12.

Esta PR **não** implementa ingestão, Search nem integração com o LE.

---

## Escopo

1. Pacote/módulo runtime sob `knowledge_layer/` (código) separado da documentação já existente
2. ESLint: Applications / LE não importam internos da KL
3. Regra explícita: `knowledge_layer/**` (código) **não** importa `@/learning_engine`
4. Isolamento documental/código vs Contest `knowledge.service` / `knowledge.repository` / `knowledgePort`
5. README mínimo de ownership do módulo (sem redesenhar KL-01)

## Fora de escopo / O que NÃO muda

- Nenhuma migration
- Nenhum comportamento de produto
- Session Lifecycle (PLA-02)
- Boundary Freeze LE-12
- Contratos KL-01…06
- Contest knowledge*

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Barrel público | `knowledge_layer/index.ts` → `@/knowledge_layer` |
| Skeleton | `internal/`, `core/`, `processing/`, `repositories/`, `services/`, `types/`, `constants/`, `utils/`, `tests/` |
| ESLint | `kl01Paths` / `kl01Patterns` + `klNoLe*` em `eslint.config.mjs` |
| Teste | `npm run test:kl-boundary` |
| Docs | `knowledge_layer/README.md` · nota em KL-01 · Epic Plan §3 |

---

## Critérios de aceite

- [x] ESLint impede novos imports proibidos para internos KL
- [x] AT-01 e AT-02 iniciais passam
- [x] AT-03: Contest knowledge não é reexportado como KL
- [x] Zero mudança funcional em telas/serviços existentes
- [x] G-01…G-03 registrados como decisões fechadas no Epic Plan

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-01 | Boundary freeze | `test:kl-boundary` |
| AT-02 | KL ↛ LE | `test:kl-boundary` |
| AT-03 | Namespace isolation | `test:kl-boundary` |

---

*Mentor Concursos — Knowledge Layer · PR-KL-01*
