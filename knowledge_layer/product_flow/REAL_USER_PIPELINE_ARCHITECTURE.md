# PR-USER-01 — Real User Knowledge Pipeline Architecture

Documento canônico da **arquitetura do primeiro fluxo funcional completo** do Mentor Concursos — o Real User Knowledge Pipeline — utilizando **exclusivamente** os runtimes permanentes já implementados.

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
- [`../integration/LEARNING_ENGINE_INTEGRATION_ARCHITECTURE.md`](../integration/LEARNING_ENGINE_INTEGRATION_ARCHITECTURE.md) (KL-06.3)
- [`../acquisition/KA-01_KNOWLEDGE_ACQUISITION_ARCHITECTURE.md`](../acquisition/KA-01_KNOWLEDGE_ACQUISITION_ARCHITECTURE.md) (KA-01)
- [`../product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md`](../product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md) (PUB-01)
- [`../../learning_engine/LEARNING_ENGINE_ARCHITECTURE.md`](../../learning_engine/LEARNING_ENGINE_ARCHITECTURE.md) (LE-11 / LE-12)
- [`../../architecture/governance/ARCHITECTURE_GOVERNANCE.md`](../../architecture/governance/ARCHITECTURE_GOVERNANCE.md) (GOV-01)

| Campo | Valor |
|-------|-------|
| **ID** | PR-USER-01 / USER-01 |
| **Epic** | PRODUCT-03 — Real User Knowledge Pipeline |
| **Sprint** | Sprint 1 — Real User Pipeline Architecture |
| **Tipo** | Arquitetura oficial (composição ponta a ponta) |
| **Status** | Publicado — AV-USER-01 **PASS WITH OBSERVATIONS** (proposta ARB · 2026-08-06) |
| **Pré-requisitos** | Foundation Runtime · Search Runtime · Knowledge Intelligence · Consumer Integration · Learning Engine · Acquisition Runtime (`acquisition-runtime-complete`) · Product Publication Runtime (`product-publication-runtime-complete`) |
| **Epic Plan** | [`../../implementation/product_flow/PRODUCT_03_IMPLEMENTATION_PLAN.md`](../../implementation/product_flow/PRODUCT_03_IMPLEMENTATION_PLAN.md) |
| **Gate de desenho** | [`../../implementation/product_flow/AV_USER_01_ARCHITECTURE_GATE.md`](../../implementation/product_flow/AV_USER_01_ARCHITECTURE_GATE.md) |
| **Portas públicas** | `@/knowledge_layer` (conhecimento) · `@/learning_engine` (pedagogia / consumers) |

**Não altera** domínio canônico, Aggregates, ownership, cardinalidades, entidades, versionamento nem persistência.  
**Não modifica** Foundation Runtime, Search Runtime, Knowledge Intelligence, Learning Engine, Consumer Integration, Acquisition Runtime nem Product Publication Runtime.  
**Não reabre** KL-01…KL-06.4, KL-SR-01, KL-INT-01, CI-01, KA-01, PUB-01, LE-11/12 nem MAI-01.  
**Não cria** novos bounded contexts nem novos runtimes.  
**Não implementa** código, migrations, tabelas, upload físico, OCR, storage, embeddings reais, LLM, filas, workers, autenticação nem UI.

Esta etapa produz **exclusivamente** a arquitetura de composição do fluxo real de usuário sobre os runtimes existentes.

Nenhum contrato arquitetural permanente pode ser alterado.

---

## 0. Mandato

### Missão

Responder, com rigor arquitetural:

> **Como um usuário envia um conteúdo e esse conteúdo passa a fazer parte do conhecimento disponível para estudo?**

Validar que a arquitetura construída nas fases anteriores — Foundation, Search, Intelligence, Consumer Integration, Learning Engine, Acquisition e Product Publication — **suporta o produto completo** sem bypass, sem redistribuição de ownership e sem segunda porta pública.

### Resultado esperado

1. Fluxo ponta a ponta Usuário → … → Consumers sem bypass.
2. Pipeline detalhado Upload Requested → Study Session Updated.
3. Separação explícita Acquire ≠ Publish ≠ Search ≠ Intelligence ≠ Learning Engine ≠ Consumers ≠ UI.
4. Ownership por etapa e por runtime.
5. Dependency Direction obrigatória (intake + consumo).
6. Estados do pipeline de produto.
7. Eventos arquiteturais (contratos — sem Event Bus).
8. DTOs públicos exclusivamente via `@/knowledge_layer` e `@/learning_engine`.
9. Responsabilidades por runtime.
10. Non-goals e roadmap de implementação (PR-USER-02+).
11. Acceptance Criteria + Architecture Checklist + Gate AV-USER-01.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Novo runtime / bounded context | Composição dos existentes |
| Redesign de Foundation / Search / Intelligence / LE / CI / Acquisition / Product Publication | Runtimes permanentes / fechados |
| Substituição de KA-01 / PUB-01 / KL-04.1 / KL-04.4 / CI-01 | Contratos canônicos preservados |
| Segunda porta pública | `@/knowledge_layer` / `@/learning_engine` permanecem as únicas |
| Implementação / migrations / upload / OCR / UI / LLM | Fora de escopo desta Sprint |
| Event Bus / filas / workers | Somente contratos de eventos |

