# PRODUCT-02 — Epic Plan (Product Publication Platform)

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-02 / PRODUCT-IMPLEMENTATION-02 |
| **Nome** | Product Publication Platform |
| **Status** | Sprint 2 · AV-PUB-01 **PASS WITH OBSERVATIONS** · **PR-PUB-13 implementado** (`product-publication-runtime-complete`) · AV-PUB-02 pronto |
| **Pré-requisitos** | Foundation Runtime · Search Runtime · Knowledge Intelligence · Consumer Integration · Learning Engine · Acquisition Runtime (`acquisition-runtime-complete`) |
| **Arquitetura** | [`../../knowledge_layer/product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md`](../../knowledge_layer/product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md) (PUB-01 / PR-PUB-01) |
| **Gate de desenho** | [`AV_PUB_01_ARCHITECTURE_GATE.md`](./AV_PUB_01_ARCHITECTURE_GATE.md) |
| **Porta pública** | Exclusivamente `@/knowledge_layer` |
| **Não altera** | Foundation Runtime · Search Runtime · Knowledge Intelligence · Learning Engine · Consumer Integration · Acquisition Runtime · schemas canônicos sem Architecture Review |

---

## 1. Objetivo

Construir a camada de **produto** responsável por transformar o Acquisition Runtime em uma experiência completa de publicação de conhecimento: upload, biblioteca, jobs, pipeline visual, publicação, histórico, versionamento e monitoramento — reutilizando integralmente a infraestrutura permanente e a porta pública `@/knowledge_layer`.

### Princípios

```
Toda publicação de produto gera Knowledge.
Nunca arquivos isolados na superfície.
Nunca bypass de @/knowledge_layer.
Acquire ≠ Publish.
Biblioteca = Knowledge organizado — não Assets.
```

### Cadeia obrigatória

```
Product → Knowledge Services → Acquisition → Foundation
  → Publication → Search → Intelligence → Learning Engine → Consumers
```

### Em escopo (épico completo)

- Arquitetura de Product Publication (Sprint 1)
- Product Publication Boundary
- Library Runtime (conceitual → runtime de produto)
- Upload & Import Orchestration
- Job Queue & Visual Pipeline
- Publication Product Runtime (alinhado a KL-04.4)
- History & Versioning Surface
- Monitoring Surface
- Extensão KS de operações de produto (se GOV-01)
- Connector Framework (canais futuros)
- Format/OCR channel matrix (adapters; OCR não é dono do Product)
- Architecture Tests + Cleanup

### Fora de escopo (épico)

- Redesign dos runtimes permanentes (Foundation / Search / Intelligence / LE / CI)
- Alteração do Acquisition Runtime
- Segunda porta pública
- IA / LLM como núcleo do épico
- Mentor/LE lendo Assets
- Substituição de KL-04.1 / KL-04.4 / KA-01

---

## 2. Premissas herdadas

1. Foundation / Search / Intelligence / Consumer Integration / LE são **infraestrutura permanente**.
2. Acquisition Runtime está **completo** (`acquisition-runtime-complete`) e permanece intacto.
3. KA-01 permanece contrato de entrada.
4. KL-04.1 permanece orquestração canônica de ingestão.
5. KL-04.4 permanece capability de disponibilidade.
6. Knowledge Services permanece única porta pública (`@/knowledge_layer`).
7. CI-01 permanece contrato de consumers.
8. Ownership KL-02A.3 permanece válido.
9. Product Publication **nunca** faz Search / Recommendation / Interpretation / Learning / Consumers / Mentor AI.
10. Dependency Direction: Product → KS → Acquisition → Foundation (nunca bypass).

---

## 3. Dependency Direction (obrigatória)

```
Product
        ↓
Knowledge Services
        ↓
Acquisition
        ↓
Foundation
```

Downstream após Publish (inalterado):

