# KA-01 — Knowledge Acquisition Architecture

Documento canônico da **arquitetura da plataforma de aquisição de conhecimento** do Mentor Concursos.

Continua e respeita como canônicos:

- [`../KNOWLEDGE_LAYER_ARCHITECTURE.md`](../KNOWLEDGE_LAYER_ARCHITECTURE.md) (KL-01)
- [`../KNOWLEDGE_LAYER_DOMAIN_MODEL.md`](../KNOWLEDGE_LAYER_DOMAIN_MODEL.md) (KL-02)
- [`../domain/ENTITY_CATALOG.md`](../domain/ENTITY_CATALOG.md) (KL-02A.1)
- [`../domain/DOMAIN_BEHAVIOR.md`](../domain/DOMAIN_BEHAVIOR.md) (KL-02A.2)
- [`../domain/DOMAIN_GOVERNANCE.md`](../domain/DOMAIN_GOVERNANCE.md) (KL-02A.3)
- [`../persistence/PHYSICAL_PERSISTENCE_MODEL.md`](../persistence/PHYSICAL_PERSISTENCE_MODEL.md) (KL-03.3)
- [`../processing/INGESTION_PIPELINE_ARCHITECTURE.md`](../processing/INGESTION_PIPELINE_ARCHITECTURE.md) (KL-04.1)
- [`../processing/CHUNK_DOMAIN_ARCHITECTURE.md`](../processing/CHUNK_DOMAIN_ARCHITECTURE.md) (KL-04.2)
- [`../processing/DERIVED_ARTIFACT_ARCHITECTURE.md`](../processing/DERIVED_ARTIFACT_ARCHITECTURE.md) (KL-04.3)
- [`../processing/PUBLICATION_ARCHITECTURE.md`](../processing/PUBLICATION_ARCHITECTURE.md) (KL-04.4)
- [`../search/SEARCH_RUNTIME_ARCHITECTURE.md`](../search/SEARCH_RUNTIME_ARCHITECTURE.md) (KL-SR-01)
- [`../intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md`](../intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md) (KL-INT-01)
- [`../integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md`](../integration/CI-01_CONSUMER_INTEGRATION_ARCHITECTURE.md) (CI-01)
- [`../../learning_engine/LEARNING_ENGINE_ARCHITECTURE.md`](../../learning_engine/LEARNING_ENGINE_ARCHITECTURE.md) (LE-11 / LE-12)
- [`../../architecture/governance/ARCHITECTURE_GOVERNANCE.md`](../../architecture/governance/ARCHITECTURE_GOVERNANCE.md) (GOV-01)

| Campo | Valor |
|-------|-------|
| **ID** | KA-01 |
| **Epic** | PRODUCT-IMPLEMENTATION-01 — Knowledge Acquisition Platform |
| **Sprint** | Sprint 1 — Knowledge Acquisition Architecture |
| **Tipo** | Arquitetura oficial (desenho) |
| **Status** | Publicado — AV-KA-01 **PASS WITH OBSERVATIONS** (proposta ARB · 2026-07-31) |
| **Pré-requisitos** | Foundation Runtime · Search Runtime · Knowledge Intelligence · Consumer Integration · Learning Engine (todos permanentes / aprovados) |
| **Epic Plan** | [`../../implementation/knowledge_acquisition/PRODUCT_IMPLEMENTATION_01_EPIC_PLAN.md`](../../implementation/knowledge_acquisition/PRODUCT_IMPLEMENTATION_01_EPIC_PLAN.md) |
| **Gate de desenho** | [`../../implementation/knowledge_acquisition/AV_KA_01_ARCHITECTURE_GATE.md`](../../implementation/knowledge_acquisition/AV_KA_01_ARCHITECTURE_GATE.md) |

**Não altera** domínio, Aggregates, ownership, cardinalidades, entidades, versionamento nem persistência canônica.  
**Não modifica** Foundation Runtime, Search Runtime, Knowledge Intelligence, Learning Engine, Consumer Integration nem Knowledge Services.  
**Não reabre** KL-01…KL-06.4, KL-SR-01, KL-INT-01, CI-01, LE-11/12 nem MAI-01.  
**Não implementa** código, migrations, tabelas, upload, filas, workers, endpoints, OCR, embeddings nem UI.

Esta etapa produz **exclusivamente** a arquitetura da plataforma de aquisição.

Nenhum contrato arquitetural permanente pode ser alterado.

---

## 0. Mandato

### Missão

Definir a arquitetura oficial da **Knowledge Acquisition Platform**: a camada de produto que alimenta a Knowledge Layer com conhecimento de alta qualidade — versionado, pesquisável, relacionável e reutilizável pelo Learning Engine — preservando integralmente os runtimes permanentes já aprovados.

### Resultado esperado

