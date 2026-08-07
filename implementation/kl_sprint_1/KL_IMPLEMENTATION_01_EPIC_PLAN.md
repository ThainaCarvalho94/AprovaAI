# KL-IMPLEMENTATION-01 — Knowledge Layer Runtime Foundation

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-01 |
| **Tipo** | Architecture Implementation Plan (somente planejamento) |
| **Sprint** | Sprint 1 — Runtime Foundation |
| **Status** | Sprint 1 tecnicamente encerrada (PR-KL-01…08) — pronta para AV-KL-01 Final |
| **Padrão de qualidade** | Epic LE-12 (freeze → slices → mid-gate → surface → cleanup → AV) |
| **Artefato visual** | Canvas `KL-IMPLEMENTATION-01-runtime-foundation-roadmap.canvas.tsx` (Cursor canvases) |

Este documento **não escreve código**, **não cria migrations**, **não altera contratos** KL-01…KL-06.  
Transforma a arquitetura aprovada em roadmap incremental auditável.

**Atualização PR-KL-01:** a cerca estrutural (`knowledge_layer/**` + ESLint + `test:kl-boundary`) está materializada. Ver [`knowledge_layer/README.md`](../../knowledge_layer/README.md).

**Atualização PR-KL-02:** persistência física `kl_core` + `kl_processing` materializada (migration + `test:kl-persistence`). Ver [`PR_KL_02_PHYSICAL_PERSISTENCE_CORE.md`](./PR_KL_02_PHYSICAL_PERSISTENCE_CORE.md).

**Atualização PR-KL-03:** Aggregates & Freeze Rules (Version ready imutável, current única, Chunk ownership) + `test:kl-freeze`. Ver [`PR_KL_03_AGGREGATES_FREEZE_RULES.md`](./PR_KL_03_AGGREGATES_FREEZE_RULES.md).

**Atualização PR-KL-04:** Ingestion Job Skeleton (máquina de estados + etapas estruturais + falha) + `test:kl-ingestion`. Ver [`PR_KL_04_INGESTION_JOB_SKELETON.md`](./PR_KL_04_INGESTION_JOB_SKELETON.md).

**Atualização PR-KL-05:** Publication Eligibility Stub (disponibilidade ortogonal a Freeze/Cutover; sem Publication Runtime/Record) + `test:kl-publication`. Ver [`PR_KL_05_PUBLICATION_ELIGIBILITY_STUB.md`](./PR_KL_05_PUBLICATION_ELIGIBILITY_STUB.md).

**Atualização AV-KL-01A:** Mid-Sprint Validation — **PASS WITH OBSERVATIONS**. Autorizou PR-KL-06.

**Atualização PR-KL-06:** Knowledge Services Scaffold (porta pública thin KL-07 / G-04) + `test:kl-services`. Ver [`PR_KL_06_KNOWLEDGE_SERVICES_SCAFFOLD.md`](./PR_KL_06_KNOWLEDGE_SERVICES_SCAFFOLD.md).

**Atualização PR-KL-07:** Architecture Tests Consolidation (AT-01…AT-09) + `test:kl` / `test:kl-architecture`. Ver [`PR_KL_07_ARCHITECTURAL_TESTS.md`](./PR_KL_07_ARCHITECTURAL_TESTS.md).

**Atualização PR-KL-08:** Final Cleanup & Docs Sync (AT-10) — Sprint 1 Foundation Runtime tecnicamente encerrada; pronta para AV-KL-01 Final. Ver [`PR_KL_08_FINAL_CLEANUP.md`](./PR_KL_08_FINAL_CLEANUP.md).

---

## 1. Contexto

A Epic LE-12 foi encerrada e aprovada (AV-02 Final). Estado da plataforma:

- Learning Engine = única camada pública do runtime pedagógico
- Session Lifecycle (PLA-02) consolidado
- Internal Ports implementados
- Mentor Slice consolidado
- Boundary Freeze LE-12 ativo

Inicia-se a implementação incremental do Knowledge Layer. A arquitetura documental (KL-01…KL-06) já foi aprovada; esta epic **não redesenha**.

### Fronteiras obrigatórias

| Regra | Direção |
|-------|---------|
| Learning Engine | Consome Knowledge Layer (futuro); não a implementa |
| Knowledge Layer | **Não conhece** Learning Engine |
| Mentor AI | Consome ambos (composição), após Services reais |
| Superfície pública KL | Somente Knowledge Services |
| IA / consumidores | Nunca acessam Asset/arquivo diretamente |

