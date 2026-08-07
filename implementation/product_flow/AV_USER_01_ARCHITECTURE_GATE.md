# AV-USER-01 — Architecture Gate USER-01 (Real User Knowledge Pipeline Design)

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-03 / PRODUCT-IMPLEMENTATION-03 |
| **Gate** | AV-USER-01 / Architecture Gate USER-01 |
| **Sprint** | Sprint 1 — Real User Pipeline Architecture |
| **Tipo** | Architecture Review Board — validação do **desenho de composição** |
| **Documento auditado** | [`../../knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md`](../../knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md) (USER-01 / PR-USER-01) |
| **Epic Plan** | [`PRODUCT_03_IMPLEMENTATION_PLAN.md`](./PRODUCT_03_IMPLEMENTATION_PLAN.md) |
| **Pré-requisitos** | Foundation Runtime · Search Runtime · Knowledge Intelligence · Consumer Integration · Learning Engine · Acquisition Runtime (`acquisition-runtime-complete`) · Product Publication Runtime (`product-publication-runtime-complete`) |
| **Antes de** | Sprint 2 — Pipeline Composition Boundary |
| **Fecha** | Fase de desenho do Real User Knowledge Pipeline |
| **Não fecha** | Upload · OCR · storage · embeddings · LLM · UI · Event Bus · AV-USER-02…05 |
| **Autoriza (se PASS)** | Início da Sprint 2 sob USER-01 (sem migrations nesta gate) |
| **Data** | 2026-08-06 |
| **Veredito** | **PASS WITH OBSERVATIONS** (proposta ARB · 2026-08-06) |
| **Autorização** | **PR-USER-02 — Pipeline Composition Boundary & Contracts** liberado em desenho (condicionado à ratificação) |

Este gate **não implementa código**, **não cria migrations**, **não cria tabelas**, **não cria upload**, **não cria OCR**, **não cria storage**, **não cria embeddings**, **não cria LLM**, **não cria Event Bus**, **não cria UI**, **não cria novos runtimes**, **não cria novos bounded contexts**, **não redesenha** Foundation Runtime, Search Runtime, Knowledge Intelligence, Learning Engine, Consumer Integration, Acquisition Runtime nem Product Publication Runtime.

---

## 1. Mandato

Auditar se USER-01 / PR-USER-01 é **suficiente e seguro** para iniciar a composição do fluxo real de usuário:

1. Conformidade com KL-01…KL-04.4, KL-SR-01, KL-INT-01, CI-01, KA-01, PUB-01, LE, GOV-01  
2. Preservação integral de **todos** os runtimes permanentes e de produto já completos  
3. Resposta à pergunta canônica (envio → conhecimento disponível para estudo)  
4. Fluxo Usuário → … → Consumers sem bypass  
5. Separações Acquire ≠ Publish ≠ Search ≠ Intelligence ≠ LE ≠ Consumers ≠ UI  
6. Ownership por etapa sem redistribuir canônico  
7. Dependency Direction intake + consumo  
8. Estados `requested`…`consumed`  
9. Eventos arquiteturais como contratos (sem bus)  
10. DTOs somente públicos `@/knowledge_layer` / `@/learning_engine`  
11. Non-goals Sprint 1  
12. Capability Matrix + Epic Plan executável (PR-USER-01…08)  
13. Anti-padrões AP-USER-* e invariantes USER-*  
14. Prova de que a arquitetura das fases anteriores suporta o produto completo  

---

## 2. Escopo auditado

| Artefato | Papel |
|----------|-------|
| USER-01 Real User Pipeline Architecture | Desenho completo de composição |
| PRODUCT-03 Implementation Plan | Sequência de sprints + roadmap PR-USER-* |
| PUB-01 / Product Publication Runtime | Experiência de publicação — preservada |
| KA-01 / Acquisition Runtime | Entrada — preservada |
| KL-04.1 / KL-04.4 | Pipeline e Publication — canônicos |
| KL-SR-01 / KL-INT-01 / CI-01 / LE | Runtimes permanentes — preservados |

### Fora do mandato deste Gate

- Código / adapters / UI / upload  
- Migrations / DDL  
- OCR / parsers / workers / filas / Event Bus  
- Conectores reais / LLM / embeddings reais  
- AV-USER-02…05 (gates por sprint)  
- Implementação de refresh / projeção  

---

## 3. Checklist G1–G22

