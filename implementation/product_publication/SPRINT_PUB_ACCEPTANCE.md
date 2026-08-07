# Sprint Product Publication — Acceptance Criteria

| Campo | Valor |
|-------|-------|
| **Documento** | Sprint PUB — Product Publication Acceptance Criteria |
| **Epic** | PRODUCT-IMPLEMENTATION-02 |
| **Tipo** | Critérios formais de aceite |
| **Status** | Fechado — pós PR-PUB-13 (`product-publication-runtime-complete`) |
| **Arquiteturas de referência** | PUB-01 · AV-PUB-01 · KA-01 · KL-04.4 |
| **Plano técnico** | [`PRODUCT_IMPLEMENTATION_02_EPIC_PLAN.md`](./PRODUCT_IMPLEMENTATION_02_EPIC_PLAN.md) |
| **Matriz de conformidade** | [`SPRINT_PUB_CONFORMITY_MATRIX.md`](./SPRINT_PUB_CONFORMITY_MATRIX.md) |
| **Gates** | AV-PUB-01 (PASS WITH OBSERVATIONS) · AV-PUB-02 (pronto — ver [`AV_PUB_02_PREPARATION.md`](./AV_PUB_02_PREPARATION.md)) |
| **Runtime meta** | `product-publication-runtime-complete` · PR-PUB-13 · Foundation / Search / Intelligence / CI / Acquisition complete |

---

## Objetivo da Sprint 2 (Boundary)

Materializar a **fronteira** do Product Publication Runtime (Boundary & Module Skeleton) sem implementar upload, Storage, OCR, processamento, publicação, biblioteca funcional ou UI — e sem alterar runtimes permanentes / Acquisition.

**Estado:** AC-PUB-S2-01…10 ✅ (PR-PUB-02).

---

## Objetivo da Sprint 3 (Library — PR-PUB-03)

Materializar o runtime conceitual da Biblioteca (organização apenas). Sem upload, Storage, OCR, processamento, publicação ou UI.

**Estado:** AC-PUB-S3-01…10 ✅ (PR-PUB-03).

---

## Objetivo da Sprint 3 (Import — PR-PUB-04)

Materializar o runtime de orquestração de importação. Product Publication coordena; Acquisition (via Knowledge Services) executa o pipeline. Sem upload físico, Storage, OCR, parsing, Validation, Normalization, Extraction, Publication Preparation ou Publication.

---

## Critérios de Aceitação — Sprint 2 (Boundary)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-PUB-S2-01** | Boundary Product Publication isolada | AT-PUB-00 | Crítica | ✅ |
| **AC-PUB-S2-02** | Runtime metadata de fase | AT-PUB-00 | Crítica | ✅ |
| **AC-PUB-S2-03** | Services placeholders / wiring parcial | AT-PUB-00 | Crítica | ✅ |
| **AC-PUB-S2-04** | Ports + DTOs estruturais | AT-PUB-00 | Crítica | ✅ |
| **AC-PUB-S2-05** | Factory composição-only | AT-PUB-00 | Crítica | ✅ |
| **AC-PUB-S2-06** | Imports proibidos (Acquisition/Foundation/Search/INT/CI/LE) | AT-PUB-00 | Crítica | ✅ |
| **AC-PUB-S2-07** | Permanentes + Acquisition preservados | AT-PUB-00 + `test:kl` | Crítica | ✅ |
| **AC-PUB-S2-08** | Sem upload / OCR / processing / publicação / UI / migrations | AT-PUB-00 + diff | Crítica | ✅ |
| **AC-PUB-S2-09** | Barrel público sem leak de Product Publication | AT-PUB-00 | Crítica | ✅ |
| **AC-PUB-S2-10** | Docs PR-PUB-02 + Epic Plan + Matrix | PR_PUB_02 · este doc | Alta | ✅ |

---