### Cadeia canônica

```
Source → Document → Version → Chunk → Derived Artifacts → Publication
  → Search → Retrieval → Context Assembly → Consumers
```

---

## 2. Suficiência documental

| Documento | Status | Suficiente para Sprint 1? |
|-----------|--------|---------------------------|
| KL-01 Arquitetura | Congelado | Sim |
| KL-02 / KL-02A Domain Catalog | Congelado / concluído | Sim |
| KL-02B Freeze Review | APPROVED WITH OBSERVATIONS | Sim |
| KL-02C Consistency Audit | Aprovado com recomendações | Sim |
| KL-03.* Persistência | Planta física pronta; sem DDL | Sim (DDL é trabalho de PR) |
| KL-04.* Pipeline / Chunk / Derivados / Publication | Contratos congelados | Sim (skeleton parcial) |
| KL-05.* / KL-05A Consumo | Aprovado; runtime deferido | Sim como contrato; runtime fora da Sprint 1 |
| KL-06.* Intelligence / LE / Consumer Context | Estabilizado | Sim como fronteira; runtime fora da Sprint 1 |
| KL-07 Services | Thin scaffold (PR-KL-06) | Sim — contrato completo deferido |
| KL-10 Gate final do épico | Pendente | Fora desta Sprint |

**Veredito:** documentos existentes são **suficientes** para iniciar a implementação. Nenhuma lacuna exige reabrir KL-01–KL-06.

---

## 3. Lacunas arquiteturais pré-primeira PR

| ID | Severidade | Lacuna | Resolução obrigatória | Fecha antes de | Status |
|----|------------|--------|----------------------|----------------|--------|
| **G-01** | Pré-PR | Colisão de namespace com Contest `knowledge*` | Runtime novo sob `knowledge_layer/**` (código) distinto de `services/knowledge.service`, `repositories/knowledge.repository` e `learning_engine/internal/knowledge.port` | PR-KL-01 | **Fechado** — namespace `knowledge_layer/**` + barrel `@/knowledge_layer`; zero reexport Contest |
| **G-02** | Pré-PR | Escopo da Sprint 1 | Foundation only — ver §4 Fora de escopo | PR-KL-01 | **Fechado** — skeleton sem Search/Intelligence/OCR/embedding/consumidores |
| **G-03** | Pré-PR | Política C-PL1 / P-Avail-6 | Conservadora: nenhum consumidor real até Freeze + Publication eligibility; derivados mínimos rastreados para Sprint Search | PR-KL-01 | **Fechado** — política registrada no README; sem consumers nesta PR |
| **G-04** | Sprint-1 | KL-07 thin contract | Scaffold de porta pública mínima em PR-KL-06 (após AV-KL-01A) | PR-KL-06 | **Fechado** — `@/knowledge_layer` exporta Knowledge Services + ports; sem Search/Retrieval |
| **G-05** | Pós-Sprint | Publication Record / retenção Asset | Opcional / KL-09 | — | Aberto |
| **G-06** | Pós-Sprint | Enums Relation/Document Types | Tipagem extensível; não rigidificar | — | Aberto |

**Nenhuma lacuna Pré-PR é redesign.** São decisões de implementação e isolamento.

### Evidência PR-KL-01 (G-01…G-03)

| Artefato | Papel |
|----------|--------|
| `knowledge_layer/index.ts` | Barrel público único |
| `knowledge_layer/{internal,core,processing,repositories,services,types,constants,utils,tests}/` | Skeleton runtime |
| `eslint.config.mjs` (`kl01Paths` / `klNoLe*`) | Boundary Freeze |
| `npm run test:kl-boundary` | AT-01 · AT-02 · AT-03 |
| `knowledge_layer/README.md` | Ownership + fluxos permitidos/proibidos |

---

## 4. Sprint 1 — Runtime Foundation

### Objetivo

Estabelecer a **fundação runtime** do Knowledge Layer: boundary, persistência canônica mínima, regras de Freeze, skeleton do Ingestion Job, stub de Publication e scaffold da porta Knowledge Services — sem consumidores reais e sem Search/Intelligence.

### Escopo

