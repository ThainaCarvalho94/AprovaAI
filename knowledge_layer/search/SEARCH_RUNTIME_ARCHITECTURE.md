# KL-SR-01 — Search Runtime Architecture

| Campo | Valor |
|-------|-------|
| **ID** | KL-SR-01 |
| **Épico** | KL-IMPLEMENTATION-01 · Sprint 2 — Search Runtime |
| **Tipo** | Arquitetura de runtime (sem implementação) |
| **Status** | Desenho aprovado (AV-SR-01 PASS WITH OBSERVATIONS) · runtime completo (PR-SR-09 · `search-runtime-complete`) |
| **Pré-requisito** | AV-KL-01 Final · PASS WITH OBSERVATIONS (Foundation Runtime) |
| **Não altera** | KL-01 … KL-06 · Foundation Runtime (PR-KL-01…08) |
| **Implementação** | PR-SR-01…PR-SR-09 ✅ · próximo: AV-SR-02 |

---

## 0. Mandato e limites

### Missão

Projetar **integralmente** a arquitetura do **Search Runtime** do Knowledge Layer: o bounded context operacional que materializa as capabilities KL-05.1 (Search), KL-05.2 (Retrieval) e KL-05.3 (Context Assembly) sobre a Foundation Runtime aprovada — sem redesenhar a fundação.

### Resultado esperado deste documento

1. Bounded context Search definido (responsabilidades, entidades, aggregates, pipelines, ports, services).
2. Persistência `kl_search` e lifecycle de Embedding / Search Index especificados como derivados descartáveis.
3. Retrieval pipeline e Context Assembly mapeados para runtime.
4. Direção de dependência e relações com `kl_core`, `kl_processing` e Knowledge Services fechadas.
5. Roadmap Sprint 2, PR Breakdown e Architecture Gate SR-01.

### Explicitamente fora de escopo (proibido nesta etapa)

| Proibido | Motivo |
|----------|--------|
| Código de runtime Search/Retrieval/Assembly | Próximas PRs |
| Migrations / DDL | Após Gate SR-01 |
| Criação de embeddings, índices ou tabelas | Implementação |
| Criação de serviços concretos | Implementação |
| Redesign de KL-01…KL-06 | Congelados |
| Redesign da Foundation Runtime | AV-KL-01 |
| Intelligence runtime / LE integration | Sprint 3 / 4 |
| Escolha de fornecedor (pgvector, OpenSearch, etc.) | Mecanismo; não o contrato |

### Documentos canônicos respeitados (leitura obrigatória)

| ID | Documento |
|----|-----------|
| KL-01 | `../KNOWLEDGE_LAYER_ARCHITECTURE.md` |
| KL-02 / 02A.* | Domain Model · Entity Catalog · Behavior · Governance |
| KL-02B / 02C | Freeze Review · Consistency Audit |
| KL-03.* | Persistence Strategy · Logical · Physical |
| KL-04.* | Ingestion · Chunk · Derived Artifacts · Publication |
| KL-05.1–05.3 | Search · Retrieval · Context Assembly |
| KL-05A | Consumption Architecture Review |
| KL-06.* | Intelligence / Recommendation / LE / Consumer (fronteira apenas) |
| AV-KL-01 | Foundation Runtime validation |

Este documento **implementa contratos** KL-05.*; **não os substitui**.

---

## 1. Posicionamento na plataforma

### 1.1 Onde o Search Runtime se encaixa

```
┌─────────────────────────────────────────────────────────────────┐
│                    Knowledge Layer Runtime                        │
│                                                                   │
│  ┌──────────────┐   ┌──────────────────┐   ┌──────────────────┐ │
│  │ Foundation   │   │ Search Runtime   │   │ Intelligence     │ │
│  │ (Sprint 1)   │──▶│ (Sprint 2) ←ESTE │──▶│ (Sprint 3)       │ │
│  │ kl_core      │   │ kl_search        │   │ kl_intelligence  │ │
│  │ kl_processing│   │ Search/Ret/Asm   │   │ (fora deste doc) │ │
│  └──────────────┘   └──────────────────┘   └──────────────────┘ │
│              ▲                                                    │
│              │ única porta pública                                │
│       Knowledge Services (@/knowledge_layer)                      │
└─────────────────────────────────────────────────────────────────┘
                              ▲
                              │ (Sprint 4)
                    Learning Engine / Mentor AI / produto
```

### 1.2 Verbos canônicos (congelados — KL-05A)

| Capability | Verbo | Produto efêmero | Runtime owner |
|------------|-------|-----------------|---------------|
| **Publication** | Autorizar disponibilidade | — (estado / elegibilidade) | Foundation (`processing` + futuro `kl_publication`) |
| **Knowledge Search** | Localizar | Search Result | **Search Runtime** |
| **Knowledge Retrieval** | Selecionar | Retrieval Set | **Search Runtime** |
| **Knowledge Context Assembly** | Organizar | Assembled Context (= Retrieval Context de KL-01) | **Search Runtime** |
| **Knowledge Intelligence** | Interpretar | Sinais / insights | Sprint 3 (consome Assembly) |

### 1.3 Alias catalográfico (R-C3 / A-C3)

| Nome KL-01 | Nome KL-05.3 | Runtime |
|------------|--------------|---------|
| Retrieval Context | Assembled Context | **Assembled Context** é o nome canônico de runtime; Services podem aliasar `RetrievalContext` como sinônimo de superfície |

---

## 2. Bounded Context — Search

### 2.1 Definição

**Search** é o bounded context da Knowledge Layer responsável por:

1. **Produzir e regenerar** Artefatos Derivados de recuperação (`embedding`, `search_index`) no schema `kl_search`.
2. **Localizar** conhecimento publicado (capability Search).
3. **Selecionar** o subconjunto adequado ao consumo (capability Retrieval).
4. **Organizar** o conjunto selecionado em contexto de consumo (capability Context Assembly).

Não é dono da verdade canônica. Não autoriza Publication. Não interpreta (Intelligence). Não conhece Learning Engine.

### 2.2 Responsabilidades (in / out)

