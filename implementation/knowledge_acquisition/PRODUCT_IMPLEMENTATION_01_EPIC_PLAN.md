# PRODUCT-IMPLEMENTATION-01 — Epic Plan (Knowledge Acquisition Platform)

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-IMPLEMENTATION-01 |
| **Nome** | Knowledge Acquisition Platform |
| **Status** | Sprint 2 — Acquisition Runtime · PR-KA-09 `acquisition-runtime-complete` · AT-KA-00…08 · AV-KA-01 **PASS WITH OBSERVATIONS** · próximo AV-KA-02 |
| **Pré-requisitos** | Foundation Runtime · Search Runtime · Knowledge Intelligence · Consumer Integration · Learning Engine (permanentes) |
| **Arquitetura** | [`../../knowledge_layer/acquisition/KA-01_KNOWLEDGE_ACQUISITION_ARCHITECTURE.md`](../../knowledge_layer/acquisition/KA-01_KNOWLEDGE_ACQUISITION_ARCHITECTURE.md) (KA-01) |
| **Gate de desenho** | [`AV_KA_01_ARCHITECTURE_GATE.md`](./AV_KA_01_ARCHITECTURE_GATE.md) |
| **Aceite Sprint KA** | [`SPRINT_KA_ACCEPTANCE.md`](./SPRINT_KA_ACCEPTANCE.md) |
| **Conformity Matrix** | [`SPRINT_KA_CONFORMITY_MATRIX.md`](./SPRINT_KA_CONFORMITY_MATRIX.md) |
| **Preparação AV-KA-02** | [`AV_KA_02_PREPARATION.md`](./AV_KA_02_PREPARATION.md) |
| **PR-KA-09** | [`PR_KA_09_FINAL_CLEANUP.md`](./PR_KA_09_FINAL_CLEANUP.md) |
| **Não altera** | Foundation Runtime · Search Runtime · Knowledge Intelligence · Learning Engine · Consumer Integration · Knowledge Services · schemas canônicos sem Architecture Review |

---

## 1. Objetivo

Construir a camada de **aquisição de conhecimento** do Mentor Concursos: uma plataforma capaz de alimentar a Knowledge Layer com conhecimento de alta qualidade — versionado, pesquisável, relacionável e reutilizável pelo Learning Engine — reutilizando integralmente a arquitetura permanente já aprovada.

### Princípio

```
Toda aquisição gera Knowledge.
Nunca arquivos isolados.
Nunca IA lendo PDFs/Assets diretamente.
```

### Cadeia obrigatória

```
Source → Document → Version → Chunk → Knowledge Layer
  → Search Runtime → Knowledge Intelligence → Learning Engine
```

### Em escopo (épico completo)

- Arquitetura de aquisição (Sprint 1)
- Acquisition Runtime (canais, admission, Jobs de entrada)
- Processing Runtime (normalize/extract/version/chunk alinhados a KL-04.1)
- Publication Runtime de produto (alinhado a KL-04.4; separado de Acquire)
- Knowledge Connections sobre publicado
- Validação de consumo pelo Learning Engine via KS (sem redesign LE)

### Fora de escopo (épico)

- Redesign dos runtimes permanentes
- Segunda porta pública de consumo
- Mentor/LE lendo Assets
- Algoritmos finais de OCR/ranking como meta do épico
- Substituição de KL-04.1 / KL-04.4

---

## 2. Premissas herdadas

1. Foundation / Search / Intelligence / Consumer Integration / LE são **infraestrutura permanente**.
2. KL-04.1 permanece orquestração canônica de ingestão.
3. KL-04.4 permanece capability de disponibilidade.
4. Knowledge Services permanece única porta **pública de consumo**.
5. CI-01 permanece contrato de consumers.
6. Ownership KL-02A.3 permanece válido.
7. Acquisition **nunca** faz Search / Recommendation / Interpretation / Learning / Consumers / Mentor AI.
8. Dependency Direction: Acquisition → KL → Search → Intelligence → LE (nunca o contrário para verdade).

---

## 3. Dependency Direction (obrigatória)