## Critérios de Aceitação — Sprint 3 (Library · PR-PUB-03)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-PUB-S3-01** | Library Conceptual Runtime wired | AT-PUB-01 | Crítica | ✅ |
| **AC-PUB-S3-02** | Metadata `library: true` (fase atual `import-runtime`) | AT-PUB-00/01 | Crítica | ✅ |
| **AC-PUB-S3-03** | Lifecycle create/move/archive/restore/list/resolveCurrent | AT-PUB-01 | Crítica | ✅ |
| **AC-PUB-S3-04** | Collections + Folders estruturais | AT-PUB-01 | Crítica | ✅ |
| **AC-PUB-S3-05** | Histórico organizacional append-only | AT-PUB-01 | Crítica | ✅ |
| **AC-PUB-S3-06** | Ports Read/Write/Repository in-memory (sem SQL) | AT-PUB-00/01 | Crítica | ✅ |
| **AC-PUB-S3-07** | Biblioteca apenas organiza (sem upload/publish/process) | AT-PUB-01 | Crítica | ✅ |
| **AC-PUB-S3-08** | Publication/History NOT_WIRED (Import+Monitoring wired em PR-PUB-05) | AT-PUB-00/01/02/03 | Crítica | ✅ |
| **AC-PUB-S3-09** | Permanentes + Acquisition intocados | AT-PUB-00/01 | Crítica | ✅ |
| **AC-PUB-S3-10** | Docs PR-PUB-03 + Acceptance + Matrix + Epic + README | PR_PUB_03 · este doc | Alta | ✅ |

---

## Critérios de Aceitação — Sprint 3 (Import · PR-PUB-04)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-PUB-S3-I01** | Import Orchestration Runtime wired | AT-PUB-02 | Crítica | ✅ |
| **AC-PUB-S3-I02** | Metadata `import-runtime` · `import: true` · `library: true` | AT-PUB-00/02 | Crítica | ✅ |
| **AC-PUB-S3-I03** | Lifecycle create → register → queue → dispatch → waiting_acquisition | AT-PUB-02 | Crítica | ✅ |
| **AC-PUB-S3-I04** | Histórico append-only de orquestração | AT-PUB-02 | Crítica | ✅ |
| **AC-PUB-S3-I05** | Integração exclusiva via KS.acquisition (createJob + registerSource) | AT-PUB-02 | Crítica | ✅ |
| **AC-PUB-S3-I06** | Ports Import Read/Write/Repository + KnowledgeAcquisitionPort | AT-PUB-00/02 | Crítica | ✅ |
| **AC-PUB-S3-I07** | Sem upload / Storage / OCR / processing / publicação | AT-PUB-00/02 | Crítica | ✅ |
| **AC-PUB-S3-I08** | Sem bypass Acquisition Runtime | AT-PUB-00/02 | Crítica | ✅ |
| **AC-PUB-S3-I09** | Permanentes + Acquisition intocados | AT-PUB-00/02 | Crítica | ✅ |
| **AC-PUB-S3-I10** | Docs PR-PUB-04 + Acceptance + Matrix + Epic + README | PR_PUB_04 · este doc | Alta | ✅ |

### Regra de aprovação (PR-PUB-04)

- Critérios **Crítica** e **Alta** de AC-PUB-S3-I satisfeitos.
- Suite AT-PUB-00 + AT-PUB-01 + AT-PUB-02 verdes; meta `import-runtime`.

**Estado pós PR-PUB-04:** Import Orchestration Runtime; AC-PUB-S3-I01…10 ✅.

---

## Objetivo da Sprint 4 (Job Queue & Visual Pipeline — PR-PUB-05)

Materializar o runtime de projeção visual do pipeline. Monitoring observa Jobs via Knowledge Services; nunca executa Validation, Normalization, Extraction, Publication Preparation ou Publication.

---

