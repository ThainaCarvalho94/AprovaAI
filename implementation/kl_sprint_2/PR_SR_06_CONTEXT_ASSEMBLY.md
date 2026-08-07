# PR-SR-06 — Context Assembly

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-02 |
| **PR** | PR-SR-06 |
| **Alias** | Context Assembly / Organize Capability |
| **Sprint** | Sprint 2 |
| **Tipo** | Capability Organize (RetrievalSet → Assembled Context) |
| **Status** | Implementado |
| **Depende de** | PR-SR-05 · AV-SR-01 |
| **Próximo** | PR-SR-07 — Knowledge Services Extension |

---

## Objetivo

Implementar o `ContextAssemblyService` responsável por transformar um Retrieval Set em um Context Bundle estruturado para consumo futuro pelos Knowledge Services.

O Assembly **organiza**. Não busca. Não seleciona. Não ranqueia. Não gera conhecimento novo.

---

## Escopo

1. `ContextAssemblyService`: `assemble` → `normalize` → `groupByDocument` → `orderChunks` → `buildContext`
2. Pacote efêmero `Assembled Context` (`KlAssembledContextView` + documentos/versões/chunks/citações)
3. Consumo exclusivo de `KlRetrievalSetView` + `CanonicalReadPort` (read-only)
4. `AssemblyOrganizationProvider` (contrato estrutural; sem IA)
5. Testes AT-SR-04*/05*

## Fora de escopo

- Search API pública (`SearchService.locate` permanece NOT_WIRED)
- Ranking inteligente / semântico / IA
- Respostas em linguagem natural / síntese
- Alteração da Foundation Runtime
- Alteração de Locate / Select (Retrieval permanece inalterado)
- Extensão da API pública `@/knowledge_layer` (PR-SR-07)

---

## Fluxo

```
KlAssemblyNeed { retrieval_set, scope, need, consumer_profile? }
    → normalize()              # valida RetrievalSet + resolve trilha canônica
    → organize()               # AssemblyOrganizationProvider (estrutural)
    → orderChunks()            # preserva ordem do Retrieval
    → groupByDocument()        # agrupa Document + Version
    → buildContext()           # pacote efêmero
    → KlAssembledContextView
```

Invariantes:

- Nunca acessar Search Index / Embedding diretamente
- Nunca executar Locate / Select
- Nunca recalcular scores
- Nunca mutar kl_core / kl_search
- Nunca gerar texto / síntese / IA

---

## Critérios de aceite

- [x] ContextAssemblyService implementado
- [x] KlAssembledContextView criado (docs/versions/chunks/refs/citations/ordem)
- [x] Retrieval permanece inalterado
- [x] SearchService continua NOT_WIRED
- [x] Nenhuma alteração na Foundation Runtime
- [x] Nenhuma IA implementada

---

## Artefatos

| Artefato | Caminho |
|----------|---------|
| ContextAssemblyService | `knowledge_layer/search/services/context-assembly.service.ts` |
| ContextAssemblyServicePort | `knowledge_layer/search/ports/assembly.port.ts` |
| AssemblyOrganizationProvider | `knowledge_layer/search/internal/assembly-organization-provider.ts` |
| Tipos Assembled Context | `knowledge_layer/search/ports/public-types.ts` |
| Teste | `npm run test:kl-search-assembly` |

---

## Conformidade AV-SR-01

| Gate | Status |
|------|--------|
| Derived isolation (`kl_search`) | Preservado |
| Dependency direction unidirecional | Preservado |
| Foundation Runtime intocada | Preservado |
| Capability separation (Locate/Select/Assemble) | Assemble wired; Locate público NOT_WIRED |
| Pacotes efêmeros sem tabela | Assembled Context efêmero |
| Assembly sem IA/busca/seleção (G9) | Preservado |

---

## Readiness PR-SR-07 — Knowledge Services Extension

Pré-requisitos satisfeitos para extensão pública:

- Assembled Context disponível com refs canônicas + ordem + citações
- Retrieval Set → Assembled Context wired internamente
- `SearchService.locate` permanece NOT_WIRED (pronto para wiring público)

Ainda necessário em PR-SR-07:

- Ports públicos `search` / `retrieval` / `context` em `@/knowledge_layer`
- Factory pública / DTOs de superfície
- Sem Asset / Index / Embedding na superfície
