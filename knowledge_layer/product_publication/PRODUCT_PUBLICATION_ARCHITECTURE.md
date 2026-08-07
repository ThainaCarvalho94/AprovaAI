# PR-PUB-01 — Product Publication Runtime Architecture

Documento canônico da **arquitetura da camada de produto** responsável por transformar o Acquisition Runtime em uma experiência completa de publicação de conhecimento do Mentor Concursos.

Continua e respeita como canônicos:

- [`../KNOWLEDGE_LAYER_ARCHITECTURE.md`](../KNOWLEDGE_LAYER_ARCHITECTURE.md) (KL-01)
- [`../KNOWLEDGE_LAYER_DOMAIN_MODEL.md`](../KNOWLEDGE_LAYER_DOMAIN_MODEL.md) (KL-02)
- [`../domain/ENTITY_CATALOG.md`](../domain/ENTITY_CATALOG.md) (KL-02A.1)
- [`../domain/DOMAIN_BEHAVIOR.md`](../domain/DOMAIN_BEHAVIOR.md) (KL-02A.2)
- [`../domain/DOMAIN_GOVERNANCE.md`](../domain/DOMAIN_GOVERNANCE.md) (KL-02A.3)
- [`../processing/INGESTION_PIPELINE_ARCHITECTURE.md`](../processing/INGESTION_PIPELINE_ARCHITECTURE.md) (KL-04.1)
- [`../processing/PUBLICATION_ARCHITECTURE.md`](../processing/PUBLICATION_ARCHITECTURE.md) (KL-04.4)
- [`../search/SEARCH_RUNTIME_ARCHITECTURE.md`](../search/SEARCH_RUNTIME_ARCHITECTURE.md) (KL-SR-01)
- [`../intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md`](../intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md) (KL-INT-01)
- [`../integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md`](../integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md) (CI-01)
- [`../acquisition/KA-01_KNOWLEDGE_ACQUISITION_ARCHITECTURE.md`](../acquisition/KA-01_KNOWLEDGE_ACQUISITION_ARCHITECTURE.md) (KA-01)
- [`../../learning_engine/LEARNING_ENGINE_ARCHITECTURE.md`](../../learning_engine/LEARNING_ENGINE_ARCHITECTURE.md) (LE-11 / LE-12)
- [`../../architecture/governance/ARCHITECTURE_GOVERNANCE.md`](../../architecture/governance/ARCHITECTURE_GOVERNANCE.md) (GOV-01)

| Campo | Valor |
|-------|-------|
| **ID** | PR-PUB-01 / PUB-01 |
| **Epic** | PRODUCT-02 — Product Publication Platform |
| **Sprint** | Sprint 1 — Product Publication Runtime Architecture |
| **Tipo** | Arquitetura oficial (desenho) |
| **Status** | Publicado — AV-PUB-01 **PASS WITH OBSERVATIONS** (ratificado ARB · 2026-08-03) · **PR-PUB-05 implementado** (`monitoring-runtime`) |
| **Pré-requisitos** | Foundation Runtime · Search Runtime · Knowledge Intelligence · Consumer Integration · Learning Engine · Acquisition Runtime (`acquisition-runtime-complete`) |
| **Epic Plan** | [`../../implementation/product_publication/PRODUCT_IMPLEMENTATION_02_EPIC_PLAN.md`](../../implementation/product_publication/PRODUCT_IMPLEMENTATION_02_EPIC_PLAN.md) |
| **Gate de desenho** | [`../../implementation/product_publication/AV_PUB_01_ARCHITECTURE_GATE.md`](../../implementation/product_publication/AV_PUB_01_ARCHITECTURE_GATE.md) |
| **Porta pública** | Exclusivamente `@/knowledge_layer` (Knowledge Services) |

**Não altera** domínio canônico, Aggregates, ownership, cardinalidades, entidades, versionamento nem persistência.  
**Não modifica** Foundation Runtime, Search Runtime, Knowledge Intelligence, Learning Engine, Consumer Integration nem Acquisition Runtime.  
**Não reabre** KL-01…KL-06.4, KL-SR-01, KL-INT-01, CI-01, KA-01, LE-11/12 nem MAI-01.  
**Não implementa** código, migrations, tabelas, upload real, OCR, processamento, publicação real, storage nem UI.

Esta etapa produz **exclusivamente** a arquitetura da camada de produto de publicação.

Nenhum contrato arquitetural permanente pode ser alterado.

---

## 0. Mandato

### Missão

Definir a arquitetura oficial do **Product Publication Runtime**: a camada de produto que orquestra a experiência completa de publicação de conhecimento — upload, biblioteca, jobs, pipeline visual, publicação, histórico, versionamento e monitoramento — reutilizando integralmente Acquisition Runtime e os runtimes permanentes via a porta pública `@/knowledge_layer`.

### Resultado esperado