## Critérios de Aceitação — Sprint 4 (Pipeline · PR-PUB-05)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-PUB-S4-01** | Job Queue & Visual Pipeline Runtime wired | AT-PUB-03 | Crítica | ✅ |
| **AC-PUB-S4-02** | Metadata `monitoring-runtime` · `monitoring: true` · `library/import: true` | AT-PUB-00/03 | Crítica | ✅ |
| **AC-PUB-S4-03** | Projeções create/update/resolve/list + progresso | AT-PUB-03 | Crítica | ✅ |
| **AC-PUB-S4-04** | Pipeline visual projeta — não executa etapas | AT-PUB-03 | Crítica | ✅ |
| **AC-PUB-S4-05** | Failed não vaza intermediários | AT-PUB-03 | Crítica | ✅ |
| **AC-PUB-S4-06** | Leitura exclusiva via KS.acquisition.resolveJob | AT-PUB-03 | Crítica | ✅ |
| **AC-PUB-S4-07** | Ports Monitoring Read/Write/Repository + AcquisitionMonitoringPort | AT-PUB-00/03 | Crítica | ✅ |
| **AC-PUB-S4-08** | Append-only de projeções | AT-PUB-03 | Crítica | ✅ |
| **AC-PUB-S4-09** | Sem upload / Storage / processing / publicação; Acquisition intocado | AT-PUB-00/03 | Crítica | ✅ |
| **AC-PUB-S4-10** | Docs PR-PUB-05 + Acceptance + Matrix + Epic + README | PR_PUB_05 · este doc | Alta | ✅ |

### Regra de aprovação (PR-PUB-05)

- Critérios **Crítica** e **Alta** de AC-PUB-S4 satisfeitos.
- Suite AT-PUB-00 + AT-PUB-01 + AT-PUB-02 + AT-PUB-03 verdes; meta `monitoring-runtime`.

**Estado pós PR-PUB-05:** Job Queue & Visual Pipeline Runtime; AC-PUB-S4-01…10 ✅.

---

## Critérios de Aceitação — Sprint 5 (Publication · PR-PUB-06)

| ID | Critério | Como validar | Prioridade | Status |
|----|----------|--------------|------------|--------|
| **AC-PUB-S5-01** | Publication Product Runtime wired | AT-PUB-04 | Crítica | ✅ |
| **AC-PUB-S5-02** | Metadata `publication-runtime` · `publication: true` · `library/import/monitoring: true` · `history: false` | AT-PUB-00/04 | Crítica | ✅ |
| **AC-PUB-S5-03** | publish / resolvePublication / list / get / buildPublicationView | AT-PUB-04 | Crítica | ✅ |
| **AC-PUB-S5-04** | publish apenas em `ready_for_publication` | AT-PUB-04 | Crítica | ✅ |
| **AC-PUB-S5-05** | Histórico append-only | AT-PUB-04 | Crítica | ✅ |
| **AC-PUB-S5-06** | Integração exclusiva via KS.acquisition.resolveJob | AT-PUB-04 | Crítica | ✅ |
| **AC-PUB-S5-07** | Ports Publication Read/Write/Repository + KnowledgePublicationPort | AT-PUB-00/04 | Crítica | ✅ |
| **AC-PUB-S5-08** | Sem upload / Storage / processing / Search / Intelligence; Acquisition intocado | AT-PUB-00/04 | Crítica | ✅ |
| **AC-PUB-S5-09** | Acquire ≠ Publish; nunca executa Acquisition | AT-PUB-04 | Crítica | ✅ |
| **AC-PUB-S5-10** | Docs PR-PUB-06 + Acceptance + Matrix + Epic + README | PR_PUB_06 · este doc | Alta | ✅ |

### Regra de aprovação (PR-PUB-06)

- Critérios **Crítica** e **Alta** de AC-PUB-S5 satisfeitos.
- Suite AT-PUB-00 + AT-PUB-01 + AT-PUB-02 + AT-PUB-03 + AT-PUB-04 verdes; meta `publication-runtime`.

**Estado pós PR-PUB-06:** Publication Product Runtime; AC-PUB-S5-01…10 ✅.

---

## Objetivo da Sprint 6 (History — PR-PUB-07)

Materializar a superfície de histórico e versionamento de produto (append-only). Sem upload, Storage, OCR, processamento, Publication canônica ou UI. Nunca cria Version canônica.