---

## 1. Posicionamento

### 1.1 Estado herdado (pré–PRODUCT-03)

| Runtime / camada | Status | Papel |
|------------------|--------|-------|
| Foundation Runtime | Permanente (`foundation-runtime-complete`) | Canônico Document / Version / Chunk / Ingestion Job / Publication Eligibility |
| Search Runtime | Permanente (`search-runtime-complete`) | Locate / Select / Assemble sobre conhecimento publicado |
| Knowledge Intelligence | Permanente (`intelligence-runtime-complete`) | Interpret / Recommend / derivados semânticos |
| Consumer Integration | Permanente (`consumer-integration-complete`) | Consumers → LE → KS |
| Learning Engine | Permanente | Orquestração pedagógica sobre Outcomes KL |
| Acquisition Runtime | Completo (`acquisition-runtime-complete`) | Admission · Validation · Normalization · Extraction · Publication Preparation |
| Product Publication Runtime | Completo (`product-publication-runtime-complete`) | Biblioteca · Import · Jobs · Publish lógico · History · Monitoring |
| Knowledge Services | Permanente | Única porta pública de conhecimento `@/knowledge_layer` |

A fase de construção desses runtimes está **encerrada**.  
PRODUCT-03 **não os altera**.  
PRODUCT-03 define como eles **trabalham juntos** para entregar a primeira funcionalidade real do produto.

### 1.2 O que o Real User Knowledge Pipeline é

A **composição ponta a ponta** que:

1. Recebe a intenção do usuário (upload/import) via Product Publication.
2. Adquire e prepara o material via Acquisition.
3. Torna o conhecimento canônico e publicável via Foundation.
4. Indexa e recupera via Search.
5. Interpreta e recomenda via Intelligence.
6. Atualiza a estratégia pedagógica via Learning Engine.
7. Entrega superfícies de estudo via Consumer Integration.
8. Expõe Dashboard, Study Session, Coach, Review, Practice e Mentor AI **somente** via `@/learning_engine`.

### 1.3 O que o Real User Knowledge Pipeline não é

| Conceito | Por quê |
|----------|---------|
| Novo bounded context | Não cria ownership paralelo |
| Novo runtime | Orquestra runtimes existentes |
| Upload físico / OCR / storage | Non-goals desta sprint e de implementação prematura |
| Event Bus implementado | Contratos apenas |
| Bypass de qualquer runtime | Proibido |
| UI | Superfícies são contratos; UI é épico posterior |

### 1.4 Princípios fundadores

```
Toda aquisição gera Knowledge.
Nunca arquivos isolados na superfície.
Nunca bypass de @/knowledge_layer.
Nunca bypass de @/learning_engine para pedagogia.
Acquire ≠ Publish.
Publish ≠ Search.
Search ≠ Intelligence.
Intelligence ≠ Learning Engine.
Learning Engine ≠ Consumers.
Consumers ≠ UI.
Nenhum runtime assume responsabilidade de outro.
```

### 1.5 Pergunta canônica e resposta arquitetural

| Pergunta | Resposta |
|----------|----------|
| Como o usuário envia conteúdo? | Product Publication orquestra Import via KS |
| Como o conteúdo vira Knowledge? | Acquisition prepara → Foundation canônico → Publication (KL-04.4) |
| Quando fica pesquisável? | Após Publish + Index (Search) |
| Quando vira estudo? | Após Interpret/Recommend → LE refresh → Consumers |

---

## 2. Fluxo ponta a ponta

### 2.1 Cadeia de runtimes (obrigatória)

```
Usuário
   ↓
Product Publication
   ↓
Knowledge Acquisition
   ↓
Foundation Runtime
   ↓
Search Runtime
   ↓
Knowledge Intelligence Runtime
   ↓
Learning Engine
   ↓
Consumer Integration
   ↓
Dashboard · Study Session · Coach · Review · Practice · Mentor AI
```

### 2.2 Cadeia via portas públicas

```
UI / Product Surface (fora desta sprint)
        ↓  intenção
Product Publication  ──via──►  @/knowledge_layer (KS.productPublication)
        ↓
Acquisition Runtime  ──via──►  @/knowledge_layer (KS.acquisition)
        ↓
Foundation Runtime   ──via──►  @/knowledge_layer (documents · versions · ingestion · publication eligibility)
        ↓  Publish (KL-04.4)
Search Runtime       ──via──►  @/knowledge_layer (search · retrieval · context)
        ↓
Intelligence Runtime ──via──►  @/knowledge_layer (intelligence · recommendation · derived)
        ↓
Learning Engine      ──via──►  @/learning_engine (fulfill* · slices · updateLearningState)
        ↓
Consumer Integration (encapsulado pelo LE — não porta de produto)
        ↓
Consumers: Dashboard · Study Session · Coach · Review · Practice · Mentor
```

### 2.3 Pipeline detalhado (estados de produto)