| # | Critério | Evidência USER-01 / Epic | Resultado |
|---|----------|--------------------------|-----------|
| G1 | Composição (não novo BC/runtime) delimitada | §0 · §1.2–1.3 · USER-11 | ✅ |
| G2 | Pergunta canônica respondida | §0 · §1.5 · §2 | ✅ |
| G3 | Fluxo Usuário→…→Consumers completo | §2.1–2.2 | ✅ |
| G4 | Pipeline detalhado Upload→Study Session | §2.3–2.4 | ✅ |
| G5 | Separações Acquire…UI | §2.5 · USER-05 | ✅ |
| G6 | Ownership sem redistribuir canônico | §3 | ✅ |
| G7 | Dependency Direction intake | §4.1 | ✅ |
| G8 | Dependency Direction consumo (CI-01) | §4.2 | ✅ |
| G9 | Direções proibidas / sem bypass | §4.3–4.4 · §9.2 | ✅ |
| G10 | Estados requested…consumed + regras | §5 | ✅ |
| G11 | Publish precede Index; Assemble precede Interpret | §5.2 T2–T3 · USER-06/07 | ✅ |
| G12 | Eventos como contratos (sem bus) | §6 · E-USER-01 | ✅ |
| G13 | DTOs só públicos (sem Aggregate/Repo/Provider) | §7 | ✅ |
| G14 | Portas `@/knowledge_layer` + `@/learning_engine` | Header · §2.2 · USER-03/04 | ✅ |
| G15 | Responsabilidades por runtime sem sobreposição | §8 | ✅ |
| G16 | Consumers só via LE | §3.1 · §8.6–8.7 · AP-USER-07 | ✅ |
| G17 | Non-goals Sprint 1 (sem código/DDL/upload/OCR/UI/LLM/bus) | §12 | ✅ |
| G18 | Invariantes USER-* + anti-padrões AP-USER-* | §10 · §11 | ✅ |
| G19 | Capability Matrix + roadmap PR-USER-* | §13 · §17 · Epic Plan | ✅ |
| G20 | Acceptance Criteria + Architecture Checklist | §15–16 | ✅ |
| G21 | Zero alteração de runtimes existentes no desenho | Header · §1.1 · AP-USER-10 | ✅ |
| G22 | Prova de suporte ao produto completo pelas fases anteriores | §1 · §18 · §20 | ✅ |

**Score checklist:** 22 / 22.

---

## 3A. Resultado por seção (mandato ARB)

| # | Seção | Resultado | Evidência |
|---|-------|-----------|-----------|
| 1 | Boundary de composição (não novo runtime/BC) | **PASS** | USER-01 §0–1 · USER-11 · AP-USER-08 |
| 2 | Dependency Direction Product→…→Consumers | **PASS** | USER-01 §4 · Epic §3 |
| 3 | Portas públicas exclusivas | **PASS** | Header · §2.2 · §7 · USER-03/04 |
| 4 | Acquire ≠ Publish ≠ Search ≠ INT ≠ LE ≠ Consumers ≠ UI | **PASS** | §2.5 · §8 · USER-05 |
| 5 | Ownership canônico preservado | **PASS** | §3 · KL-02A.3 referenciado |
| 6 | Pipeline + estados | **PASS** | §2.3 · §5 |
| 7 | Eventos contratos sem bus | **PASS** | §6 · non-goals |
| 8 | DTOs públicos apenas | **PASS** | §7 · proibições explícitas |
| 9 | Non-goals Sprint 1 | **PASS** | §12 · pasta `product_flow/` só arquitetura |
| 10 | Roadmap PR-USER-02…08 | **PASS** | §17 · Epic Plan §6 |
| 11 | Checklist arquitetural completo | **PASS** | USER-01 C1–C18 · Gate G1–G22 = 22/22 |
| 12 | Runtimes permanentes intocados | **PASS** | Header · G21 · AP-USER-10 |

**Conformidade:** ✅ integral.  
**Readiness:** ✅ pronto para PR-USER-02 (após ratificação).

---

## 4. Dimensões de avaliação