#### Dentro do contexto

| Responsabilidade | Detalhe |
|------------------|---------|
| Ownership físico de `kl_search` | Escrita exclusiva de `embedding` e `search_index` |
| Derived Artifact Pipeline (recuperação) | Etapa 11 do Ingestion Pipeline — parte Search |
| Localização (Search) | Mecanismos sob contrato KL-05.1 |
| Seleção (Retrieval) | Políticas sob contrato KL-05.2 |
| Organização (Context Assembly) | Estruturação sob contrato KL-05.3 |
| Resolução canônica pós-hit | Todo hit de projeção → Chunk → Version → Document → Source |
| Enforcement de Scope + Publication | Antes de qualquer item em resultado |
| Ports internos de derivados / localização | Adapters; nunca superfície pública |
| Pacotes efêmeros | Search Result · Retrieval Set · Assembled Context |

#### Fora do contexto (proibido)

| Não faz | Owner correto |
|---------|---------------|
| Mutar Document / Version / Chunk / Source / Asset | `kl_core` / Foundation |
| Orquestrar Ingestion Job / Freeze / Cutover | `kl_processing` |
| Autorizar Publication | Publication (eligibility + futuro `kl_publication`) |
| Produzir Summary / Graph View | Intelligence (`kl_intelligence`) |
| Expor Asset / Index bruto / Embedding bruto | — (proibido) |
| Personalização pedagógica / mastery | Learning Engine |
| Executar LLM / síntese | Intelligence / produto |
| Contornar Knowledge Services | — (proibido) |

### 2.3 Ubiquitous language (runtime)

| Termo | Significado operacional |
|-------|-------------------------|
| **Discovery Need** | Entrada de Search (necessidade de descoberta + Scope) |
| **Consumption Intent** | Entrada de Retrieval (intenção de consumo + Scope) |
| **Consumer Need** | Entrada de Assembly (necessidade de organização + Scope) |
| **Canonical Hit** | Referência resolvida a Chunk publicado (nunca a derivado como destino) |
| **Projection Hit** | Match em `search_index` / `embedding` — meio, não verdade |
| **Active Surface** | Conjunto publicado elegível no Scope (pós Publication) |
| **Semantic Space** | VO que isola gerações de Embedding |
| **Index Generation** | Geração/versão de rebuild do `search_index` |
| **Derived Ready** | Prontidão operacional do derivado para exposição (P-Avail-6) |

---

## 3. Entidades e Aggregates

### 3.1 Classificação

| Classe | Itens | Persistência |
|--------|-------|--------------|
| **Derivado durável (Aggregate-like)** | Knowledge Embedding · Knowledge Index | `kl_search` |
| **Efêmero (não Aggregate)** | Search Result · Retrieval Set · Assembled Context | Sem estrutura física padrão |
| **Canônico referenciado (não owned)** | Chunk · Version · Document · Source · Workspace | `kl_core` (somente leitura no Search Runtime) |
| **Operacional referenciado** | Ingestion Job (sinal pós-Freeze) · Publication Eligibility | `kl_processing` / Services |
| **VO / políticas** | Scope · Semantic Space · Relevance · Index Generation | Embutidos / metadados |

Search Runtime **não introduz** novas entidades canônicas.  
Search Result / Retrieval Set / Assembled Context **nunca** viram Aggregates nem tabelas canônicas.

### 3.2 Knowledge Embedding (derivado)

| Campo | Contrato runtime |
|-------|------------------|
| **Identidade** | `embedding_id` |
| **Âncora** | Exatamente um `chunk_id` (`kl_core.chunk`) |
| **Metadados** | Semantic Space; modelo/geração; estado ativo\|obsolete; `created_at` |
| **Payload** | Representação semântica (vetor) — interno; nunca superfície pública |
| **Criação** | Após Freeze (etapa 11); Search Runtime (ownership de escrita em `kl_search`) |
| **Mutação** | Proibida; regeneração = novo registro + obsolete do anterior |
| **Descarte** | Permitido sem apagar Chunk |
| **Proibições** | FK a Document; FK a Asset; exposição via Services como “documento” |

### 3.3 Knowledge Index → estrutura `search_index`

| Campo | Contrato runtime |
|-------|------------------|
| **Identidade** | `search_index_id` (e/ou chave de entrada de projeção) |
| **Âncoras** | Referências por id a Chunks/Documents `ready` no Scope; `workspace_id` |
| **Metadados** | Tipo de visão (lexical / filtrada / estrutural — conceitual); Index Generation; payload de projeção |
| **Criação / rebuild** | Reprojeção do canônico autorizado; remove itens deprecated da superfície ativa |
| **Descarte** | Por Scope / Version; regenerável |
| **Proibições** | Ser verdade; ser escrito por consumidores; viver em `kl_core` |

### 3.4 Pacotes efêmeros

```
Search Result
  └── items[]: { chunkId, versionId, documentId, sourceTrail, scope, relevance?, projectionHint? }

Retrieval Set
  └── items[]: { …mesmos campos canônicos…, fromSearchResult: true, selectionReason? }

Assembled Context  (= Retrieval Context)
  └── sections[] / refs[]: { …campos canônicos…, fromRetrievalSet: true, organizationRole? }
  └── consumerProfile? (necessidade de organização — não estado do aluno)
```

**Invariante de conteúdo:** nenhum pacote contém Asset, Index bruto, Embedding bruto, Version draft/processing ou item não publicado.

### 3.5 Aggregates — mapa de ownership

| Aggregate / estrutura | Schema | Owner de escrita | Search Runtime |
|-----------------------|--------|------------------|----------------|
| Document / Version / Chunk / Source / Asset / Workspace | `kl_core` | Foundation (`core`) | **Read-only** (resolução) |
| Ingestion Job | `kl_processing` | Foundation (`processing`) | Lê sinais Freeze/prontidão; **não** orquestra Job |
| Embedding / search_index | `kl_search` | **Search Runtime** | Write + rebuild |
| Publication eligibility | processing / futuro publication | Foundation | Consome como pré-condição |
| Summary / graph_view | `kl_intelligence` | Intelligence (Sprint 3) | Não escreve na Sprint 2 |

