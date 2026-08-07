# AV-KA-01 — Architecture Gate KA-01 (Knowledge Acquisition Design)

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-IMPLEMENTATION-01 |
| **Gate** | AV-KA-01 / Architecture Gate KA-01 |
| **Sprint** | Sprint 1 — Knowledge Acquisition Architecture |
| **Tipo** | Architecture Review Board — validação do **desenho** |
| **Documento auditado** | [`../../knowledge_layer/acquisition/KA-01_KNOWLEDGE_ACQUISITION_ARCHITECTURE.md`](../../knowledge_layer/acquisition/KA-01_KNOWLEDGE_ACQUISITION_ARCHITECTURE.md) (KA-01) |
| **Epic Plan** | [`PRODUCT_IMPLEMENTATION_01_EPIC_PLAN.md`](./PRODUCT_IMPLEMENTATION_01_EPIC_PLAN.md) |
| **Pré-requisitos** | Foundation Runtime · Search Runtime · Knowledge Intelligence · Consumer Integration · Learning Engine (permanentes) |
| **Antes de** | Sprint 2 — Acquisition Runtime |
| **Fecha** | Fase de desenho da Knowledge Acquisition Platform |
| **Não fecha** | Runtime de aquisição · upload · processing · publication de produto · AV-KA-02…06 |
| **Autoriza (se PASS)** | Início da Sprint 2 sob KA-01 (sem migrations nesta gate) |
| **Data** | 2026-07-31 |
| **Veredito** | **PASS WITH OBSERVATIONS** (proposta ARB · 2026-07-31) |
| **Autorização** | **Sprint 2 — Acquisition Runtime** liberada em desenho |

Este gate **não implementa código**, **não cria migrations**, **não cria tabelas**, **não cria upload**, **não cria serviços**, **não faz wiring de Learning Engine / Mentor AI / Search / Intelligence**, **não redesenha** Foundation Runtime, Search Runtime, Knowledge Intelligence, Learning Engine, Consumer Integration nem Knowledge Services.

---

## 1. Mandato

Auditar se KA-01 é **suficiente e seguro** para iniciar a construção da plataforma de aquisição:

1. Conformidade com KL-01…KL-04.4, KL-SR-01, KL-INT-01, CI-01, LE, GOV-01  
2. Preservação integral dos runtimes permanentes  
3. Fontes Official / Personal / Imported / Future Connectors  
4. Tipos de aquisição sem domínio paralelo  
5. Pipeline Acquire…Publish mapeado a KL-04.1 / KL-04.4  
6. Ownership explícito (Source…Knowledge / Jobs / Publication)  
7. Acquisition nunca faz Search / Recommendation / Interpretation / Learning / Consumers / Mentor AI  
8. Dependency Direction Acquisition → KL → Search → Intelligence → LE  
9. Integrações futuras como canais (não runtimes de verdade)  
10. Versionamento append-only + Publication separada  
11. Capability Matrix + Epic Plan executável (Sprints 2–6)  
12. Anti-padrões AP-KA-* e invariantes KA-*  

---

## 2. Escopo auditado

| Artefato | Papel |
|----------|-------|
| KA-01 Knowledge Acquisition Architecture | Desenho completo |
| PRODUCT-IMPLEMENTATION-01 Epic Plan | Sequência de sprints |
| KL-04.1 / KL-04.4 | Pipeline e Publication (canônicos) |
| KL-02 / KL-02A.3 | Domínio e ownership |
| KL-SR-01 / KL-INT-01 / CI-01 / LE | Runtimes permanentes preservados |

### Fora do mandato deste Gate

- Código / adapters / UI / upload  
- Migrations / DDL  
- OCR / parsers / workers / filas  
- Conectores reais  
- AV-KA-02…06 (gates de runtime por sprint)  
- Implementação de Processing / Publication de produto  

---

## 3. Checklist G1–G20