```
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

Consumo de produto (inalterado — CI-01):

```
Consumers → Learning Engine → Knowledge Services
  → Intelligence → Search → Foundation
```

---

## 4. Sprints

| Sprint | Nome | Entrega principal | Gate |
|-------:|------|-------------------|------|
| 1 | Product Publication Architecture | PUB-01 + AV-PUB-01 | AV-PUB-01 |
| 2 | Product Publication Boundary | Fronteira + contratos de intenção | AV-PUB-02 (futuro) |
| 3 | Library + Upload/Import Orchestration | Biblioteca + Import via KS | AV-PUB-03 (futuro) |
| 4 | Job Queue & Visual Pipeline | Fila + pipeline visual | AV-PUB-04 (futuro) |
| 5 | Publication Product Runtime | Ato de Publish de produto | AV-PUB-05 (futuro) |
| 6 | History, Versioning & Monitoring | Superfícies de trilha e saúde | AV-PUB-06 (futuro) |
| 7 | Connectors & Format Matrix + Cleanup | Canais futuros + AT-PUB + docs | AV-PUB-07 (futuro) |

```
PUB-01 Architecture
  → AV-PUB-01 Architecture Gate
  → Sprint 2 Product Publication Boundary
  → Sprint 3 Library + Upload/Import
  → Sprint 4 Job Queue & Visual Pipeline
  → Sprint 5 Publication Product Runtime
  → Sprint 6 History, Versioning & Monitoring
  → Sprint 7 Connectors + Format Matrix + Cleanup