1. Bounded Context Product Publication (responsabilidades, fora de escopo, ownership, Dependency Direction, invariantes).
2. Fluxo completo Usuário → … → Consumers sem bypass.
3. Modelo conceitual de Biblioteca (entidades de produto, sem banco).
4. Máquina de estados de produto.
5. Superfícies UX canônicas (sem implementação de UI).
6. Integrações futuras projetadas como canais (sem acoplamento prematuro).
7. Dependency Direction obrigatória Product → Knowledge Services → Acquisition → Foundation.
8. Non-goals explícitos da Sprint 1.
9. Roadmap PR-PUB-01…PR-PUB-XX + Epic Plan executável.
10. Acceptance Criteria + Architecture Checklist + Gate AV-PUB-01.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Redesign de Foundation / Search / Intelligence / LE / CI / Acquisition | Runtimes permanentes / fechados |
| Substituição de KA-01 | Acquisition permanece contrato de entrada |
| Substituição de KL-04.1 / KL-04.4 | Preparação e disponibilidade permanecem canônicas |
| Segunda porta pública de consumo ou intake | `@/knowledge_layer` / KS permanece única |
| Implementação / migrations / upload / OCR / UI | Fora de escopo desta Sprint |
| Algoritmos de OCR, chunking, embedding ou ranking | Já governados / sprints posteriores |
| Bounded context paralelo de verdade canônica | Storage permanece dono do canônico |

---

## 1. Posicionamento

### 1.1 Estado herdado (pré–PRODUCT-02)

| Runtime / camada | Status | Papel |
|------------------|--------|-------|
| Foundation Runtime | Permanente | Canônico Document / Version / Chunk / Ingestion Job / Publication Eligibility |
| Search Runtime | Permanente | Locate / Select / Assemble sobre conhecimento publicado |
| Knowledge Intelligence | Permanente | Interpret / Recommend / derivados semânticos |
| Consumer Integration | Permanente | Consumers → LE → KS |
| Learning Engine | Permanente | Orquestração pedagógica sobre Outcomes KL |
| Acquisition Runtime | Completo (`acquisition-runtime-complete`) | Admission · Validation · Normalization · Extraction · Publication Preparation |
| Knowledge Services | Permanente | Única porta pública `@/knowledge_layer` |

A fase de construção desses runtimes está **encerrada** ou **congelada como infraestrutura**.  
PRODUCT-02 **não os altera**.  
PRODUCT-02 define como o produto **orquestra a experiência** de publicação sobre eles.

### 1.2 O que o Product Publication Runtime é

A camada de produto que:

1. Oferece a experiência de **biblioteca** e organização do conhecimento do usuário.
2. Orquestra **upload / import** como intenção de produto (não como storage paralelo).
3. Expõe **jobs**, **fila** e **pipeline visual** como visão de produto sobre Acquisition / Processing.
4. Coordena a **publicação de produto** alinhada a KL-04.4 — sem absorver a capability canônica.
5. Mantém **histórico**, **versões** e **monitoramento** como superfícies de produto.
6. Consome **exclusivamente** `@/knowledge_layer` — nunca internals de Acquisition, Foundation, Search ou Intelligence.
7. Entrega Knowledge publicado aos runtimes downstream **apenas** via contratos já aprovados.

### 1.3 O que o Product Publication Runtime não é

| Conceito | Por quê |
|----------|---------|
| Novo Acquisition Runtime | Acquisition já existe e permanece intacto |
| Filesystem / pasta de Assets | Biblioteca lista Knowledge, não arquivos |
| Runtime de Search / Intelligence | Já permanentes |
| Capability canônica de Publication (KL-04.4) | PUB-01 orquestra produto; KL-04.4 autoriza disponibilidade |
| Segunda porta pública | Proibido |
| Bounded context de verdade | Storage permanece dono do canônico |
| UI implementada | Esta sprint é só arquitetura |

### 1.4 Princípios fundadores

```
Toda publicação de produto gera Knowledge.
Nunca arquivos isolados na superfície.
Nunca bypass de @/knowledge_layer.
Nunca Product → Acquisition internals / Foundation / Search / Intelligence.
Acquire ≠ Publish.
Biblioteca = Knowledge organizado — não Assets.
```

### 1.5 Relação com KA-01

| Camada | Documento | Papel |
|--------|-----------|-------|
| Acquisition Platform | KA-01 | Contrato de **entrada** e preparação até Publication Preparation |
| Product Publication | PUB-01 (este) | Contrato de **experiência de produto** sobre Acquisition + Publication |
| Publication Capability | KL-04.4 | Política canônica de **disponibilidade** |

```
PRODUCT PUBLICATION (experiência · orquestração · UX)
        ↓  somente @/knowledge_layer
KNOWLEDGE SERVICES
        ↓
ACQUISITION RUNTIME (KA-01 · intacto)
        ↓
FOUNDATION / PUBLICATION CAPABILITY (KL-04.1 / KL-04.4)
        ↓  após Publish
SEARCH → INTELLIGENCE → LE → CONSUMERS
```

---

## 2. Bounded Context — Product Publication

### 2.1 Definição

**Product Publication** é o bounded context de produto responsável pela experiência completa de publicação de conhecimento: organização em biblioteca, intenção de upload/import, acompanhamento de jobs, pipeline visual, ato de publicar (produto), histórico, versionamento de superfície e monitoramento operacional de produto.

Não é dono da verdade canônica.  
Não é dono da elegibilidade canônica de Publication.  
Não é dono de Search, Intelligence, Learning Engine nem Consumer Integration.

### 2.2 Responsabilidades