| Dimensão | Score | Nota |
|----------|------:|------|
| Composition Boundary | 10 | Composição clara; sem novo BC/runtime |
| Dependency Direction | 10 | Intake + consumo; proibições explícitas |
| Pipeline Alignment | 10 | Mapeado a PUB/KA/KL-04/SR/INT/CI/LE |
| Ownership | 9.5 | Canônico preservado; correlação de estados é projeção |
| Runtime Preservation | 10 | Zero redesign de permanentes / Acquisition / PUB |
| Public Ports | 10 | Só `@/knowledge_layer` + `@/learning_engine` |
| Event Contracts | 9.5 | Contratos suficientes; bus explicitamente fora |
| DTO Surface | 9.5 | Reusa DTOs existentes; sem internals |
| Maintainability | 9.5 | Epic Plan 5 sprints · PR-USER-01…08 |
| Architecture Compliance | 10 | KL / KA / PUB / CI / LE / GOV preservados |
| Technical Debt | 9.0 | Zero P0/P1; P2 rastreados |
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
| P2-USER-CORR | Correlação operacional Import↔Job↔Publication↔Index↔LE snapshot | PR-USER-03 — projeção, sem verdade paralela |
| P2-USER-EVT | Forma tipada dos event contracts vs strings de History existentes | PR-USER-04 — sem bus |
| P2-USER-REFRESH | Semântica exata de Learning Refresh (invalidação de snapshot vs re-fulfill) | ✅ PR-USER-05/06 — orquestração + consumer refresh estrutural via API pública LE (AT-USER-03/04); sem execução |
| P2-USER-UI | Fronteira UI × Consumers quando UI existir | Épico UI futuro — Consumers ≠ UI permanece |
| P2-USER-IO | Ativação futura de upload/OCR/providers reais | Épico I/O posterior — fora PRODUCT-03 |
| DOC-USER-01 | README Knowledge Layer apontar PRODUCT-03 / `product_flow/` | PR-USER-08 ou sync documental |

---

## 6. Verificações de anti-padrões

| Anti-padrão | Presente no desenho? |
|-------------|----------------------|
| Novo runtime / bounded context | **Não** |
| Product → Acquisition/Foundation/Search/Intelligence internals | **Não** |
| UI → KS para pedagogia / UI → CI direto | **Não** |
| Search antes de Publish | **Não** |
| LE lendo Asset/upload bruto | **Não** |
| Intelligence definindo mastery | **Não** |
| Event Bus / workers / filas nesta sprint | **Não** |
| Upload / OCR / migrations / UI nesta sprint | **Não** |
| Redesign Foundation / Search / INT / LE / CI / Acquisition / PUB | **Não** |
| Segunda porta pública | **Não** |
| Aggregate / Repository / Provider na superfície | **Não** |
| Bypass de etapa em falha | **Não** |

---

## 7. Critérios de veredito

| Veredito | Condição | Aplicação |
|----------|----------|-----------|
| **PASS** | G1–G22; sem observações materiais | — |
| **PASS WITH OBSERVATIONS** | G1–G22; apenas P2 | **Proposto** |
| **FAIL** | Qualquer P0/P1 de desenho ou G falho | Bloqueia Sprint 2 |

### Condições para autorizar Sprint 2 / PR-USER-02 — **satisfeitas (proposta)**

1. ARB ratifica **PASS WITH OBSERVATIONS** ⏳ (proposta 2026-08-06)  
2. Nenhum P0/P1 aberto ✅  
3. USER-01 e Epic Plan permanecem a referência canônica ✅  
4. Nenhuma alteração de contrato dos runtimes existentes introduzida no desenho ✅  
5. Portas públicas permanecem `@/knowledge_layer` e `@/learning_engine` ✅  

---

## 8. Autorizações

| Autorizado (após ratificação) | Não autorizado ainda |
|-------------------------------|----------------------|
| **PR-USER-02 — Pipeline Composition Boundary & Contracts** | Código/migrations nesta gate AV-USER-01 |
| **Sprint 2 — Pipeline Composition Boundary** (sob USER-01) | AV-USER-02…05 |
| Detalhamento de PRs da Sprint 2 | Redesign de runtimes existentes |
| Docs de implementação por sprint | Upload real / OCR / UI / Event Bus / LLM nesta gate |
| Guards e AT-USER-00 de boundary | Ativar I/O físico ou providers reais |

---

## 9. Conformidade com a Dependency Direction

### Cadeia obrigatória (USER-01 §4.1)

```
Product → Knowledge Services → Acquisition → Foundation
  → Search → Intelligence → Learning Engine
  → Consumer Integration → Consumers
```

### Cadeia de consumo (CI-01 — preservada)

```
Consumers → Learning Engine → Consumer Integration
  → Knowledge Services → Intelligence → Search → Foundation
```

### Avaliação

| Pergunta | Resposta |
|----------|----------|
| PRODUCT-03 altera runtimes existentes? | Não |
| PRODUCT-03 cria novo runtime/BC? | Não |
| Product bypassa `@/knowledge_layer`? | Não |
| Pedagogia bypassa `@/learning_engine`? | Não |
| LE depende de Asset/Upload bruto? | Não |
| Publish separado de Acquire? | Sim |
| Search só após Publish? | Sim |
| Pipeline prova suporte ao produto completo? | Sim |

**Conformidade:** ✅

---

## 10. Relação com gates anteriores