```
Acquisition Platform
        ↓
Knowledge Layer
        ↓
Search Runtime
        ↓
Knowledge Intelligence
        ↓
Learning Engine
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
| 1 | Knowledge Acquisition Architecture | KA-01 + AV-KA-01 | AV-KA-01 |
| 2 | Acquisition Runtime | Canais + Admission + Acquisition Job | AV-KA-02 (futuro) |
| 3 | Processing Runtime | Normalize / Extract / Version / Chunk | AV-KA-03 (futuro) |
| 4 | Publication Runtime | Disponibilidade de produto sob KL-04.4 | AV-KA-04 (futuro) |
| 5 | Knowledge Connections | Relações / organização sobre publicado | AV-KA-05 (futuro) |
| 6 | Learning Engine Consumption | Validação de consumo pedagógico via KS | AV-KA-06 (futuro) |

```
KA-01 Architecture
  → AV-KA-01 Architecture Gate
  → Sprint 2 Acquisition Runtime
  → Sprint 3 Processing Runtime
  → Sprint 4 Publication Runtime
  → Sprint 5 Knowledge Connections
  → Sprint 6 Learning Engine Consumption
```

---

## 5. Sprint 1 — Knowledge Acquisition Architecture (atual)

| Item | Status |
|------|--------|
| Fontes de conhecimento | Definidas em KA-01 §4 |
| Tipos de aquisição | Definidos em KA-01 §5 |
| Pipeline canônico | Definido em KA-01 §6 |
| Ownership | Definido em KA-01 §7 |
| Responsabilidades / proibições | KA-01 §8 |
| Dependency Direction | KA-01 §9 |
| Integrações futuras | KA-01 §10 |
| Versionamento | KA-01 §11 |
| Publicação | KA-01 §12 |
| Capability Matrix | KA-01 §13 |
| Anti-padrões / invariantes | KA-01 §15–16 |
| Código / migrations / upload | **Proibido** nesta sprint |

**Done quando:** AV-KA-01 ratificado e Sprint 2 autorizada em desenho.

---

## 6. Sprint 2 — Acquisition Runtime

### Objetivo

Materializar o Acquisition Boundary e os canais iniciais de entrada **sem** publicar atalhos e **sem** redesenhar Foundation.

### Em escopo (alvo)

- Admission de Source (Official / Personal / Imported)
- Validação de formato (PDF como primário; matriz de tipos)
- Acquisition Job lifecycle
- Upload Manual + Drag & Drop (canal)
- Biblioteca do usuário como UX sobre Knowledge (não Assets)
- Base para Importação em lote

### Fora de escopo

- OCR/chunking completo (Sprint 3)
- Publication de produto (Sprint 4)
- Connectors reais
- Search / Intelligence / LE redesign

### Critérios de aceite (arquiteturais)

1. Toda entrada cria trilha Source/Asset/Job.
2. Nenhum Asset exposto a consumers/IA.
3. Nenhum Publish implícito em Acquire.
4. Zero alteração de contratos Search/Intelligence/LE/CI.

---

## 7. Sprint 3 — Processing Runtime

### Objetivo

Executar Normalize → Extract → Version → Chunk até Freeze/cutover, aderente a KL-04.1 / KL-04.2.

### Em escopo (alvo)

- Processing Job (= Ingestion Job)
- Normalize / Extract para formatos admitidos
- Materialização de Version + Chunks
- Freeze + cutover conforme política
- Reprocessamento append-only

### Fora de escopo

- Autorização de consumo (Sprint 4)
- Recommendation / Interpret
- Redesign de Chunk Domain

### Critérios de aceite (arquiteturais)

1. Version `ready` imutável.
2. Chunks ⊂ exatamente uma Version.
3. Intermediários não consumíveis.
4. Mapeamento 1:1 com etapas KL-04.1 relevantes.

---

## 8. Sprint 4 — Publication Runtime

### Objetivo

Expor runtime/produto de Publication **separado** de Acquisition, aderente a KL-04.4.

### Em escopo (alvo)

- Authorization / denial de disponibilidade
- Somente validado + frozen
- Handoff elegível a Search Runtime
- Retirada (deprecate/supersede) alinhada a Storage/Admin

### Fora de escopo

- Mutar canônico
- Index ownership (permanece Search)
- Consumers bypass KS

### Critérios de aceite (arquiteturais)

1. Acquire ≠ Publish.
2. Search só vê publicado.
3. Falhas de derivados tratadas conforme KL-04.4 (sem inventar regra nova conflitante).

---

## 9. Sprint 5 — Knowledge Connections

### Objetivo

Conectar conhecimento publicado (Subjects/Topics/Relations/Collections conforme ownership Organization/Intelligence) **sem** redesenhar Intelligence Runtime.

### Em escopo (alvo)

- Ligações sobre Knowledge publicado
- Preparação para recuperabilidade relacionável
- Políticas anti-consumo pré-Publish

### Fora de escopo

- Novo Intelligence Runtime
- Mastery / pedagogia no grafo
- Connector sync completo (pode iniciar desenho)

---

## 10. Sprint 6 — Learning Engine Consumption

### Objetivo

Validar que Knowledge adquirido flui ao Learning Engine **somente** via Knowledge Services / CI-01 — sem LE ler Assets e sem redesign pedagógico.

### Em escopo (alvo)

- Cenários de consumo pós-aquisição (Session / Coach / etc. via LE)
- Garantia de Citations / Outcomes sobre Versions publicadas
- Regressão CI / LE / KS

### Fora de escopo

- Novas capabilities pedagógicas nucleares
- Mentor lendo PDF
- Reabertura CI-01

---

## 11. PR Breakdown (orientação — pós AV-KA-01)

Breakdown detalhado de PRs de implementação será emitido no início da Sprint 2. Orientação canônica:

| Ordem | Pacote | Sprint | Depende de | Status |
|------:|--------|-------:|------------|--------|
| 0 | AV-KA-01 Architecture Gate | 1 | KA-01 | ✅ |
| 1 | PR-KA-01 Acquisition Boundary | 2 | AV-KA-01 | ✅ |
| 2 | PR-KA-02 Acquisition Job Runtime & Intake Channels | 2 | PR-KA-01 | ✅ |
| 3 | PR-KA-03 Validation Runtime | 2 | PR-KA-02 | ✅ |
| 4 | PR-KA-04 Normalization Runtime | 2 | PR-KA-03 | ✅ |
| 5 | PR-KA-05 Extraction Runtime | 2 | PR-KA-04 | ✅ |
| 6 | PR-KA-06 Publication Preparation Runtime | 2 | PR-KA-05 | ✅ |
| 7 | PR-KA-07 Knowledge Services Extension | 2 | PR-KA-06 | ✅ |
| 8 | PR-KA-08 Architecture Tests & Cleanup (AT-KA-07) | 2 | PR-KA-07 | ✅ `acquisition-architecture-tests-cleanup` |
| 9 | PR-KA-09 Final Cleanup & Docs Sync (AT-KA-08) | 2 | PR-KA-08 | ✅ `acquisition-runtime-complete` |
| 10 | AV-KA-02 Final Runtime Validation | 2 | PR-KA-09 | Pronto para execução |
| 11 | Publication Runtime (produto) | 4 | Sprint 2 done | Planejado |
| 12 | Knowledge Connections | 5 | Sprint 4 | Planejado |
| 13 | LE consumption validation + regressão | 6 | Sprint 5 | Planejado |
| 14 | Gates AV-KA-03…06 conforme fechamento de cada sprint | 3–6 | Done da sprint | Planejado |

Nenhum PR de Sprint 2+ pode começar antes da ratificação de AV-KA-01.

---

## 12. Riscos e observações rastreadas

| ID | Risco / observação | Tratamento |
|----|--------------------|------------|
| P2-KA-INTAKE | Evolução de porta pública de intake em KS | GOV-01; não bloquear Sprint 2 se intake for interno/Acquisition |
| P2-KA-DEDUP | Política fina de deduplicação de Document | Detalhar em Sprint 2/3 sem overwrite de `ready` |
| P2-KA-VIDEO | Vídeo/Office como first-class | Capability Matrix; adapters em sprints posteriores |
| P2-KA-CONN | Conectores oficiais | Canal futuro; fora do núcleo Sprint 2 |
| P2-KA-LIB | Biblioteca UX vs Collection/Workspace | Sprint 2 deve mapear UX → Knowledge, não Assets |
| DOC-KA-01 | README KL deve apontar PRODUCT-IMPLEMENTATION-01 | Atualização documental Sprint 1 |

---

## 13. Definition of Done do épico

O épico PRODUCT-IMPLEMENTATION-01 encerra quando:

1. Aquisição por canais nucleares produz Knowledge na cadeia canônica.
2. Publication permanece separada e só libera validado.
3. Search / Intelligence consomem apenas publicado.
4. Learning Engine consome via KS sem Assets.
5. Runtimes permanentes permanecem intactos.
6. Gates de sprint (AV-KA-*) ratificados sem P0 abertos.

---

## 14. Síntese

PRODUCT-IMPLEMENTATION-01 transforma a entrada de material em **plataforma de aquisição de Knowledge**, em seis sprints, sem reabrir a infraestrutura permanente. Sprint 1 fecha o desenho (KA-01); Sprints 2–6 materializam Acquisition → Processing → Publication → Connections → consumo LE.