| # | Responsabilidade |
|---|------------------|
| R1 | Orquestrar intenção de Upload / Import / Sync como produto |
| R2 | Manter modelo conceitual de Biblioteca (Library / Folder / Collection) |
| R3 | Expor estados e fila de Jobs de processamento como visão de produto |
| R4 | Apresentar Pipeline visual (etapas Acquire…Publish) sem reimplementar etapas |
| R5 | Coordenar o ato de Publication de produto alinhado a KL-04.4 |
| R6 | Expor Histórico e Versões como superfície de produto (append-only) |
| R7 | Monitorar progresso, falhas e saúde operacional da publicação de produto |
| R8 | Mapear entidades de produto → Source / Document / Version / Job via KS |
| R9 | Preparar canais futuros (Drive, OneDrive, Dropbox, URL, YouTube, Office, OCR) como adapters |
| R10 | Garantir que a única porta de integração seja `@/knowledge_layer` |

### 2.3 Fora do escopo

| Fora | Motivo |
|------|--------|
| Ownership de Document / Version / Chunk | Storage (Foundation) |
| Admission / Validate / Normalize / Extract / Publication Preparation | Acquisition Runtime |
| Autorização canônica de disponibilidade | Publication Capability (KL-04.4) |
| Locate / Select / Assemble | Search Runtime |
| Interpret / Recommend | Intelligence Runtime |
| Pedagogia / missão / revisão | Learning Engine |
| Wiring de consumers | Consumer Integration (CI-01) |
| OCR / parsers / workers / storage físico | Implementação futura / Acquisition adapters |
| Segunda porta pública | Proibido |
| Redesign de qualquer runtime permanente | Escopo fechado |

### 2.4 Ownership

Ownership = **contexto dono da consistência**. PUB-01 **não redistribui** ownership canônico (KL-02A.3 / KA-01 §7).

| Entidade / processo | Owner oficial | Papel de Product Publication |
|---------------------|---------------|------------------------------|
| **Library** (conceito de produto) | Product Publication | Organização UX do Workspace do usuário |
| **Folder** (conceito de produto) | Product Publication | Agrupamento hierárquico de superfície |
| **Collection** | Organization / Storage (canônico) · Product Publication (projeção UX) | Produto projeta; não cria Aggregate paralelo de verdade |
| **Source** | Acquisition + Administration | Produto solicita criação via KS; não possui Source |
| **Document / Version / Chunk** | Storage | Produto referencia; nunca muta `ready` |
| **Asset / Asset Reference** | Acquisition / Storage | Produto só conhece referência opaca — nunca bytes |
| **Acquisition Job / Processing Job** | Acquisition | Produto observa/orquestra intenção; não é verdade do job |
| **Publication** (disponibilidade) | KL-04.4 | Produto solicita / acompanha; não constitui verdade |
| **History** (trilha de produto) | Product Publication (visão) + Storage/Jobs (fatos) | Produto agrega trilha; não reescreve fatos |
| **Import** | Product Publication (intenção) → Acquisition (execução) | Canal de lote |
| **Knowledge publicado** | Storage + Publication | Produto lista/organiza; Search/INT consomem |

### 2.5 Dependency Direction (contexto)

```
Product Publication
        ↓
Knowledge Services (@/knowledge_layer)
        ↓
Acquisition Runtime
        ↓
Foundation (Storage · Ingestion · Publication Eligibility)
```

Downstream após Publish (inalterado):

```
Publication (KL-04.4)
        ↓
Search Runtime
        ↓
Knowledge Intelligence
        ↓
Knowledge Services (consumo)
        ↓
Learning Engine → Consumers
```

**Sem bypass.** Product nunca importa internals de `knowledge_layer/acquisition/**`, `search/**`, `intelligence/**`, repositórios `kl_*` nem Foundation.

### 2.6 Invariantes do bounded context (PUB-*)

| ID | Invariante |
|----|------------|
| PUB-01 | Toda operação de produto que cria conhecimento passa por `@/knowledge_layer` |
| PUB-02 | Biblioteca nunca expõe Asset como superfície |
| PUB-03 | Product Publication não altera Acquisition / Foundation / Search / Intelligence / LE / CI |
| PUB-04 | Acquire ≠ Publish; Publish só após critérios KL-04.4 |
| PUB-05 | Estados de produto são projeção — não segunda verdade canônica |
| PUB-06 | Folder/Library não substituem Workspace/Collection canônicos |
| PUB-07 | Versionamento de superfície é append-only (alinhado a Freeze) |
| PUB-08 | Canais futuros são adapters de intenção — não runtimes de verdade |
| PUB-09 | Consumers / LE / Mentor nunca leem upload bruto via Product Publication |
| PUB-10 | Monitoring observa Jobs/Knowledge; não redefine ownership |

---

## 3. Architecture Diagram