### Critérios PR-PUB-07

| ID | Critério | Evidência | Severidade | Status |
|----|----------|--------------|------------|--------|
| **AC-PUB-S6-01** | History & Versioning Surface wired | AT-PUB-05 | Crítica | ✅ |
| **AC-PUB-S6-02** | Metadata `history-runtime` · `history: true` · `library/import/monitoring/publication: true` · `upload/processing: false` | AT-PUB-00/05 | Crítica | ✅ |
| **AC-PUB-S6-03** | recordHistory / resolvePublicationVersion / listHistory / resolveTimeline / getHistorySummary | AT-PUB-05 | Crítica | ✅ |
| **AC-PUB-S6-04** | Histórico append-only; timeline consistente | AT-PUB-05 | Crítica | ✅ |
| **AC-PUB-S6-05** | Resolução de versões de superfície; nunca cria Version canônica | AT-PUB-05 | Crítica | ✅ |
| **AC-PUB-S6-06** | Integração KS somente leitura (CanonicalReferencePort → versions) | AT-PUB-05 | Crítica | ✅ |
| **AC-PUB-S6-07** | Ports History Read/Write/Repository + CanonicalReferencePort | AT-PUB-00/05 | Crítica | ✅ |
| **AC-PUB-S6-08** | Sem upload / Storage / processing / Search / Intelligence; Acquisition intocado | AT-PUB-00/05 | Crítica | ✅ |
| **AC-PUB-S6-09** | Nenhuma alteração da cadeia canônica (Source/Document/Chunk/Foundation) | AT-PUB-05 | Crítica | ✅ |
| **AC-PUB-S6-10** | Docs PR-PUB-07 + Acceptance + Matrix + Epic + README | PR_PUB_07 · este doc | Alta | ✅ |

### Regra de aprovação (PR-PUB-07)

- Critérios **Crítica** e **Alta** de AC-PUB-S6 satisfeitos.
- Suite AT-PUB-00…05 verdes; meta `history-runtime`.

**Estado pós PR-PUB-07:** History & Versioning Surface; AC-PUB-S6-01…10 ✅.

---

## Objetivo da Sprint 6 (Monitoring Surface — PR-PUB-08)

Expor superfície pública de consulta do estado de Jobs e Publicações. Reutiliza Monitoring Runtime. Somente leitura — nunca altera estados, nunca publica, nunca processa.

### Critérios PR-PUB-08

| ID | Critério | Evidência | Severidade | Status |
|----|----------|--------------|------------|--------|
| **AC-PUB-S6-11** | Monitoring Surface Runtime wired | AT-PUB-06 | Crítica | ✅ |
| **AC-PUB-S6-12** | Metadata `monitoring-surface-runtime` · `monitoringSurface: true` · `library/import/monitoring/publication/history: true` · `upload/processing: false` | AT-PUB-00/06 | Crítica | ✅ |
| **AC-PUB-S6-13** | resolveMonitoring / resolveJob / resolvePublication / listActiveJobs / listPublishedItems / buildMonitoringView | AT-PUB-06 | Crítica | ✅ |
| **AC-PUB-S6-14** | Consultas + agregação somente leitura | AT-PUB-06 | Crítica | ✅ |
| **AC-PUB-S6-15** | Nenhuma alteração de estados / nenhuma publicação / nenhum processamento | AT-PUB-06 | Crítica | ✅ |
| **AC-PUB-S6-16** | Integração KS somente leitura (AcquisitionMonitoringPort → resolveJob) | AT-PUB-06 | Crítica | ✅ |
| **AC-PUB-S6-17** | Ports MonitoringSurface Port/Read/Repository (sem WritePort) | AT-PUB-00/06 | Crítica | ✅ |
| **AC-PUB-S6-18** | Sem upload / Storage / processing / Search / Intelligence; Acquisition intocado | AT-PUB-00/06 | Crítica | ✅ |
| **AC-PUB-S6-19** | Reutiliza Monitoring Runtime; sem novo pipeline | AT-PUB-06 | Crítica | ✅ |
| **AC-PUB-S6-20** | Docs PR-PUB-08 + Acceptance + Matrix + Epic + README | PR_PUB_08 · este doc | Alta | ✅ |

