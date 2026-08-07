# PR-PUB-08 — Monitoring Surface Runtime

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-02 / PRODUCT-IMPLEMENTATION-02 |
| **PR** | PR-PUB-08 |
| **Sprint** | Sprint 6 — History, Versioning & Monitoring |
| **Tipo** | Runtime de superfície pública de monitoramento (somente leitura) |
| **Status** | Implementado |
| **Runtime** | `monitoring-surface-runtime` |
| **Depende de** | PR-PUB-05 (Monitoring Runtime) · PR-PUB-06 (Publication) · PR-PUB-07 |
| **Próximo** | PR-PUB-09 ✅ — Knowledge Services Product Extension (`product-publication-services-extension`) |
| **Arquitetura** | [`../../knowledge_layer/product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md`](../../knowledge_layer/product_publication/PRODUCT_PUBLICATION_ARCHITECTURE.md) (PUB-01) |
| **Testes** | AT-PUB-00 · AT-PUB-01 · AT-PUB-02 · AT-PUB-03 · AT-PUB-04 · AT-PUB-05 · AT-PUB-06 |

---

## Objetivo

Expor uma superfície pública de consulta do estado dos Jobs e Publicações.

Esta PR **NÃO** implementa novo pipeline.  
Reutiliza o Monitoring Runtime existente.  
Nunca altera estados.  
Nunca executa processamento.  
Nunca publica.  
É exclusivamente uma camada de leitura.

---

## Escopo

1. Fluxo: `resolveMonitoring() → resolveJob() → resolvePublication() → buildMonitoringView() → MonitoringSurfaceView`
2. `MonitoringSurfaceService` wired (`resolveMonitoring` · `resolveJob` · `resolvePublication` · `listActiveJobs` · `listPublishedItems` · `buildMonitoringView`)
3. Ports: `MonitoringSurfacePort` · `MonitoringSurfaceReadPort` · `MonitoringSurfaceRepositoryPort`
4. DTOs: `MonitoringSurfaceView` · `MonitoringSurfaceItem` · `MonitoringJobView` · `MonitoringPublicationView` · `MonitoringSummary`
5. Integração KS somente leitura via `AcquisitionMonitoringPort` → `KS.acquisition.resolveJob`
6. Runtime metadata `monitoring-surface-runtime` · `monitoringSurface: true`
7. AT-PUB-06 + atualização AT-PUB-00…05 · suites `test:kl-product-publication` / `test:kl`
8. Docs: este arquivo · Acceptance · Conformity Matrix · Epic · README

## Fora de escopo / O que NÃO muda

- Upload físico / Storage / Supabase Storage / migrations
- OCR / processamento / Validation / Normalization / Extraction
- UI / React
- Foundation · Search · Intelligence · Consumer Integration · Learning Engine
- Knowledge Acquisition Runtime (permanece `acquisition-runtime-complete`, intocado)
- Publication canônica (`kl.publication`)
- Novo pipeline / alteração de estados de Job ou Publication
- Acesso direto a `createAcquisitionRuntime` / `acquisition/**`
- Barrel público `@/knowledge_layer` **não** exporta Product Publication Runtime
- ProductPublicationService (permanece `NOT_WIRED`)

---

## Lifecycle

```
resolveMonitoring()
    ↓
resolveJob()
    ↓
resolvePublication()
    ↓
buildMonitoringView()
    ↓
MonitoringSurfaceView
```

- `resolveMonitoring` orquestra a consulta completa do escopo
- `resolveJob` observa projeção local + `KS.acquisition.resolveJob` (nunca muta)
- `resolvePublication` lê publicação de produto (nunca publica)
- `buildMonitoringView` agrega Jobs + Publicações + Summary

---

## O que foi entregue

| Item | Artefato |
|------|----------|
| Lifecycle | `monitoring-surface.service.ts` · `monitoring-surface-lifecycle.ts` |
| Ports | `monitoring-surface.port` · `monitoring-surface-read` · `monitoring-surface-repository` · records |
| Repository facade | `internal/monitoring-surface-repository.ts` (Read only sobre Monitoring + Publication) |
| KS thin read | `AcquisitionMonitoringPort` → `resolveJob` |
| DTOs | `MonitoringSurfaceView` · `MonitoringSurfaceItem` · `MonitoringJobView` · `MonitoringPublicationView` · `MonitoringSummary` |
| Runtime meta | `status: monitoring-surface-runtime` · `monitoringSurface: true` · `library/import/monitoring/publication/history: true` · `upload/processing: false` |
| Factory | Wire MonitoringSurface sobre stores Monitoring + Publication |
| Testes | AT-PUB-00…06 · `test:kl-product-publication` |
| Docs | Este arquivo · Acceptance · Matrix · Epic · README |

---

## Services

### MonitoringSurfaceService