| Item | Descrição |
|------|-----------|
| Boundary Freeze | ESLint + módulo runtime; impede contorno |
| Persistência `kl_core` + `kl_processing` | Materializar KL-03.3 |
| Aggregates & Freeze | Version `ready` imutável; `current`; Chunk; soft delete |
| Ingestion Job skeleton | State machine etapas 1–10 (até Freeze/Cutover), sem OCR/embedding |
| Publication eligibility stub | Disponibilidade ortogonal a Freeze/Cutover |
| Knowledge Services scaffold | Porta pública mínima (sem Search runtime) |
| Testes arquiteturais | Fronteira, schemas, imutabilidade, Asset, cleanup |

### Fora de escopo

| Item | Motivo |
|------|--------|
| Search / Retrieval / Context Assembly runtime | Sprint 2 |
| Embeddings / Index engines / OCR real | Derivados / vendor |
| Intelligence / Recommendation engines | Sprint 3 |
| Integração LE consumindo KL real | Sprint 4 (KL-06.3) |
| Mentor AI grounding end-to-end | Depende de Services + Assembly |
| Publication Record obrigatório | KL-09 |
| Retenção/purge fino de Assets | KL-09 |
| KL-10 Architecture Gate do épico | Após runtime completo |
| Alteração de contratos KL-01…06 | Proibida |
| Redesign LE-12 / PLA-02 | Intocados |

---

## 5. Ordem ideal das PRs

```
G-01…G-03 (decisões Pré-PR)
  → PR-KL-01 Boundary Freeze & Module Skeleton
  → PR-KL-02 Physical Persistence Core
  → PR-KL-03 Aggregates & Freeze Rules
  → PR-KL-04 Ingestion Job Skeleton
  → PR-KL-05 Publication Eligibility Stub
  → AV-KL-01A Mid-Sprint Validation
  → PR-KL-06 Knowledge Services Scaffold
  → PR-KL-07 Architectural Tests & Isolation
  → PR-KL-08 Final Cleanup & Docs Sync
  → AV-KL-01 Final Architecture Validation
```

| Ordem | PR / Gate | Depende de | Resultado |
|-------|-----------|------------|-----------|
| 1 | PR-KL-01 | G-01…G-03 | Cerca arquitetural + skeleton de módulo |
| 2 | PR-KL-02 | PR-KL-01 | DDL `kl_core` + `kl_processing` |
| 3 | PR-KL-03 | PR-KL-02 | Imutabilidade / current / ownership Chunk |
| 4 | PR-KL-04 | PR-KL-03 | Job state machine até Freeze/Cutover |
| 5 | PR-KL-05 | PR-KL-04 | Elegibilidade de Publication |
| 6 | **AV-KL-01A** | PR-KL-01…05 | Autoriza scaffold de Services |
| 7 | PR-KL-06 | AV-KL-01A | Porta pública mínima |
| 8 | PR-KL-07 | PR-KL-06 | Suite `test:kl-*` + checklist |
| 9 | PR-KL-08 | PR-KL-07 | Cleanup + sync docs |
| 10 | **AV-KL-01** | PR-KL-01…08 | Fecha Sprint 1 |

Princípios de ordenação (espelho LE-12):

1. **Freeze first** — impedir contorno antes de criar superfície
2. **Core antes de pipeline** — persistência e invariantes antes do Job
3. **Publication antes de Services** — elegibilidade antes da porta
4. **Mid-gate antes de superfície** — AV-KL-01A antes de PR-KL-06
5. **Hardening por último** — testes amplos + cleanup
6. **Invariantes em toda PR** — cadeia canônica, LE↛KL invertido, PLA-02 intacto

---

## 6. Critérios de aceitação (resumo)

Detalhe por PR: `PR_KL_0N_*.md` e `SPRINT_1_ACCEPTANCE.md`.

| PR | Aceite-chave |
|----|----------------|
| PR-KL-01 | ESLint impede contorno; namespace ≠ Contest knowledge; zero regressão LE/PLA-02 |
| PR-KL-02 | Schemas alinhados a KL-03.3; canônico ≠ operacional/derivado |
| PR-KL-03 | Version `ready` imutável; uma `current`; Asset fora da superfície |
| PR-KL-04 | Freeze antes de cutover/publicação; falha ≠ `ready`; sem OCR real |
| PR-KL-05 | Publication ≠ Freeze ≠ Cutover; Record opcional; sem consumer real |
| PR-KL-06 | Única porta = Services scaffold; KL ↛ LE; sem Search runtime |
| PR-KL-07 | AT-01…AT-09 verdes; checklist KL-02A.3 §6 (fundação) com evidência |
| PR-KL-08 | Sem TODO de sprint; docs sincronizados; pronto para AV-KL-01 |