1. Classificação oficial das fontes de conhecimento.
2. Tipos de aquisição suportados (atuais e futuros).
3. Pipeline canônico de aquisição alinhado a KL-04.1 / KL-04.4.
4. Ownership explícito de Source, Document, Version, Chunk, Jobs, Publication e Knowledge.
5. Fronteiras de responsabilidade (o que Acquisition nunca faz).
6. Dependency Direction obrigatória (entrada → KL → Search → Intelligence → LE).
7. Integrações futuras projetadas sem acoplamento prematuro.
8. Política de versionamento, duplicidade e obsolescência.
9. Separação Acquisition × Publication.
10. Capability Matrix e Epic Plan executável (Sprints 2–6).

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Redesign de Foundation / Search / Intelligence / LE / CI | Runtimes permanentes e fechados |
| Novo contrato de Capability Search / Intelligence / Recommendation | Já fechados |
| Substituição de KL-04.1 (Ingestion Pipeline) | KA-01 **orquestra a entrada**; KL-04.1 permanece canônico da preparação |
| Substituição de KL-04.4 (Publication) | Publication permanece capability de disponibilidade |
| Segunda porta pública de consumo | Proibido (KS permanece única porta de consumo) |
| Implementação / migrations / upload / UI | Fora de escopo desta Sprint |
| Algoritmos de OCR, chunking, embedding ou ranking | Detalhe de sprints posteriores / já governados |

---

## 1. Posicionamento

### 1.1 Estado herdado (pré–PRODUCT-IMPLEMENTATION-01)

| Runtime / camada | Status | Papel |
|------------------|--------|-------|
| Foundation Runtime | Permanente | Canônico Document / Version / Chunk / Ingestion Job / Publication Eligibility |
| Search Runtime | Permanente | Locate / Select / Assemble sobre conhecimento publicado |
| Knowledge Intelligence | Permanente | Interpret / Recommend / derivados semânticos |
| Consumer Integration | Permanente | Consumers → LE → KS |
| Learning Engine | Permanente | Orquestração pedagógica sobre Outcomes KL |
| Knowledge Services | Permanente | Única porta **pública de consumo** de conhecimento |

A fase de construção desses runtimes está **encerrada**.  
KA-01 **não os altera**.  
KA-01 define como o produto **adquire** material que se torna conhecimento nesses runtimes.

### 1.2 O que a Knowledge Acquisition Platform é

A plataforma de aquisição é o **contrato arquitetural de entrada** do conhecimento na plataforma Mentor Concursos. Ela:

1. Admite material de múltiplas fontes e formatos.
2. Garante que **toda aquisição gera Knowledge** — nunca arquivos isolados.
3. Encadeia material bruto na cadeia canônica já existente.
4. Separa Acquisition (entrada/preparação) de Publication (disponibilidade).
5. Entrega conhecimento publicado ao Search Runtime e à Knowledge Intelligence **apenas** via contratos já aprovados.
6. Torna o resultado reutilizável pelo Learning Engine via Knowledge Services.

### 1.3 O que a Knowledge Acquisition Platform não é

| Conceito | Por quê |
|----------|---------|
| “Upload de PDF” como produto | Upload é um **canal**; o produto é Knowledge versionado |
| Runtime de Search / Intelligence | Já permanentes e fechados |
| Leitura direta de PDF por IA / Mentor / LE | Proibido — só conhecimento preparado e publicado |
| Substituição do Ingestion Pipeline | KL-04.1 permanece a orquestração canônica Source→…→Publish |
| Superfície pública de consumo | Consumo permanece em Knowledge Services |
| Bounded context paralelo de verdade | Storage permanece dono do canônico |

### 1.4 Princípio fundador

```
Toda aquisição gera Knowledge.
Nunca arquivos isolados.
Nunca IA lendo PDFs (ou Assets) diretamente.
```

---

## 2. Architecture Diagram

### 2.1 Visão de plataforma

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    KNOWLEDGE ACQUISITION PLATFORM                            │
│  Canais: Upload · Drag & Drop · Biblioteca · Batch · Sync · Connectors      │
└─────────────────────────────────┬───────────────────────────────────────────┘
                                  │ Acquire / Validate (entrada)
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         ACQUISITION BOUNDARY                                 │
│  Source classification · Format admission · Acquisition Job                  │
└─────────────────────────────────┬───────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│              KNOWLEDGE LAYER — cadeia canônica (permanente)                  │
│                                                                              │
│  Source → Document → Version → Chunk → (Freeze) → Publication                │
│           ▲                                                                  │
│           │ Processing Job = Ingestion Job (KL-04.1)                         │
│           │ Storage ownership do canônico                                    │
└─────────────────────────────────┬───────────────────────────────────────────┘
                                  │ somente após Publication
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  Search Runtime  →  Knowledge Intelligence  →  Knowledge Services            │
└─────────────────────────────────┬───────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  Learning Engine / Mentor AI / Product Consumers  (CI-01 — sem bypass)       │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Cadeia canônica obrigatória (produto)

```
Source
  ↓
Document
  ↓
Version
  ↓
Chunk
  ↓
Knowledge Layer (canônico congelado)
  ↓
Search Runtime
  ↓
Knowledge Intelligence
  ↓
Learning Engine
```

Nenhuma etapa pode ser pulada para consumo.  
Nenhum consumidor pode acessar Asset, draft ou intermediário de Acquisition.