| # | Critério | Evidência KA-01 | Resultado |
|---|----------|-----------------|-----------|
| G1 | Fontes Official / Personal / Imported / Future Connectors | §4 | ✅ |
| G2 | Tipos de aquisição (PDF…futuros) sem domínio paralelo | §5 | ✅ |
| G3 | Pipeline Acquire→…→Intelligence explícito | §6.1 | ✅ |
| G4 | Mapeamento pipeline → KL-04.1 / KL-04.4 | §6.2 | ✅ |
| G5 | Ownership Source/Document/Version/Chunk/Jobs/Publication/Knowledge | §7 | ✅ |
| G6 | Acquisition Job ≠ Processing Job clarificados | §7.1 | ✅ |
| G7 | Acquisition nunca faz Search/Recommend/Interpret/Learning/Consumers/Mentor | §8.2 | ✅ |
| G8 | Dependency Direction canônica de entrada | §9.1–9.2 | ✅ |
| G9 | Direções proibidas explícitas | §9.3 · §15 | ✅ |
| G10 | Integrações futuras como canais | §10 | ✅ |
| G11 | Versionamento / duplicidade / obsolescência / histórico | §11 | ✅ |
| G12 | Publication separada; só validado publica | §12 | ✅ |
| G13 | Capability Matrix cobrindo Sprints 2–6 | §13 | ✅ |
| G14 | Critérios de não alteração dos permanentes | §14 | ✅ |
| G15 | Anti-patterns AP-KA-01…15 | §15 | ✅ |
| G16 | Invariantes KA-01…12 | §16 | ✅ |
| G17 | Non-goals Sprint 1 (sem código/DDL/upload) | §18 · este doc | ✅ |
| G18 | Epic Plan ordenado Sprints 1–6 | §19 · Epic Plan | ✅ |
| G19 | Governança G-KA-* | §17 | ✅ |
| G20 | Gate de desenho sem código/DDL/wiring | §0 · este doc | ✅ |

**Score checklist:** 20 / 20.

---

## 4. Dimensões de avaliação

| Dimensão | Score | Nota |
|----------|------:|------|
| Boundary | 10 | Acquisition Boundary claro vs consumo CI-01 |
| Dependency Direction | 10 | Entrada descendente; proibições LE/Mentor→Asset |
| Pipeline Alignment | 10 | Mapeamento explícito a KL-04.1/04.4 |
| Ownership | 9.5 | Alinhado KL-02A.3; Jobs de produto esclarecidos |
| Runtime Preservation | 10 | Zero redesign Foundation/Search/INT/LE/CI/KS |
| Versioning & Publication | 10 | Append-only + Publish separado |
| Extensibility (canais/formatos) | 9.5 | Connectors/vídeo projetados sem fork de domínio |
| Maintainability | 9.5 | Epic Plan 6 sprints · AP-KA · G-KA |
| Architecture Compliance | 10 | KL / CI / LE / GOV preservados |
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
| P2-KA-INTAKE | Contrato público de intake em Knowledge Services (se necessário) | GOV-01 / Sprint 2 — preferir Acquisition interno |
| P2-KA-DEDUP | Política operacional fina de deduplicação de Document | Sprint 2/3 — sem overwrite de `ready` |
| P2-KA-VIDEO | Vídeo e Office como first-class | Capability Matrix · sprints posteriores |
| P2-KA-CONN | Conectores oficiais / sync | Pós núcleo Sprint 2; canal Future Connectors |
| P2-KA-LIB | Mapeamento UX Biblioteca → Workspace/Collection/Documents | Sprint 2 |
| P2-KA-JOB | Persistência exata Acquisition Job vs só Ingestion Job | Sprint 2 — pode correlacionar sem Aggregate canônico novo |
| DOC-KA-01 | README Knowledge Layer apontar épico de aquisição | Atualização documental Sprint 1 |

---

## 6. Verificações de anti-padrões

| Anti-padrão | Presente no desenho? |
|-------------|----------------------|
| Upload sem Source/Document/Version | **Não** |
| IA/LE/Mentor lendo PDF/Asset | **Não** |
| Acquisition executando Search/Interpret/Recommend | **Não** |
| Publish de draft/processing | **Não** |
| Mutação de Version `ready` | **Não** |
| Connector → Index direto | **Não** |
| Segunda porta pública de consumo | **Não** |
| Redesign Foundation / Search / Intelligence / LE / CI | **Não** |
| Migrations / código na Sprint 1 | **Não** |
| Acquisition → Learning Engine (para verdade) | **Não** |

---

## 7. Critérios de veredito

| Veredito | Condição | Aplicação |
|----------|----------|-----------|
| **PASS** | G1–G20; sem observações materiais | — |
| **PASS WITH OBSERVATIONS** | G1–G20; apenas P2 | **Proposto / ratificável** |
| **FAIL** | Qualquer P0/P1 de desenho ou G falho | Bloqueia Sprint 2 |