Search **não** redefine Aggregates Document–Version.  
Chunk continua unidade canônica recuperável (KL-04.2); Search apenas a ancora.

---

## 4. Schema `kl_search`

### 4.1 Posição na planta física (KL-03.3 — sem redesign)

| Schema | Classe | Sprint 1 | Sprint 2 |
|--------|--------|----------|----------|
| `kl_core` | Canônico | ✅ Materializado | Intocado (sem redesign) |
| `kl_processing` | Operacional | ✅ Materializado | Intocado (hooks de sinal apenas) |
| **`kl_search`** | **Derivado** | Deferido | **Materializar** |
| `kl_intelligence` | Org. + derivado | Deferido | Fora |
| `kl_publication` | Consumo / trilha | Deferido | Fora (eligibility stub permanece) |
| `kl_admin` | Operacional | Deferido | Fora |

### 4.2 Estruturas normativas

```
kl_search
├── embedding        # D — derivado por Chunk
└── search_index     # D — projeção de recuperação por Scope
```

**Regras absolutas:**

1. Nada de `kl_search` vive em `kl_core`.
2. `kl_search` **nunca** escreve em `kl_core` / `kl_processing` (exceto leitura).
3. Canônico **nunca** aponta obrigatoriamente a derivado.
4. Nenhuma FK de Embedding/Index para `asset`.
5. Search Result / Assembled Context **não** ganham tabela durável padrão.

### 4.3 Direção de FKs

```
kl_search.embedding.chunk_id  ──▶  kl_core.chunk.chunk_id     (obrigatória)
kl_search.search_index        ──▶  kl_core.chunk / document   (por identidade, scoped)
                                   + workspace / scope

kl_core  ──✕──▶  kl_search     (proibido como dependência de verdade)
```

### 4.4 Derivados descartáveis

| Propriedade | Contrato |
|-------------|----------|
| Regeneráveis | Sim — a partir de Chunks `ready` da Version |
| Descartáveis | Sim — sem apagar conhecimento |
| Consistência | Eventual após Freeze |
| Em conflito | Canônico publicado **vence** |
| Falha | Degrada localização; **nunca** invalida Version `ready` |
| Rebuild | Novo Embedding / nova Index Generation; obsolete do anterior |

---

## 5. Embedding lifecycle

### 5.1 Máquina de estados (operacional)

```
                    ┌─────────────┐
                    │  (nenhum)   │
                    └──────┬──────┘
                           │ Freeze concluído (Version ready)
                           ▼
                    ┌─────────────┐
         ┌─────────│  pending    │◀──── rebuild solicitado / Semantic Space novo
         │         └──────┬──────┘
         │                │ geração ok
         │                ▼
         │         ┌─────────────┐
         │         │   active    │────▶ usado por Search (interno)
         │         └──────┬──────┘
         │                │ regeneração / Version superseded / space deprecate
         │                ▼
         │         ┌─────────────┐
         └────────▶│  obsolete   │────▶ elegível a purge
                   └─────────────┘
```

### 5.2 Regras de lifecycle

| # | Regra |
|---|-------|
| E1 | Embedding só após Version `ready` (Freeze) — D1 / etapa 11 |
| E2 | Sem Chunk → sem Embedding (I14 Chunk) |
| E3 | Regeneração **não** muta registro ativo; cria novo + obsolete |
| E4 | Mudança de Semantic Space invalida embeddings do espaço anterior (obsolete) |
| E5 | Cutover **não** reescreve embeddings; muda qual Version alimenta a superfície ativa |
| E6 | Falha de embedding **não** reabre Freeze nem marca IngestionFailed do canônico já ready |
| E7 | Embedding **nunca** é retornado em Search Result / Retrieval Set / Assembled Context |
| E8 | Produção na Sprint 2: ownership de escrita = Search Runtime (ambiguação Search×Intelligence aceitável em A-C7; Intelligence não escreve `kl_search` nesta sprint) |

### 5.3 Gatilhos

| Gatilho | Efeito |
|---------|--------|
| Freeze + etapa 11 | Enfileira geração para Chunks da Version |
| Rebuild operacional | Regenera Semantic Space / modelo |
| Version superseded fora da superfície | Embeddings da Version saem da visão ativa (obsolete ou filtrados) |
| Soft delete Document | Fora de Search ativa; embeddings descartáveis |
| Publication retirada | Itens deixam de ser localizáveis; derivados podem permanecer até purge |

---

## 6. Search Index lifecycle

### 6.1 Ciclo

```
Freeze (Version ready)
    → project entries (search_index) para Chunks autorizados no Scope
    → IndexUpdated (conceitual)
    → Publication exige prontidão mínima OU bloqueia exposição (P-Avail-6)
    → Search consome visão ativa
    → Deprecated / unpublish → remove da superfície ativa
    → Rebuild → nova Index Generation
```

### 6.2 Regras

| # | Regra |
|---|-------|
| X1 | Index projeta apenas itens `ready` autorizados no Scope |
| X2 | Index **não** cria identidade canônica |
| X3 | Rebuild é idempotente em significado: mesmo canônico → mesma classe de referência |
| X4 | Durante rebuild, estados intermediários **não** autorizam consumo além da política vigente |
| X5 | Search Result **resolve** hits para Chunk; nunca termina no Index |
| X6 | Consumidores **nunca** leem `search_index` diretamente |

---

## 7. Pipelines

### 7.1 Derived Artifact Pipeline (produção — lado Search da etapa 11)

Integra-se ao Ingestion Pipeline **sem** alterar a ordem Freeze → Cutover → Derivados → Publication.

```
[kl_processing] Ingestion Job
    … → 9 Freeze → 10 Cutover →
    11 Derived Artifacts
         ├── Search Runtime: Embedding generation
         ├── Search Runtime: search_index projection
         └── (Sprint 3) Intelligence: summary / graph_view
    → 12 Publication (eligibility + superfície)
    → 13 Job close
```

**Contrato de integração com `kl_processing`:**