### 2.3 Separação Acquisition × Consumption

```
        ENTRADA (este épico)                    CONSUMO (já permanente)
┌────────────────────────────┐          ┌────────────────────────────┐
│ Knowledge Acquisition      │          │ Product Consumers          │
│ Platform                   │          │        ↓                   │
│        ↓                   │          │ Learning Engine            │
│ Acquisition Boundary       │          │        ↓                   │
│        ↓                   │          │ Knowledge Services         │
│ KL Pipeline (KL-04.1/04.4) │──Publish─▶│        ↓                   │
│        ↓                   │          │ Intelligence → Search →    │
│ Foundation (canônico)      │          │ Foundation (leitura)       │
└────────────────────────────┘          └────────────────────────────┘
```

Acquisition **escreve** o canônico (via contratos existentes de Acquisition/Storage).  
Consumers **só leem** Outcomes publicados via KS / LE.

---

## 3. Domain Boundaries

### 3.1 Bounded contexts envolvidos

| Contexto | Papel na aquisição | Status |
|----------|-------------------|--------|
| **Knowledge Acquisition** (KL-02 §3.1) | Admitir Source/Asset; iniciar preparação; acompanhar prontidão | Existente — **plataforma de produto** o materializa |
| **Knowledge Storage** | Ownership de Document / Version / Chunk / imutabilidade | Permanente |
| **Publication** (KL-04.4) | Disponibilidade para consumo | Permanente |
| **Search** | Indexação/recuperação do publicado | Permanente — **não redesenhado** |
| **Intelligence** | Relações, interpretação, recommendation | Permanente — **não redesenhado** |
| **Consumption / Knowledge Services** | Porta pública de consumo | Permanente |
| **Learning Engine** | Pedagogia sobre Outcomes | Permanente — **não redesenhado** |
| **Consumer Integration** | Wiring consumers | Permanente — **não redesenhado** |

### 3.2 Marketing boundary vs domínio

| Camada de produto (KA) | Domínio canônico (KL) |
|------------------------|------------------------|
| Acquisition Job (intenção de adquirir) | Knowledge Ingestion Job (execução KL-04.1) |
| Canal (upload, connector, batch) | Source + Asset |
| Biblioteca do usuário (UX) | Workspace / Collection / Scope |
| “Meu PDF” | Document + Version + Chunks publicados |
| “Processando…” | Publication State / Job states (não superfície de verdade) |

A plataforma de aquisição **não inventa** Aggregates paralelos de verdade.  
Quando precisar de identidade de processo de entrada, mapeia para entidades/processos já previstos (Source, Asset, Ingestion Job) ou introduz apenas conceitos de orquestração de produto **sem** autoridade canônica.

### 3.3 Fronteira Acquisition Boundary

O **Acquisition Boundary** é a fronteira oficial entre:

1. **Canais de produto** (UI, conectores, batch, sync);
2. **Domínio Acquisition** (procedência, Asset, início de Ingestion);
3. **Storage / Publication** (canônico e disponibilidade);
4. **Runtimes de consumo** (Search, Intelligence, LE) — **downstream apenas**.

```
┌────────────────────────────────────────────────────────────┐
│ Canais de produto                                           │
│ Upload · DnD · Biblioteca · Batch · Sync · Connectors     │
└────────────────────────────┬───────────────────────────────┘
                             │ somente Acquisition Boundary
                             ▼
┌────────────────────────────────────────────────────────────┐
│ Acquisition Boundary                                        │
│ Admitir · Classificar fonte · Validar formato · Abrir Job │
└────────────────────────────┬───────────────────────────────┘
                             │ contratos KL Acquisition/Storage
                             ▼
              Pipeline canônico (KL-04.1 → KL-04.4)
```

---

## 4. Fontes de conhecimento

Toda aquisição declara **uma classificação de fonte**. A classificação governa confiança, políticas administrativas e elegibilidade — não o formato do arquivo.

### 4.1 Official Knowledge

| Campo | Contrato |
|-------|----------|
| **Definição** | Conhecimento curado ou emitido pela plataforma / autoridades oficiais do produto |
| **Quem cria Source** | Administration / Acquisition oficial |
| **Workspace típico** | Oficial / compartilhado conforme política |
| **Confiança** | Alta por política (ajustável só por Administration) |
| **Exemplos** | Editais oficiais, materiais Mentor Concursos, bases curadas |
| **Restrição** | Usuário final **não** altera confiança oficial |

### 4.2 Personal Knowledge

| Campo | Contrato |
|-------|----------|
| **Definição** | Material trazido pelo estudante para seu próprio Workspace |
| **Quem cria Source** | Usuário (via Acquisition) no próprio Scope |
| **Workspace típico** | Pessoal |
| **Confiança** | Pessoal; não vira Official sem promoção administrativa |
| **Exemplos** | Apostilas do aluno, anotações em PDF, prints |
| **Restrição** | Sem vazamento de Scope (KL-02A.3) |

### 4.3 Imported Knowledge