```

---

## 5. Sprint 1 — Product Publication Architecture (atual)

| Item | Status |
|------|--------|
| Bounded Context Product Publication | Definido em PUB-01 §2 |
| Fluxo completo Usuário→…→Consumers | Definido em PUB-01 §4 |
| Entidades conceituais de Biblioteca | Definidas em PUB-01 §5 |
| Estados Draft…Deleted | Definidos em PUB-01 §6 |
| Superfícies UX | Definidas em PUB-01 §7 |
| Integrações futuras | Definidas em PUB-01 §8 |
| Dependency Direction | Definida em PUB-01 §9 |
| Capability Matrix | Definida em PUB-01 §10 |
| Anti-padrões / invariantes / governança | PUB-01 §2.6 · §12 · §13 |
| Acceptance Criteria + Architecture Checklist | PUB-01 §15–16 |
| Código / migrations / upload / OCR / UI | **Proibido** nesta sprint |

**Done quando:** AV-PUB-01 ratificado e Sprint 2 autorizada em desenho.

---

## 6. Sprint 2 — Product Publication Boundary

### Objetivo

Materializar a fronteira oficial do Product Publication Runtime: contratos de intenção de produto, proibições de bypass e superfície de integração exclusiva via `@/knowledge_layer`.

### Em escopo (alvo)

- Module/boundary de produto (sem alterar Acquisition)
- Contratos de intenção: Import, Library ops, Job observation, Publish request
- Invariantes PUB-* / AP-PUB-* como guards arquiteturais
- Metadata / wiring flags de produto (sem upload real se ainda gated)

### Fora de escopo

- Upload real / storage
- OCR / processing
- UI completa
- Connectors reais
- Redesign Acquisition / Foundation

### Critérios de aceite (arquiteturais)

1. Nenhuma importação de internals Acquisition/Foundation/Search/Intelligence.
2. Toda intenção passa por `@/knowledge_layer`.
3. Acquire ≠ Publish preservado.
4. Zero alteração de contratos permanentes.

### Status (PR-PUB-02)

| Item | Status |
|------|--------|
| Módulo `knowledge_layer/product_publication/**` | ✅ |
| Metadata `product-publication-skeleton` · `wired: false` | ✅ |
| Ports + Services `NOT_WIRED` + Factory | ✅ |
| AT-PUB-00 · `test:kl-product-publication-boundary` | ✅ |
| Docs PR_PUB_02 · Acceptance · Conformity Matrix | ✅ |
| Upload / OCR / UI / migrations / wiring funcional | **Proibido** (respeitado) |

**Done quando:** PR-PUB-02 + AT-PUB-00 verdes (alcance desta entrega). Próximo: PR-PUB-03.

---

## 7. Sprint 3 — Library + Upload/Import Orchestration

### Objetivo

Entregar biblioteca de produto e orquestração de upload/import como intenção → KS → Acquisition.

### Em escopo (alvo)

- Library / Folder / projeção Collection
- Import unitário e base de lote
- Mapeamento Asset Reference opaca
- Estados Draft / Uploading / Queued inicializados via Jobs

### Fora de escopo

- Pipeline visual completo (Sprint 4)
- Publication de produto (Sprint 5)
- Connectors Drive/OneDrive/Dropbox
- Search Runtime pedagógico

### Critérios de aceite (arquiteturais)

1. Biblioteca lista Knowledge/itens de produto — não Assets.
2. Upload cria trilha Source/Job via KS/Acquisition.
3. Nenhum Asset exposto a consumers/IA.
4. Folder/Library não criam verdade canônica paralela sem ARB.

### Progresso PR-PUB-03 (Library Conceptual Runtime)

| Item | Status |
|------|--------|
| Runtime `library-runtime` · `library: true` | ✅ |
| Lifecycle create/move/archive/restore/list/resolveCurrent | ✅ |
| Ports Read/Write/Repository in-memory | ✅ |
| DTOs LibraryNeed / views / Summary / History | ✅ |
| AT-PUB-01 · `test:kl-product-publication` | ✅ |
| Docs PR_PUB_03 · Acceptance · Matrix | ✅ |
| Upload / Import / Publication / UI / migrations | **Proibido** (respeitado) |

**Done quando (parcial):** PR-PUB-03 + AT-PUB-00/01 verdes.

### Progresso PR-PUB-04 (Upload & Import Orchestration)

| Item | Status |
|------|--------|
| Runtime `import-runtime` · `import: true` · `library: true` | ✅ |
| Lifecycle create → register → queue → dispatch → waiting_acquisition | ✅ |
| Integração exclusiva KS.acquisition (createJob + registerSource) | ✅ |
| Ports Import Read/Write/Repository + KnowledgeAcquisitionPort | ✅ |
| DTOs ImportNeed / ImportView / ImportState / History / Summary / Channel | ✅ |
| AT-PUB-02 · `test:kl-product-publication` | ✅ |
| Docs PR_PUB_04 · Acceptance · Matrix · Epic · README | ✅ |
| Upload físico / Storage / OCR / processing / Publication / UI / migrations | **Proibido** (respeitado) |

**Done quando (parcial):** PR-PUB-04 + AT-PUB-00/01/02 verdes. Próximo: PR-PUB-05 (Job Queue & Visual Pipeline).

---

## 8. Sprint 4 — Job Queue & Visual Pipeline

### Objetivo

Expor fila de processamento e pipeline visual como projeção das etapas Acquisition…Preparation.

### Em escopo (alvo)

- Fila de Jobs (Queued / Processing / Failed)
- Pipeline visual (Upload→…→Publication Preparation)
- Detalhes de Job / erros
- Filtros de fila

### Fora de escopo

- Reimplementar Validate/Normalize/Extract
- Publish de produto (Sprint 5)
- OCR engine

### Critérios de aceite (arquiteturais)

1. Pipeline visual projeta Jobs — não executa etapas.
2. Failed não vaza intermediários.
3. Product não altera Acquisition Runtime.

### Entregue (PR-PUB-05)

| Item | Status |
|------|--------|
| MonitoringService wired (createProjection…getProgress) | ✅ |
| Pipeline visual Queued→…→Completed\|Failed | ✅ |
| Ports Monitoring Read/Write/Repository + AcquisitionMonitoringPort | ✅ |
| DTOs PipelineProjection / Stage / Progress / MonitoringView / JobProjection | ✅ |
| KS.acquisition.resolveJob (leitura exclusiva) | ✅ |
| Metadata `monitoring-runtime` · `monitoring: true` | ✅ |
| AT-PUB-03 · `test:kl-product-publication` | ✅ |
| Docs PR_PUB_05 · Acceptance · Matrix · Epic · README | ✅ |
| Upload / Storage / processing / Publication / UI / migrations | **Proibido** (respeitado) |

**Done quando (parcial):** PR-PUB-05 + AT-PUB-00/01/02/03 verdes. Próximo: PR-PUB-06 (Publication Product Runtime).

---

## 9. Sprint 5 — Publication Product Runtime

### Objetivo

Coordenar o ato de Publication de produto **separado** de Upload/Processing, aderente a KL-04.4.

### Em escopo (alvo)

- Solicitação / acompanhamento de Publish via KS
- Transição Processing → Published
- Archive / retirada de superfície
- Handoff elegível a Search (downstream existente)

### Fora de escopo

- Mutar canônico
- Index ownership
- Consumers bypass KS
- Redesign KL-04.4

### Critérios de aceite (arquiteturais)

1. Acquire ≠ Publish.
2. Published só com critérios KL-04.4.
3. Search só vê publicado.
4. Product não constitui verdade via flag local.

### Entregue (PR-PUB-06)

| Item | Status |
|------|--------|
| PublicationService wired (publish…buildPublicationView) | ✅ |
| Fluxo ready_for_publication → published \| failed | ✅ |
| Ports Publication Read/Write/Repository + KnowledgePublicationPort | ✅ |
| DTOs PublicationNeed / Result / Status / Summary / PublishedItemView | ✅ |
| KS.acquisition.resolveJob (observação de prontidão) | ✅ |
| Metadata `publication-runtime` · `publication: true` | ✅ |
| AT-PUB-04 · `test:kl-product-publication` | ✅ |
| Docs PR_PUB_06 · Acceptance · Matrix · Epic · README | ✅ |
| Upload / Storage / processing / Search / Intelligence / UI / migrations | **Proibido** (respeitado) |
| HistoryService / ProductPublicationService | NOT_WIRED (na época; History wired em PR-PUB-07) |

**Done quando (parcial):** PR-PUB-06 + AT-PUB-00…04 verdes. Próximo: PR-PUB-07 (History & Versioning Surface).

---

## 10. Sprint 6 — History, Versioning & Monitoring

### Objetivo

Superfícies de histórico, versões e monitoramento operacional de produto.

### Em escopo (alvo)

- History append-only (visão de produto)
- Versions surface (timeline; sem mutar `ready`)
- Monitoring (progresso, falhas, saúde)
- Filtros / busca de biblioteca (≠ Search Runtime)

### Fora de escopo

- Analytics pedagógicos (LE)
- Intelligence redesign
- Overwrite de Version

### Critérios de aceite (arquiteturais)

1. Histórico não reescreve fatos canônicos.
2. Versões respeitam Freeze.
3. Monitoring observa — não é dono de verdade de Job.

### Entregue (PR-PUB-07 — History & Versioning Surface)

| Item | Status |
|------|--------|
| HistoryService wired (recordHistory…getHistorySummary) | ✅ |
| Fluxo published → recordHistory → history_available | ✅ |
| Ports History Read/Write/Repository + CanonicalReferencePort | ✅ |
| DTOs PublicationHistoryView / PublicationVersionView / Timeline / Summary | ✅ |
| KS.versions read-only (CanonicalReference) | ✅ |
| Metadata `history-runtime` · `history: true` | ✅ |
| AT-PUB-05 · `test:kl-product-publication` | ✅ |
| Docs PR_PUB_07 · Acceptance · Matrix · Epic · README | ✅ |
| Upload / Storage / processing / Search / Intelligence / UI / migrations | **Proibido** (respeitado) |
| ProductPublicationService | NOT_WIRED (permanece) |
| Nunca cria Version canônica | ✅ |

**Done quando (parcial):** PR-PUB-07 + AT-PUB-00…05 verdes.

### Entregue (PR-PUB-08 — Monitoring Surface Runtime)

| Item | Status |
|------|--------|
| MonitoringSurfaceService wired (resolveMonitoring…buildMonitoringView) | ✅ |
| Fluxo resolveMonitoring → resolveJob → resolvePublication → buildMonitoringView | ✅ |
| Ports MonitoringSurface Port/Read/Repository (sem WritePort) | ✅ |
| DTOs MonitoringSurfaceView / Item / JobView / PublicationView / Summary | ✅ |
| KS.acquisition.resolveJob read-only (AcquisitionMonitoringPort) | ✅ |
| Reutiliza Monitoring Runtime; sem novo pipeline / sem mutação | ✅ |
| Metadata `monitoring-surface-runtime` · `monitoringSurface: true` | ✅ |
| AT-PUB-06 · `test:kl-product-publication` | ✅ |
| Docs PR_PUB_08 · Acceptance · Matrix · Epic · README | ✅ |
| Upload / Storage / processing / Search / Intelligence / UI / migrations | **Proibido** (respeitado) |
| ProductPublicationService | NOT_WIRED (permanece) |

**Done quando (parcial):** PR-PUB-08 + AT-PUB-00…06 verdes. Próximo: PR-PUB-09 ✅.

---

## 11. Sprint 7 — Connectors, Format Matrix & Cleanup

### Objetivo

Framework de connectors/canais futuros, matriz de formatos (PDF/Office/Image/URL/YouTube/OCR como preparação), testes arquiteturais e cleanup documental.

### Em escopo (alvo)

- Connector Framework (Drive / OneDrive / Dropbox / URL / YouTube)
- Format matrix alinhada a KA-01 (adapters Acquisition)
- OCR como canal/preparação futura — Product não dono do engine
- AT-PUB-* · docs sync · metadata de conclusão do épico

### Fora de escopo

- Implementação completa de todos os connectors no mesmo PR
- OCR production-grade como meta bloqueante se não gated
- Redesign de permanentes

---

## 12. Roadmap completo PR-PUB-01…PR-PUB-XX

| Ordem | PR | Sprint | Depende de | Status |
|------:|----|-------:|------------|--------|
| 0 | **AV-PUB-01** Architecture Gate | 1 | PUB-01 | ✅ PASS WITH OBSERVATIONS (ratificado) |
| 1 | **PR-PUB-01** Product Publication Runtime Architecture | 1 | Permanentes + Acquisition complete | ✅ |
| 2 | **PR-PUB-02** Product Publication Boundary & Module Skeleton | 2 | AV-PUB-01 | ✅ Implementado (`product-publication-skeleton`) |
| 3 | **PR-PUB-03** Library Conceptual Runtime | 3 | PR-PUB-02 | ✅ Implementado (`library-runtime`) |
| 4 | **PR-PUB-04** Upload & Import Orchestration | 3 | PR-PUB-03 | ✅ Implementado (`import-runtime`) |
| 5 | **PR-PUB-05** Job Queue & Visual Pipeline | 4 | PR-PUB-04 | ✅ Implementado (`monitoring-runtime`) |
| 6 | **PR-PUB-06** Publication Product Runtime | 5 | PR-PUB-05 | ✅ Implementado (`publication-runtime`) |
| 7 | **PR-PUB-07** History & Versioning Surface | 6 | PR-PUB-06 | ✅ Implementado (`history-runtime`) |
| 8 | **PR-PUB-08** Monitoring Surface | 6 | PR-PUB-05 | ✅ Implementado (`monitoring-surface-runtime`) |
| 9 | **PR-PUB-09** Knowledge Services Product Extension | 2 | PR-PUB-08 · GOV-01 | ✅ Implementado (`product-publication-services-extension`) |
| 10 | **PR-PUB-10** Connector Framework | 7 | PR-PUB-02 | ✅ Implementado (`connector-framework-runtime`) |
| 11 | **PR-PUB-11** Format & OCR Channel Matrix | 7 | PR-PUB-04 · KA-01 tipos | ✅ Implementado (`format-channel-runtime`) |
| 12 | **PR-PUB-12** Architecture Tests & Cleanup | 7 | PR-PUB-06…11 | ✅ Implementado (`product-publication-architecture-tests-cleanup` · AT-PUB-10) |
| 13 | **PR-PUB-13** Final Cleanup & Docs Sync | 7 | PR-PUB-12 | ✅ Implementado (`product-publication-runtime-complete` · AT-PUB-11) |
| 14 | **AV-PUB-02** Final Runtime Validation | 2–7 | PR-PUB-13 | Pronto — ver [`AV_PUB_02_PREPARATION.md`](./AV_PUB_02_PREPARATION.md) |
| 15 | **AV-PUB-03…07** Gates de runtime por sprint | 3–7 | Done da sprint | Planejado |

Nenhum PR de Sprint 2+ pode começar antes da ratificação de AV-PUB-01.

### Extensões futuras (pós-núcleo · PR-PUB-XX)

| ID | Tema | Notas |
|----|------|-------|
| PR-PUB-14+ | Google Drive connector concreto | Adapter sob Framework |
| PR-PUB-15+ | OneDrive / Dropbox connectors | Idem |
| PR-PUB-16+ | YouTube / URL advanced fetch | Sem consumo bruto por IA |
| PR-PUB-17+ | OCR production wiring | Ownership em Acquisition/Processing adapters |
| PR-PUB-18+ | Batch import avançado / sync contínuo | Append-only Versions |
| PR-PUB-19+ | Shared library / collaboration policies | Scope / Admin |
| PR-PUB-20+ | Product analytics de publicação (não pedagógico) | Sem misturar LE mastery |

---

## 13. Acceptance Criteria (épico)

### Sprint 1 (arquitetura) — obrigatórios agora

| ID | Critério | Evidência |
|----|----------|-----------|
| AC-PUB-01 | Bounded Context definido | PUB-01 §2 |
| AC-PUB-02 | Fluxo completo sem bypass | PUB-01 §4 |
| AC-PUB-03 | Entidades conceituais sem banco | PUB-01 §5 |
| AC-PUB-04 | Estados Draft…Deleted | PUB-01 §6 |
| AC-PUB-05 | UX surfaces sem UI | PUB-01 §7 |
| AC-PUB-06 | Integrações futuras como canais | PUB-01 §8 |
| AC-PUB-07 | Dependency Direction Product→KS→Acquisition→Foundation | PUB-01 §9 |
| AC-PUB-08 | Non-goals Sprint 1 | PUB-01 §14 |
| AC-PUB-09 | Roadmap PR-PUB-01…XX | Este doc §12 |
| AC-PUB-10 | Architecture Checklist + AV-PUB-01 | PUB-01 §16 · Gate |
| AC-PUB-11 | Zero alteração de permanentes / Acquisition | Diff vazio nesses módulos |
| AC-PUB-12 | Porta pública exclusivamente `@/knowledge_layer` | PUB-01 · este doc |

### Épico (Definition of Done)

O épico PRODUCT-02 encerra quando:

1. Experiência de biblioteca/upload/import produz Knowledge na cadeia canônica via KS.
2. Fila e pipeline visual projetam Jobs reais sem reimplementar Acquisition.
3. Publication de produto permanece separada e só libera validado (KL-04.4).
4. Histórico, versões e monitoramento operam como superfícies de produto.
5. Search / Intelligence / LE consomem apenas via contratos permanentes.
6. Runtimes permanentes e Acquisition permanecem intactos.
7. Gates AV-PUB-* ratificados sem P0 abertos.

---

## 14. Architecture Checklist (épico · Sprint 1)

| # | Item | Status |
|---|------|--------|
| C1 | PUB-01 publicado | ✅ |
| C2 | Epic Plan PRODUCT-02 publicado | ✅ |
| C3 | AV-PUB-01 emitido | ✅ |
| C4 | Roadmap PR-PUB-01…13 (+ XX futuros) | ✅ |
| C5 | Acceptance Criteria Sprint 1 | ✅ |
| C6 | Non-goals respeitados (sem código/DDL/upload/OCR/UI) | ✅ |
| C7 | Dependency Direction sem bypass | ✅ |
| C8 | Relação com KA-01 / KL-04.4 explícita | ✅ |
| C9 | Anti-padrões AP-PUB-* | ✅ |
| C10 | Governança G-PUB-* | ✅ |

**Score:** 10 / 10 (Sprint 1).

---

## 15. Riscos e observações rastreadas

| ID | Risco / observação | Tratamento |
|----|--------------------|------------|
| P2-PUB-KS-OPS | Necessidade de novas operações públicas em KS para Library/Import/Publish | GOV-01; preferir composição das APIs acquisition existentes |
| P2-PUB-FOLDER | Folder como projeção vs Aggregate | Sprint 2/3 — sem domínio paralelo sem ARB |
| P2-PUB-LIB-SEARCH | Busca de biblioteca vs Search Runtime | Manter superfícies distintas (PUB-01 §7.1) |
| P2-PUB-CONN | Connectors reais | Sprint 7 / PR-PUB-10+ |
| P2-PUB-OCR | OCR ownership | Acquisition/Processing adapters — Product só canal |
| P2-PUB-JOB-VIEW | Projeção Job produto × Acquisition Job | Correlacionar; não duplicar verdade |
| DOC-PUB-01 | README KL apontar PRODUCT-02 | ✅ Atualizado em PR-PUB-02 |

---

## 16. Relação com PRODUCT-IMPLEMENTATION-01

| Aspecto | PRODUCT-01 (KA) | PRODUCT-02 (PUB) |
|---------|-----------------|------------------|
| Foco | Plataforma de **aquisição** / entrada | Experiência de **publicação** de produto |
| Runtime tocado | Acquisition Runtime (construído) | Product layer (novo) sobre Acquisition intacto |
| Porta | `@/knowledge_layer` | `@/knowledge_layer` (inalterada como única) |
| Publication | Separação Acquire≠Publish; Sprint 4 KA | Runtime de produto de Publish + biblioteca/UX ops |
| Estado | `acquisition-runtime-complete` | `product-publication-runtime-complete` (PR-PUB-13) |

PRODUCT-02 **não reabre** PRODUCT-01. Consome seus resultados.

Aceite / Conformity / Docs Sync: [`SPRINT_PUB_ACCEPTANCE.md`](./SPRINT_PUB_ACCEPTANCE.md) · [`SPRINT_PUB_CONFORMITY_MATRIX.md`](./SPRINT_PUB_CONFORMITY_MATRIX.md) · AT-PUB-11.

---

## 17. Síntese

PRODUCT-02 transforma o Acquisition Runtime em **plataforma de publicação de Knowledge no produto**, em sete sprints, sem reabrir a infraestrutura permanente. Sprint 1 fecha o desenho (PUB-01 / PR-PUB-01); Sprints 2–7 materializam Boundary → Library/Import → Queue/Pipeline → Publish → History/Monitoring → Connectors/Cleanup.  
**PR-PUB-13** promove o runtime a `product-publication-runtime-complete` (AT-PUB-11); próximo passo formal: **AV-PUB-02**.