- Processing **sinaliza** Version `ready` / cutover / pedido de derivados.
- Search Runtime **executa** geração/rebuild em `kl_search`.
- Processing **não** escreve `kl_search`.
- Search Runtime **não** avança estados do Ingestion Job.
- Falha de derivado → evento de derivado; canônico permanece ready.

### 7.2 Retrieval Pipeline (consumo — cadeia normativa)

Vista de autoridade (preparação → consumo):

```
Source → Document → Version → Chunk
    → Derived Artifacts (kl_search)
    → Publication
    → Knowledge Search        → Search Result
    → Knowledge Retrieval     → Retrieval Set
    → Knowledge Context Assembly → Assembled Context
    → Consumers / Intelligence (via Knowledge Services)
```

Vista de chamada (consumo):

```
Consumer
  → Knowledge Services
    → Context Assembly
      → Retrieval
        → Search
          → Publication eligibility
            → kl_search (projeções) → resolve → kl_core (cadeia canônica)
```

### 7.3 Estágios do Retrieval Pipeline (runtime)

| # | Estágio | Owner | Entrada | Saída | Proibições |
|---|---------|-------|---------|-------|------------|
| 1 | **Authorize Scope** | Shared (Services) | Consumer + Scope | Scope autorizado | Sem Scope |
| 2 | **Locate** | Search | Discovery Need | Search Result (candidatos) | Não selecionar; não montar contexto |
| 3 | **Select** | Retrieval | Search Result + Consumption Intent | Retrieval Set | Não buscar; não montar contexto |
| 4 | **Assemble** | Context Assembly | Retrieval Set + Consumer Need | Assembled Context | Não buscar; não selecionar; não IA |
| 5 | **Deliver** | Knowledge Services | Assembled Context / sets | DTO público | Sem Asset/Index/Embedding |

Cada estágio revalida: publicado · ready · Scope · cadeia até Source.

### 7.4 Fluxo de resolução pós-projeção

```
Projection Hit (embedding similarity | index match)
        ↓
Resolve → chunk_id
        ↓
Load canonical trail (read kl_core)
        ↓
Gate: Version ready ∧ Published ∧ Scope OK ∧ not deleted
        ↓
Canonical Hit → item de Search Result
        ↓
(se gate falha) descarte do hit — canônico vence; não inventar
```

---

## 8. Context Assembly (runtime)

### 8.1 Papel

Transformar Retrieval Set em **Assembled Context** estruturado para o consumidor — sem alterar origem, sem IA, sem nova seleção.

### 8.2 Operações permitidas (conceituais)

| Operação | Permitida? |
|----------|------------|
| Ordenar / agrupar referências canônicas | Sim |
| Anexar metadados de procedência (Document, Source, posição) | Sim |
| Adaptar estrutura ao perfil de consumidor (Coach vs LE vs Mentor) | Sim (estrutura, não verdade) |
| Truncar por limite de cardinalidade de pacote | Sim (política de organização) |
| Reescrever texto de Chunk | **Não** |
| Buscar Chunks adicionais | **Não** (volta a Search via Retrieval) |
| Incluir não publicado | **Não** |
| Embutir Embedding/Index | **Não** |
| Executar LLM | **Não** |

### 8.3 Saída pública (conceitual)

Assembled Context exposto via Services contém apenas:

- referências canônicas (Chunk / Version / Document);
- trilha até Source;
- Scope;
- organização (seções / papéis);
- trechos **já canônicos** do Chunk (texto da verdade), nunca Asset.

---

## 9. Ports e Services

### 9.1 Direção de dependência (obrigatória)

```
Knowledge Services (public)
        ↓
Search Application Services   (locate / select / assemble)
        ↓
Search Domain Policies        (elegibilidade de item, seleção, organização)
        ↓
Ports internos
   ├── CanonicalReadPort      → kl_core (read)
   ├── PublicationGatePort    → eligibility (processing / publication)
   ├── DerivedWritePort       → kl_search (write embedding / search_index)
   ├── DerivedReadPort        → kl_search (read projeções)
   └── ProcessingSignalPort   → eventos Freeze/etapa 11 (read / subscribe)
        ↓
Adapters / Repositories
```

**Proibições de dependência:**

| De | Para | Status |
|----|------|--------|
| `kl_search` / Search Runtime | Learning Engine | **Proibido** |
| Search Runtime | mutação `kl_core` | **Proibido** |
| Consumers | `kl_search` / repositories | **Proibido** |
| Search Runtime | Intelligence como pré-requisito | **Proibido** (Sprint 2 independente) |
| Foundation (`core`/`processing`) | Search Result como verdade | **Proibido** |

### 9.2 Ports internos (não públicos)

| Port | Direção | Contrato |
|------|---------|----------|
| `CanonicalReadPort` | Search → Core | Resolver Chunk/Version/Document/Source; sem Asset bytes |
| `PublicationGatePort` | Search → Publication eligibility | `isPublished(version, scope)` |
| `DerivedWritePort` | Search → kl_search | Create/obsolete embedding; rebuild search_index |
| `DerivedReadPort` | Search → kl_search | Query projeções internas |
| `ProcessingSignalPort` | Processing → Search | VersionReady / CutoverCompleted / RequestDerivedBuild |
| `LocatePort` | Retrieval → Search | Obter Search Result (interno) |
| `SelectPort` | Assembly → Retrieval | Obter Retrieval Set (interno) |

### 9.3 Extensão dos Knowledge Services (público — futuro KL-07 thin+)

A porta pública permanece `@/knowledge_layer`. Sprint 2 **estende** o scaffold (PR-KL-06) sem abrir segunda porta.

| Sub-porta pública | Capability | Status Sprint 2 |
|-------------------|------------|-----------------|
| `documents` / `versions` / `ingestion` / `publication` / `citations` | Foundation | Já scaffold |
| **`search`** | Locate → Search Result DTO | Novo |
| **`retrieval`** | Select → Retrieval Set DTO | Novo |
| **`context`** (ou `assembly`) | Organize → Assembled Context DTO | Novo |