| Campo | Contrato |
|-------|----------|
| **Definição** | Material importado de sistemas externos ou lotes, sem ser necessariamente “oficial da plataforma” |
| **Quem cria Source** | Acquisition (importador) / Administration |
| **Workspace típico** | Conforme política do import |
| **Confiança** | Herdada da política do conector/import — nunca implícita como Official |
| **Exemplos** | Importação em lote, migração, pacotes de conteúdo |
| **Restrição** | Import **não** bypassa Validate / Pipeline / Publication |

### 4.4 Future Connectors

| Campo | Contrato |
|-------|----------|
| **Definição** | Fontes contínuas ou sincronizadas via conectores oficiais futuros |
| **Quem cria Source** | Connector sob Acquisition + Administration |
| **Natureza** | Extensão de canal — **não** novo runtime de verdade |
| **Exemplos futuros** | Drive, repositórios, APIs editoriais, feeds oficiais |
| **Restrição** | Connector produz Source/Asset e Acquisition Job; **nunca** escreve Search/Intelligence diretamente |

### 4.5 Matriz normativa de fontes

| Fonte | Pode gerar Knowledge? | Pode pular Pipeline? | Vira Official automaticamente? |
|-------|----------------------|----------------------|--------------------------------|
| Official | Sim | Não | Já nasce sob política oficial |
| Personal | Sim | Não | Não |
| Imported | Sim | Não | Não |
| Future Connector | Sim | Não | Só se política administrativa declarar |

---

## 5. Tipos de aquisição

Tipos descrevem **formato / modalidade de entrada**. Independentes da classificação de fonte.

| Tipo | Status arquitetural | Notas |
|------|---------------------|-------|
| **PDF** | Primário (Sprint 2+) | Canal inicial típico; ainda assim vira Document/Version/Chunks |
| **Imagem** | Suportado (pipeline com OCR quando necessário) | Asset interno; texto via Extract/Normalize (KL-04.1) |
| **Texto** | Suportado | Entrada direta ainda passa por Version/Chunk |
| **URL** | Suportado (aquisição por referência) | Fetch/normalização sob Acquisition; Source registra procedência |
| **Vídeo** | Futuro / projetado | Transcrição/normalização como preparação; não consumo bruto por IA |
| **Documento Office** | Suportado / projetado | Normalização para conteúdo preparável |
| **Markdown** | Suportado | Mesma cadeia canônica |
| **Outros formatos futuros** | Extensão por policy de admission | Novos formatos = novos adapters de Normalize/Extract — **não** novo domínio |

### 5.1 Regras por tipo

1. Tipo **não** autoriza atalho para Search ou Intelligence.
2. Tipo **não** cria Aggregate canônico novo.
3. Tipo inadmissível falha em **Validate** — sem Document `ready`.
4. Evolução de formatos ocorre por **Capability Matrix** + sprints — sem reabrir Foundation Runtime.

---

## 6. Pipeline canônico

### 6.1 Sequência de produto (obrigatória)

```
Acquire
  ↓
Validate
  ↓
Normalize
  ↓
Extract
  ↓
Version
  ↓
Chunk
  ↓
Publish
  ↓
Search Runtime
  ↓
Knowledge Intelligence
```

### 6.2 Mapeamento para KL-04.1 / KL-04.4

| Etapa KA-01 | Etapas / momentos KL | Owner |
|-------------|----------------------|-------|
| **Acquire** | Recepção da Source + Asset; registro Acquisition/Ingestion Job | Acquisition |
| **Validate** | Validação da Source + elegibilidade de formato/política | Acquisition |
| **Normalize** | Parte de Extração/normalização (etapa 6 KL-04.1) | Acquisition |
| **Extract** | Extração de conteúdo (etapa 6) | Acquisition |
| **Version** | Identificação/criação Document + criação Version (etapas 4–5) + Freeze (etapa 9) + cutover (etapa 10) | Storage via Acquisition |
| **Chunk** | Persistência + integridade de Chunks (etapas 7–8) | Storage via Acquisition |
| **Publish** | Publicação (etapa 12 / KL-04.4) | Publication |
| **Search Runtime** | Derivados elegíveis + consumo Locate/Select/Assemble | Search (após Publish) |
| **Knowledge Intelligence** | Interpretação / relações / recommendation sobre publicado | Intelligence (após Publish / via contratos) |

### 6.3 Contratos de etapa (produto)

#### Acquire

- Admitir canal + material + Workspace/Scope + ator.
- Registrar procedência (Source) e Asset interno.
- Abrir Acquisition Job (intenção) e/ou Ingestion Job (execução).
- **Não** publica. **Não** indexa. **Não** interpreta.

#### Validate

- Fonte elegível; formato admitido; Scope válido; políticas de ownership.
- Falha → Job failed; nenhum consumo.
- **Não** cria Version `ready`.

#### Normalize

- Homogeneizar conteúdo bruto para preparação (texto/estrutura).
- Intermediário **não** é Search Result nem superfície de IA.
- **Não** define algoritmo (OCR/parser) neste documento.

#### Extract

- Obter conteúdo preparável a partir do Asset.
- Alimenta Chunking; não eleva Extraction Result a Aggregate novo (KL-02B).