### 3.1 Visão de plataforma

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    PRODUCT PUBLICATION RUNTIME                               │
│  Biblioteca · Upload · Import · Fila · Pipeline visual · Publish · Histórico│
│  Versões · Monitoramento · (futuro) Connectors                               │
└─────────────────────────────────┬───────────────────────────────────────────┘
                                  │ somente @/knowledge_layer
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         KNOWLEDGE SERVICES                                   │
│                    (única porta pública)                                     │
└─────────────────────────────────┬───────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      ACQUISITION RUNTIME (intacto)                           │
│  Admission · Validation · Normalization · Extraction · Pub Preparation       │
└─────────────────────────────────┬───────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│              FOUNDATION — cadeia canônica (permanente)                       │
│  Source → Document → Version → Chunk → Freeze → Publication (KL-04.4)        │
└─────────────────────────────────┬───────────────────────────────────────────┘
                                  │ somente após Publication
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  Search Runtime  →  Knowledge Intelligence  →  KS → LE → Consumers (CI-01)   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Separação Product × Acquisition × Consumption

```
     PRODUTO (este épico)              ENTRADA (permanente)           CONSUMO (permanente)
┌──────────────────────────┐    ┌────────────────────────┐    ┌────────────────────────┐
│ Product Publication      │    │ Acquisition Runtime    │    │ Product Consumers      │
│  Library / Jobs / UX     │───▶│  Validate…Prep         │    │        ↓               │
│        ↓                 │ KS │        ↓               │    │ Learning Engine        │
│  Publish (produto)       │───▶│  Foundation + KL-04.4  │───▶│        ↓               │
└──────────────────────────┘    └────────────────────────┘    │ Knowledge Services     │
                                                              └────────────────────────┘
```

---

## 4. Fluxo completo

Fluxo canônico de ponta a ponta (obrigatório):

```
Usuário
  ↓
Upload
  ↓
Acquisition Runtime
  ↓
Validation
  ↓
Normalization
  ↓
Extraction
  ↓
Publication Preparation
  ↓
Publication
  ↓
Knowledge Layer
  ↓
Search
  ↓
Intelligence
  ↓
Learning Engine
  ↓
Consumers
```

### 4.1 Papel de cada etapa no fluxo de produto

| Etapa | Owner | Papel no PRODUCT-02 |
|-------|-------|---------------------|
| **Usuário** | Produto | Intenção: organizar, enviar, acompanhar, publicar |
| **Upload** | Product Publication (intenção) | Canal de produto; cria Import/Job via KS — **não** storage paralelo |
| **Acquisition Runtime** | Acquisition (KA-01) | Admite Source/Asset e abre Job — **intacto** |
| **Validation** | Acquisition | Elegibilidade de fonte/formato/Scope |
| **Normalization** | Acquisition | Homogeneização preparável |
| **Extraction** | Acquisition | Conteúdo preparável a partir do Asset |
| **Publication Preparation** | Acquisition | Prontidão estrutural para Freeze/Publish |
| **Publication** | KL-04.4 (+ produto solicita) | Disponibilidade no Scope |
| **Knowledge Layer** | Storage + Publication | Canônico publicado |
| **Search** | Search Runtime | Recuperabilidade pós-Publish |
| **Intelligence** | Intelligence Runtime | Interpretação / sinais pós-Publish |
| **Learning Engine** | LE | Pedagogia sobre Outcomes |
| **Consumers** | CI-01 | Dashboard, Session, Coach, Review, Practice, Mentor |

### 4.2 Regras do fluxo

1. Nenhuma etapa pode ser pulada para consumo.
2. Product Publication **não** invoca Search/Intelligence/LE como parte do upload.
3. Falha em Validation/Processing → estado `Failed`; sem Publish.
4. Publish só após Preparation + critérios KL-04.4.
5. Consumers só veem Knowledge publicado via LE → KS.

### 4.3 Mapeamento a KA-01 / KL-04.1 / KL-04.4

| Etapa PUB-01 | Mapeamento |
|--------------|------------|
| Upload / Import | KA-01 Acquire (canal de produto) |
| Validation…Extraction | KA-01 / Acquisition Runtime (já implementado) |
| Publication Preparation | PR-KA-06 / KA-01 |
| Publication | KL-04.4 (+ orquestração de produto em sprints posteriores) |
| Search / Intelligence / LE / Consumers | Permanentes — downstream apenas |

---

## 5. Biblioteca — entidades conceituais

Entidades de **produto**. Sem schema, sem tabelas, sem migrations.  
Mapeiam para domínio canônico; **não** o substituem.

### 5.1 Catálogo conceitual

| Entidade | Definição | Mapeamento canônico (não-DB) |
|----------|-----------|------------------------------|
| **Library** | Espaço de biblioteca do usuário/workspace — raiz da experiência de organização | Workspace / Scope do usuário |
| **Folder** | Agrupamento hierárquico de superfície para navegação | Projeção de produto (pode mapear a Collection ou metadado de organização) |
| **Collection** | Agrupamento intencional de Documents com propósito de estudo/publicação | Collection (KL-02) — produto projeta; Storage/Organization possuem |
| **Source** | Procedência do material admitido | Source (Acquisition) |
| **Publication** | Registro/visão de disponibilidade de um item na superfície de produto | Publication Capability / Publication State (KL-04.4) |
| **History** | Trilha auditável de eventos de produto (upload, processamento, publish, archive…) | Eventos de Job + Versions + Publication (agregação de produto) |
| **Job** | Unidade de trabalho de aquisição/processamento vista pelo produto | Acquisition Job / Processing (Ingestion) Job |
| **Import** | Intenção de entrada (unitária ou lote) iniciada pelo usuário/canal | Canal Acquire → N Jobs |
| **Asset Reference** | Referência opaca ao material bruto — nunca bytes, nunca superfície | Asset (interno Acquisition/Storage) |

