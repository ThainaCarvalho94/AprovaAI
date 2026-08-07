# PR-INT-02 — Intelligence Physical Persistence Foundation

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-03 |
| **PR** | PR-INT-02 |
| **Alias** | Physical Persistence `kl_intelligence` |
| **Sprint** | Sprint 3 — Knowledge Intelligence |
| **Tipo** | Persistência física organizacional + derivada |
| **Status** | Implementado |
| **Depende de** | PR-INT-01 · AV-INT-01 |
| **Próximo** | PR-INT-03 — Organizational Knowledge Runtime |
| **Arquitetura** | [`../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md`](../../knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md) (KL-INT-01) · [`../../knowledge_layer/persistence/PHYSICAL_PERSISTENCE_MODEL.md`](../../knowledge_layer/persistence/PHYSICAL_PERSISTENCE_MODEL.md) (KL-03.3) |

---

## Objetivo

Materializar o schema físico **`kl_intelligence`** conforme KL-03.3 e KL-INT-01 — exclusivamente estruturas organizacionais e derivadas do bounded context Intelligence.

Esta PR **não** implementa interpretação, recommendation, ranking, Signals, Outcomes, IA, providers, services de lifecycle nem pipelines.

---

## Escopo

1. Migration DDL para `kl_intelligence` (subject, topic, concept, relation, summary, graph_view)
2. PKs, FKs necessárias, índices estruturais, timestamps, metadados
3. Catálogo físico + tipos estruturais + ownership de repository (sem I/O)
4. Runtime metadata `persistence: true` · phase `PR-INT-02`
5. AT-INT-01 + inclusão em `test:kl`

## Fora de escopo / O que NÃO muda

- Interpretation / Recommendation / Signals / Outcomes / Ranking
- IA / LLM / Learning Engine / Mentor AI
- Embeddings / Search Index / Retrieval / Assembly
- Alteração de migrations Foundation (`kl_core` / `kl_processing`) ou Search (`kl_search`)
- Extensão da API pública `@/knowledge_layer`
- Regras de negócio / lifecycle runtime (PR-INT-03+)

---

## Estruturas materializadas (KL-03.3)

| Estrutura | Classe | PK | Notas |
|-----------|--------|----|-------|
| `subject` | Canônico org. | `subject_id` | FK → `kl_core.workspace` |
| `topic` | Canônico org. | `topic_id` | FK → `subject` (1:N) |
| `concept` | Canônico org. | `concept_id` | FK → `kl_core.workspace` |
| `relation` | Canônico org. | `relation_id` | Endpoints polimórficos; nunca Asset |
| `summary` | Derivado | `summary_id` | Âncoras `citation_anchor_ids` (sem FK — `kl_publication` deferido) |
| `graph_view` | Derivado | `graph_view_id` | Projeção regenerável; fato em `relation` |

**Proibidas (ausentes):** outcome, signal, ranking, recommendation, embedding, search_index, asset, document, version, chunk.

---

## Dependency Direction

```
Knowledge Intelligence
    ↓
kl_intelligence
    ↓ (FK read: workspace_id)
Foundation Runtime (kl_core)
```

- `kl_core` / `kl_search` **não** referenciam `kl_intelligence`
- `kl_intelligence` **não** referencia `kl_search` (INT-05)
- Nenhuma dependência inversa

---

## Critérios de aceite

- [x] Schema `kl_intelligence` criado
- [x] Somente estruturas organizacionais + derivadas previstas
- [x] Nenhuma tabela de runtime / Recommendation / Signals / Outcomes
- [x] Nenhuma IA
- [x] Foundation preservada
- [x] Search preservado
- [x] Suíte `test:kl` verde (AT-INT-01 incluso)

---

## Artefatos

| Artefato | Caminho |
|----------|---------|
| Migration | `supabase/migrations/20260731240000_knowledge_layer_intelligence_persistence.sql` |
| Schemas | `knowledge_layer/constants/schemas.ts` |
| Catálogo físico | `knowledge_layer/repositories/physical-catalog.ts` |
| Repo ownership | `knowledge_layer/repositories/kl-intelligence.repository.ts` |
| Tipos | `knowledge_layer/types/persistence.ts` |
| Runtime meta | `knowledge_layer/intelligence/runtime-meta.ts` |
| Teste | `npm run test:kl-intelligence-persistence` |

---

## Testes

| ID | Nome | Suite |
|----|------|-------|
| AT-INT-01 | Persistência física `kl_intelligence` | `test:kl-intelligence-persistence` |
| AT-INT-00 | Boundary Intelligence preservada | `test:kl-intelligence-boundary` |

---

## Conformidade AV-INT-01

| Observação / regra | Status |
|--------------------|--------|
| G-INT-07 `kl_intelligence` = KL-03.3 | ✅ |
| INT-04 / INT-15 — sem entidades de conteúdo de `kl_core` | ✅ |
| INT-05 — sem leitura/FK a `kl_search` | ✅ |
| INT-07 — Outcomes/Signals/Rankings sem tabela | ✅ |
| INT-16 — derivados descartáveis sem apagar canônico | ✅ (estrutura) |
| Search/Foundation intocados | ✅ |
| Sem IA / LE / Mentor | ✅ |

---

## Readiness para PR-INT-03

DDL + catálogo + AT-INT-01 verdes autorizam **PR-INT-03 — Organizational Knowledge Runtime** (lifecycle Subject/Topic/Concept/Relation; sem Signals/IA).

---

*Mentor Concursos — Knowledge Layer · PR-INT-02 · Sprint 3*