#### Version

- Resolver Document (novo ou existente).
- Criar nova Version draft/processing.
- Freeze → `ready` imutável; cutover de `current` conforme política.
- **Nunca** mutar Version `ready` anterior.

#### Chunk

- Materializar Chunks canônicos da Version.
- Unidade citável; sem migração entre Documents.

#### Publish

- Autorizar disponibilidade **somente** se critérios KL-04.4 forem verdadeiros.
- Separada da Acquisition: Acquire ≠ Publish.

#### Search Runtime / Knowledge Intelligence

- Downstream. Consomem apenas publicado.
- Acquisition **nunca** os invoca para “atalhar” preparação.
- Geração de derivados pós-Freeze permanece sob KL-04.1/04.3 — sem redesenho.

### 6.4 Diagrama de orquestração

```
┌─ ACQUIRE / VALIDATE (Acquisition Boundary) ─────────────────┐
│  Canal → Source/Asset → Job aberto → políticas OK           │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌─ NORMALIZE / EXTRACT (Processing) ──────────────────────────┐
│  Conteúdo preparável (não consumível)                       │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌─ VERSION / CHUNK (Storage canônico) ────────────────────────┐
│  Document · Version · Chunks · Freeze · Cutover             │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌─ PUBLISH (Publication Capability) ──────────────────────────┐
│  Disponibilidade no Scope · sem mutar verdade               │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌─ DOWNSTREAM (permanentes) ──────────────────────────────────┐
│  Search Runtime → Knowledge Intelligence → KS → LE/Consumers│
└─────────────────────────────────────────────────────────────┘
```

---

## 7. Ownership

Ownership = **contexto dono da consistência** (KL-02A.3). KA-01 **não redistribui** ownership canônico; apenas torna explícito o papel da plataforma de aquisição.

| Entidade / processo | Owner oficial | Quem cria | Quem altera | Quem nunca modifica |
|---------------------|---------------|-----------|-------------|---------------------|
| **Source** | Acquisition + Administration | Acquisition / Admin / usuário (pessoal) | Admin (confiança/política); usuário só na própria | LE, Coach, Search, Intelligence como curadoria |
| **Document** | Storage | Acquisition / Administration | Storage (metadados); conteúdo só via nova Version | LE, Mentor, Summary/Embedding como editores |
| **Version** | Storage | Storage via Acquisition | **Ninguém** após `ready` | Todos após Freeze |
| **Chunk** | Storage (via Version) | Ingestion / Processing | **Não** após publicação/Freeze | Edição in-place; migração entre Documents |
| **Asset** | Acquisition / Storage | Acquisition | Não (novo Asset) | Consumidores externos, IA, LE |
| **Acquisition Job** | Acquisition (orquestração de entrada de produto) | Acquisition Boundary / canal | Acquisition (estados de admissão) | Product UI como verdade; Search/LE |
| **Processing Job** | Acquisition (= Knowledge Ingestion Job) | Acquisition | Acquisition / Storage (estados) | Produto/IA como consumidor do job |
| **Publication** | Publication Capability (KL-04.4) | Política de disponibilidade pós-Freeze | Publication (disponível ↔ retirado) | Não altera conteúdo canônico |
| **Knowledge** (canônico publicado) | Storage + Publication (disponibilidade) | Cadeia Acquire…Publish | Só via nova Version / políticas Admin | Consumers, LE, Mentor, IA direta em Asset |

### 7.1 Clarificação Acquisition Job × Processing Job

| Job | Significado | Autoridade |
|-----|-------------|------------|
| **Acquisition Job** | Intenção/admissão de produto: canal, formato, classificação de fonte, aceite inicial | Fronteira de produto Acquisition |
| **Processing Job** | Execução canônica KL-04.1 (Ingestion Job) até Freeze/Publish/falha | Domínio Acquisition → Storage |

Uma aquisição bem-sucedida pode correlacionar 1 Acquisition Job → 1 Processing Job (relação lógica).  
Nenhum dos dois é superfície de consumo pedagógico.

### 7.2 Ownership de Knowledge

“Knowledge” no sentido de produto = **Document + Version `ready` + Chunks + Publication autorizada**, eventualmente projetado por Search/Intelligence.

- Verdades: Storage.
- Disponibilidade: Publication.
- Recuperação: Search.
- Interpretação: Intelligence.
- Pedagogia: Learning Engine (consome Outcomes; não possui Knowledge).

---

## 8. Responsabilidades

### 8.1 Acquisition é responsável por

1. Admitir canais e formatos sob política.
2. Classificar fonte (Official / Personal / Imported / Connector).
3. Registrar Source e Asset.
4. Abrir e acompanhar Jobs de aquisição/processamento.
5. Encadear Normalize → Extract → Version → Chunk via KL-04.1.
6. Garantir que intermediários **não vazam**.
7. Solicitar / respeitar Publication apenas após critérios.
8. Preservar trilha auditável Source → Document → Version → Chunk → Job.

### 8.2 Acquisition nunca faz