**Contrato de superfície:**

1. Única porta = Knowledge Services.
2. DTOs públicos **nunca** incluem Asset path, embedding vector, search_index row.
3. Get/resolve por id **não** é Search (permanece em Document/Version ports).
4. LE / Mentor / produto só importam `@/knowledge_layer`.

### 9.4 Application services (internos ao módulo)

| Service interno | Responsabilidade |
|-----------------|------------------|
| `DerivedArtifactService` | Lifecycle embedding + search_index |
| `KnowledgeSearchService` | Locate |
| `KnowledgeRetrievalService` | Select (chama Search) |
| `ContextAssemblyService` | Assemble (chama Retrieval) |
| `CanonicalResolutionService` | Projection Hit → Canonical Hit |

Fachada pública orquestra; **não** implementa regras de domínio nos controllers de app.

---

## 10. Relação com `kl_core`

| Dimensão | Contrato |
|----------|----------|
| Dependência | Search **lê** Core; Core **não** depende de Search |
| Verdade | Source → Document → Version → Chunk |
| Imutabilidade | Version `ready` / Chunks intocáveis pelo Search Runtime |
| Asset | Existe em Core; **invisível** ao Search Runtime como superfície |
| Soft delete | Document deleted → fora de Active Surface |
| Current | Superfície tipicamente alinha-se a `current` conforme Publication/cutover |
| Escrita | **Zero** writes de Search em `kl_core` |

```
kl_search  ──reads──▶  kl_core
kl_core    ──✕──▶      kl_search   (sem FK obrigatória / sem verdade derivada)
```

---

## 11. Relação com `kl_processing`

| Dimensão | Contrato |
|----------|----------|
| Ordem | Freeze (9) → Cutover (10) → Derivados Search (11) → Publication (12) |
| Sinal | Job/eventos notificam Search para build/rebuild |
| Ownership | Processing owns Job state machine; Search owns `kl_search` writes |
| Falha | Derivado falho ≠ Job failed do canônico já Freeze |
| Contorno | Search **não** chama Freeze/Cutover/Publish |
| Etapa 11 | Search executa sua fatia; Intelligence (Sprint 3) a fatia dela |

---

## 12. Relação com Publication e P-Avail-6

Herdado de KL-04.4 / P2-01 (AV-KL-01):

**Política operacional a fechar na Sprint 2 (sem reabrir KL-04.4):**

| Tipo de consumo | Política proposta (runtime) |
|-----------------|----------------------------|
| Get/resolve por id (Document/Version/Chunk publicados) | Exige Publication; **não** exige derivados |
| Search lexical / discovery | Exige Publication + `search_index` Derived Ready no Scope (ou bloqueio até IndexUpdated) |
| Search semântica | Exige Publication + Embeddings active cobrindo Chunks da superfície (ou bloqueio até EmbeddingGenerated) |
| Retrieval / Assembly | Herdam pré-condições dos candidatos de Search |
| Intelligence (Sprint 3) | Fora; consumirá Assembled Context já elegível |

Search **nunca** publica. Publication **nunca** localiza.

---

## 13. Integração futura com Knowledge Services

### 13.1 Evolução do scaffold

```
Hoje (AV-KL-01):
  KnowledgeServicePort = documents | versions | ingestion | publication | citations

Sprint 2 (após Gate SR-01):
  KnowledgeServicePort += search | retrieval | context

Sprint 3+:
  += intelligence | recommendation (conforme KL-06 / KL-07 completo)
```

### 13.2 Regras de integração

1. Services são a **única** porta — R-C2 / AT-09 permanecem.
2. Search/Retrieval/Assembly internos **não** são importáveis por `app/**` / LE.
3. Thin KL-07 evolui para contrato completo (P2-04) **sem** segunda superfície.
4. Assembled Context realiza o papel de Retrieval Context (R-C3).
5. Consumidores reais (LE) só na Sprint 4 — G-03 permanece até lá; Sprint 2 pode expor ports + testes estruturais sem LE.

### 13.3 O que Services **não** fazem

- Implementar ranking pedagógico
- Expor rebuild de index a apps
- Aceitar Asset upload como “search”
- Fundir locate/select/assemble em um único método “RAG” que apague a separação (fachada composta **pode** orquestrar a cadeia; capabilities internas permanecem distintas)

---

## 14. Diagrama de contexto (C4-L1)

```mermaid
flowchart TB
  subgraph Consumers["Consumidores futuros"]
    LE[Learning Engine]
    MAI[Mentor AI]
    APP[Apps / Coach / Dashboard]
  end

  KS[Knowledge Services<br/>@/knowledge_layer]

  subgraph SR["Bounded Context Search Runtime"]
    LOC[Search — Localizar]
    SEL[Retrieval — Selecionar]
    ASM[Context Assembly — Organizar]
    DER[Derived Artifact Pipeline]
  end

  subgraph Found["Foundation Runtime"]
    CORE[(kl_core)]
    PROC[(kl_processing)]
    PUB[Publication Eligibility]
  end

  SEARCHDB[(kl_search<br/>embedding · search_index)]

  LE --> KS
  MAI --> KS
  APP --> KS
  KS --> ASM
  ASM --> SEL
  SEL --> LOC
  LOC --> PUB
  LOC --> SEARCHDB
  DER --> SEARCHDB
  PROC -->|Freeze signal| DER
  LOC --> CORE
  SEL --> CORE
  ASM --> CORE
  PUB --> CORE
```

---

## 15. Diagrama de containers (módulo)

```mermaid
flowchart LR
  subgraph Public["knowledge_layer public"]
    IDX[index.ts barrel]
    PORTS[ports/ search·retrieval·context]
    SVCS[services/ facade]
  end

  subgraph SearchMod["knowledge_layer/search runtime — futuro código"]
    APP_S[application: locate/select/assemble]
    DOM_S[domain policies]
    DER_S[derived lifecycle]
  end

  subgraph Existing["Já existente — Foundation"]
    CORE_A[core/ aggregates]
    PROC_A[processing/ job·eligibility]
    REPO[repositories/]
  end

  IDX --> SVCS
  SVCS --> PORTS
  SVCS --> APP_S
  APP_S --> DOM_S
  APP_S --> DER_S
  APP_S --> CORE_A
  APP_S --> PROC_A
  DER_S --> REPO
  APP_S --> REPO
```