```
Upload Requested
        ↓
Import Created
        ↓
Acquisition Job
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
Indexed
        ↓
Knowledge Available
        ↓
Interpreted
        ↓
Recommendations Available
        ↓
Learning Engine Refresh
        ↓
Dashboard Updated
        ↓
Coach Updated
        ↓
Study Session Updated
```

### 2.4 Mapeamento etapas → runtime → porta

| Etapa | Runtime dono | Porta pública | Operação típica |
|-------|--------------|---------------|-----------------|
| Upload Requested | Product Publication | `@/knowledge_layer` · `productPublication.import` | `createImport` / `registerImport` |
| Import Created | Product Publication | idem | `queueImport` / `dispatchToAcquisition` |
| Acquisition Job | Acquisition | `@/knowledge_layer` · `acquisition` | `createJob` / `resolveJob` |
| Validation | Acquisition | idem | `validate` |
| Normalization | Acquisition | idem | `normalize` |
| Extraction | Acquisition | idem | `extract` |
| Publication Preparation | Acquisition | idem | `preparePublication` |
| Publication | Product Publication + Foundation (KL-04.4) | `productPublication.publication` + eligibility | `publish` / `assertEligible` |
| Indexed | Search | `search` / `retrieval` / `context` | index lifecycle interno; consumo via `search` |
| Knowledge Available | Foundation + Search | documents / versions / search | conhecimento `ready` + indexado |
| Interpreted | Intelligence | `intelligence` | `interpret` |
| Recommendations Available | Intelligence | `recommendation` / `derived` | `recommend` / `summary` / `graph` |
| Learning Engine Refresh | Learning Engine | `@/learning_engine` | refresh pedagógico / snapshot |
| Dashboard / Coach / Session Updated | LE → Consumer Integration | `@/learning_engine` · `fulfill*` | `fulfillDashboard` / `fulfillCoach` / `fulfillStudySession` (+ Review / Practice / Mentor) |

### 2.5 Separações obrigatórias

| Separação | Significado |
|-----------|-------------|
| **Acquire ≠ Publish** | Acquisition prepara até Publication Preparation; Publish é ato de disponibilidade (produto + KL-04.4) |
| **Publish ≠ Search** | Publicar autoriza disponibilidade; Search localiza/recupera/monta |
| **Search ≠ Intelligence** | Search entrega Assembled Context; Intelligence interpreta e recomenda |
| **Intelligence ≠ Learning Engine** | Outcomes KL são efêmeros/organizacionais; LE aplica pedagogia e progresso do aluno |
| **Learning Engine ≠ Consumers** | LE orquestra; Consumers projetam Needs → Views |
| **Consumers ≠ UI** | Consumers são contratos de integração; UI renderiza Views |

Nenhum runtime pode absorver a responsabilidade do seguinte ou do anterior.

---

## 3. Ownership

Ownership = **contexto dono da consistência**. Este documento **não redistribui** ownership canônico (KL-02A.3 / KA-01 / PUB-01 / CI-01).

| Etapa / entidade | Owner oficial | Não-owner (proibido absorver) |
|------------------|---------------|-------------------------------|
| Intenção Upload / Import / Library | **Product Publication** | Acquisition, Foundation, Search, INT, LE |
| Acquisition Job · Validate · Normalize · Extract · Prep | **Acquisition** | Product Publication, Search, INT, LE |
| Document · Version · Chunk · Freeze · Eligibility | **Foundation** | Product, Acquisition (pós-prep), Search, INT, LE |
| Publish (disponibilidade canônica) | **Foundation / Publication Capability (KL-04.4)** | Product orquestra; não redefine elegibilidade |
| Publish (ato de produto / projeção) | **Product Publication** | Search, INT, LE |
| Index · Locate · Select · Assemble | **Search** | Intelligence, LE, Product, Acquisition |
| Interpret · Recommend · Summary · Graph | **Intelligence** | LE, Search, Product, Acquisition |
| Missão · Prep · Progresso · Refresh pedagógico | **Learning Engine** | Consumers, KS, Intelligence |
| Wiring fulfill Need→View | **Consumer Integration** | UI, Product Publication |
| Dashboard / Coach / Study Session / Review / Practice / Mentor Views | **Consumers (via LE)** | UI direta a KS |
| UI / apresentação | **Product UI (futuro)** | Qualquer runtime permanente |

### 3.1 Ownership por superfície de consumo

| Superfície | Orquestrador | Consumer | Fonte de conhecimento |
|------------|--------------|----------|------------------------|
| Dashboard | Learning Engine | Dashboard Consumer | KS via CI |
| Study Session | Learning Engine | Study Session (+ Guided) Consumer | KS via CI |
| Coach | Learning Engine | Coach Consumer | KS via CI |
| Review | Learning Engine | Review Consumer | KS via CI |
| Practice | Learning Engine | Practice Consumer | KS via CI |
| Mentor AI | Learning Engine | Mentor Consumer | KS via CI |

Produto **nunca** chama Consumer Integration diretamente.  
Produto pedagógico **sempre** entra por `@/learning_engine`.