| Proibido | Motivo |
|----------|--------|
| **Search** | Locate/Select/Assemble pertencem ao Search Runtime |
| **Recommendation** | KL-06.2 / Intelligence via KS |
| **Interpretation** | Intelligence Runtime |
| **Learning** | Learning Engine (pedagogia) |
| **Consumers** | Product Consumers via CI-01 / LE |
| **Mentor AI** | Orquestração conversacional; não dono de ingestão canônica |
| Expor Asset a IA/produto | Asset nunca é superfície |
| Mutar Version `ready` | Freeze absoluto |
| Indexar antes de Publish | Prepared before consumed |
| Criar segunda porta pública de consumo | KS permanece única |
| Escrever mastery / missão / progresso do aluno | Domínio LE |

### 8.3 Matriz de não-invasão dos runtimes permanentes

| Runtime permanente | Acquisition pode… | Acquisition não pode… |
|--------------------|--------------------|------------------------|
| Foundation | Usar contratos de Acquisition/Storage/Ingestion/Publication Eligibility já existentes | Redesign Aggregates, Freeze Rules, schemas |
| Search | Indiretamente beneficiar-se após Publish (derivados) | Chamar Search para “validar PDF”; redesenhar SR |
| Intelligence | Indiretamente após Publish | Interpretar durante Acquire; redesenhar INT |
| Knowledge Services | Futuramente expor operações de **intake** se o contrato público evoluir sob governança | Transformar KS em bypass de Search para consumers |
| Consumer Integration | Permanecer ortogonal (entrada ≠ consumo) | Reabrir CI-01 |
| Learning Engine | Entregar Knowledge publicado para consumo posterior | Receber PDF bruto; orquestrar ingestão como pedagogia |

---

## 9. Dependency Direction

### 9.1 Cadeia obrigatória (entrada)

```
Acquisition Platform
        ↓
Knowledge Layer (Acquisition → Storage → Publication)
        ↓
Search Runtime
        ↓
Knowledge Intelligence
        ↓
Learning Engine
```

(Consumo de produto permanece CI-01: Consumers → LE → KS → Intelligence → Search → Foundation.)

### 9.2 Regras absolutas

| Regra | Contrato |
|-------|----------|
| A1 | Canais de produto só entram via Acquisition Boundary |
| A2 | Acquisition alimenta KL; **nunca** o contrário para obter verdade |
| A3 | Search / Intelligence só após Publish (consumo/derivados elegíveis) |
| A4 | Learning Engine **nunca** depende de Acquisition Job / Asset |
| A5 | Mentor AI **nunca** lê PDF/Asset; só KS (+ LE para pedagogia) |
| A6 | Knowledge Layer **não** chama Learning Engine para adquirir |
| A7 | Search ↛ Intelligence · Foundation ↛ Search (permanecem) |
| A8 | Nenhuma dependência invertida Intelligence/Search → Acquisition para “completar” verdade |

### 9.3 Direções proibidas

```
Learning Engine ──✕──▶ Asset / PDF bruto
Mentor AI       ──✕──▶ Asset / PDF bruto
Consumers       ──✕──▶ Acquisition internals / Jobs como verdade
Search          ──✕──▶ Acquisition (para criar canônico)
Intelligence    ──✕──▶ Acquisition (para criar canônico)
Acquisition     ──✕──▶ Learning Engine
Acquisition     ──✕──▶ Mentor AI
Acquisition     ──✕──▶ Recommendation / Interpret como etapa de ingestão
Publication     ──✕──▶ mutar Version/Chunk
```

---

## 10. Integração futura

Projetadas explicitamente como **canais** sobre o mesmo Acquisition Boundary — sem runtime paralelo.

| Canal | Sprint-alvo (épico) | Contrato |
|-------|---------------------|----------|
| **Upload Manual** | Sprint 2 | Canal síncrono/assistido; cria Acquisition Job |
| **Drag & Drop** | Sprint 2 | Mesmo contrato de Upload; só UX |
| **Biblioteca do usuário** | Sprint 2–5 | UX sobre Documents/Collections do Workspace — **não** filesystem paralelo |
| **Importação em lote** | Sprint 2–3 | N Acquisition Jobs; mesmas Validate/Pipeline |
| **Sincronização futura** | Sprint 5+ / connectors | Poll/push → novos Assets/Versions; append-only |
| **Conectores oficiais** | Futuro | Source tipo Connector; Administration governa confiança |

### 10.1 Regras de extensão de canal

1. Novo canal = adapter de **Acquire**, não novo domínio.
2. Canal não publica sozinho.
3. Canal não fala com Search/Intelligence/LE.
4. Biblioteca do usuário lista **Knowledge**, não Assets.

---

## 11. Versionamento

Política alinhada a KL-02 / KL-04.1 (append-only). KA-01 **não reabre** Freeze Rules.