### Regra de aprovação (PR-PUB-08)

- Critérios **Crítica** e **Alta** de AC-PUB-S6-11…20 satisfeitos.
- Suite AT-PUB-00…06 verdes; meta `monitoring-surface-runtime`.

**Estado pós PR-PUB-08:** Monitoring Surface Runtime; AC-PUB-S6-11…20 ✅.

---

## Acceptance Criteria — PR-PUB-09 (Knowledge Services Product Extension)

| ID | Critério | Evidência | Severidade | Status |
|----|----------|-----------|------------|--------|
| **AC-PUB-S2-21** | Product Publication exposto só via `@/knowledge_layer` (`kl.productPublication.*`) | AT-PUB-07 | Crítica | ✅ |
| **AC-PUB-S2-22** | Wiring `createKnowledgeServices` → `createProductPublicationRuntime` → thin `createProductPublicationService` | AT-PUB-07 | Crítica | ✅ |
| **AC-PUB-S2-23** | Sub-portas thin: library / import / monitoring / publication / history / monitoringSurface | AT-PUB-07 | Crítica | ✅ |
| **AC-PUB-S2-24** | Sem leak de runtime factory / stores / repositories / adapters | AT-PUB-07 | Crítica | ✅ |
| **AC-PUB-S2-25** | Ports públicos + DTOs seletivos; `exposesProductPublicationRuntimeFactory: false` | AT-PUB-07 | Crítica | ✅ |
| **AC-PUB-S2-26** | Metadata `product-publication-services-extension` · `PR-PUB-09` · `knowledgeServices` · `publicApi` | AT-PUB-00/07 | Crítica | ✅ |
| **AC-PUB-S2-27** | Externos sem import de `product_publication/**`; porta profunda proibida | AT-PUB-07 | Crítica | ✅ |
| **AC-PUB-S2-28** | Dependency direction Consumers → KS → Product Publication; sem LE | AT-PUB-07 | Crítica | ✅ |
| **AC-PUB-S2-29** | Foundation / Search / Intelligence / CI / Acquisition / LE intocados | AT-PUB-00…07 | Crítica | ✅ |
| **AC-PUB-S2-30** | Sem upload / Storage / OCR / processing / UI / Search / Intelligence | AT-PUB-07 | Crítica | ✅ |
| **AC-PUB-S2-31** | Docs PR-PUB-09 + Acceptance + Matrix + Epic + README | PR_PUB_09 · este doc | Alta | ✅ |

### Regra de aprovação (PR-PUB-09)

- Critérios **Crítica** e **Alta** de AC-PUB-S2-21…31 satisfeitos.
- Suite AT-PUB-00…07 verdes; meta `product-publication-services-extension`.

**Estado pós PR-PUB-09:** Knowledge Services Product Extension; AC-PUB-S2-21…31 ✅.

---

## Acceptance Criteria — PR-PUB-10 (Connector Framework)