---

## 4. Dependency Direction

### 4.1 Cadeia de intake (obrigatória)

```
Product
   ↓
Knowledge Services (@/knowledge_layer)
   ↓
Acquisition
   ↓
Foundation
   ↓
Search
   ↓
Intelligence
   ↓
Learning Engine
   ↓
Consumer Integration
   ↓
Consumers
```

### 4.2 Cadeia de consumo (CI-01 — ortogonal, preservada)

```
Product Consumers
   ↓
Learning Engine (@/learning_engine)
   ↓
Consumer Integration
   ↓
Knowledge Services (@/knowledge_layer)
   ↓
Intelligence
   ↓
Search
   ↓
Foundation
```

### 4.3 Direções proibidas

| Direção | Motivo |
|---------|--------|
| Product → Acquisition / Foundation / Search / Intelligence internals | Bypass de KS |
| Product UI → Consumer Integration direto | Bypass de LE |
| Product UI → `@/knowledge_layer` para pedagogia | Pedagogia só via LE |
| Acquisition → Search / Intelligence / LE | Acquire ≠ Publish ≠ Search |
| Search → Intelligence internals / LE | Search só Locate/Select/Assemble |
| Intelligence → LE / mastery do aluno | Outcomes efêmeros; pedagogia no LE |
| LE → Acquisition / Assets / Upload bruto | Proibido |
| Consumers → Foundation / repos / providers | Só via KS encapsulado |
| Qualquer → Aggregate / Repository / Runtime factory interno | Superfície pública apenas |
| Dependência inversa na cadeia de intake | Proibido |

### 4.4 Regras absolutas

```
Nenhuma dependência inversa.
Nenhum bypass.
Toda comunicação de conhecimento: @/knowledge_layer.
Toda comunicação pedagógica / consumer: @/learning_engine.
Nenhum runtime existente é alterado por este documento.
```

---

## 5. Estados do Pipeline

Estados de **composição de produto** (visão ponta a ponta).  
Não substituem máquinas de estado internas de Acquisition (`AcquisitionJobState`), Product (`ProductPublicationState` / `ImportState` / `PipelineStage`) nem Foundation.

| Estado | Significado | Runtime que avança |
|--------|-------------|--------------------|
| `requested` | Usuário solicitou upload/import | Product Publication |
| `created` | Import / Job criado | Product Publication · Acquisition |
| `accepted` | Admission aceita a fonte/job | Acquisition |
| `validated` | Validação estrutural/format ok | Acquisition |
| `normalized` | Conteúdo normalizado | Acquisition |
| `extracted` | Document/Version/Chunk estruturais extraídos | Acquisition |
| `prepared` | Publication Preparation concluída | Acquisition |
| `published` | Disponibilidade autorizada (produto + KL-04.4) | Product Publication · Foundation |
| `indexed` | Conhecimento recuperável no Search | Search |
| `interpreted` | Assembled Context interpretado | Intelligence |
| `recommended` | Recomendações / derivados disponíveis | Intelligence |
| `available_for_learning` | LE pode refrescar pedagoicamente | Learning Engine |
| `consumed` | Consumers entregaram Views atualizadas | Consumer Integration · LE |

### 5.1 Transições canônicas

```
requested → created → accepted → validated → normalized → extracted
  → prepared → published → indexed → interpreted → recommended
  → available_for_learning → consumed
```

### 5.2 Regras de transição

| Regra | Descrição |
|-------|-----------|
| T1 | Não há `published` sem `prepared` |
| T2 | Não há `indexed` sem `published` |
| T3 | Não há `interpreted` sem Assembled Context (Search) |
| T4 | Não há `recommended` sem interpretação/sinais válidos no escopo |
| T5 | Não há `available_for_learning` sem conhecimento publicado + outcomes KL acessíveis via KS |
| T6 | Não há `consumed` sem `fulfill*` via LE → CI |
| T7 | Falha em qualquer etapa **não** autoriza bypass para a próxima |

### 5.3 Correlação com estados internos (referência)

| Estado pipeline | Correlação típica |
|-----------------|-------------------|
| `requested` / `created` | `ImportState: created\|queued\|waiting_acquisition` |
| `accepted`…`prepared` | `AcquisitionJobState` + `PipelineStage` visual |
| `published` | `PublicationStatus: published` · Version/Document elegíveis |
| `indexed`…`recommended` | Search/INT sobre conhecimento `ready` |
| `available_for_learning` / `consumed` | LE snapshot refresh + consumer Views |

---

## 6. Eventos arquiteturais

Contratos de **fatos entre runtimes**.  
**Sem Event Bus.** Sem filas. Sem workers. Sem implementação.

### 6.1 Eventos de composição (PRODUCT-03)