| Situação | Política |
|----------|----------|
| **Nova versão** | Sempre nova Version no mesmo Document (ou Document novo se identidade nova) |
| **Mesmo documento** | Republicação → identificar Document existente (etapa 4) → nova Version |
| **Duplicidade** | Detecção arquitetural por identidade de negócio/Source/policy — **não** “upsert” de Version `ready`; se duplicata lógica, reutilizar Document ou rejeitar conforme política |
| **Atualização** | Conteúdo novo = nova Version; metadados de Document sem reescrever instantâneo `ready` |
| **Obsolescência** | Supersede / deprecate Version ou Document via Storage/Administration; Publication retira disponibilidade |
| **Histórico** | Versions anteriores permanecem citáveis conforme política; Jobs preservam trilha; sem reescrita |

### 11.1 Invariantes de versionamento na aquisição

1. `ready` é imutável.
2. Reprocessamento = novo Job e/ou nova Version — nunca patch silencioso.
3. Cutover de `current` ≠ apagar história.
4. Duplicata de arquivo físico ≠ duplicata de Knowledge (identidade é de Document/Source, não de bytes isolados).

---

## 12. Publicação

### 12.1 Separação obrigatória

| Camada | Decide |
|--------|--------|
| **Acquisition / Processing** | Preparação e Freeze do canônico |
| **Publication** | Se/when o canônico entra na superfície de consumo |

```
Processing complete (Version ready + critérios)
        ↓
   Publication authorize
        ↓
Search / Intelligence / KS / LE podem consumir
```

### 12.2 Regras

1. Somente conteúdo **validado** e **congelado** pode ser publicado.
2. Publication **não** cria verdade.
3. Publication **não** é etapa opcional para consumo de produto/IA.
4. Falha de derivados pode atrasar elegibilidade conforme KL-04.4 — sem invalidar Freeze indevidamente além da política já definida.
5. Acquisition Runtime (Sprint 2) **não** absorve Publication Runtime (Sprint 4 do épico).

---

## 13. Capability Matrix

| Capability | Owner | Sprint épico | Depende de | Produz |
|------------|-------|--------------|------------|--------|
| Source Admission | Acquisition | 2 | KA-01 | Source elegível |
| Format Validation | Acquisition | 2 | Tipos §5 | Aceite/rejeição |
| Acquisition Job Lifecycle | Acquisition | 2 | Boundary | Job de entrada |
| Manual Upload / DnD Channel | Acquisition (produto) | 2 | Admission | Asset + Job |
| Batch Import Channel | Acquisition | 2–3 | Admission | N Jobs |
| Normalize / Extract | Processing | 3 | KL-04.1 | Conteúdo preparável |
| Version + Chunk Materialization | Processing / Storage | 3 | KL-04.1/04.2 | Version + Chunks |
| Freeze + Cutover | Storage | 3 | KL-04.1 | Version `ready` |
| Publication Authorization | Publication | 4 | KL-04.4 | Disponibilidade |
| Search Handoff | Search (existente) | 4–5 | Publish | Recuperabilidade |
| Intelligence Handoff | Intelligence (existente) | 5 | Publish | Relações / sinais |
| Knowledge Connections | Organization / Intelligence | 5 | Publicado | Relations / Subjects (sem redesign INT) |
| LE Consumption Validation | LE + CI (existente) | 6 | KS Outcomes | Pedagogia sobre Knowledge adquirido |
| Future Connectors | Acquisition | Futuro | Boundary | Source contínua |

### 13.1 Capacidades explicitamente fora de Acquisition

Search · Retrieval · Context Assembly · Interpret · Recommend · Mission · Session pedagogy · Mentor orchestration.

---

## 14. Critérios arquiteturais (não alterar)

Os seguintes permanecem **fechados** neste épico:

| Componente | Regra |
|------------|-------|
| Foundation Runtime | Sem redesign; Acquisition usa contratos existentes |
| Search Runtime | Sem redesign; só consumo/derivados pós-Publish |
| Knowledge Intelligence | Sem redesign |
| Learning Engine | Sem redesign; não recebe Assets |
| Consumer Integration | Sem reabertura de CI-01 |
| Knowledge Services | Sem segunda porta; evolução de intake só sob GOV-01 |

Qualquer necessidade de novo contrato público de intake passa por Architecture Review (GOV-01) — **não** por atalho em Sprint 2.

---

## 15. Anti-padrões (AP-KA)

| ID | Anti-padrão | Severidade |
|----|-------------|------------|
| AP-KA-01 | Upload que não cria Source/Document/Version | P0 |
| AP-KA-02 | IA/Mentor/LE lendo PDF ou Asset diretamente | P0 |
| AP-KA-03 | Acquisition chamando Search/Interpret/Recommend como etapa de ingestão | P0 |
| AP-KA-04 | Publicar draft/processing | P0 |
| AP-KA-05 | Mutar Version `ready` | P0 |
| AP-KA-06 | Biblioteca do usuário como pasta de arquivos (Assets) | P1 |
| AP-KA-07 | Connector escrevendo Index/Embedding direto | P0 |
| AP-KA-08 | Learning Engine orquestrando ingestão canônica | P1 |
| AP-KA-09 | Segunda porta pública “Acquisition Services” para consumers de estudo | P0 |
| AP-KA-10 | Redesign Foundation/Search/Intelligence/LE/CI neste épico | P0 |
| AP-KA-11 | Tratar duplicidade com overwrite de Version | P0 |
| AP-KA-12 | Misturar Official e Personal no mesmo Scope sem política | P1 |
| AP-KA-13 | Publish embutido em Acquire sem capability separada | P1 |
| AP-KA-14 | Chunk compartilhado entre Documents | P0 |
| AP-KA-15 | Consumir Knowledge Connections antes de Publish | P1 |