| ID | Critério | Evidência | Severidade | Status |
|----|----------|-----------|------------|--------|
| **AC-PUB-S7-01** | Framework registra conectores estruturais (sem I/O externo) | AT-PUB-08 | Crítica | ✅ |
| **AC-PUB-S7-02** | Fluxo register → resolve → list → buildConnectorView | AT-PUB-08 | Crítica | ✅ |
| **AC-PUB-S7-03** | Catálogo builtin: google_drive…batch (9) | AT-PUB-08 | Crítica | ✅ |
| **AC-PUB-S7-04** | Todos os conectores `disabled` por padrão (enable forçado false) | AT-PUB-08 | Crítica | ✅ |
| **AC-PUB-S7-05** | Ports: Repository / Read / Write / Provider — sem SQL / Storage | AT-PUB-00/08 | Crítica | ✅ |
| **AC-PUB-S7-06** | DTOs: Descriptor / View / Capability / Status / Summary / Metadata | AT-PUB-08 | Alta | ✅ |
| **AC-PUB-S7-07** | Sem autenticação / upload / processamento / comunicação externa | AT-PUB-08 | Crítica | ✅ |
| **AC-PUB-S7-08** | Ausência de Search / Intelligence / Acquisition Runtime calls | AT-PUB-08 | Crítica | ✅ |
| **AC-PUB-S7-09** | Thin KS: `kl.productPublication.connectors` | AT-PUB-07/08 | Crítica | ✅ |
| **AC-PUB-S7-10** | Metadata `connector-framework-runtime` · `PR-PUB-10` · `connectorFramework: true` | AT-PUB-00/08 | Crítica | ✅ |
| **AC-PUB-S7-11** | Foundation / Search / Intelligence / CI / Acquisition / LE intocados | AT-PUB-00…08 | Crítica | ✅ |
| **AC-PUB-S7-12** | Docs PR-PUB-10 + Acceptance + Matrix + Epic + README | PR_PUB_10 · este doc | Alta | ✅ |

### Regra de aprovação (PR-PUB-10)

- Critérios **Crítica** e **Alta** de AC-PUB-S7-01…12 satisfeitos.
- Suite AT-PUB-00…08 verdes; meta `connector-framework-runtime`.

**Estado pós PR-PUB-10:** Connector Framework Runtime; AC-PUB-S7-01…12 ✅.

---

## Acceptance Criteria — PR-PUB-11 (Format & OCR Channel Matrix)

| ID | Critério | Evidência | Severidade | Status |
|----|----------|-----------|------------|--------|
| **AC-PUB-S7-13** | Matriz canal × formatos apenas declarativa | AT-PUB-09 | Crítica | ✅ |
| **AC-PUB-S7-14** | Fluxo resolveChannel → capabilities → formats → buildChannelMatrix | AT-PUB-09 | Crítica | ✅ |
| **AC-PUB-S7-15** | Formatos: pdf…audio (10) registrados | AT-PUB-09 | Crítica | ✅ |
| **AC-PUB-S7-16** | Canais: manual…youtube (6) com capabilities completas | AT-PUB-09 | Crítica | ✅ |
| **AC-PUB-S7-17** | Capabilities false quando não suportadas; processing sempre false | AT-PUB-09 | Crítica | ✅ |
| **AC-PUB-S7-18** | OCR apenas declarativo (`ocr_declarative_only`; meta.ocr false) | AT-PUB-09 | Crítica | ✅ |
| **AC-PUB-S7-19** | Ports: Repository / Read / CapabilityProvider — sem SQL / Storage | AT-PUB-00/09 | Crítica | ✅ |
| **AC-PUB-S7-20** | DTOs: ChannelMatrixView / CapabilityView / SupportedFormatView / FormatCapability / ChannelSummary | AT-PUB-09 | Alta | ✅ |
| **AC-PUB-S7-21** | Ausência de parser / upload / processamento / Search / Intelligence | AT-PUB-09 | Crítica | ✅ |
| **AC-PUB-S7-22** | Thin KS: `kl.productPublication.channelMatrix` | AT-PUB-07/09 | Crítica | ✅ |
| **AC-PUB-S7-23** | Metadata `format-channel-runtime` · `PR-PUB-11` · `channelMatrix: true` | AT-PUB-00/09 | Crítica | ✅ |
| **AC-PUB-S7-24** | Foundation / Search / Intelligence / CI / Acquisition / LE / Connector Framework intocados | AT-PUB-00…09 | Crítica | ✅ |
| **AC-PUB-S7-25** | Docs PR-PUB-11 + Acceptance + Matrix + Epic + README | PR_PUB_11 · este doc | Alta | ✅ |

### Regra de aprovação (PR-PUB-11)

- Critérios **Crítica** e **Alta** de AC-PUB-S7-13…25 satisfeitos.
- Suite AT-PUB-00…09 verdes; meta `format-channel-runtime`.

