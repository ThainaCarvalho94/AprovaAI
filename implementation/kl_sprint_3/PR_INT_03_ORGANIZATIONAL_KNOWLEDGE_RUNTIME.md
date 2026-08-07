# PR-INT-03 — Organizational Knowledge Runtime

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-03 |
| **PR** | PR-INT-03 |
| **Alias** | Organizational Knowledge Runtime |
| **Sprint** | Sprint 3 — Knowledge Intelligence |
| **Tipo** | Lifecycle organizacional (Subject/Topic/Concept/Relation) |
| **Status** | Implementado |
| **Depende de** | PR-INT-02 · AV-INT-01 |
| **Próximo** | PR-INT-04 — Assembled Context Port & Interpretation Core ✅ |
| **Arquitetura** | [`../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md`](../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md) (KL-INT-01) |

---

## Objetivo

Implementar o lifecycle organizacional das entidades do bounded context Intelligence — exclusivamente administração de conhecimento organizacional.

Esta PR **não** executa interpretação, recommendation, Signals, Ranking, IA, Learning Engine ou Mentor AI.

---

## Escopo

1. `OrganizationalKnowledgeService` (create / update / archive / obsolete / resolve*)
2. Ports internos `OrganizationalWritePort` / `OrganizationalReadPort` (+ repo unificado)
3. Adapter in-memory para Subject / Topic / Concept / Relation
4. Wiring em `createIntelligenceRuntime`
5. Contratos de ownership em `KL_INTELLIGENCE_REPOSITORY`
6. AT-INT-02 + inclusão em `test:kl`

## Fora de escopo / O que NÃO muda

- Interpretation / Recommendation / Signals / Outcomes / Ranking
- Summary / Graph View lifecycle (PR-INT-08)
- IA / LLM / Learning Engine / Mentor AI
- Search Runtime / Foundation Runtime
- Extensão da API pública `@/knowledge_layer` (PR-INT-09)
- Acesso direto ao Search Runtime

---

## Lifecycle

| Entidade | create | update | archive | obsolete | resolveCurrent |
|----------|--------|--------|---------|----------|----------------|
| Subject | active | attrs | archived + `deleted_at` | ≡ archive | active ∧ sem delete |
| Topic | active (exige Subject) | attrs | archived + `deleted_at` | merge → `merged` | active ∧ sem delete |
| Concept | active | attrs | archived + `deleted_at` | merge → `merged` | active ∧ sem delete |
| Relation | active | soft attrs; type/confidence/endpoints → invalidate + recreate | archived + `deleted_at` | invalidate | active ∧ sem delete |

Invariantes: sem mastery; Relation nunca aponta a Asset; Intelligence não escreve `kl_core` / `kl_search`.

---

## Dependency Direction

```
Knowledge Intelligence
    ↓
kl_intelligence (org. facts)
    ↓ (FK read: workspace_id)
Foundation Runtime (read only)
```

Search Runtime **não** é acessado nesta PR (INT-05). Interpretation (PR-INT-04) consumirá Assembled Context via port.

---

## Critérios de aceite

- [x] `OrganizationalKnowledgeService` implementado
- [x] Lifecycle organizacional completo
- [x] Nenhum algoritmo de interpretação
- [x] Nenhuma recomendação
- [x] Nenhuma alteração da Foundation
- [x] Nenhuma alteração do Search Runtime
- [x] Suíte `test:kl` verde (AT-INT-02 incluso)

---

## Artefatos

| Artefato | Caminho |
|----------|---------|
| OrganizationalKnowledgeService | `knowledge_layer/intelligence/services/organizational-knowledge.service.ts` |
| OrganizationalKnowledgeServicePort | `knowledge_layer/intelligence/ports/organizational.port.ts` |
| Org repository port + in-memory | `knowledge_layer/intelligence/internal/organizational-repository.port.ts` |
| Factory | `knowledge_layer/intelligence/factories/create-intelligence-runtime.ts` |
| Repo contracts | `knowledge_layer/repositories/kl-intelligence.repository.ts` |
| Runtime meta | `knowledge_layer/intelligence/runtime-meta.ts` |
| Teste | `npm run test:kl-intelligence-org` |

---

## Testes

| ID | Nome | Suite |
|----|------|-------|
| AT-INT-02 | Org. lifecycle · ownership · resolveCurrent · isolamento | `test:kl-intelligence-org` |
| AT-INT-00 | Boundary Intelligence preservada | `test:kl-intelligence-boundary` |
| AT-INT-01 | Persistência física `kl_intelligence` | `test:kl-intelligence-persistence` |

---

## Conformidade AV-INT-01

| Observação / regra | Status |
|--------------------|--------|
| G-INT-01 runtime sob `intelligence/**` | ✅ |
| G-INT-02 sem LE/Mentor | ✅ |
| INT-04 sem write `kl_core` / `kl_search` | ✅ |
| INT-05 sem leitura `kl_search` | ✅ |
| INT-07 Outcomes/Signals sem tabela | ✅ |
| Org. facts sem mastery; Relations sem Asset | ✅ |
| Search/Foundation intocados | ✅ |
| Sem IA / Recommendation | ✅ |

---

## Readiness para PR-INT-04

Organizational Knowledge Runtime + AT-INT-02 verdes autorizam **PR-INT-04 — Assembled Context Port & Interpretation Core** (sem alterar Foundation/Search; Interpretation consome Assembled Context only).

---

*Mentor Concursos — Knowledge Layer · PR-INT-03 · Sprint 3*