### 5.2 Regras de mapeamento

1. Library **não** é filesystem de Assets.
2. Folder **não** cria Aggregate canônico novo sem Architecture Review.
3. Collection canônica prevalece em conflito de verdade organizacional.
4. Asset Reference é **opaca** — UI/produto nunca renderiza Asset como conhecimento.
5. History é append-only na visão de produto; fatos canônicos permanecem em Storage/Jobs.
6. Import é intenção; Job é execução observada.

### 5.3 Diagrama conceitual

```
Library
  ├── Folder*
  │     └── Collection* ──▶ Documents (publicados / em progresso)
  ├── Collection*
  ├── Import ──▶ Job+ ──▶ Source + Asset Reference
  │                 └──▶ Publication? (após preparação)
  └── History (eventos sobre Import / Job / Publication / Version)
```

\* Hierarquia ilustrativa de produto — cardinalidades finais de persistência ficam para sprints posteriores sob GOV-01, sem inventar schema nesta sprint.

---

## 6. Estados

Estados de **produto** projetados sobre Jobs / Publication / ciclo de vida do item na biblioteca.  
Não substituem Publication State canônico nem Freeze Rules.

| Estado | Significado de produto | Transições típicas |
|--------|------------------------|--------------------|
| **Draft** | Intenção/rascunho antes ou sem upload completo | → Uploading · → Deleted |
| **Uploading** | Transferência / admissão de canal em andamento | → Queued · → Failed · → Deleted |
| **Queued** | Aceito; aguardando processamento | → Processing · → Failed · → Deleted |
| **Processing** | Validation → Normalization → Extraction → Preparation | → Published (via Publish) · → Failed |
| **Published** | Disponibilidade autorizada (KL-04.4); item na superfície | → Archived · → Deleted (política) · nova Version (ciclo) |
| **Failed** | Falha em upload, validação ou processamento | → Queued (retry) · → Deleted · → Draft (reedição) |
| **Archived** | Retirado da superfície ativa; histórico preservado | → Deleted · (restore política futura) |
| **Deleted** | Removido da biblioteca de produto conforme política | Terminal na superfície (fatos canônicos seguem retention) |

### 6.1 Regras de estado

1. `Published` exige critérios KL-04.4 — Product não “marca publicado” sozinho.
2. `Processing` cobre etapas Acquisition; produto não reimplementa etapas.
3. `Failed` nunca vaza intermediário para Search/Intelligence/Consumers.
4. Nova Version de item Published inicia ciclo (Draft/Queued/Processing) **sem** mutar Version `ready` anterior.
5. `Archived` / `Deleted` de produto alinham-se a retirada de disponibilidade e políticas Admin/Storage — sem apagar história canônica indevidamente.
6. Estados de produto são **projeção** observável; Jobs/Publication permanecem fonte de fatos.

### 6.2 Diagrama de estados (produto)

```
Draft -> Uploading -> Queued -> Processing -> Published -> Archived
              |         |          |                      |
              +---------+----------+--> Failed            |
                                          |               |
                                          v               v
                                       Deleted <----------+
```

Transições detalhadas:

| De | Para | Condição |
|----|------|----------|
| Draft | Uploading | Usuário inicia upload/import |
| Uploading | Queued | Admissão aceita via KS → Acquisition |
| Uploading | Failed | Falha de canal/transferência |
| Queued | Processing | Job de processamento inicia |
| Queued | Failed | Rejeição pré-processamento |
| Processing | Published | Preparation OK + Publish (KL-04.4) |
| Processing | Failed | Falha em Validate/Normalize/Extract/Prep |
| Failed | Queued | Retry de produto |
| Failed | Draft | Reedição |
| Failed | Deleted | Descarte |
| Published | Archived | Retirada de superfície ativa |
| Published / Archived | Deleted | Remoção conforme política |
| Qualquer não-terminal | Deleted | Política de exclusão de produto |

---

## 7. UX (superfícies canônicas)

Superfícies de experiência — **sem** implementação de UI nesta sprint.

| Superfície | Propósito único | Dados principais (conceitual) |
|------------|-----------------|-------------------------------|
| **Biblioteca** | Navegar e organizar Knowledge do Workspace | Library · Folder · Collection · itens com Status |
| **Fila de processamento** | Acompanhar Jobs ativos/pendentes | Job · Import · progresso · erros |
| **Histórico** | Auditar eventos passados | History · timestamps · ator · resultado |
| **Detalhes** | Inspecionar um item/Job/Publication | Source · estados · metadados · Asset Reference opaca |
| **Versões** | Comparar/listar Versions de um Document | Version timeline · current · published |
| **Status** | Leitura rápida do estado de produto | Draft…Deleted |
| **Filtros** | Recortar biblioteca/fila por estado, tipo, pasta, data | Facetas de produto |
| **Busca** | Localizar itens na biblioteca de produto | Busca de produto sobre metadados/Knowledge **publicado ou em biblioteca** — **não** substitui Search Runtime de consumo pedagógico |

### 7.1 Regras UX

