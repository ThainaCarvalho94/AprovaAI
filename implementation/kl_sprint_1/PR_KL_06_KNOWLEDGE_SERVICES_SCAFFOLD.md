# PR-KL-06 — Knowledge Services Scaffold

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-01 |
| **PR** | PR-KL-06 |
| **Sprint** | Sprint 1 |
| **Tipo** | Superfície pública mínima (scaffold) |
| **Status** | Implementado |
| **Depende de** | AV-KL-01A (PASS WITH OBSERVATIONS) |
| **Próximo** | PR-KL-07 |

---

## Objetivo

Introduzir o **scaffold** da porta pública Knowledge Services (antecipação fina de KL-07) — única porta exportável — sem Search/Retrieval/Assembly runtime e sem migrar o Learning Engine.

Equivalente estrutural a PR-S2-06 (ports), porém para uma superfície nova (não migração de bypass).

---

## Escopo entregue

1. Barrel público `@/knowledge_layer` exporta exclusivamente Services + Ports + Factory
2. Fachada Knowledge Services (`createKnowledgeServices`) com readiness + sub-portas
3. Internals (core / processing / repositories) permanecem atrás da fachada
4. LE continua em Contest `knowledgePort` até Sprint de integração
5. Thin contract G-04 registrado — sem fechar KL-07/KL-09 completos

## Fora de escopo (preservado)

- Search / Retrieval / Context Assembly APIs
- Intelligence / Recommendation
- Swap LE `knowledgePort` → KL
- Mentor AI grounding
- DTOs de Consumer Context (KL-06.4)
- Wiring SQL / queries de repositório

---

## Artefatos

| Artefato | Papel |
|----------|--------|
| `knowledge_layer/ports/**` | Contratos públicos estáveis |
| `knowledge_layer/services/**` | Scaffold dos Services (orquestração) |
| `knowledge_layer/factories/**` | Composição de dependências |
| `knowledge_layer/index.ts` | Barrel oficial atualizado |
| `eslint.config.mjs` | Restringe `ports/` e `factories/` fora do módulo |
| `npm run test:kl-services` | AT-07 / AT-09 / G-04 |

---

## Diagrama de dependências (nova camada)

```
┌─────────────────────────────────────────────────────────────┐
│ Consumers (LE / Mentor / Search / Dashboard / Coach — futuro)│
└───────────────────────────┬─────────────────────────────────┘
                            │  somente @/knowledge_layer
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ Knowledge Services (ports + services + factories)           │
│  KnowledgeService                                           │
│   ├─ DocumentService                                        │
│   ├─ VersionService                                         │
│   ├─ IngestionService                                       │
│   ├─ PublicationService                                     │
│   └─ CitationService                                        │
└───────────────────────────┬─────────────────────────────────┘
                            │  orquestra (sem SQL / sem regra nova)
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ Domain (core/ + processing/)                                │
│  Freeze · Aggregates · Ingestion Job · Publication Eligibility│
└───────────────────────────┬─────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ Repositories (contratos internos — não exportados)          │
└─────────────────────────────────────────────────────────────┘
```

**Proibido:** Consumers → Repositories | Aggregates | Persistence.

---

## Responsabilidades dos Services

| Service | Responsabilidade | Nesta PR |
|---------|------------------|----------|
| **KnowledgeService** | Ponto único de entrada; orquestra sub-portas; readiness | ✅ |
| **DocumentService** | Consulta documentos; resolve current; ops públicas | ✅ scaffold (lookup NOT_WIRED) |
| **VersionService** | Resolução / current / histórico; `isReady` → Domain | ✅ scaffold |
| **IngestionService** | Iniciar job; consultar; progresso | ✅ start em memória; getJob NOT_WIRED |
| **PublicationService** | Eligibility; publication state; validar | ✅ orquestra PR-KL-05 (não publica) |
| **CitationService** | Resolução; navegação Version; nunca Asset | ✅ scaffold |

---

## Contratos públicos criados

### Ports
- `KnowledgeServicePort` / `KnowledgeServices`
- `DocumentServicePort`
- `VersionServicePort`
- `IngestionServicePort`
- `PublicationServicePort`
- `CitationServicePort`

### DTOs
- `KlDocumentRef` / `KlDocumentView`
- `KlVersionRef` / `KlVersionView`
- `KlIngestionJobRef` / `KlIngestionJobView` / `KlStartIngestionInput`
- `KlPublicationEligibilityInput` / `KlPublicationEligibilityView`
- `KlCitationRef` / `KlCitationView`
- `KlRuntimeStatus`
- Estados públicos: document / version / job

### Factory / erros
- `createKnowledgeServices()`
- `KlServiceError` (`NOT_WIRED` · `NOT_ELIGIBLE` · `INVALID_CITATION` · `ASSET_FORBIDDEN`)

---

## Conformidade AV-KL-01A

| Invariante | Status |
|------------|--------|
| Boundary Freeze | ✅ preservado (+ ports/factories no ESLint) |
| Namespace Freeze (G-01) | ✅ Contest knowledge* intocado |
| Dependency Direction | ✅ Consumers → Services → Domain → Aggregates → Repos |
| Canonical Chain | ✅ intocada |
| Aggregate / Freeze Rules | ✅ não alterados; VersionService delega |
| Append Only / Chunk Ownership | ✅ não alterados |
| Asset Internal Only | ✅ CitationService.assertNeverAsset; status.assetOnSurface=false |
| Publication Eligibility | ✅ orquestrado; published=false; sem Publication Runtime |
| KL ↛ LE | ✅ |
| Sem Search / Retrieval / IA | ✅ |
| Fundação PR-KL-01…05 | ✅ sem mudança de comportamento |

---

## Critérios de aceite

- [x] Única porta exportável = Services scaffold (AT-09)
- [x] KL não importa `learning_engine/**` (AT-02)
- [x] LE / modules não consomem a nova KL em runtime (AC-10)
- [x] Asset/path ausentes da superfície (AT-07)
- [x] Nenhum contrato KL-01…06 de domínio alterado
- [x] G-04 registrado (thin KL-07 scaffold)

---

## Testes

| ID | Nome | Evidência |
|----|------|-----------|
| AT-07 | No Asset surface | `test:kl-services` |
| AT-09 | Single public door | `test:kl-boundary` + `test:kl-services` |
| G-04 | Thin KL-07 | `KNOWLEDGE_LAYER_RUNTIME.thinContract` |

Suite de regressão: `test:kl-boundary` · `persistence` · `freeze` · `ingestion` · `publication` · `services`.

---

## Prontidão para PR-KL-07

**SIM — apta.** A superfície pública está consolidada; Architecture Tests podem travar AT-01…AT-09, exports do barrel e direção de dependências sem abrir Search/consumidores.

---

*Mentor Concursos — Knowledge Layer · PR-KL-06*