---

## 16. Invariantes (KA-*)

| ID | Invariante |
|----|------------|
| KA-01 | Toda aquisição bem-sucedida materializa Knowledge na cadeia Source→Document→Version→Chunk |
| KA-02 | Nenhum Asset é superfície de consumo |
| KA-03 | Nenhuma Version intermediária é consumível |
| KA-04 | Publish ⊆ critérios KL-04.4; Acquire ⊄ Publish |
| KA-05 | Dependency Direction A1–A8 sempre verdadeira |
| KA-06 | Fontes Official/Personal/Imported/Connector são classificações obrigatórias |
| KA-07 | Tipos de formato não criam domínio paralelo |
| KA-08 | Runtimes permanentes são read-only quanto a redesign neste épico |
| KA-09 | LE/Mentor/Consumers nunca dependem de Acquisition Job |
| KA-10 | Histórico de Version é append-only |
| KA-11 | Canais futuros só estendem Acquire |
| KA-12 | Knowledge Connections operam sobre publicado |

---

## 17. Governança (G-KA-*)

| ID | Norma |
|----|-------|
| G-KA-01 | KA-01 é referência obrigatória das Sprints 2–6 do épico |
| G-KA-02 | Mudança de ownership canônico exige revisão KL-02A.3 + ARB |
| G-KA-03 | Novo canal exige aderência ao Acquisition Boundary |
| G-KA-04 | Novo formato exige política de Validate — não fork de pipeline |
| G-KA-05 | Evolução de porta pública de intake → GOV-01 / Architecture Review |
| G-KA-06 | Proibido “MVP” que entregue arquivo sem Version/Chunk/Publish |
| G-KA-07 | Documentos KL-04.1 e KL-04.4 prevalecem em conflito de preparação/publicação |
| G-KA-08 | CI-01 prevalece em conflito de consumo |

---

## 18. Non-goals (Sprint 1)

- Código, migrations, DDL, tabelas novas
- Upload real, UI, storage físico de arquivos
- Workers, filas, OCR, parsers
- Conectores reais
- Alteração de schemas `kl_*`
- Wiring novo em LE/Mentor para ingestão
- Redefinição de Freeze/Publication Eligibility

---

## 19. Epic Plan (visão)

Ver documento completo: [`PRODUCT_IMPLEMENTATION_01_EPIC_PLAN.md`](../../implementation/knowledge_acquisition/PRODUCT_IMPLEMENTATION_01_EPIC_PLAN.md).

```
Sprint 1  KA-01 Architecture (+ AV-KA-01)     ← esta entrega
Sprint 2  Acquisition Runtime
Sprint 3  Processing Runtime
Sprint 4  Publication Runtime (produto; respeita KL-04.4)
Sprint 5  Knowledge Connections
Sprint 6  Learning Engine Consumption
```

Cada sprint subsequente produz runtime/capabilities de **entrada**, sem reabrir runtimes permanentes de consumo.

---

## 20. Architecture Gate

Gate de desenho: [`AV_KA_01_ARCHITECTURE_GATE.md`](../../implementation/knowledge_acquisition/AV_KA_01_ARCHITECTURE_GATE.md).

| Campo | Valor |
|-------|-------|
| **Gate** | AV-KA-01 |
| **Veredito proposto** | **PASS WITH OBSERVATIONS** |
| **Autoriza (se ratificado)** | Sprint 2 — Acquisition Runtime (desenho de implementação sob este canônico) |
| **Não autoriza** | Migrations agora · Upload agora · Redesign de permanentes |

---

## 21. Relação com documentos permanentes

| Documento | Relação |
|-----------|---------|
| KL-01…KL-03 | Fundação de domínio/persistência — intacta |
| KL-04.1 | Pipeline de ingestão — **canônico de preparação**; KA-01 mapeia etapas de produto |
| KL-04.2 / 04.3 | Chunks / derivados — intactos |
| KL-04.4 | Publication — intacta; Sprint 4 do épico alinha runtime de produto |
| KL-SR-01 / KL-INT-01 | Runtimes — consumidos após Publish |
| CI-01 | Consumo — ortogonal e preservado |
| LE / MAI | Pedagogia / conversação — nunca leem Assets |
| GOV-01 | Evolução controlada |

---

## 22. Síntese

KA-01 define a **Knowledge Acquisition Platform** como camada de entrada escalável: múltiplas fontes e formatos, um único pipeline canônico, ownership explícito, Publication separada, e dependência estritamente descendente até Search, Intelligence e Learning Engine.

O objetivo do produto deixa de ser “fazer upload de PDFs” e passa a ser **adquirir Knowledge** reutilizável — sem alterar a infraestrutura permanente já aprovada.