| Evento | Emitido após | Consumido por (reação conceitual) |
|--------|--------------|-----------------------------------|
| `UploadRequested` | Intenção de upload/import | Product Publication |
| `ImportCreated` | Import registrado | Product Publication → Acquisition (via KS) |
| `AcquisitionJobAccepted` | Job aceito | Acquisition pipeline |
| `ValidationCompleted` | Validate ok | Normalization |
| `NormalizationCompleted` | Normalize ok | Extraction |
| `ExtractionCompleted` | Extract ok | Publication Preparation |
| `PublicationPreparationCompleted` | Prep ok | Product Publication (ready to publish) |
| `PublicationCompleted` | Publish ok (KL-04.4 + produto) | Search (indexação) |
| `KnowledgeIndexed` | Index atualizado | Intelligence / disponibilidade de retrieval |
| `InterpretationCompleted` | `interpret` ok | Recommendation |
| `RecommendationsReady` | `recommend` / derived ok | Learning Engine |
| `LearningRefreshRequested` | Outcomes KL prontos para pedagogia | Learning Engine |
| `DashboardRefreshRequested` | LE refresh | Dashboard Consumer |
| `CoachRefreshRequested` | LE refresh | Coach Consumer |
| `StudySessionRefreshRequested` | LE refresh | Study Session Consumer |
| `ReviewRefreshRequested` | LE refresh | Review Consumer |
| `PracticeRefreshRequested` | LE refresh | Practice Consumer |
| `MentorRefreshRequested` | LE refresh | Mentor Consumer |
| `PipelineFailed` | Falha em qualquer etapa | Product Monitoring / History (projeção) |

### 6.2 Relação com eventos de domínio KL-02 (§10)

Os eventos de composição **não substituem** o catálogo de domínio. Mapeamento ilustrativo:

| Evento composição | Eventos domínio relacionados (KL-02) |
|-------------------|--------------------------------------|
| `ImportCreated` / admission | `SourceRegistered`, `DocumentUploaded` |
| etapas Acquire | `IngestionStarted`, `NormalizationCompleted`, `ChunkCreated`, … |
| `PublicationCompleted` | `VersionPublished` |
| `KnowledgeIndexed` | `IndexUpdated`, `EmbeddingGenerated` |
| consumo Search/INT | `SearchExecuted`, `RetrievalContextBuilt`, `SummaryGenerated` |

### 6.3 Invariantes de eventos

| ID | Invariante |
|----|------------|
| E-USER-01 | Eventos são contratos; não há bus obrigatório nesta sprint |
| E-USER-02 | Nenhum consumer escuta storage direto |
| E-USER-03 | `PublicationCompleted` precede `KnowledgeIndexed` |
| E-USER-04 | `RecommendationsReady` precede `LearningRefreshRequested` |
| E-USER-05 | Refresh de Consumers só via LE |
| E-USER-06 | Falhas emitem `PipelineFailed` sem pular etapas |

---

## 7. DTOs públicos

Somente contratos já expostos (ou compostos) pelas portas públicas.  
**Nenhum Aggregate. Nenhum Repository. Nenhum Runtime interno. Nenhum Provider.**

### 7.1 Porta `@/knowledge_layer` — intake / publish / knowledge

| Família | DTOs / Needs / Views (públicos) |
|---------|----------------------------------|
| Import / Library | `ImportNeed`, `ImportView`, `ImportJobView`, `ImportState`, `ImportSummary`, `ImportHistory`, `LibraryNeed`, `LibraryView`, `LibraryItemView`, `FolderView`, `CollectionView` |
| Pipeline / Monitoring | `PipelineProjection`, `PipelineStage`, `PipelineProgress`, `PipelineHistoryEntry`, `MonitoringNeed`, `MonitoringView`, `MonitoringSurfaceView` |
| Acquisition | `AcquisitionRequest`, `AcquisitionJobView`, `ValidationResult`, `NormalizationResult`, `ExtractionResult`, `PublicationPreparationResult` |
| Publication (produto) | `PublicationNeed`, `PublicationView`, `PublicationResult`, `PublicationStatus`, `ProductPublicationState`, `PublishedItemView`, `PublicationTimeline` |
| Foundation (thin) | `KlDocumentView`, `KlVersionView`, `KlIngestionJobView`, `KlPublicationEligibilityView`, `KlCitationView` |
| Search | `KlDiscoveryNeed`, `KlSearchResultView`, `KlRetrievalIntent`, `KlRetrievalSetView`, `KlAssemblyNeed`, `KlAssembledContextView` |
| Intelligence | `KlInterpretationNeed`, `KlInterpretationView`, `KlRecommendationNeed`, `KlRecommendationView`, `KlSummaryView`, `KlGraphView`, `KlSignalBundleView` |

### 7.2 Porta `@/learning_engine` — pedagogia / consumers

| Família | DTOs / Needs / Views (públicos) |
|---------|----------------------------------|
| Dashboard | `DashboardConsumerNeed`, `DashboardConsumerView`, `DashboardMissionDto`, `DashboardRecommendationDto`, … |
| Study Session | `StudySessionNeed`, `StudySessionView`, `GuidedStudyNeed`, `GuidedStudyConsumerView`, … |
| Coach | `CoachNeed`, `CoachView`, `CoachRecommendationDto`, `CoachWeaknessDto`, … |
| Review | `ReviewNeed`, `ReviewView`, `ReviewGuidanceDto`, … |
| Practice | `PracticeNeed`, `PracticeView`, … |
| Mentor | `MentorNeed`, `MentorView`, `MentorAssembledContextDto`, … |
| Orquestração | `LearningEngineRuntime` (`fulfillDashboard` … `fulfillMentor`), hooks/slices públicos |