1. Biblioteca lista **Knowledge / itens de produto**, não blobs.
2. Fila não é painel de Search/Intelligence.
3. Busca de biblioteca ≠ Capability Search (KL-SR-01); consumo pedagógico permanece via LE → KS.
4. Detalhes nunca oferecem “abrir PDF bruto para IA”.
5. Versões respeitam imutabilidade de `ready`.
6. Uma seção / superfície = um propósito (organização, fila, histórico, etc.).

### 7.2 Pipeline visual

O pipeline visual é a projeção das etapas:

```
Upload → Acquisition → Validation → Normalization → Extraction
  → Publication Preparation → Publication → Knowledge Layer
```

- Etapas são **somente leitura** do progresso real via KS / Jobs.
- Product **não** executa Validation/Normalize/Extract.
- Falhas aparecem no estágio correspondente + estado `Failed`.

---

## 8. Integrações futuras

Projetadas como **canais / adapters de intenção** sobre Product Publication → KS → Acquisition Boundary.  
Não são runtimes de verdade. Não escrevem Search/Intelligence. Não publicam sozinhas.

| Integração | Natureza | Contrato |
|------------|----------|----------|
| **Google Drive** | Connector futuro | Import/Sync → Source/Asset Reference → Job |
| **OneDrive** | Connector futuro | Idem |
| **Dropbox** | Connector futuro | Idem |
| **URL** | Canal por referência | Fetch/normalize sob Acquisition; Source registra procedência |
| **YouTube** | Canal futuro (vídeo) | Transcrição/preparação — nunca consumo bruto por IA |
| **Office** | Formato | Normalize/Extract via Acquisition |
| **PDF** | Formato primário | Canal típico; mesma cadeia canônica |
| **Imagem** | Formato | Asset interno; texto via Extract (OCR quando existir) |
| **OCR** | Capability de preparação futura | Pertence a adapters Acquisition/Processing — **não** a Product Publication como dono |

### 8.1 Regras de extensão

1. Novo canal = adapter de Import/Upload — não novo domínio.
2. Canal não bypassa Validation nem Publication.
3. Canal não fala com Search / Intelligence / LE.
4. OCR é etapa de preparação, não feature de biblioteca.
5. Connectors sincronizam intenções append-only (novas Versions) — sem overwrite de `ready`.

---

## 9. Dependency Direction

### 9.1 Cadeia obrigatória (produto → entrada)

```
Product
        ↓
Knowledge Services
        ↓
Acquisition
        ↓
Foundation
```

**Sem bypass.**

### 9.2 Cadeia completa (entrada → consumo)

```
Product Publication
        ↓
Knowledge Services (@/knowledge_layer)
        ↓
Acquisition Runtime
        ↓
Foundation (Storage · Freeze)
        ↓
Publication (KL-04.4)
        ↓
Search Runtime
        ↓
Knowledge Intelligence
        ↓
Learning Engine
        ↓
Consumers
```

### 9.3 Cadeia de consumo (CI-01 — preservada, ortogonal)

```
Consumers → Learning Engine → Knowledge Services
  → Intelligence → Search → Foundation
```

### 9.4 Regras absolutas

| Regra | Contrato |
|-------|----------|
| D1 | Product só integra via `@/knowledge_layer` |
| D2 | Product ↛ Acquisition internals / Foundation / Search / Intelligence |
| D3 | Product ↛ Learning Engine para adquirir ou publicar |
| D4 | Product ↛ Mentor AI / Consumers como etapa de ingestão |
| D5 | Acquisition permanece encapsulado; Product não o reimplementa |
| D6 | Search / Intelligence só após Publish |
| D7 | LE / Mentor nunca leem Asset / upload bruto |
| D8 | Nenhuma segunda porta pública |

### 9.5 Direções proibidas

```
Product Publication ──✕──▶ Acquisition internals
Product Publication ──✕──▶ Foundation / kl_* repositories
Product Publication ──✕──▶ Search Runtime (para ingestão)
Product Publication ──✕──▶ Intelligence Runtime (para ingestão)
Product Publication ──✕──▶ Learning Engine (para verdade)
Product Publication ──✕──▶ Consumers / Mentor AI
Learning Engine     ──✕──▶ Asset / Upload bruto
Consumers           ──✕──▶ Product Publication internals como verdade canônica
Connector           ──✕──▶ Index / Embedding direto
Publication produto ──✕──▶ mutar Version/Chunk
```

---

## 10. Capability Matrix