> Nota: pastas de código Search são **planejamento**; materialização ocorre nas PRs pós-Gate. Docs KL-05.* em `knowledge_layer/search/` permanecem contratos.

---

## 16. Diagrama de sequência — consumo

```mermaid
sequenceDiagram
  autonumber
  participant C as Consumer
  participant KS as Knowledge Services
  participant A as Context Assembly
  participant R as Retrieval
  participant S as Search
  participant P as Publication Gate
  participant D as kl_search
  participant K as kl_core

  C->>KS: assembleContext(need, scope)
  KS->>A: organize(need, scope)
  A->>R: select(intent, scope)
  R->>S: locate(discovery, scope)
  S->>P: assertPublished(scope)
  P-->>S: ok
  S->>D: query projections
  D-->>S: projection hits
  S->>K: resolve canonical trail
  K-->>S: chunk·version·document·source
  S-->>R: Search Result
  R-->>A: Retrieval Set
  A-->>KS: Assembled Context
  KS-->>C: DTO (sem Asset/Index/Embedding)
```

---

## 17. Diagrama de sequência — produção de derivados

```mermaid
sequenceDiagram
  autonumber
  participant J as Ingestion Job
  participant Proc as kl_processing
  participant Der as Derived Artifact Service
  participant SDB as kl_search
  participant Core as kl_core
  participant Pub as Publication

  J->>Proc: Freeze Version
  Proc->>Core: version.ready (immutable)
  J->>Proc: Cutover current
  Proc->>Der: RequestDerivedBuild(versionId)
  Der->>Core: read chunks ready
  Der->>SDB: write embeddings + search_index
  SDB-->>Der: Derived Ready / partial
  Note over Der,Pub: Falha aqui não invalida Freeze
  J->>Pub: Publish if policy + Derived Ready
  Pub-->>J: Active Surface updated
```

---

## 18. Invariantes do Search Runtime

### 18.1 Herdados (não negociáveis)

Incluem S1–S12 / I1–I15 (KL-05.1), R1–R14 / I1–I18 (KL-05.2), A1–A15 / I1–I19 (KL-05.3), D1–D12 (KL-04.3), Pub* (KL-04.4), Freeze (KL-02B).

### 18.2 Invariantes específicos de runtime (SR-*)

| # | Invariante |
|---|------------|
| **SR-01** | Todo write de Embedding/Index ocorre somente em `kl_search`. |
| **SR-02** | Search Runtime nunca escreve `kl_core` nem avança Ingestion Job. |
| **SR-03** | Todo Projection Hit resolve para Canonical Hit antes de entrar em Search Result. |
| **SR-04** | Search Result / Retrieval Set / Assembled Context não possuem tabela durável padrão. |
| **SR-05** | Embedding obsolete/regenerate nunca muta o registro anterior in-place como correção silenciosa. |
| **SR-06** | Rebuild de Index não altera significado canônico dos Chunks. |
| **SR-07** | Sem Publication no Scope ⇒ zero itens em qualquer pacote efêmero. |
| **SR-08** | DTOs públicos nunca incluem Asset, vetor ou row de `search_index`. |
| **SR-09** | Locate / Select / Assemble permanecem estágios distintos no runtime (mesmo sob fachada composta). |
| **SR-10** | `knowledge_layer/**` continua sem imports de `@/learning_engine`. |
| **SR-11** | Em conflito Projection × Canonical, Canonical vence e o hit é descartado ou corrigido pela resolução. |
| **SR-12** | P-Avail-6 é enforced por tipo de consumo (get ≠ search ≠ semantic) sem reabrir Freeze. |
| **SR-13** | Intelligence / LE não são dependências de compile-time do Search Runtime. |
| **SR-14** | Descarte de `kl_search` nunca apaga Chunk/Version/Document/Source. |

Violação de qualquer SR-* é **erro arquitetural grave** (bloqueia merge na Sprint 2).

---

## 19. Non-goals da Sprint 2

| Non-goal | Destino |
|----------|---------|
| OCR real / parsers avançados | Futuro processing |
| LLM / RAG execution | Sprint 3+ / produto |
| Summary / Graph View runtime | Sprint 3 (`kl_intelligence`) |
| LE consumindo KL real | Sprint 4 |
| Publication Record obrigatório | KL-09 (P2-02) |
| Asset retention fino | KL-09 (P2-03) |
| Segunda porta pública | Proibido |
| Escolha irrevogável de vendor de vetores | Decisão de implementação por PR, atrás de port |

---

## 20. Roadmap da Sprint 2

### 20.1 Objetivo da sprint

Materializar o Search Runtime sobre a Foundation: schema `kl_search`, lifecycle de derivados de recuperação, pipeline locate → select → assemble, extensão thin dos Knowledge Services — fechando P-Avail-6 operacionalmente.

### 20.2 Sequência

```
KL-SR-01 Architecture (este documento)
    → AV-SR-01 Architecture Gate
    → PR-SR-01 … PR-SR-0N (implementação)
    → AV-SR-02 Mid / Final Validation (runtime)
    → Sprint 3 Intelligence autorizada
```

### 20.3 Entregáveis conceituais

| # | Entregável | Evidência |
|---|------------|-----------|
| 1 | Boundary Search Runtime no módulo | Pastas + ESLint + AT |
| 2 | DDL `kl_search` alinhado a KL-03.3 | Migration + AT schema |
| 3 | Embedding + Index lifecycle | Serviços internos + testes |
| 4 | Locate pipeline | Search Service + testes de invariante |
| 5 | Select + Assemble pipelines | Retrieval + Assembly + testes |
| 6 | Extensão Knowledge Services | Ports públicos + AT-09 |
| 7 | P-Avail-6 policy runtime | Matrix get/search/semantic |
| 8 | Suite AT-SR-* | `test:kl` expandido |
| 9 | Docs sync | README + acceptance |