### 7.3 Proibições de DTO

| Proibido expor neste pipeline | Motivo |
|-------------------------------|--------|
| Aggregates (Document Aggregate, …) | Internos Foundation |
| Repository interfaces | Persistência interna |
| `create*Runtime` factories internas | Encapsuladas por KS / LE |
| Provider / embedding / vector types | Non-goals / internos Search |
| Asset bytes / storage paths | Assets fora da superfície |
| Event Bus payloads implementados | Só contratos §6 |

---

## 8. Responsabilidades por runtime

### 8.1 Product Publication

| Faz | Não faz |
|-----|---------|
| Orquestra intenção Upload/Import/Library | Validate / Normalize / Extract |
| Projeta Jobs / Pipeline visual / History / Monitoring | Ownership canônico Document/Version |
| Solicita Publish de produto via KS | Search / Interpret / Recommend / Learning |
| Correlação Import ↔ Acquisition Job | Ler Assets; UI final |

### 8.2 Knowledge Acquisition

| Faz | Não faz |
|-----|---------|
| Admission · Job lifecycle | Publish de disponibilidade final |
| Validate · Normalize · Extract · Publication Preparation | Search / Intelligence / LE / Mentor |
| Entrega estrutura pronta para Foundation/Publication | Biblioteca de produto; UI |

### 8.3 Foundation

| Faz | Não faz |
|-----|---------|
| Canônico Source → Document → Version → Chunk | Experiência de biblioteca |
| Freeze · Ingestion Job · Eligibility (KL-04.4) | Ranking pedagógico; UI |
| Verdade de disponibilidade canônica | Interpret / Recommend |

### 8.4 Search

| Faz | Não faz |
|-----|---------|
| Indexar conhecimento publicado | Publicar |
| `search` · `retrieve` · `assembleContext` | Interpret / Recommend / Learning |
| Entregar Assembled Context citável | Ler upload bruto |

### 8.5 Knowledge Intelligence

| Faz | Não faz |
|-----|---------|
| `interpret` · sinais · `recommend` | Mastery / missão do aluno |
| `summary` · `graph` derivados | Search Locate; Publish; Acquire |
| Outcomes efêmeros/organizacionais | UI; Event Bus |

### 8.6 Learning Engine

| Faz | Não faz |
|-----|---------|
| Estratégia pedagógica · progresso · refresh | Implementar Search/Interpret/Recommend |
| Orquestrar `fulfill*` consumers | Ler Assets / Acquisition internals |
| Expor hooks/slices a UI | Bypass CI → KS direto pelo produto |

### 8.7 Consumer Integration

| Faz | Não faz |
|-----|---------|
| Wiring oficial Need → View por consumer | Pedagogia (LE) |
| Encapsular chamadas KS | Ser porta pública do produto |
| Dashboard / Session / Coach / Review / Practice / Mentor | UI |

### 8.8 Superfícies (via LE)

| Superfície | Responsabilidade |
|------------|------------------|
| **Dashboard** | Indicadores, missão, prioridades, recomendações de estudo |
| **Study Session** | Sessão ativa, contexto montado, missão/revisão da sessão |
| **Coach** | Fraquezas, prioridades, recomendações de coaching |
| **Review** | Itens due, orientação de revisão |
| **Practice** | Prática direcionada a partir de recomendações/evidências |
| **Mentor AI** | Contexto grounded + recomendações para assistência |

---

## 9. Architecture Diagrams

### 9.1 Visão de composição

```
┌────────────────────────────────────────────────────────────────────────────┐
│                         REAL USER KNOWLEDGE PIPELINE                        │
│                    (PRODUCT-03 · composição — sem novo runtime)             │
└───────────────────────────────────┬────────────────────────────────────────┘
                                    │
        ┌───────────────────────────┴───────────────────────────┐
        │ INTAKE                                                │ CONSUMO
        ▼                                                       ▼
┌───────────────────┐                               ┌───────────────────┐
│ Product           │                               │ Product Consumers │
│ Publication       │                               │ (UI futura)       │
└─────────┬─────────┘                               └─────────┬─────────┘
          │ @/knowledge_layer                                   │ @/learning_engine
          ▼                                                     ▼
┌───────────────────┐                               ┌───────────────────┐
│ Acquisition       │                               │ Learning Engine   │
└─────────┬─────────┘                               └─────────┬─────────┘
          ▼                                                     ▼
┌───────────────────┐                               ┌───────────────────┐
│ Foundation        │                               │ Consumer Integr.  │
│ (+ Publication)   │                               └─────────┬─────────┘
└─────────┬─────────┘                                         ▼
          ▼                                         ┌───────────────────┐
┌───────────────────┐                               │ KS (@/knowledge_  │
│ Search            │◄──────────────────────────────│  layer)           │
└─────────┬─────────┘                               └─────────▲─────────┘
          ▼                                                   │
┌───────────────────┐                                         │
│ Intelligence      │─────────────────────────────────────────┘
└─────────┬─────────┘
          │ RecommendationsReady / LearningRefreshRequested
          ▼
     Learning Engine (refresh pedagógico)
```