| Capability | Owner | Sprint épico (alvo) | Depende de | Produz |
|------------|-------|---------------------|------------|--------|
| Product Publication Architecture | Product Publication | 1 | KA-01 · permanentes | PUB-01 + AV-PUB-01 |
| Product Publication Boundary | Product Publication | 2 | AV-PUB-01 | Fronteira + contratos de intenção |
| Library Runtime (conceitual→runtime) | Product Publication | 2–3 | Boundary | Library / Folder / projeção Collection |
| Upload / Import Orchestration | Product Publication | 3 | Boundary · KS acquisition | Import + Jobs via KS |
| Job Queue & Visual Pipeline | Product Publication | 4 | Upload · Jobs Acquisition | Fila + pipeline visual |
| Publication Product Runtime | Product Publication + KL-04.4 | 5 | Preparation ready | Ato de Publish de produto |
| History & Versioning Surface | Product Publication | 6 | Library · Publish | Histórico + Versões |
| Monitoring Surface | Product Publication | 6–7 | Jobs · Publish | Saúde / falhas / métricas de produto |
| KS Extension (product ops, se necessário) | Knowledge Services | 3–5 | GOV-01 | Operações de produto sem segunda porta |
| Connector Framework | Product Publication | 7+ | Boundary | Adapters Drive/OneDrive/Dropbox/URL/YouTube |
| Format Matrix (PDF/Office/Image/OCR) | Acquisition adapters + Product canais | 3–7 | KA-01 tipos | Extensão sem fork de domínio |
| Architecture Tests & Cleanup | Product Publication | final sprint | Caps acima | AT-PUB-* · docs sync |

### 10.1 Capacidades explicitamente fora de Product Publication

Search Runtime · Intelligence Runtime · Learning Engine pedagogy · Consumer wiring · Freeze Rules · Chunk Domain · Embedding/Index ownership · OCR engine ownership.

---

## 11. Critérios arquiteturais (não alterar)

| Componente | Regra |
|------------|-------|
| Foundation Runtime | Sem redesign; Product não toca schemas/Aggregates |
| Search Runtime | Sem redesign; só downstream pós-Publish |
| Knowledge Intelligence | Sem redesign |
| Learning Engine | Sem redesign; não recebe Assets |
| Consumer Integration | Sem reabertura de CI-01 |
| Acquisition Runtime | Sem alteração; consumido via KS |
| Knowledge Services | Única porta; evolução só sob GOV-01 |
| KL-04.1 / KL-04.4 | Canônicos de preparação / disponibilidade |

---

## 12. Anti-padrões (AP-PUB)

| ID | Anti-padrão | Severidade |
|----|-------------|------------|
| AP-PUB-01 | Product importando internals de Acquisition/Foundation/Search/Intelligence | P0 |
| AP-PUB-02 | Biblioteca como pasta de Assets/arquivos | P0 |
| AP-PUB-03 | Segunda porta pública além de `@/knowledge_layer` | P0 |
| AP-PUB-04 | Marcar Published sem critérios KL-04.4 | P0 |
| AP-PUB-05 | Product executando Validate/Normalize/Extract/OCR | P0 |
| AP-PUB-06 | Upload sem Source/Job via Acquisition | P0 |
| AP-PUB-07 | LE/Mentor/Consumers lendo upload bruto via Product | P0 |
| AP-PUB-08 | Connector → Index/Embedding direto | P0 |
| AP-PUB-09 | Mutar Version `ready` pela superfície de versões | P0 |
| AP-PUB-10 | Redesign Foundation/Search/INT/LE/CI/Acquisition neste épico | P0 |
| AP-PUB-11 | Busca de biblioteca substituindo Search Runtime pedagógico | P1 |
| AP-PUB-12 | Folder/Library como Aggregates canônicos paralelos sem ARB | P1 |
| AP-PUB-13 | Pipeline visual que reimplementa etapas em vez de projetar Jobs | P1 |
| AP-PUB-14 | Monitoring como dono de verdade de Job | P1 |
| AP-PUB-15 | Implementação/UI/migrations na Sprint 1 de arquitetura | P0 |

---

## 13. Governança (G-PUB-*)

| ID | Norma |
|----|-------|
| G-PUB-01 | PUB-01 é referência obrigatória das sprints do PRODUCT-02 |
| G-PUB-02 | Qualquer operação de produto usa `@/knowledge_layer` |
| G-PUB-03 | Mudança de ownership canônico exige KL-02A.3 + ARB |
| G-PUB-04 | Novo canal/connector exige aderência ao Acquisition Boundary via KS |
| G-PUB-05 | Evolução de contrato público KS → GOV-01 / Architecture Review |
| G-PUB-06 | Proibido MVP que entregue arquivo sem cadeia Acquire…Publish |
| G-PUB-07 | KA-01 e KL-04.4 prevalecem em conflito de entrada/publicação |
| G-PUB-08 | CI-01 prevalece em conflito de consumo |
| G-PUB-09 | Sprint 1 não autoriza código, migrations, upload, OCR, UI |

---

## 14. Non-goals (Sprint 1)

- Código
- Migrations / DDL / tabelas
- Upload real
- OCR
- Processamento
- Publicação real
- Storage físico
- UI
- IA / LLM
- Search Runtime (uso ou redesign)
- Intelligence Runtime (uso ou redesign)
- Consumer Runtime / CI redesign
- Alteração de Acquisition Runtime
- Alteração de Foundation Runtime
- Workers / filas reais
- Conectores reais

---

## 15. Acceptance Criteria (Sprint 1 — arquitetura)