---

## 7. Testes arquiteturais

| ID | Nome | Asserção principal | Introduzido em |
|----|------|--------------------|----------------|
| AT-01 | Boundary freeze | Apps não importam internos KL | PR-KL-01 / 07 |
| AT-02 | KL ↛ LE | `knowledge_layer/**` não importa `@/learning_engine` | PR-KL-01 / 07 |
| AT-03 | Namespace isolation | Contest `knowledge*` não é a KL | PR-KL-01 / 07 |
| AT-04 | Schema separation | Derivados fora de `kl_core` | PR-KL-02 / 07 |
| AT-05 | Freeze immutability | Conteúdo `ready` não muta | PR-KL-03 / 07 |
| AT-06 | Pipeline order | Freeze antes de publish/current | PR-KL-04 / 07 |
| AT-07 | No Asset surface | Services não retornam Asset/path | PR-KL-05…07 |
| AT-08 | Publication orthogonality | Ready≠Published; Publish exige Freeze | PR-KL-05 / 07 |
| AT-09 | Single public door | Barrel único + ESLint | PR-KL-06 / 07 |
| AT-10 | Foundation cleanup | Sem shims/TODO de sprint | PR-KL-08 |

Padrão: scripts `tsx` + ESLint (como `final-cleanup.test.ts` / `internal-ports.test.ts` da LE-12).  
Oráculo normativo: **KL-02A.3 §6 Architecture Compliance Checklist**.

---

## 8. Architecture Validation

### AV-KL-01A — Mid-Sprint

| Campo | Valor |
|-------|-------|
| Após | PR-KL-01…05 |
| Antes de | PR-KL-06 |
| Tipo | Validação somente leitura |
| Pass | **PASS WITH OBSERVATIONS** |
| Critério | Zero P0 reaberto; seguro seguir para Services scaffold |

Checklist P0: Boundary · Core DDL · Freeze rules · Job skeleton · Publication stub · PLA-02/LE-12 intactos.

### AV-KL-01 — Final (equivalente AV-02 / LE-12)

| Campo | Valor |
|-------|-------|
| Após | PR-KL-01…08 |
| Tipo | ARB sobre runtime implementado |
| Pass alvo | **APPROVED WITH OBSERVATIONS** |
| Fecha | Sprint 1 Runtime Foundation |
| Não fecha | Épico Knowledge Layer (isso é **KL-10**) |

Dimensões: Document sufficiency · Canonical chain · Boundary LE↔KL · Physical model · Freeze & Publication · Public surface · Compliance KL-02A.3 · Non-goals · Platform invariants · Tech debt.

Detalhe: [`AV_KL_01_ARCHITECTURE_VALIDATION.md`](./AV_KL_01_ARCHITECTURE_VALIDATION.md).

---

## 9. Roadmap pós-Sprint 1

| Sprint | Foco | Docs |
|--------|------|------|
| Sprint 2 — Search Runtime | `kl_search`, Search → Retrieval → Assembly; fechar P-Avail-6 operacional | KL-05.1–05.3 |
| Sprint 3 — Intelligence | Sinais e recomendações de conhecimento (não pedagógicas) | KL-06.1–06.2 |
| Sprint 4 — Consumer Integration | LE consome Services; Mentor AI compõe LE+KL | KL-06.3–06.4 · KL-07/08/09 |
| KL-10 | Consolidação oficial do épico | KL-01 Architecture Gate |

---

## 10. Artefatos desta pasta

| Arquivo | Papel |
|---------|-------|
| `KL_IMPLEMENTATION_01_EPIC_PLAN.md` | Este roadmap |
| `SPRINT_1_ACCEPTANCE.md` | Aceite formal da Sprint 1 |
| `SPRINT_1_CONFORMITY_MATRIX.md` | Matriz PR-KL-01…08 ↔ KL-01…KL-06 |
| `PR_KL_01_BOUNDARY_FREEZE.md` … `PR_KL_08_FINAL_CLEANUP.md` | Contratos por PR |
| `AV_KL_01A_MID_SPRINT_VALIDATION.md` | Mid-gate (PASS WITH OBSERVATIONS) |
| `AV_KL_01_ARCHITECTURE_VALIDATION.md` | Definição do gate final |

---

*Mentor Concursos — Knowledge Layer · KL-IMPLEMENTATION-01 · Sprint 1 tecnicamente encerrada (PR-KL-08)*