**Estado pós PR-PUB-11:** Format & OCR Channel Matrix Runtime; AC-PUB-S7-13…25 ✅.

---

## Acceptance Criteria — PR-PUB-12 (Architecture Tests & Cleanup)

| ID | Critério | Evidência | Severidade | Status |
|----|----------|-----------|------------|--------|
| **AC-PUB-S7-26** | Suite consolidada AT-PUB-00…10 | AT-PUB-10 · suite | Crítica | ✅ |
| **AC-PUB-S7-27** | AT-PUB-10 cobre Boundary · DD · KS · Library…Channel Matrix · Public Surface · Meta · Registry · Docs Sync | AT-PUB-10 | Crítica | ✅ |
| **AC-PUB-S7-28** | Metadata `product-publication-architecture-tests-cleanup` · `PR-PUB-12` | AT-PUB-00/10 | Crítica | ✅ |
| **AC-PUB-S7-29** | Flags funcionais inalteradas (`upload/ocr/processing/storage/ui: false`; wired surfaces true) | AT-PUB-10 | Crítica | ✅ |
| **AC-PUB-S7-30** | Foundation / Search / Intelligence / CI / Acquisition / LE intocados | AT-PUB-10 · `test:kl` | Crítica | ✅ |
| **AC-PUB-S7-31** | Encapsulamento: sem leak de factory / stores / repos | AT-PUB-10 | Crítica | ✅ |
| **AC-PUB-S7-32** | Dependency Direction Product→KS→Product Publication | AT-PUB-10 | Crítica | ✅ |
| **AC-PUB-S7-33** | Zero mudança funcional / zero capability nova | AT-PUB-10 · PR_PUB_12 | Crítica | ✅ |
| **AC-PUB-S7-34** | Docs PR-PUB-12 + Acceptance + Matrix + Epic + README | PR_PUB_12 · este doc | Alta | ✅ |

### Regra de aprovação (PR-PUB-12)

- Critérios **Crítica** e **Alta** de AC-PUB-S7-26…34 satisfeitos.
- Suite AT-PUB-00…10 verdes; meta `product-publication-architecture-tests-cleanup`.

**Estado pós PR-PUB-12:** Architecture Tests & Cleanup; AC-PUB-S7-26…34 ✅.

---

## Acceptance Criteria — PR-PUB-13 (Final Cleanup & Runtime Complete)

| ID | Critério | Evidência | Severidade | Status |
|----|----------|-----------|------------|--------|
| **AC-PUB-S7-35** | Runtime meta `product-publication-runtime-complete` · `PR-PUB-13` | AT-PUB-11 | Crítica | ✅ |
| **AC-PUB-S7-36** | Flags wired/knowledgeServices/publicApi/library…channelMatrix true; upload/ocr/processing/storage/ui false | AT-PUB-11 | Crítica | ✅ |
| **AC-PUB-S7-37** | Foundation / Search / Intelligence / CI / Acquisition complete preservados | AT-PUB-11 · `test:kl` | Crítica | ✅ |
| **AC-PUB-S7-38** | Docs sync: PR_PUB_13 · Acceptance · Matrix · AV_PUB_02 · Epic · README | AT-PUB-11 | Crítica | ✅ |
| **AC-PUB-S7-39** | Registry AT-PUB-00…11 + scripts `test:kl-product-publication` / `test:kl` | AT-PUB-11 | Crítica | ✅ |
| **AC-PUB-S7-40** | Superfície pública estável (`kl.productPublication.*`); zero leak de factory | AT-PUB-11 | Crítica | ✅ |
| **AC-PUB-S7-41** | Zero mudança funcional / zero capability nova | AT-PUB-11 · PR_PUB_13 | Crítica | ✅ |
| **AC-PUB-S7-42** | Suite AT-PUB-00…11 verde | suite · AT-PUB-11 | Crítica | ✅ |
| **AC-PUB-S7-43** | Pronto para AV-PUB-02 | AV_PUB_02_PREPARATION · AT-PUB-11 | Alta | ✅ |
| **AC-PUB-S7-44** | Checklist PR-PUB-01…13 fechado | este doc | Alta | ✅ |