| ID | Critério |
|----|----------|
| AC-PUB-01 | Bounded Context Product Publication definido (responsabilidades, fora de escopo, ownership, Dependency Direction, invariantes) |
| AC-PUB-02 | Fluxo completo Usuário→…→Consumers documentado sem bypass |
| AC-PUB-03 | Entidades conceituais Library…Asset Reference definidas sem banco |
| AC-PUB-04 | Estados Draft…Deleted definidos com regras de transição |
| AC-PUB-05 | Superfícies UX canônicas definidas sem implementação |
| AC-PUB-06 | Integrações futuras projetadas como canais/adapters |
| AC-PUB-07 | Dependency Direction Product→KS→Acquisition→Foundation explícita |
| AC-PUB-08 | Non-goals da Sprint 1 explícitos e respeitados |
| AC-PUB-09 | Roadmap PR-PUB-01…PR-PUB-XX no Epic Plan |
| AC-PUB-10 | Architecture Checklist + Gate AV-PUB-01 emitidos |
| AC-PUB-11 | Zero alteração de Foundation / Search / Intelligence / LE / CI / Acquisition |
| AC-PUB-12 | Porta pública permanece exclusivamente `@/knowledge_layer` |

---

## 16. Architecture Checklist

| # | Item | Status |
|---|------|--------|
| C1 | Bounded Context nomeado e delimitado | ✅ |
| C2 | Responsabilidades R1–R10 | ✅ |
| C3 | Fora de escopo explícito | ✅ |
| C4 | Ownership sem redistribuir canônico | ✅ |
| C5 | Invariantes PUB-01…10 | ✅ |
| C6 | Fluxo ponta a ponta | ✅ |
| C7 | Mapeamento a KA-01 / KL-04.1 / KL-04.4 | ✅ |
| C8 | Entidades conceituais de Biblioteca | ✅ |
| C9 | Máquina de estados de produto | ✅ |
| C10 | UX surfaces sem UI | ✅ |
| C11 | Pipeline visual como projeção | ✅ |
| C12 | Integrações futuras (Drive…OCR) | ✅ |
| C13 | Dependency Direction sem bypass | ✅ |
| C14 | Direções proibidas | ✅ |
| C15 | Capability Matrix | ✅ |
| C16 | Anti-padrões AP-PUB-* | ✅ |
| C17 | Governança G-PUB-* | ✅ |
| C18 | Non-goals Sprint 1 | ✅ |
| C19 | Acceptance Criteria | ✅ |
| C20 | Epic Plan + Roadmap PR-PUB-* | ✅ |
| C21 | Gate AV-PUB-01 | ✅ |
| C22 | Sem código / migrations / upload / OCR / UI | ✅ |

**Score checklist:** 22 / 22.

---

## 17. Roadmap (visão)

Ver Epic Plan completo: [`PRODUCT_IMPLEMENTATION_02_EPIC_PLAN.md`](../../implementation/product_publication/PRODUCT_IMPLEMENTATION_02_EPIC_PLAN.md).

```
PR-PUB-01  Architecture                    ← esta entrega
PR-PUB-02  Product Publication Boundary
PR-PUB-03  Library Conceptual Runtime
PR-PUB-04  Upload & Import Orchestration
PR-PUB-05  Job Queue & Visual Pipeline
PR-PUB-06  Publication Product Runtime
PR-PUB-07  History & Versioning Surface
PR-PUB-08  Monitoring Surface
PR-PUB-09  Knowledge Services Product Extension (se GOV-01)
PR-PUB-10  Connector Framework (Drive/OneDrive/Dropbox/URL/…)
PR-PUB-11  Format & OCR Channel Matrix (adapters; sem dono OCR no Product)
PR-PUB-12  Architecture Tests & Cleanup
PR-PUB-13  Final Cleanup & Docs Sync
AV-PUB-02…  Gates de runtime por sprint
```

---

## 18. Architecture Gate

Gate de desenho: [`AV_PUB_01_ARCHITECTURE_GATE.md`](../../implementation/product_publication/AV_PUB_01_ARCHITECTURE_GATE.md).

| Campo | Valor |
|-------|-------|
| **Gate** | AV-PUB-01 |
| **Veredito** | **PASS WITH OBSERVATIONS** (ratificado ARB · 2026-08-03) |
| **Autoriza** | **PR-PUB-02 — Product Publication Boundary & Module Skeleton** · Sprint 2 sob este canônico |
| **Não autoriza** | Código/migrations nesta gate · Upload · OCR · Processamento · Publicação · UI · Redesign de permanentes |

---

## 19. Relação com documentos permanentes

| Documento | Relação |
|-----------|---------|
| KL-01…KL-03 | Fundação — intacta |
| KL-04.1 | Preparação — canônica; Product projeta pipeline |
| KL-04.4 | Disponibilidade — canônica; Product solicita/acompanha |
| KA-01 / Acquisition Runtime | Entrada — intacta; Product consome via KS |
| KL-SR-01 / KL-INT-01 | Downstream pós-Publish |
| CI-01 / LE | Consumo — ortogonal e preservado |
| GOV-01 | Evolução controlada de contratos públicos |

---

## 20. Síntese

PUB-01 define o **Product Publication Runtime** como camada de experiência e orquestração de produto: biblioteca, upload/import, jobs, pipeline visual, publicação, histórico, versões e monitoramento — sempre via `@/knowledge_layer`, sempre sem bypass, sempre sem reabrir Acquisition nem os runtimes permanentes.

O objetivo do produto deixa de ser “ter um Acquisition Runtime” e passa a ser **publicar Knowledge** de ponta a ponta — com UX e operações de produto — sem alterar a infraestrutura já aprovada.