---

## 21. PR Breakdown

> Numeração **PR-SR-*** = Sprint 2 Search Runtime. Não redesigna PR-KL-01…08.

| Ordem | PR | Nome | Objetivo | Depende de | Fora de escopo |
|------:|----|------|----------|------------|----------------|
| 0 | **AV-SR-01** | Architecture Gate | Aprovar KL-SR-01 | Este doc | Código |
| 1 | **PR-SR-01** | Search Boundary & Module Skeleton | Pastas runtime Search; ports internos stub; ESLint; sem DDL | AV-SR-01 | Mecanismos; LE |
| 2 | **PR-SR-02** | Physical Persistence `kl_search` | Migration `embedding` + `search_index`; catálogo físico; AT schema | PR-SR-01 | Vetores reais; busca |
| 3 | **PR-SR-03** | Derived Artifact Lifecycle | Estados embedding/index; obsolete; rebuild hooks a partir de sinal Freeze | PR-SR-02 | OCR; Intelligence derivados |
| 4 | **PR-SR-04** | Canonical Resolution & Publication Gate | Projection→Canonical; Scope; eligibility; P-Avail-6 matrix | PR-SR-03 | Ranking fino |
| 5 | **PR-SR-05** | Knowledge Search Runtime | Locate + Search Result; mecanismos mínimos atrás de port | PR-SR-04 | Assembly; LE |
| 6 | **PR-SR-06** | Retrieval & Context Assembly Runtime | Select + Assemble; pacotes efêmeros; separação de estágios | PR-SR-05 | IA; prompts |
| 7 | **PR-SR-07** | Knowledge Services Extension | Ports públicos `search` / `retrieval` / `context`; factory; AT-09 | PR-SR-06 | Contrato KL-07 completo infinito |
| 8 | **PR-SR-08** | Architectural Tests AT-SR | Suite invariantes SR-*; regressão AT-01…10 | PR-SR-07 | Features novas |
| 9 | **PR-SR-09** | Final Cleanup & Docs Sync | README; acceptance; runtime meta `search-runtime-complete` | PR-SR-08 | — |
| 10 | **AV-SR-02** | Final Runtime Validation | Gate pós-implementação; autoriza Sprint 3 | PR-SR-09 | Redesign |

### 21.1 Critérios de aceite por PR (resumo)

| PR | Aceite mínimo |
|----|---------------|
| PR-SR-01 | Boundary; zero import LE; docs não quebram Foundation |
| PR-SR-02 | Estruturas só em `kl_search`; AT-04 estendido; sem derivados em `kl_core` |
| PR-SR-03 | Freeze→derive order; falha derivado ≠ invalidate ready |
| PR-SR-04 | Hit não publicado descartado; Asset nunca resolvido |
| PR-SR-05 | Search Result só canônico publicado; S1–S12 testáveis |
| PR-SR-06 | Retrieval não busca; Assembly não seleciona; A/R invariantes |
| PR-SR-07 | Barrel único; DTOs limpos; sem Index/Embedding/Asset |
| PR-SR-08 | AT-SR verdes + regressão Foundation |
| PR-SR-09 | Docs sync; P2-01 fechado ou explicitamente deferred com evidência |

### 21.2 Decisões pré-PR (Sprint 2)

| ID | Decisão |
|----|----------|
| **G-SR-01** | Search Runtime sob `knowledge_layer/**`; docs KL-05.* permanecem contratos |
| **G-SR-02** | Sprint 2 = Search only (sem Intelligence/LE) |
| **G-SR-03** | P-Avail-6 fechado por matriz de tipo de consumo (get / lexical / semantic) |
| **G-SR-04** | Mecanismos de busca atrás de ports; vendor não vaza no domínio |
| **G-SR-05** | Assembled Context = nome runtime; alias Retrieval Context na superfície se necessário |
| **G-SR-06** | Nenhuma tabela para Search Result / Retrieval Set / Assembled Context |

---

## 22. Architecture Gate SR-01

| Campo | Valor |
|-------|-------|
| **Gate** | AV-SR-01 / Architecture Gate SR-01 |
| **Tipo** | Architecture Review Board — validação do **desenho** (não do runtime) |
| **Após** | KL-SR-01 (este documento) |
| **Antes de** | PR-SR-01 |
| **Fecha** | Fase de desenho do Search Runtime |
| **Autoriza** | Implementação Sprint 2 (PR-SR-01…) |
| **Não fecha** | Sprint 2 runtime · Épico KL-10 |

### 22.1 Mandato do Gate

Auditar se a arquitetura proposta:

1. Respeita integralmente KL-01…KL-06 e AV-KL-01.
2. Não redesenha Foundation Runtime.
3. Preserva separação Locate × Select × Assemble.
4. Isola derivados em `kl_search`.
5. Mantém dependências unidirecionais.
6. Define extensão de Knowledge Services sem segunda porta.
7. Fecha caminho operacional para P-Avail-6.
8. Entrega PR Breakdown executável.

### 22.2 Checklist de conformidade

| # | Critério | Evidência neste doc | Status |
|---|----------|---------------------|--------|
| G1 | Bounded context Search com in/out claros | §2 | ☐ |
| G2 | Entidades alinhadas ao Entity Catalog | §3 · Embedding/Index/efêmeros | ☐ |
| G3 | Sem novos Aggregates canônicos | §3.1 | ☐ |
| G4 | Schema `kl_search` = KL-03.3 | §4 | ☐ |
| G5 | Embedding lifecycle regenerável/descartável | §5 | ☐ |
| G6 | Index lifecycle rebuild sem verdade | §6 | ☐ |
| G7 | Etapa 11 integrada sem reordenar pipeline | §7.1 | ☐ |
| G8 | Retrieval pipeline = KL-05.* | §7.2–7.3 | ☐ |
| G9 | Context Assembly sem IA/busca/seleção | §8 | ☐ |
| G10 | Ports + Services; porta única | §9 · §13 | ☐ |
| G11 | `kl_core` read-only para Search | §10 | ☐ |
| G12 | `kl_processing` só sinaliza | §11 | ☐ |
| G13 | P-Avail-6 matriz operacional | §12 | ☐ |
| G14 | Integração Services sem redesign Foundation | §13 | ☐ |
| G15 | Invariantes SR-01…14 | §18 | ☐ |
| G16 | Non-goals explícitos | §19 | ☐ |
| G17 | PR Breakdown ordenado | §21 | ☐ |
| G18 | Zero menção a DDL/código como entrega deste Gate | §0 | ☐ |