| Gate | Relação |
|------|---------|
| AV-KL-01 | Foundation permanente — preservada |
| AV-SR-01 | Search permanente — preservada |
| AV-INT-01 | Intelligence permanente — preservada |
| AV-CI-01 | Consumer Integration — preservada |
| AV-KA-01 | Acquisition — pré-requisito; **não reaberto** |
| AV-PUB-01 | Product Publication — pré-requisito; **não reaberto** |
| **AV-USER-01 (este)** | Autoriza **composição** do fluxo real de usuário |
| AV-USER-02…05 (futuros) | Validam entregas por sprint do épico |

---

## 11. Acceptance Criteria (gate)

| ID | Critério | Resultado |
|----|----------|-----------|
| AC-G-01 | USER-01 cobre composição completa | ✅ |
| AC-G-02 | Fluxo ponta a ponta sem bypass | ✅ |
| AC-G-03 | Estados / eventos / DTOs / ownership | ✅ |
| AC-G-04 | Dependency Direction obrigatória | ✅ |
| AC-G-05 | Non-goals Sprint 1 respeitados | ✅ |
| AC-G-06 | Roadmap PR-USER-01…08 no Epic Plan | ✅ |
| AC-G-07 | Architecture Checklist 22/22 | ✅ |
| AC-G-08 | Zero P0/P1 | ✅ |
| AC-G-09 | Portas públicas exclusivas | ✅ |
| AC-G-10 | Runtimes existentes intocados no desenho | ✅ |

---

## 12. Architecture Checklist (gate)

| # | Item | Resultado |
|---|------|-----------|
| 1 | Documento USER-01 canônico | ✅ |
| 2 | Epic Plan PRODUCT-03 | ✅ |
| 3 | Roadmap PR-USER-01…08 | ✅ |
| 4 | Checklist G1–G22 | ✅ 22/22 |
| 5 | Dimensões ≥ 8 (média 9.7) | ✅ |
| 6 | Anti-padrões verificados | ✅ |
| 7 | P0/P1 = 0 | ✅ |
| 8 | P2 rastreados | ✅ |
| 9 | Autorização Sprint 2 condicionada a ratificação | ✅ |
| 10 | Sem código / migrations / upload / OCR / UI / bus nesta gate | ✅ |

---

## 13. Ratificação ARB

| Campo | Valor |
|-------|-------|
| **Checklist** | 22 / 22 |
| **Média dimensional** | 9.7 |
| **P0 / P1** | 0 / 0 |
| **P2** | Rastreados (não bloqueantes) — ver §5 |
| **Veredito** | **PASS WITH OBSERVATIONS** |
| **Data de proposta** | 2026-08-06 |
| **Data de ratificação** | ⏳ pendente ARB |
| **Liberado (após ratificação)** | **PR-USER-02 — Pipeline Composition Boundary & Contracts** · Sprint 2 |

### Parecer executivo (ARB — proposta)

A arquitetura USER-01 / PR-USER-01 estabelece o Real User Knowledge Pipeline como **composição ponta a ponta** dos runtimes já entregues — Product Publication, Acquisition, Foundation, Search, Intelligence, Learning Engine e Consumer Integration — sem criar novo bounded context, sem novo runtime e sem reabrir contratos permanentes.

A pergunta canônica é respondida pela cadeia obrigatória e pelas portas públicas `@/knowledge_layer` e `@/learning_engine`. Separações Acquire ≠ Publish ≠ Search ≠ Intelligence ≠ Learning Engine ≠ Consumers ≠ UI estão explícitas; ownership canônico permanece intacto; eventos são contratos sem Event Bus; DTOs são exclusivamente públicos.

Observações P2 (correlação operacional, tipagem de eventos, semântica de refresh, UI futura, I/O real, README) não bloqueiam PR-USER-02 e devem ser tratadas nas sprints de composição subsequentes.

**Proposta de veredito: PASS WITH OBSERVATIONS.**

---

## 14. Síntese

USER-01 define com precisão como os runtimes existentes trabalham juntos para a primeira funcionalidade real do produto: fluxo, pipeline, ownership, Dependency Direction, estados, eventos-contrato, DTOs públicos, responsabilidades, non-goals e roadmap PR-USER-01…08.

**AV-USER-01 — PASS WITH OBSERVATIONS (proposta).**  
**PR-USER-02 — Pipeline Composition Boundary & Contracts** fica **autorizado em desenho** após ratificação ARB.  
Sprint 2 liberada em desenho.  
Runtimes existentes permanecem fechados. Sem implementação, sem migrations, sem upload, sem OCR, sem UI, sem Event Bus nesta gate.