| Método | Papel |
|--------|-------|
| `resolveMonitoring` | Orquestra consulta completa do escopo |
| `resolveJob` | Resolve Job observado (projeção + KS.resolveJob) |
| `resolvePublication` | Resolve publicação de produto observada |
| `listActiveJobs` | Lista Jobs ativos (não failed / não completed) |
| `listPublishedItems` | Lista itens com status `published` |
| `buildMonitoringView` | Agrega Jobs + Publicações em `MonitoringSurfaceView` |

---

## Integração com Knowledge Services

```
Product Publication MonitoringSurfaceService
  → AcquisitionMonitoringPort (Pick resolveJob)
  → createAcquisitionMonitoringAdapter
  → createKnowledgeServices().acquisition.resolveJob
  → Acquisition Job (leitura; nunca muta)
```

- Consumo exclusivo: API pública `resolveJob`
- Sem `createAcquisitionRuntime`
- Sem Search / Intelligence
- Sem mutação de Job / Projection / Publication
- Publicações lidas localmente (`PublicationReadPort`)
- Projeções lidas localmente (`MonitoringReadPort`)

---

## Ports

| Port | Papel |
|------|-------|
| `MonitoringSurfacePort` | API pública de consulta |
| `MonitoringSurfaceReadPort` | Leitura estrutural de Jobs / Publicações observados |
| `MonitoringSurfaceRepositoryPort` | Read only (= ReadPort; sem WritePort) |

Sem SQL. Sem Storage. Sem WritePort.

---

## DTOs

| DTO | Papel |
|-----|-------|
| `MonitoringSurfaceView` | View agregada pública da superfície |
| `MonitoringSurfaceItem` | Item agregado (job \| publication) |
| `MonitoringJobView` | Job observado (somente leitura) |
| `MonitoringPublicationView` | Publicação observada (somente leitura) |
| `MonitoringSummary` | Sumário operacional compacto |

---

## Runtime Metadata

```ts
PRODUCT_PUBLICATION_RUNTIME_META = {
  status: 'monitoring-surface-runtime',
  phase: 'PR-PUB-08',
  library: true,
  import: true,
  monitoring: true,
  publication: true,
  history: true,
  monitoringSurface: true,
  upload: false,
  processing: false,
  wired: true,
  // Foundation / Search / Intelligence / CI / Acquisition: *-complete
}
```

---

## Critérios de aceite

- [x] Monitoring Surface apenas consulta
- [x] Nunca altera runtime / estados
- [x] Nunca publica
- [x] Nunca processa
- [x] Nunca altera Acquisition
- [x] Sem Storage · sem Upload · sem UI
- [x] Ausência de Search / Intelligence
- [x] Integração KS somente leitura (`resolveJob`)
- [x] AT-PUB-00…06 verdes
- [x] Suites `test:kl-product-publication` e `test:kl` incluem AT-PUB-06

---

## Testes

| ID | Nome | Resultado |
|----|------|-----------|
| AT-PUB-00 | Product Publication Boundary | `test:kl-product-publication-boundary` |
| AT-PUB-01 | Library Conceptual Runtime | `test:kl-product-publication-library` |
| AT-PUB-02 | Import Orchestration Runtime | `test:kl-product-publication-import` |
| AT-PUB-03 | Job Queue & Visual Pipeline | `test:kl-product-publication-monitoring` |
| AT-PUB-04 | Product Publication Runtime | `test:kl-product-publication-publication` |
| AT-PUB-05 | History & Versioning Surface | `test:kl-product-publication-history` |
| AT-PUB-06 | Monitoring Surface Runtime | `test:kl-product-publication-monitoring-surface` |

```
npm run test:kl-product-publication
→ AT-PUB-00 + AT-PUB-01 + AT-PUB-02 + AT-PUB-03 + AT-PUB-04 + AT-PUB-05 + AT-PUB-06

npm run test:kl
→ … + AT-PUB-00 + AT-PUB-01 + AT-PUB-02 + AT-PUB-03 + AT-PUB-04 + AT-PUB-05 + AT-PUB-06
```

---

## Conformidade AV-PUB-01

| Critério | Status |
|----------|--------|
| Monitoring observa — não é dono de verdade de Job (PUB-10 / AP-PUB-14) | ✅ |
| Somente leitura; sem mutação de estados | ✅ |
| Product → KS → Acquisition (leitura) | ✅ |
| Sem bypass Acquisition / Search / Intelligence | ✅ |
| Permanentes + Acquisition intocados | ✅ |
| Sem upload / Storage / OCR / processing / UI / migrations | ✅ |
| Roadmap PR-PUB-09 (condicional) liberado | ✅ |

---

## Readiness para PR-PUB-09

Monitoring Surface + AT-PUB-00…06 verdes autorizaram **PR-PUB-09 — Knowledge Services Product Extension** ✅ (`product-publication-services-extension` · AT-PUB-07).