### 22.3 Critérios de veredito

| Veredito | Condição |
|----------|----------|
| **PASS** | Todos G1–G18 satisfeitos; zero redesign de fundação |
| **PASS WITH OBSERVATIONS** | G1–G18 satisfeitos; apenas débitos P2 rastreados |
| **FAIL** | Redesign implícito de KL-01…06 / Foundation; fusão Search×Retrieval×Assembly; derivados em `kl_core`; segunda porta; dependência LE |

### 22.4 Débitos rastreados (não bloqueantes do Gate de desenho)

| ID | Item | Destino |
|----|------|---------|
| P2-01 | P-Avail-6 fino | Fechar em PR-SR-04 (matriz §12) |
| P2-04 | KL-07 contrato completo | Evolução contínua; Sprint 2 = extensão thin |
| A-C7 | Ownership Embedding Search×Intelligence | Sprint 2: Search escreve `kl_search`; Intelligence não |
| Vendor de vetores | Escolha de adapter | PR-SR-02/05 atrás de port |

### 22.5 Declaração para o ARB

Este Gate **não implementa código**.  
Aprova o **desenho** do Search Runtime como base das PRs PR-SR-01…09.

**Veredito proposto ao ARB:** `PASS WITH OBSERVATIONS` — arquitetura suficiente para iniciar implementação, com P-Avail-6 e vendor de mecanismo a fechar nas PRs indicadas.

---

## 23. Mapa de compliance (SR-01 × fundação)

| Eixo | Fundação | Search Runtime | Resultado |
|------|----------|----------------|-----------|
| Cadeia Source→…→Chunk | KL-01/02/03 | Resolução obrigatória | Preservado |
| Freeze imutável | KL-02B / PR-KL-03 | Derivados só pós-Freeze | Preservado |
| Derivados subordinados | KL-04.3 | `kl_search` only | Preservado |
| Publication = disponibilidade | KL-04.4 | Gate pré-locate | Preservado |
| Locate ≠ Select ≠ Assemble | KL-05.1–05.3 | Estágios runtime | Preservado |
| Asset fora | KL-01 / AT-07 | DTOs limpos | Preservado |
| Porta única Services | PR-KL-06 / AT-09 | Extensão thin | Preservado |
| KL ↛ LE | AT-02 | SR-10 | Preservado |
| Intelligence após Assembly | KL-06.1 | Fora Sprint 2 | Preservado |
| Foundation schemas | AV-KL-01 | `kl_core`/`processing` intocados em desenho | Preservado |

---

## 24. Síntese canônica

O **Search Runtime** é o bounded context que:

- materializa **Search → Retrieval → Context Assembly** sobre a Foundation;
- possui **`kl_search`** (`embedding`, `search_index`) como únicos derivados duráveis de recuperação;
- trata Search Result / Retrieval Set / Assembled Context como **efêmeros**;
- **lê** `kl_core`, **reage** a `kl_processing`, **nunca** muta a verdade;
- expõe-se **somente** via Knowledge Services;
- prepara a plataforma para Intelligence (Sprint 3) e Consumer Integration (Sprint 4) **sem** reabrir KL-01…KL-06.

```
Publication
    ↓
Search Runtime
    ├── Derived Artifacts (kl_search)     ← descartáveis
    ├── Locate  → Search Result           ← efêmero
    ├── Select  → Retrieval Set           ← efêmero
    └── Assemble → Assembled Context      ← efêmero
            ↓
    Knowledge Services → Consumers / Intelligence
            ↓
    Chunk → Version → Document → Source   ← verdade
```

---

## 25. Artefatos relacionados

| Artefato | Papel |
|----------|-------|
| Este documento | Arquitetura canônica KL-SR-01 |
| [`KNOWLEDGE_SEARCH_CAPABILITY.md`](./KNOWLEDGE_SEARCH_CAPABILITY.md) | Contrato capability Locate |
| [`KNOWLEDGE_RETRIEVAL_CAPABILITY.md`](./KNOWLEDGE_RETRIEVAL_CAPABILITY.md) | Contrato capability Select |
| [`KNOWLEDGE_CONTEXT_ASSEMBLY_CAPABILITY.md`](./KNOWLEDGE_CONTEXT_ASSEMBLY_CAPABILITY.md) | Contrato capability Assemble |
| [`../persistence/PHYSICAL_PERSISTENCE_MODEL.md`](../persistence/PHYSICAL_PERSISTENCE_MODEL.md) | Planta `kl_search` |
| [`../processing/DERIVED_ARTIFACT_ARCHITECTURE.md`](../processing/DERIVED_ARTIFACT_ARCHITECTURE.md) | Contrato genérico de derivados |
| [`../../implementation/kl_sprint_1/AV_KL_01_ARCHITECTURE_VALIDATION.md`](../../implementation/kl_sprint_1/AV_KL_01_ARCHITECTURE_VALIDATION.md) | Foundation aprovada |
| [`../../implementation/kl_sprint_2/AV_SR_01_ARCHITECTURE_GATE.md`](../../implementation/kl_sprint_2/AV_SR_01_ARCHITECTURE_GATE.md) | Gate formal SR-01 |
| [`../../implementation/kl_sprint_2/KL_IMPLEMENTATION_02_EPIC_PLAN.md`](../../implementation/kl_sprint_2/KL_IMPLEMENTATION_02_EPIC_PLAN.md) | Epic plan Sprint 2 |

---

*Mentor Concursos — Knowledge Layer · KL-SR-01 — Search Runtime Architecture · 2026-07-31*
