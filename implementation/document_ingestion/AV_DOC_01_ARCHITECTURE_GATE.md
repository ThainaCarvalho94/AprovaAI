# AV-DOC-01 — Architecture Gate DOC-01 (Physical Upload Design)

| Campo | Valor |
|-------|-------|
| **Epic** | DOC-01 / Real Document Ingestion |
| **Gate** | AV-DOC-01 / Architecture Gate DOC-01 |
| **Sprint** | Sprint 1 — Physical Upload Architecture |
| **Tipo** | Architecture Review Board — validação do **desenho** |
| **Documento auditado** | [`DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md`](./DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md) (DOC-01 / PR-DOC-01) |
| **Epic Plan** | [`DOCUMENT_INGESTION_EPIC_PLAN.md`](./DOCUMENT_INGESTION_EPIC_PLAN.md) |
| **Pré-requisitos** | Foundation Runtime · Search Runtime · Knowledge Intelligence · Consumer Integration · Learning Engine · Acquisition Runtime (`acquisition-runtime-complete`) · Product Publication Runtime (`product-publication-runtime-complete`) · Product Flow (`product-flow-complete`) |
| **Antes de** | Sprint 2 — Upload Service Boundary (PR-DOC-02) |
| **Fecha** | Fase de desenho do Physical Upload |
| **Não fecha** | Upload Service · buckets · OCR · embeddings · LLM · UI · AV-DOC-02…03 |
| **Autoriza (se PASS)** | Início da Sprint 2 / PR-DOC-02 sob DOC-01 (sem migrations nesta gate) |
| **Data** | 2026-08-07 |
| **Veredito** | **PASS WITH OBSERVATIONS** (proposta ARB · 2026-08-07) |
| **Autorização** | **PR-DOC-02 — Upload Service Boundary** liberado em desenho (condicionado à ratificação) |

Este gate **não implementa código**, **não cria buckets**, **não cria migrations**, **não cria tabelas**, **não cria upload**, **não cria OCR**, **não cria embeddings**, **não cria LLM**, **não cria UI**, **não cria novos runtimes**, **não cria novos bounded contexts**, **não redesenha** Foundation Runtime, Search Runtime, Knowledge Intelligence, Learning Engine, Consumer Integration, Acquisition Runtime, Product Publication Runtime nem Product Flow.

---

## 1. Mandato

Auditar se DOC-01 / PR-DOC-01 é **suficiente e seguro** para iniciar a construção do upload físico:

1. Conformidade com KL-01…KL-04.4, KL-SR-01, KL-INT-01, CI-01, KA-01, PUB-01, USER-01, LE, GOV-01  
2. Preservação integral de **todos** os runtimes permanentes e de produto já completos  
3. Upload físico fora do Knowledge Layer  
4. Handoff exclusivo via `file_ref` opaco  
5. Fluxo Frontend → Upload Service → Storage → file_ref → KS → … → Consumers sem bypass  
6. Ownership Upload/Storage vs Knowledge sem redistribuir canônico  
7. Storage Architecture (Supabase): buckets, path, versionamento, hash, metadata, ACL, signed URLs  
8. Upload Lifecycle `selected`…`available` como projeção  
9. Políticas: tamanho, tipos, retry, cancel, falhas, duplicidade, checksum  
10. Dependency Direction obrigatória + proibições  
11. Non-goals (OCR/embeddings/LLM/parsing/chunking/Search/IA/UI completa)  
12. Capability Matrix + Epic Plan executável (PR-DOC-01…06)  
13. Anti-padrões AP-DOC-* e invariantes DOC-*  
14. Nenhum runtime novo / nenhum Bounded Context novo  
15. Acquire ≠ Publish preservado  
16. Porta pública Knowledge exclusivamente `@/knowledge_layer`  

---

## 2. Escopo auditado