### Regra de aprovação (PR-PUB-13)

- Critérios **Crítica** e **Alta** de AC-PUB-S7-35…44 satisfeitos.
- Suite AT-PUB-00…11 verdes; meta `product-publication-runtime-complete`.

**Estado pós PR-PUB-13:** Product Publication Runtime Complete; AC-PUB-S7-35…44 ✅. Pronto para **AV-PUB-02**.

---

## Checklist PR-PUB-01…PR-PUB-13

| PR | Título | Status |
|----|--------|--------|
| AV-PUB-01 | Architecture Gate (desenho) | ✅ PASS WITH OBSERVATIONS |
| PR-PUB-01 | Product Publication Runtime Architecture | ✅ |
| PR-PUB-02 | Product Publication Boundary & Module Skeleton | ✅ |
| PR-PUB-03 | Library Conceptual Runtime | ✅ |
| PR-PUB-04 | Upload & Import Orchestration | ✅ |
| PR-PUB-05 | Job Queue & Visual Pipeline | ✅ |
| PR-PUB-06 | Publication Product Runtime | ✅ |
| PR-PUB-07 | History & Versioning Surface | ✅ |
| PR-PUB-08 | Monitoring Surface | ✅ |
| PR-PUB-09 | Knowledge Services Product Extension | ✅ |
| PR-PUB-10 | Connector Framework | ✅ |
| PR-PUB-11 | Format & OCR Channel Matrix | ✅ |
| PR-PUB-12 | Architecture Tests & Cleanup | ✅ |
| PR-PUB-13 | Final Cleanup & Docs Sync | ✅ |

---

## Testes obrigatórios

| Suite | IDs | Momento | Status |
|-------|-----|---------|--------|
| Foundation / Search / Intelligence / CI / Acquisition | AT-* / AT-SR-* / AT-INT-* / AT-CI-* / AT-KA-* | Regressão | ✅ |
| Product Publication Boundary | AT-PUB-00 | PR-PUB-02+ | ✅ |
| Library Conceptual Runtime | AT-PUB-01 | PR-PUB-03+ | ✅ |
| Import Orchestration Runtime | AT-PUB-02 | PR-PUB-04+ | ✅ |
| Job Queue & Visual Pipeline | AT-PUB-03 | PR-PUB-05 | ✅ |
| Product Publication Runtime | AT-PUB-04 | PR-PUB-06 | ✅ |
| History & Versioning Surface | AT-PUB-05 | PR-PUB-07 | ✅ |
| Monitoring Surface Runtime | AT-PUB-06 | PR-PUB-08 | ✅ |
| Knowledge Services Product Extension | AT-PUB-07 | PR-PUB-09 | ✅ |
| Connector Framework | AT-PUB-08 | PR-PUB-10 | ✅ |
| Format & OCR Channel Matrix | AT-PUB-09 | PR-PUB-11 | ✅ |
| Product Publication Architecture | AT-PUB-10 | PR-PUB-12 | ✅ |
| Product Publication Docs Sync | AT-PUB-11 | PR-PUB-13 | ✅ |

```
npm run test:kl-product-publication
→ AT-PUB-00 + AT-PUB-01 + AT-PUB-02 + AT-PUB-03 + AT-PUB-04 + AT-PUB-05 + AT-PUB-06 + AT-PUB-07 + AT-PUB-08 + AT-PUB-09 + AT-PUB-10 + AT-PUB-11

npm run test:kl
→ … + AT-PUB-00 + AT-PUB-01 + AT-PUB-02 + AT-PUB-03 + AT-PUB-04 + AT-PUB-05 + AT-PUB-06 + AT-PUB-07 + AT-PUB-08 + AT-PUB-09 + AT-PUB-10 + AT-PUB-11
```

---

*Mentor Concursos — Product Publication · Sprint Acceptance · PR-PUB-13*