### 9.2 Prova de não-bypass

Cada seta atravessa **apenas** a porta pública do estágio.  
Não existem setas Product→Search, Acquisition→LE, UI→KS (pedagogia), UI→CI, Intelligence→Assets.

---

## 10. Invariantes USER-*

| ID | Invariante |
|----|------------|
| USER-01 | Pipeline usa somente runtimes existentes |
| USER-02 | Nenhuma alteração de contrato permanente |
| USER-03 | Porta de conhecimento = `@/knowledge_layer` |
| USER-04 | Porta pedagógica/consumer = `@/learning_engine` |
| USER-05 | Acquire ≠ Publish ≠ Search ≠ Intelligence ≠ LE ≠ Consumers ≠ UI |
| USER-06 | Publish precede Index |
| USER-07 | Index/Assemble precede Interpret |
| USER-08 | Recommendations precedem Learning Refresh |
| USER-09 | Consumers só via LE |
| USER-10 | Falha não autoriza skip de etapa |
| USER-11 | Sem novo bounded context / runtime |
| USER-12 | Eventos são contratos — sem bus nesta fase |

---

## 11. Anti-padrões AP-USER-*

| ID | Anti-padrão | Status no desenho |
|----|-------------|-------------------|
| AP-USER-01 | UI chama Search/Intelligence direto | Proibido |
| AP-USER-02 | Product executa Validate/Normalize/Extract | Proibido |
| AP-USER-03 | Publish sem Preparation / elegibilidade | Proibido |
| AP-USER-04 | Search antes de Publish | Proibido |
| AP-USER-05 | LE lê Asset/upload bruto | Proibido |
| AP-USER-06 | Intelligence define mastery do aluno | Proibido |
| AP-USER-07 | Consumer Integration como porta de produto | Proibido |
| AP-USER-08 | Segundo bounded context de pipeline | Proibido |
| AP-USER-09 | Event Bus / workers nesta sprint | Proibido |
| AP-USER-10 | Alterar Foundation/Search/INT/LE/CI/Acquisition/PUB | Proibido |
| AP-USER-11 | Expor Aggregates/Repos/Providers | Proibido |
| AP-USER-12 | Dashboard atualizado sem LE refresh | Proibido |

---

## 12. Non-goals

| Non-goal | Motivo |
|----------|--------|
| Upload físico | I/O real fora desta sprint |
| OCR | Adapter futuro de Acquisition — não Product Pipeline |
| Storage / banco / migrations | Persistência canônica congelada |
| Embeddings reais / vetores | Provider Search — não redesenhado aqui |
| LLM / IA generativa no pipeline | Intelligence/Mentor sem LLM como núcleo desta fase |
| Autenticação | Fora do mandato |
| Conectores ativos | Framework estrutural já existe; ativação posterior |
| Fila real / background workers | Contratos apenas |
| UI | Consumers ≠ UI |
| Event Bus implementado | §6 = contratos |
| Novo runtime / BC | Composição apenas |
| Alteração de Dependency Direction | GOV-01 |

---

## 13. Capability Matrix (composição)

| Capability | Runtime | Exposta via | PRODUCT-03 |
|------------|---------|-------------|------------|
| Import / Library / Publish produto | Product Publication | KS.productPublication | Compõe |
| Acquire pipeline | Acquisition | KS.acquisition | Compõe |
| Canonical knowledge + eligibility | Foundation | KS documents/versions/ingestion/publication | Compõe |
| Locate / Select / Assemble | Search | KS search/retrieval/context | Compõe |
| Interpret / Recommend / Derived | Intelligence | KS intelligence/recommendation/derived | Compõe |
| Pedagogia + fulfill consumers | Learning Engine | `@/learning_engine` | Compõe |
| Consumer wiring | Consumer Integration | encapsulado no LE | Compõe |
| UI | — | — | Non-goal |

---

## 14. Governança G-USER-*

| ID | Regra |
|----|-------|
| G-USER-01 | Qualquer PR de implementação deve citar USER-01 e preservar DD |
| G-USER-02 | Testes AT-USER-* validam composição e anti-bypass — não redesenham runtimes |
| G-USER-03 | Mudança de contrato permanente exige ARB (GOV-01) — fora deste épico |
| G-USER-04 | Observações P2 do gate não autorizam atalho de etapa |
| G-USER-05 | README / docs podem apontar PRODUCT-03 sem alterar runtime-meta funcionais |

---

## 15. Acceptance Criteria (desenho)