| Artefato | Papel |
|----------|-------|
| DOC-01 Physical Upload Architecture | Desenho completo |
| DOCUMENT_INGESTION_EPIC_PLAN | Sequência de sprints + roadmap PR-DOC-* |
| PUB-01 / Product Publication Runtime | Import orchestration — preservada |
| KA-01 / Acquisition Runtime | `file_ref` validation — preservada |
| USER-01 / Product Flow | Pipeline real — preservado |
| KL-04.1 / KL-04.4 | Pipeline e Publication — canônicos |
| KL-SR-01 / KL-INT-01 / CI-01 / LE | Runtimes permanentes — preservados |

### Fora do mandato deste Gate

- Código / adapters / UI / upload real  
- Provisionamento de buckets / migrations / DDL  
- OCR / parsers / workers / embeddings / LLM  
- AV-DOC-02…03 (gates de implementação)  
- Alteração de flags `upload`/`storage` no meta KL  

---

## 3. Checklist G1–G20

| # | Critério | Evidência DOC-01 / Epic | Resultado |
|---|----------|-------------------------|-----------|
| G1 | Upload físico fora do Knowledge Layer | §0 · §1.1 · DOC-01 · G-DOC-01 | ✅ |
| G2 | Handoff exclusivo `file_ref` | §2.3 · DOC-01 · DOC-09 | ✅ |
| G3 | Fluxo Frontend→…→Consumers completo | §2.1–2.2 | ✅ |
| G4 | Ownership Upload/Storage/Knowledge sem redistribuir canônico | §3 | ✅ |
| G5 | Storage: buckets / path / version / hash / metadata / ACL / signed URLs | §5 | ✅ |
| G6 | Upload Lifecycle `selected`…`available` | §4.1 | ✅ |
| G7 | Lifecycle é projeção (não substitui Import/Acquisition/Foundation) | §4.2 · DOC-08 | ✅ |
| G8 | Políticas tamanho/tipos/retry/cancel/falhas/duplicidade/checksum | §6 | ✅ |
| G9 | Upload Service boundary claro | §7 | ✅ |
| G10 | Dependency Direction intake | §8.1 | ✅ |
| G11 | Direções proibidas / sem bypass | §8.3 · AP-DOC-* | ✅ |
| G12 | Storage ↛ Knowledge e Knowledge ↛ Storage | §3.1 · DOC-02/03 | ✅ |
| G13 | Acquire ≠ Publish | §1.3 · DOC-05 | ✅ |
| G14 | Zero alteração de runtimes congelados no desenho | Header · DOC-06 · AP-DOC-06 | ✅ |
| G15 | Zero novo runtime / Bounded Context | Header · DOC-07 · AP-DOC-05 | ✅ |
| G16 | Porta pública exclusivamente `@/knowledge_layer` | Header · DOC-04 | ✅ |
| G17 | Non-goals Sprint 1 (sem código/OCR/LLM/UI/embeddings) | §11 | ✅ |
| G18 | Invariantes DOC-* + anti-padrões AP-DOC-* | §8.4 · §9 | ✅ |
| G19 | Capability Matrix + roadmap PR-DOC-02…06 | §10 · §16 · Epic Plan | ✅ |
| G20 | Acceptance Criteria + Architecture Checklist | §13–14 | ✅ |

**Score checklist:** 20 / 20.

---

## 3A. Resultado por seção (mandato ARB)

| # | Seção | Resultado | Evidência |
|---|-------|-----------|-----------|
| 1 | Boundary Upload vs Knowledge | **PASS** | DOC-01 §0–1 · §3 · §7 |
| 2 | Dependency Direction Frontend→…→Consumers | **PASS** | DOC-01 §2 · §8 · Epic §3 |
| 3 | `file_ref` handoff | **PASS** | §2.3 · ValidationNeed / AssetReference existentes |
| 4 | Storage Architecture (Supabase) | **PASS** | §5 — desenho completo sem provisionar |
| 5 | Upload Lifecycle + correlação | **PASS** | §4 — projeção explícita |
| 6 | Políticas operacionais | **PASS** | §6 · tipos alinhados a `SUPPORTED_FORMATS` |
| 7 | Runtime Preservation | **PASS** | Header · G14 · AP-DOC-06 |
| 8 | Non-goals Sprint 1 | **PASS** | §11 · pasta só arquitetura |
| 9 | Roadmap PR-DOC-02…06 | **PASS** | §16 · Epic Plan §6 |
| 10 | Checklist arquitetural completo | **PASS** | DOC-01 C1–C15 · Gate G1–G20 = 20/20 |

