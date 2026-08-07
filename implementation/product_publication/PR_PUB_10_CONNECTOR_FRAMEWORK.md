# PR-PUB-10 — Connector Framework

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-IMPLEMENTATION-02 |
| **PR** | PR-PUB-10 |
| **Status** | `connector-framework-runtime` |
| **Pré-requisito** | PR-PUB-09 (`product-publication-services-extension`) |
| **Próximo** | PR-PUB-11 — Format & OCR Channel Matrix |
| **Não altera** | Foundation · Search · Intelligence · Consumer Integration · Learning Engine · Acquisition Runtime |

---

## Objetivo

Materializar a infraestrutura estrutural de conectores do Product Publication.

Framework apenas registra conectores e seus contratos.

- Nenhum conector realiza comunicação externa
- Nenhum conector importa arquivos
- Nenhum conector autentica usuários
- Todos os conectores permanecem `disabled` nesta PR

---

## Fluxo

```
registerConnector()
        ↓
resolveConnector()
        ↓
listConnectors()
        ↓
buildConnectorView()
        ↓
ConnectorView
```

---

## Escopo / Fora de escopo

### Em escopo

- `ConnectorService` (registro / resolução / enumeração / view)
- Ports: `ConnectorRepositoryPort` · `ConnectorReadPort` · `ConnectorWritePort` · `ConnectorProviderPort`
- DTOs estruturais
- Catálogo builtin disabled
- Wiring em `createProductPublicationRuntime` + thin `kl.productPublication.connectors`
- AT-PUB-08 + docs

### Fora de escopo

- Google Drive / OneDrive / Dropbox / SharePoint / Gmail / Outlook reais
- Upload · Storage · OCR · processamento · Search · Intelligence · UI
- Migrations · autenticação · sync · I/O externo
- Alterações em Foundation / Search / Intelligence / CI / LE / Acquisition

---

## Services

### ConnectorService

| Método | Papel |
|--------|-------|
| `registerConnector` | Registra/atualiza descritor; força `enabled: false` / `status: disabled` |
| `resolveConnector` | Resolve conector por id |
| `listConnectors` | Enumera catálogo registrado |
| `isConnectorEnabled` | Consulta flag (sempre false por padrão nesta PR) |
| `buildConnectorView` | Constrói `ConnectorView` |

Knowledge Services: thin / somente leitura operacional no sentido de não chamar Search, Intelligence, Acquisition Runtime nem APIs externas.

---

## Ports

| Port | Nota |
|------|------|
| `ConnectorServicePort` | API do framework |
| `ConnectorReadPort` | Leitura estrutural |
| `ConnectorWritePort` | Escrita estrutural (registro) |
| `ConnectorRepositoryPort` | Read + Write (in-memory) |
| `ConnectorProviderPort` | Catálogo estrutural builtin |

Sem SQL. Sem Storage.

---

## DTOs

| DTO | Papel |
|-----|-------|
| `ConnectorDescriptor` | Contrato de registro |
| `ConnectorView` | View pública |
| `ConnectorCapability` | Capacidades estruturais (intenção) |
| `ConnectorStatus` | `disabled` \| `enabled` \| `unavailable` |
| `ConnectorSummary` | Sumário do catálogo |
| `ConnectorMetadata` | Flags de fase (`connector-framework-runtime`) |

---

## Conectores registrados

Todos estruturais. Todos disabled por padrão:

| Id | Canal hint |
|----|------------|
| `google_drive` | connector |
| `onedrive` | connector |
| `dropbox` | connector |
| `sharepoint` | connector |
| `gmail` | connector |
| `outlook` | connector |
| `manual` | manual |
| `drag_drop` | drag_drop |
| `batch` | batch |

---

## Runtime Metadata

```
status: connector-framework-runtime
phase: PR-PUB-10
connectorFramework: true
library: true
import: true
monitoring: true
publication: true
history: true
monitoringSurface: true
knowledgeServices: true
upload: false
processing: false
```

`KNOWLEDGE_LAYER_RUNTIME.productPublicationExtension = 'PR-PUB-10'`

---

## Testes

| ID | Script | Arquivo |
|----|--------|---------|
| AT-PUB-08 | `test:kl-product-publication-connector` | `kl-product-publication-connector.test.ts` |

Suite: `npm run test:kl-product-publication` · `npm run test:kl`

Valida: registro · resolução · enumeração · disabled por padrão · sem comunicação externa · sem upload · sem processamento · sem autenticação · ausência de Search / Intelligence.

AT-PUB-00…07 atualizados para meta `connector-framework-runtime` / `PR-PUB-10`.

---

## Critérios

- Framework apenas registra conectores
- Nenhuma integração externa
- Nenhuma autenticação
- Nenhum upload
- Nenhum processamento
- Sem Storage
- Sem UI
- Todos os conectores permanecem `disabled`

---

## Conformidade AV-PUB-01

| Critério | Status |
|----------|--------|
| Connectors como canais futuros (PUB-01 §8) | ✅ estrutural |
| Connector ↛ Index/Embedding (AP-PUB-08) | ✅ sem Search/INT |
| G-PUB-04 — canal via KS / Acquisition Boundary | ✅ sem bypass; sem I/O |
| Porta única `@/knowledge_layer` | ✅ `kl.productPublication.connectors` |
| Permanentes + Acquisition intocados | ✅ |
| Sem upload / Storage / OCR / processing / UI | ✅ |

---

## Readiness para PR-PUB-11

Connector Framework + AT-PUB-00…08 verdes autorizam **PR-PUB-11 — Format & OCR Channel Matrix** — sem reabrir Foundation / Search / Intelligence / CI / Acquisition / Library / Import / Monitoring / Publication / History / Monitoring Surface / KS extension / Connector Framework; upload real e OCR engine permanecem fora.

**Estado:** PR-PUB-11 implementado (`format-channel-runtime` · AT-PUB-09).