### Condições para autorizar Sprint 2 — **satisfeitas**

1. ARB ratifica **PASS WITH OBSERVATIONS** ✅ (proposta)  
2. Nenhum P0/P1 aberto ✅  
3. KA-01 e Epic Plan permanecem a referência canônica ✅  
4. Nenhuma alteração de contrato dos runtimes permanentes introduzida no desenho ✅  

---

## 8. Autorizações

| Autorizado | Não autorizado ainda |
|------------|----------------------|
| **Sprint 2 — Acquisition Runtime** (desenho → implementação sob KA-01) | Upload/migrations nesta gate |
| Detalhamento de PRs da Sprint 2 | AV-KA-02…06 |
| Docs de implementação por sprint | Redesign de runtimes permanentes |
| Canais Upload/DnD/Batch sob Boundary | Conectores oficiais como núcleo Sprint 2 |
| | Publicar Knowledge sem Processing/Publication sprints |

---

## 9. Conformidade com a Dependency Direction

### Cadeia obrigatória (KA-01 §9.1)

```
Acquisition Platform → Knowledge Layer → Search Runtime
  → Knowledge Intelligence → Learning Engine
```

### Cadeia de consumo (CI-01 — preservada)

```
Consumers → Learning Engine → Knowledge Services
  → Intelligence → Search → Foundation
```

### Avaliação

| Pergunta | Resposta |
|----------|----------|
| Acquisition altera Search/Intelligence/LE? | Não |
| LE depende de Asset/Acquisition Job? | Não |
| Publish separado de Acquire? | Sim |
| Pipeline mapeia a KL-04.1/04.4? | Sim |
| Runtimes permanentes fechados? | Sim |

**Conformidade:** ✅

---

## 10. Relação com gates anteriores

| Gate | Relação |
|------|---------|
| AV-KL-01 | Foundation permanente — preservada |
| AV-SR-01 / AV-SR-02* | Search permanente — preservada |
| AV-INT-01 / AV-INT-02* | Intelligence permanente — preservada |
| AV-CI-01 / AV-CI-02* | Consumer Integration — ortogonal; preservada |
| **AV-KA-01 (este)** | Autoriza plataforma de **entrada** de Knowledge |
| AV-KA-02…06 (futuros) | Validam runtimes por sprint do épico |

\* Gates operacionais posteriores, se pendentes, não autorizam redesign; KA-01 assume runtimes permanentes como pré-requisito de infraestrutura.

---

## 11. Ratificação ARB

| Campo | Valor |
|-------|-------|
| **Checklist** | 20 / 20 |
| **Média dimensional** | 9.7 |
| **P0 / P1** | 0 / 0 |
| **P2** | Rastreados (não bloqueantes) — ver §5 |
| **Veredito** | **PASS WITH OBSERVATIONS** |
| **Data de ratificação** | 2026-07-31 (proposta) |
| **Liberado** | **Sprint 2 — Acquisition Runtime** |

### Parecer executivo (ARB)

A arquitetura KA-01 estabelece a Knowledge Acquisition Platform como camada de entrada escalável, sem reabrir Foundation Runtime, Search Runtime, Knowledge Intelligence, Learning Engine, Consumer Integration ou Knowledge Services. O pipeline de produto mapeia corretamente a KL-04.1 e KL-04.4; Publication permanece separada; ownership e Dependency Direction estão corretos; Acquisition está proibida de Search / Recommendation / Interpretation / Learning / Consumers / Mentor AI. Fontes, tipos, versionamento e canais futuros estão projetados sem criar domínio paralelo de verdade.

Observações P2 (intake público KS, dedup operacional, vídeo/Office, connectors, biblioteca UX, materialização do Acquisition Job) não bloqueiam a Sprint 2 e devem ser tratadas nos desenhos de implementação subsequentes.

---

## 12. Síntese

KA-01 define com precisão a plataforma de aquisição: fontes, tipos, pipeline, ownership, proibições, direção de dependência, versionamento, publication, capability matrix e plano de sprints 2–6.

**AV-KA-01 — PASS WITH OBSERVATIONS.** Sprint 2 — Acquisition Runtime está **autorizada em desenho**. Runtimes permanentes permanecem fechados. Sem implementação, sem migrations, sem upload nesta gate.