**Conformidade:** ✅ integral.  
**Readiness:** ✅ pronto para PR-DOC-02 (após ratificação).

---

## 4. Dimensões de avaliação

| Dimensão | Score | Nota |
|----------|------:|------|
| Boundary (Upload/Storage vs KL) | 10 | Separação clara; sem BC novo |
| Dependency Direction | 10 | Cadeia obrigatória + proibições explícitas |
| Pipeline Alignment | 10 | Mapeado a PUB/KA/USER/KL-04 sem redesign |
| Ownership | 9.5 | Canônico preservado; Upload Service bem delimitado |
| Runtime Preservation | 10 | Zero redesign de permanentes / Acquisition / PUB / Flow |
| Storage Design | 9.5 | Supabase completo em desenho; provisionamento = P2/PR |
| Lifecycle Model | 9.5 | Projeção explícita; sem verdade paralela canônica |
| Public Ports | 10 | KS só `@/knowledge_layer`; Upload fora do KL |
| Maintainability | 9.5 | Epic Plan 3 sprints · PR-DOC-01…06 · AP/G-DOC |
| Architecture Compliance | 10 | KL / KA / PUB / USER / CI / LE / GOV preservados |
| Technical Debt | 9.0 | Zero P0/P1 de desenho; P2 rastreados |
| **Média** | **9.7** | Critério: ≥ 8 e zero P0 de desenho |

---

## 5. Achados

### P0 (bloqueantes)

Nenhum.

### P1

Nenhum.

### P2 (rastreio)

| ID | Item | Destino |
|----|------|---------|
| P2-DOC-REF-FMT | Forma canônica exata do string `file_ref` (`supabase://…` vs UUID registry) | PR-DOC-04 — deve permanecer opaca ao KL |
| P2-DOC-DEDUP | Default dedup (A) vs opções B/C em UX de produto | PR-DOC-04/05 — sem mutar Version `ready` |
| P2-DOC-SIZE-VIDEO | Limite de vídeo (500 MiB) vs quotas Supabase/plano | PR-DOC-03 — ajustável por env |
| P2-DOC-META-FLAGS | Se/quando flags `upload`/`storage` no meta KL mudam (sem I/O no KL) | ARB + PR dedicada pós handoff — G-DOC-05 |
| P2-DOC-CORR | Correlação operacional `upload_id` ↔ Import ↔ Acquisition Job | PR-DOC-05 — projeção, sem verdade paralela |
| P2-DOC-UI | Superfície UI mínima vs UI completa | Épico UI futuro — non-goal DOC-01 |
| DOC-DOC-01 | README Knowledge Layer apontar épico DOC-01 / `implementation/document_ingestion/` | PR-DOC-06 ou sync documental |

---

## 6. Verificações de anti-padrões

| Anti-padrão | Presente no desenho? |
|-------------|----------------------|
| Upload bytes direto para Knowledge Layer | **Não** |
| `supabase.storage` dentro de `knowledge_layer/**` | **Não** |
| Storage resolvendo Document/Version | **Não** |
| Segunda porta pública de conhecimento | **Não** |
| Novo runtime / Bounded Context | **Não** |
| Alteração Foundation/Search/INT/CI/Acquisition/PUB/Flow/LE | **Não** |
| LE/Mentor lendo Asset/bytes | **Não** |
| Signed URL como `file_ref` | **Não** (proibido DOC-09) |
| Product executando Validate/Normalize/Extract | **Não** |
| Publish sem Preparation / KL-04.4 | **Não** |
| OCR / embeddings / LLM nesta sprint | **Não** |
| Código / buckets / UI na Sprint 1 | **Não** |
| Bypass Frontend → Acquisition internals | **Não** |

---

## 7. Critérios de veredito

| Veredito | Condição | Aplicação |
|----------|----------|-----------|
| **PASS** | G1–G20; sem observações materiais | — |
| **PASS WITH OBSERVATIONS** | G1–G20; apenas P2 | **Proposto / ratificável** |
| **FAIL** | Qualquer P0/P1 de desenho ou G falho | Bloqueia Sprint 2 |