| ID | Critério |
|----|----------|
| AC-USER-01 | Fluxo ponta a ponta documentado sem bypass |
| AC-USER-02 | Pipeline detalhado Upload→Study Session mapeado a runtimes |
| AC-USER-03 | Separações Acquire…UI explícitas |
| AC-USER-04 | Ownership por etapa sem redistribuir canônico |
| AC-USER-05 | Dependency Direction intake + consumo documentadas |
| AC-USER-06 | Estados `requested`…`consumed` definidos com regras |
| AC-USER-07 | Eventos arquiteturais como contratos (sem bus) |
| AC-USER-08 | DTOs somente públicos `@/knowledge_layer` / `@/learning_engine` |
| AC-USER-09 | Responsabilidades por runtime sem sobreposição |
| AC-USER-10 | Non-goals explícitos |
| AC-USER-11 | Roadmap PR-USER-02+ no Epic Plan |
| AC-USER-12 | Nenhum runtime/contrato existente alterado pelo desenho |

---

## 16. Architecture Checklist

| # | Item | Resultado |
|---|------|-----------|
| C1 | Bounded composition (não novo BC) | ✅ |
| C2 | Fluxo Usuário→…→Consumers | ✅ |
| C3 | Pipeline detalhado | ✅ |
| C4 | Separações de responsabilidade | ✅ |
| C5 | Ownership | ✅ |
| C6 | Dependency Direction | ✅ |
| C7 | Estados | ✅ |
| C8 | Eventos (contratos) | ✅ |
| C9 | DTOs públicos | ✅ |
| C10 | Responsabilidades por runtime | ✅ |
| C11 | Invariantes USER-* | ✅ |
| C12 | Anti-padrões AP-USER-* | ✅ |
| C13 | Non-goals | ✅ |
| C14 | Capability Matrix | ✅ |
| C15 | Portas `@/knowledge_layer` + `@/learning_engine` | ✅ |
| C16 | Pré-requisitos runtimes completos | ✅ |
| C17 | Epic Plan + Gate | ✅ |
| C18 | Zero alteração de runtimes existentes | ✅ |

**Score:** 18 / 18.

---

## 17. Roadmap

Ver Epic Plan completo: [`PRODUCT_03_IMPLEMENTATION_PLAN.md`](../../implementation/product_flow/PRODUCT_03_IMPLEMENTATION_PLAN.md).

| PR | Nome | Natureza |
|----|------|----------|
| **PR-USER-01** | Real User Pipeline Architecture (este) | Desenho |
| PR-USER-02 | Pipeline Composition Boundary & Contracts | Fronteira / guards |
| PR-USER-03 | End-to-End Pipeline Projection | Projeção de estados |
| PR-USER-04 | Architectural Event Contracts | Contratos de eventos |
| PR-USER-05 | Learning Refresh Composition | LE refresh pós-recommendations |
| PR-USER-06 | Consumer Refresh Composition | Dashboard/Coach/Session/… |
| PR-USER-07 | Architecture Tests (AT-USER) & Cleanup | Conformidade |
| **PR-USER-08** | Docs Sync & Readiness Gate | Fechamento ✅ (`product-flow-complete`) |

Implementação real de upload/OCR/storage/UI/LLM **não** é autorizada por este documento.

---

## 18. Relação com documentos permanentes

| Documento | Relação |
|-----------|---------|
| KA-01 | Contrato de entrada — preservado |
| PUB-01 | Experiência de publicação — preservada |
| KL-04.1 / KL-04.4 | Preparação e disponibilidade — canônicos |
| KL-SR-01 / KL-INT-01 | Search / Intelligence — canônicos |
| CI-01 / KL-06.3 | Consumo LE — canônico |
| LE-11/12 | Pedagogia — canônica |
| USER-01 (este) | **Composição** ponta a ponta — não substitui nenhum acima |

---

## 19. Readiness (implementação)

PR-USER-02…PR-USER-08 estão **implementados**. Meta oficial: `product-flow-complete` (PR-USER-08 · AT-USER-00…06).  
Histórico PR-USER-07: `product-flow-architecture-tests-cleanup`.

Próximo gate: **AV-USER-02** — Final Composition Validation (ver [`AV_USER_02_PREPARATION.md`](../../implementation/product_flow/AV_USER_02_PREPARATION.md)).

Condições contínuas:

1. USER-01 permanece referência canônica da composição.
2. Nenhum P0/P1 de desenho aberto.
3. Portas públicas inalteradas.
4. Escopo de implementação = composição/projeção/contratos — **sem** upload real, OCR, migrations, UI, Event Bus.

---

## 20. Síntese

O Real User Knowledge Pipeline prova que a arquitetura já construída — Product Publication → Acquisition → Foundation → Search → Intelligence → Learning Engine → Consumer Integration → Consumers — é suficiente para a primeira funcionalidade real do Mentor Concursos.

A pergunta *"como um usuário envia um conteúdo e esse conteúdo passa a fazer parte do conhecimento disponível para estudo?"* é respondida pela cadeia obrigatória de runtimes, estados, eventos-contrato e DTOs públicos — **sem novo runtime, sem bypass e sem alteração dos contratos permanentes**.

**Gate:** [`AV_USER_01_ARCHITECTURE_GATE.md`](../../implementation/product_flow/AV_USER_01_ARCHITECTURE_GATE.md) — proposta **PASS WITH OBSERVATIONS**.