### Condições para autorizar Sprint 2 / PR-DOC-02 — **satisfeitas**

1. ARB ratifica **PASS WITH OBSERVATIONS** ✅ (proposta 2026-08-07)  
2. Nenhum P0/P1 aberto ✅  
3. DOC-01 e Epic Plan permanecem a referência canônica ✅  
4. Nenhuma alteração de contrato dos runtimes congelados introduzida no desenho ✅  
5. Porta pública Knowledge permanece `@/knowledge_layer` ✅  
6. Todo upload termina em `file_ref` ✅  
7. Knowledge ↛ Storage e Storage ↛ Knowledge ✅  
8. Acquire ≠ Publish ✅  

---

## 8. Autorizações

| Autorizado | Não autorizado ainda |
|------------|----------------------|
| **PR-DOC-02 — Upload Service Boundary** (desenho → implementação sob DOC-01) | Buckets/migrations nesta gate |
| Detalhamento de PRs da Sprint 2 | AV-DOC-02…03 |
| Docs de implementação por PR | OCR / embeddings / LLM |
| Path convention + políticas em código Upload | UI completa |
| | Mudança de runtimes congelados |
| | `supabase.storage` dentro do KL |
| | Novo runtime / Bounded Context |

---

## 9. Conformidade com a Dependency Direction

### Cadeia obrigatória (DOC-01 §8.1)

```
Frontend → Upload Service → Storage → file_ref
  → Knowledge Services → Acquisition → Foundation
  → Search → Intelligence → Learning Engine → Consumers
```

### Cadeia de consumo (CI-01 — preservada)

```
Consumers → Learning Engine → Knowledge Services
  → Intelligence → Search → Foundation
```

### Avaliação

| Pergunta | Resposta |
|----------|----------|
| Há bypass Frontend → KS pedagógicos / Acquisition internals? | **Não** |
| Storage importa Knowledge? | **Não** |
| Knowledge importa Storage? | **Não** |
| Upload Service executa Validate/Publish/Search? | **Não** |
| LE lê bytes? | **Não** |
| Cadeia pós-`file_ref` reutiliza APIs públicas? | **Sim** |

---

## 10. Preservação de runtimes

| Runtime / composição | Alterado no desenho? |
|-----------------------|----------------------|
| Foundation Runtime | **Não** |
| Search Runtime | **Não** |
| Intelligence Runtime | **Não** |
| Consumer Integration | **Não** |
| Acquisition Runtime | **Não** |
| Product Publication Runtime | **Não** |
| Product Flow | **Não** |
| Learning Engine | **Não** |
| Knowledge Services contratos públicos | **Não** (apenas consumo futuro) |

---

## 11. Veredito final

```
╔══════════════════════════════════════════════════════════╗
║  AV-DOC-01 — PASS WITH OBSERVATIONS (proposta ARB)       ║
║  Score checklist: 20/20 · Média dimensional: 9.7         ║
║  P0: 0 · P1: 0 · P2: 7 (rastreio)                        ║
║  Autoriza: PR-DOC-02 — Upload Service Boundary           ║
╚══════════════════════════════════════════════════════════╝
```

### Observações materiais (não bloqueantes)

1. Forma literal de `file_ref` fica para PR-DOC-04 (deve permanecer opaca).  
2. Dedup UX e limites de vídeo são decisões operacionais de implementação.  
3. Flags meta KL `upload`/`storage` não mudam nesta gate (G-DOC-05).  
4. Sync README (DOC-DOC-01) no cleanup do épico.

---

## 12. Próximo passo

Após ratificação ARB:

1. Iniciar **PR-DOC-02 — Upload Service Boundary**  
2. Manter DOC-01 como referência canônica  
3. Não tocar `knowledge_layer/**` runtimes  
4. Preparar evidências para AV-DOC-02 ao fechar Storage + lifecycle `registered`

---

*Mentor Concursos — Document Ingestion · AV-DOC-01 Architecture Gate · PASS WITH OBSERVATIONS · 2026-08-07*
