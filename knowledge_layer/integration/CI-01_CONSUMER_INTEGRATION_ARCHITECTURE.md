# CI-01 — Consumer Integration Architecture

Documento canônico da **arquitetura de Consumer Integration** da Sprint 4 do Mentor Concursos.

Continua e respeita como canônicos:

- [`../KNOWLEDGE_LAYER_ARCHITECTURE.md`](../KNOWLEDGE_LAYER_ARCHITECTURE.md) (KL-01)
- [`../KNOWLEDGE_LAYER_DOMAIN_MODEL.md`](../KNOWLEDGE_LAYER_DOMAIN_MODEL.md) (KL-02)
- [`../domain/DOMAIN_GOVERNANCE.md`](../domain/DOMAIN_GOVERNANCE.md) (KL-02A.3)
- [`../persistence/PHYSICAL_PERSISTENCE_MODEL.md`](../persistence/PHYSICAL_PERSISTENCE_MODEL.md) (KL-03.3)
- [`../processing/PUBLICATION_ARCHITECTURE.md`](../processing/PUBLICATION_ARCHITECTURE.md) (KL-04.4)
- [`../search/KNOWLEDGE_SEARCH_CAPABILITY.md`](../search/KNOWLEDGE_SEARCH_CAPABILITY.md) (KL-05.1)
- [`../search/KNOWLEDGE_RETRIEVAL_CAPABILITY.md`](../search/KNOWLEDGE_RETRIEVAL_CAPABILITY.md) (KL-05.2)
- [`../search/KNOWLEDGE_CONTEXT_ASSEMBLY_CAPABILITY.md`](../search/KNOWLEDGE_CONTEXT_ASSEMBLY_CAPABILITY.md) (KL-05.3)
- [`../search/SEARCH_RUNTIME_ARCHITECTURE.md`](../search/SEARCH_RUNTIME_ARCHITECTURE.md) (KL-SR-01)
- [`../intelligence/KNOWLEDGE_INTELLIGENCE_CAPABILITY.md`](../intelligence/KNOWLEDGE_INTELLIGENCE_CAPABILITY.md) (KL-06.1)
- [`../intelligence/KNOWLEDGE_RECOMMENDATION_CAPABILITY.md`](../intelligence/KNOWLEDGE_RECOMMENDATION_CAPABILITY.md) (KL-06.2)
- [`../intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md`](../intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md) (KL-INT-01)
- [`./LEARNING_ENGINE_INTEGRATION_ARCHITECTURE.md`](./LEARNING_ENGINE_INTEGRATION_ARCHITECTURE.md) (KL-06.3)
- [`./CONSUMER_CONTEXT_ARCHITECTURE.md`](./CONSUMER_CONTEXT_ARCHITECTURE.md) (KL-06.4)
- [`../../learning_engine/LEARNING_ENGINE_ARCHITECTURE.md`](../../learning_engine/LEARNING_ENGINE_ARCHITECTURE.md) (LE-11 / LE-12)
- [`../../mentor_ai/architecture/MENTOR_AI_ARCHITECTURE.md`](../../mentor_ai/architecture/MENTOR_AI_ARCHITECTURE.md) (MAI-01)

| Campo | Valor |
|-------|-------|
| **ID** | CI-01 |
| **Sprint** | Sprint 4 — Consumer Integration |
| **Tipo** | Arquitetura oficial (desenho) |
| **Status** | Publicado — AV-CI-01 **PASS WITH OBSERVATIONS** (ratificado · 2026-07-31) · PR-CI-01 autorizada |
| **Pré-requisitos** | Foundation Runtime complete · Search Runtime complete · Intelligence Runtime complete · KL-06.3 · KL-06.4 · MAI-01 |
| **Epic Plan** | [`../../implementation/consumer_integration/CI_IMPLEMENTATION_01_EPIC_PLAN.md`](../../implementation/consumer_integration/CI_IMPLEMENTATION_01_EPIC_PLAN.md) |
| **Gate de desenho** | [`../../implementation/consumer_integration/AV_CI_01_ARCHITECTURE_GATE.md`](../../implementation/consumer_integration/AV_CI_01_ARCHITECTURE_GATE.md) |

**Não altera** domínio, Aggregates, ownership, cardinalidades, entidades, versionamento nem persistência.  
**Não modifica** Foundation Runtime, Search Runtime, Intelligence Runtime nem seus contratos públicos.  
**Não reabre** KL-01…KL-06.4, KL-SR-01, KL-INT-01, LE-11/12 nem MAI-01.  
**Não implementa** código, migrations, wiring, adapters, endpoints, prompts, LLMs nem eventos.

Esta etapa produz **exclusivamente** a arquitetura da Sprint 4.

Nenhum contrato arquitetural anterior pode ser alterado.

---

## 0. Mandato

### Missão

Definir a arquitetura oficial da **Consumer Integration**: o desenho que integra consumidores de produto ao Knowledge Runtime — exclusivamente via Learning Engine (pedagogia) e Knowledge Services (porta pública de conhecimento) — preservando Foundation, Search e Intelligence completamente fechados.

### Resultado esperado

1. Fronteira oficial de consumidores da plataforma.
2. Direção de dependência obrigatória e sem exceções.
3. Mapa de capacidades solicitáveis por consumidor.
4. Knowledge Services como **única** porta pública de conhecimento.
5. Learning Engine como orquestrador pedagógico — sem executar Search, Interpret ou Recommend.
6. Mentor AI sem bypass de Search/Intelligence/Foundation.
7. Fluxos completos por consumidor.
8. Anti-padrões explícitos e proibidos.
9. Roadmap Sprint 4 executável (PR-CI-01…11 → AV-CI-02).

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Redesign de Foundation / Search / Intelligence | Runtimes permanentes e fechados |
| Novo contrato de Capability KL | KL-04.4…KL-06.2 permanecem |
| Redefinição de KL-06.3 / KL-06.4 | Fronteiras já estabilizadas |
| Redefinição de MAI-01 / LE-11 | Bounded contexts já canônicos |
| Segunda porta pública | Proibido |
| Implementação / wiring / migrations | Fora de escopo desta etapa |
| Algoritmos pedagógicos ou de ranking | Fora de escopo |

---

## 1. Posicionamento

### 1.1 Estado herdado (pré-Sprint 4)

| Runtime | Status | Metadata |
|---------|--------|----------|
| Foundation Runtime | Completo / permanente | `foundation-runtime-complete` |
| Search Runtime | Completo / permanente | `search-runtime-complete` |
| Intelligence Runtime | Completo / permanente | `intelligence-runtime-complete` |
| Consumidores operacionais | **Não wired** | `consumersWired: false` |

Learning Engine já existe e permanece o **orquestrador pedagógico**.  
Knowledge Services já existe como fachada thin+ (`@/knowledge_layer`).  
Sprint 4 **não cria** novos runtimes de conhecimento.  
Sprint 4 **integra consumidores** aos contratos já aprovados.

### 1.2 O que a Consumer Integration é

A Consumer Integration é o contrato arquitetural que estabelece:

1. Quais módulos são **consumidores oficiais**.
2. Como cada consumidor solicita conhecimento **sem** acessar runtimes internos.
3. Como o Learning Engine orquestra pedagogia **sobre** Outcomes da Knowledge Layer.
4. Como o Mentor AI compõe LE público + KS público **sem bypass**.
5. Como Foundation, Search e Intelligence permanecem **fechados**.

### 1.3 O que a Consumer Integration não é

| Conceito | Por quê |
|----------|---------|
| Novo bounded context de conhecimento | Não cria runtime KL |
| Capability Search / Intelligence / Recommendation | Já fechadas |
| Substituir Consumer Context (KL-06.4) | Consome a visão; não redefine |
| Fusão LE × KL | Módulos permanecem separados |
| API HTTP / eventos / prompts | Implementação posterior |

---

## 2. Consumer Boundary

### 2.1 Definição

O **Consumer Boundary** é a fronteira oficial entre:

1. **Superfícies de produto / orquestradores** que solicitam conhecimento ou pedagogia;
2. **Learning Engine** (autoridade pedagógica);
3. **Knowledge Services** (única porta pública de conhecimento);
4. **Runtimes internos da Knowledge Layer** (fechados a consumidores).

### 2.2 Consumidores oficiais

| Consumidor | Tipo | Responsabilidade |
|------------|------|------------------|
| **Dashboard** | Superfície de produto | Apresentar prioridades, recomendações e missão orquestradas pelo LE |
| **Study Session** | Superfície de produto | Executar sessão de estudo; consumir contexto/recomendações via LE |
| **Guided Study** | Superfície / modo de sessão | Guiar etapas da sessão; nunca acessar KL diretamente |
| **Coach** | Superfície de produto | Orientar o estudante com evidências e recomendações via LE |
| **Review** | Superfície de produto | Apresentar sinais de revisão e confiança via LE |
| **Practice** | Superfície de produto | Praticar com recomendações e sinais de fraqueza via LE |
| **Mentor AI** | Orquestrador conversacional | Orquestrar conversação; consumir LE público + KS público |
| **Learning Engine** | Orquestrador pedagógico | Decidir quando/como consumir KS; aplicar Outcomes à pedagogia |

### 2.3 Classificação normativa

```
┌──────────────────────────────────────────────────────────────────┐
│                    PRODUCT CONSUMERS                              │
│  Dashboard · Study Session · Guided Study · Coach · Review ·     │
│  Practice                                                         │
└─────────────────────────────┬────────────────────────────────────┘
                              │ somente @/learning_engine
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                    LEARNING ENGINE                                │
│  Pedagogia · missão · sessão · progresso · revisão · estratégia │
└─────────────────────────────┬────────────────────────────────────┘
                              │ somente @/knowledge_layer
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                    KNOWLEDGE SERVICES                             │
└─────────────────────────────┬────────────────────────────────────┘
                              ▼
                 Intelligence → Search → Foundation
```

```
┌──────────────────────────────────────────────────────────────────┐
│                         MENTOR AI                                 │
│            Orquestração conversacional (MAI-01)                   │
└──────────────┬───────────────────────────────┬───────────────────┘
               │ @/learning_engine             │ @/knowledge_layer
               ▼                               ▼
        Learning Engine                 Knowledge Services
               │                               │
               └───────────────┬───────────────┘
                               ▼
                    (KS → Intelligence → Search → Foundation)
```

### 2.4 Responsabilidades por consumidor

#### Dashboard

- **É responsável por:** renderizar missão, prioridades e recomendações pedagógicas entregues pelo LE.
- **Não é responsável por:** Search, Intelligence, Recommendation KL, estado canônico, persistência KL.
- **Acesso KL:** proibido. Somente via Learning Engine.

#### Study Session

- **É responsável por:** lifecycle da sessão de estudo (timer, etapas, conclusão) sob contrato do LE.
- **Não é responsável por:** montar contexto KL, interpretar sinais, gerar recomendações.
- **Acesso KL:** proibido. Solicita ao LE assembled context / recommendations / summary já orquestrados.

#### Guided Study

- **É responsável por:** modo guiado da sessão (etapas pedagógicas).
- **Não é responsável por:** conhecimento, retrieval, ranking.
- **Acesso KL:** proibido. Subconjunto operacional de Study Session via LE.

#### Coach

- **É responsável por:** orientação ao estudante com base em recomendações e evidências entregues pelo LE.
- **Não é responsável por:** mutar conhecimento, executar Search/Intelligence, definir verdade canônica.
- **Acesso KL:** proibido. Somente via Learning Engine.

#### Review

- **É responsável por:** superfície de revisões (agenda, itens, feedback) sob LE Review Context.
- **Não é responsável por:** emitir SIG.REVIEW, calcular confidence KL, localizar chunks.
- **Acesso KL:** proibido. Consome review signals / confidence via LE.

#### Practice

- **É responsável por:** superfície de prática / questões sob contratos de produto e LE.
- **Não é responsável por:** weakness detection KL, recommendation KL, indexing.
- **Acesso KL:** proibido. Consome recommendation / weakness via LE.

#### Mentor AI

- **É responsável por:** orquestração conversacional; decidir quando pedir pedagogia (LE) e conhecimento (KS).
- **Não é responsável por:** Search, Retrieval, Assembly, Intelligence, Recommendation como owner; pedagogia como owner.
- **Acesso KL:** somente `@/knowledge_layer` (Knowledge Services).  
- **Acesso LE:** somente `@/learning_engine` (barrel público).  
- **Proibido:** `knowledge_layer/search/**`, `knowledge_layer/intelligence/**`, `kl_core`, factories internas.

#### Learning Engine

- **É responsável por:** pedagogia; orquestração de missões/sessões/revisões/progresso; decisão de *quando* e *como* consumir Knowledge Services; composição de Outcomes KL com estado do aluno.
- **Não é responsável por:** executar Locate/Select/Assemble/Interpret/Recommend; escrever schemas KL; ownership de Consumer Context.
- **Acesso KL:** somente `@/knowledge_layer`.

### 2.5 Consumidores futuros (fora do núcleo Sprint 4)

Missões (como superfície dedicada), Flashcards e Analytics permanecem sob o mesmo contrato de Consumer Context (KL-06.4), mas **não** são PRs nucleares desta Sprint. Qualquer wiring futuro deve respeitar a mesma Dependency Direction.

---

## 3. Dependency Direction (obrigatória)

### 3.1 Cadeia canônica

```
Product Consumers
        ↓
Learning Engine
        ↓
Knowledge Services
        ↓
Knowledge Intelligence
        ↓
Search Runtime
        ↓
Foundation Runtime
```

### 3.2 Cadeia Mentor AI

```
Mentor AI
   ├─→ Learning Engine          (pedagogia pública)
   └─→ Knowledge Services       (conhecimento público)
              ↓
     Knowledge Intelligence
              ↓
        Search Runtime
              ↓
     Foundation Runtime
```

### 3.3 Regras absolutas

| Regra | Contrato |
|-------|----------|
| D1 | Product Consumers **nunca** importam `@/knowledge_layer` diretamente |
| D2 | Product Consumers **só** consomem `@/learning_engine` |
| D3 | Learning Engine **só** consome KL via `@/knowledge_layer` |
| D4 | Mentor AI **só** consome KL via `@/knowledge_layer` |
| D5 | Mentor AI **só** consome pedagogia via `@/learning_engine` |
| D6 | Ninguém fora de KS acessa Search / Intelligence / Foundation internals |
| D7 | KL ↛ LE · KL ↛ Mentor AI · Search ↛ Intelligence · Foundation ↛ Search |
| D8 | Knowledge Services é a **única** porta pública de conhecimento |

### 3.4 Direções proibidas

```
Consumers ──✕──▶ Search Runtime
Consumers ──✕──▶ Knowledge Intelligence
Consumers ──✕──▶ Foundation Runtime
Mentor AI ──✕──▶ Search Runtime
Mentor AI ──✕──▶ Intelligence internals
Mentor AI ──✕──▶ Foundation / kl_core
Learning Engine ──✕──▶ kl_core / kl_search / kl_intelligence (direto)
Learning Engine ──✕──▶ createSearchRuntime / createIntelligenceRuntime
Search Runtime ──✕──▶ Knowledge Intelligence
Foundation Runtime ──✕──▶ Search Runtime
Knowledge Layer ──✕──▶ Learning Engine
Knowledge Layer ──✕──▶ Mentor AI
```

---

## 4. Consumer Capabilities

Capacidades abaixo são **solicitações de consumo** — não ownership.  
A execução permanece na Knowledge Layer (via KS) ou a orquestração pedagógica no Learning Engine.

### 4.1 Mapa oficial

| Consumidor | Capacidades que pode solicitar | Via |
|------------|--------------------------------|-----|
| **Dashboard** | `recommendations` · `priorities` · `mission` | LE → (KS quando precisar de Outcomes KL) |
| **Study Session** | `assembled context` · `recommendations` · `summary` | LE → KS |
| **Guided Study** | `assembled context` · `recommendations` · `summary` | LE → KS (mesmo contrato de Session) |
| **Coach** | `recommendations` · `evidence` · `graph` | LE → KS |
| **Review** | `review signals` · `confidence` | LE → KS |
| **Practice** | `recommendation` · `weakness` | LE → KS |
| **Mentor AI** | `assembled context` · `recommendation` · `evidence` · `graph` (+ pedagogia LE) | KS + LE públicos |
| **Learning Engine** | Qualquer capability pública KS necessária à orquestração; preferência Recommendation | KS |

### 4.2 Semântica das capacidades

| Capacidade solicitada | Origem canônica | Superfície KS |
|-----------------------|-----------------|---------------|
| `assembled context` | Context Assembly (KL-05.3) | `kl.context.assembleContext` |
| `summary` | Derived Intelligence | `kl.derived.summary` |
| `graph` | Derived Intelligence | `kl.derived.graph` |
| `evidence` | SIG.EVIDENCE (KL-06.1) | via `kl.intelligence.interpret` / Outcome |
| `confidence` | SIG.CONFIDENCE | via Intelligence Outcome |
| `priorities` | SIG.PRIORITY | via Intelligence Outcome + LE mission composition |
| `review signals` | SIG.REVIEW | via Intelligence Outcome |
| `weakness` | SIG.WEAKNESS | via Intelligence Outcome |
| `recommendation` / `recommendations` | Knowledge Recommendation (KL-06.2) | `kl.recommendation.recommend` |
| `mission` | **Learning Engine** (pedagogia) | não é capability KL |

### 4.3 Regras de solicitação

1. Product Consumers pedem capacidades **ao LE**, nunca à KS.
2. LE traduz necessidade pedagógica em chamadas KS (`recommend`, `interpret`, `assembleContext`, `derived.*` conforme necessidade).
3. LE **prefere** Recommendation como entrada de consumo (KL-06.3).
4. Mentor AI pode chamar KS diretamente para conhecimento e LE para pedagogia — sem fundir as duas autoridades.
5. Nenhuma capacidade autoriza acesso a Index, Embedding, Asset, Chunk row ou Aggregate interno.

---

## 5. Knowledge Services — Porta Pública Oficial

### 5.1 Única porta

```
import { createKnowledgeServices } from '@/knowledge_layer'

const kl = createKnowledgeServices()
```

Nenhum consumidor — inclusive Learning Engine e Mentor AI — pode usar outra porta de conhecimento.

### 5.2 APIs públicas oficiais (já existentes — thin+)

| Sub-porta | Operações | Papel |
|-----------|-----------|-------|
| `documents` / `versions` / `ingestion` / `publication` / `citations` | Foundation thin | Ciclo de vida / elegibilidade / citações |
| `search` | `search(need)` | Locate |
| `retrieval` | `retrieve(...)` | Select |
| `context` | `assembleContext(need)` | Organize |
| `intelligence` | `interpret(need)` | Interpret |
| `recommendation` | `recommend(need)` | Recommend |
| `derived` | `summary` / `graph` | Derived intelligence views |
| `getRuntimeStatus()` | readiness | Metadata |

Exports relacionados: `create*Service()`, `*ServicePort`, DTOs `Kl*View`, `KlServiceError`, `KNOWLEDGE_LAYER_RUNTIME`, `KL_PUBLIC_CONTRACTS`.

### 5.3 Quem pode chamar o quê

| Chamador | Pode chamar KS? | Observação |
|----------|-----------------|------------|
| Learning Engine | **Sim** | Único caminho KL para product consumers |
| Mentor AI | **Sim** | Conhecimento grounded; sem internals |
| Dashboard / Session / Guided / Coach / Review / Practice | **Não** | Somente LE |
| Search Runtime / Intelligence Runtime | N/A | Internos; não são consumidores |

### 5.4 Nunca público

- `knowledge_layer/search/**` (exceto via KS)
- `knowledge_layer/intelligence/**` (exceto via KS)
- `createSearchRuntime` / `createIntelligenceRuntime`
- Aggregates, Repositories, Rows físicas
- Asset, Embedding, Index
- Contest `knowledge*` como substituto de KS
- Qualquer segunda fachada “privilegiada”

### 5.5 Contrato de não-expansão indevida

Sprint 4 **pode** adaptar facades/adapters de consumo no LE e Mentor AI.  
Sprint 4 **não deve** criar nova porta pública, nem expor factories de runtime, nem promover DTOs internos a superfície de produto.

Evolução do contrato completo KL-07 permanece rastreio P2 — não bloqueia Consumer Integration sobre a superfície thin+ já aprovada.

---

## 6. Learning Engine após a Integração

### 6.1 Responsabilidade exata

Após a Consumer Integration, o Learning Engine:

1. Continua owner exclusivo de **estratégia pedagógica**.
2. Orquestra Dashboard, Study Session, Guided Study, Coach, Review e Practice.
3. Decide **quando** consumir Knowledge Services.
4. Decide **como** aplicar Outcomes às regras pedagógicas, missões e sessões.
5. Combina Signals/Recommendations com estado do aluno (progresso, revisão, missão).
6. Expõe aos product consumers apenas superfícies `@/learning_engine`.
7. Preserva Contest knowledge port como domínio separado (G-01) — sem confundir com KS.

### 6.2 O Learning Engine não poderá

| Proibido | Motivo |
|----------|--------|
| Executar Search | Locate pertence ao Search Runtime via KS |
| Interpretar contexto (Intelligence) | Interpret pertence ao Intelligence Runtime via KS |
| Gerar Recommendation (KL) | Recommend pertence a KL-06.2 via KS |
| Montar Assembled Context internamente | Assembly pertence ao Search Runtime via KS |
| Importar `knowledge_layer/search/**` ou `intelligence/**` | Bypass da porta pública |
| Escrever `kl_core` / `kl_search` / `kl_intelligence` | Mutação / ownership proibidos |
| Tornar-se owner de Consumer Context | KL-06.4 |
| Criar `dashboard.service` / `recommendation.service` de produto que contorne LE barrel | LE-11/12 |

### 6.3 O Learning Engine apenas orquestra

```
Necessidade pedagógica (missão / sessão / revisão / prática / coach)
        ↓
Learning Engine decide consumir KL?
        ↓ sim
Knowledge Services (recommend / interpret / assembleContext / derived)
        ↓
Outcome KL (insumo)
        ↓
Learning Engine aplica regra pedagógica
        ↓
Product Consumer recebe visão orquestrada
```

Recommendation Outcome **informa**.  
Decisão pedagógica **decide**.

---

## 7. Mentor AI

### 7.1 Contrato de consumo

Conforme MAI-01 e este documento:

```
Intenção do estudante
        ↓
Mentor AI
   ├─→ @/learning_engine     → missão · planejamento · progresso · estratégias
   └─→ @/knowledge_layer     → assembled context · recommendation · evidence · graph
        ↓
Resposta conversacional explicável e rastreável
```

### 7.2 Regras

| Pode | Não pode |
|------|----------|
| Consumir KS público | Chamar Search Runtime |
| Consumir LE público | Chamar Intelligence internals |
| Orquestrar conversação | Ser owner de Recommendation / Intelligence |
| Explicar com rastreabilidade até Source (via Outcomes) | Mutar canônico ou pedagogia |
| Combinar LE + KS na resposta | Contornar KS com Contest knowledge como KL |

### 7.3 Sem bypass

- Sem Search direto.
- Sem Intelligence direto.
- Sem Foundation / `kl_core` direto.
- Sem segunda porta.
- Sem import de paths internos `knowledge_layer/**` além do barrel público.

---

## 8. Fluxos Completos

### 8.1 Dashboard

```
Dashboard
    ↓  @/learning_engine
Learning Engine
    ↓  (recomendação / prioridades; missão é LE)
Knowledge Services
    ↓
Knowledge Intelligence          (interpret / recommend conforme necessidade)
    ↓
Search Runtime                  (assemble → retrieve → search, se necessário)
    ↓
Foundation Runtime
    ↓
Outcome / Derived
    ↑
Learning Engine compõe missão + prioridades pedagógicas
    ↑
Dashboard renderiza
```

### 8.2 Study Session

```
Study Session
    ↓  @/learning_engine
Learning Engine
    ↓  assembleContext / recommend / derived.summary
Knowledge Services
    ↓
Intelligence → Search → Foundation
    ↓
Assembled Context / Recommendation / Summary
    ↑
Learning Engine aplica à sessão
    ↑
Study Session executa etapas
```

### 8.3 Guided Study

```
Guided Study
    ↓  @/learning_engine (Session / Guided runtime)
Learning Engine
    ↓  mesmo contrato de Study Session para KL
Knowledge Services
    ↓
Intelligence → Search → Foundation
    ↓
Resposta orquestrada ao modo guiado
```

### 8.4 Coach

```
Coach
    ↓  @/learning_engine
Learning Engine
    ↓  recommend / interpret (evidence) / derived.graph
Knowledge Services
    ↓
Intelligence → Search → Foundation
    ↓
Recommendation · Evidence · Graph
    ↑
Learning Engine produz orientação pedagógica
    ↑
Coach apresenta
```

### 8.5 Review

```
Review
    ↓  @/learning_engine (Review Context)
Learning Engine
    ↓  interpret (review signals · confidence) / recommend se necessário
Knowledge Services
    ↓
Intelligence → Search → Foundation
    ↓
Review Signals · Confidence
    ↑
Learning Engine agenda / prioriza revisão pedagógica
    ↑
Review surface
```

### 8.6 Practice

```
Practice
    ↓  @/learning_engine
Learning Engine
    ↓  recommend / interpret (weakness)
Knowledge Services
    ↓
Intelligence → Search → Foundation
    ↓
Recommendation · Weakness
    ↑
Learning Engine decide prática
    ↑
Practice surface
```

### 8.7 Mentor AI

```
Mentor AI
    ├─→ Learning Engine          (missão · progresso · estratégia)
    └─→ Knowledge Services
              ↓
        Intelligence → Search → Foundation
              ↓
        Assembled Context · Recommendation · Evidence · Graph
    ↓
Mentor AI orquestra resposta conversacional
    ↓
Estudante
```

### 8.8 Learning Engine (como consumidor KL)

```
Learning Engine
    ↓  somente @/knowledge_layer
Knowledge Services
    ↓
Knowledge Intelligence
    ↓
Search Runtime
    ↓
Foundation Runtime
    ↓
Outcomes
    ↑
Learning Engine (insumo pedagógico — nunca verdade canônica)
```

---

## 9. Anti-patterns (proibidos)

| ID | Anti-padrão | Status |
|----|-------------|--------|
| AP-CI-01 | Consumidor de produto chamando Search Runtime | **Proibido** |
| AP-CI-02 | Consumidor de produto chamando Intelligence Runtime | **Proibido** |
| AP-CI-03 | Consumidor de produto chamando Foundation / `kl_core` | **Proibido** |
| AP-CI-04 | Consumidor de produto importando `@/knowledge_layer` | **Proibido** |
| AP-CI-05 | Mentor AI chamando Search Runtime | **Proibido** |
| AP-CI-06 | Mentor AI chamando Intelligence internals | **Proibido** |
| AP-CI-07 | Mentor AI bypassando Knowledge Services | **Proibido** |
| AP-CI-08 | Learning Engine chamando `kl_core` / repos / Aggregates | **Proibido** |
| AP-CI-09 | Learning Engine executando Search / Interpret / Recommend | **Proibido** |
| AP-CI-10 | Learning Engine importando `search/**` ou `intelligence/**` | **Proibido** |
| AP-CI-11 | Search Runtime chamando Intelligence | **Proibido** |
| AP-CI-12 | Foundation Runtime chamando Search | **Proibido** |
| AP-CI-13 | Segunda porta pública de conhecimento | **Proibido** |
| AP-CI-14 | KL dependendo de LE ou Mentor AI | **Proibido** |
| AP-CI-15 | Recriar `dashboard.service` / recommendation de produto fora do LE | **Proibido** |
| AP-CI-16 | Usar Contest `knowledge*` como substituto de Knowledge Services | **Proibido** |
| AP-CI-17 | Expor `createSearchRuntime` / `createIntelligenceRuntime` a consumers | **Proibido** |
| AP-CI-18 | Product UI montando prompts com Chunk/Index/Embedding crus | **Proibido** |

---

## 10. Invariantes CI-*

| ID | Invariante |
|----|------------|
| **CI-01** | Product Consumers → apenas Learning Engine |
| **CI-02** | Learning Engine → KL apenas via Knowledge Services |
| **CI-03** | Mentor AI → KL apenas via Knowledge Services |
| **CI-04** | Mentor AI → pedagogia apenas via Learning Engine público |
| **CI-05** | Foundation / Search / Intelligence permanecem fechados |
| **CI-06** | Nenhuma migration de schema KL é exigida para Consumer Integration |
| **CI-07** | Nenhuma capability KL é redefinida |
| **CI-08** | LE não executa Search / Interpret / Recommend |
| **CI-09** | Preference de consumo LE = Recommendation (KL-06.3) |
| **CI-10** | Consumer Context (KL-06.4) permanece visão conceitual — não DTO novo obrigatório |
| **CI-11** | `consumersWired` só vira `true` após wiring validado (PRs CI + testes) |
| **CI-12** | Regressão Foundation + Search + Intelligence permanece verde |
| **CI-13** | G-01 Contest knowledge ≠ Knowledge Layer Runtime |
| **CI-14** | Rastreabilidade até Source preservada em todo Outcome consumido |

---

## 11. Runtime Metadata (alvo Sprint 4)

| Momento | Meta |
|---------|------|
| Design (este documento) | `consumer-integration-design` |
| Pós AV-CI-01 PASS | Autoriza PR-CI-01… |
| Pós PR-CI-03 (LE wiring) | `learning-engine-ks-wired` |
| Pós PR-CI-04 (Dashboard) | `dashboard-consumer-wired` · `consumersWired.dashboard: true` |
| Pós PR-CI-09 (Mentor) | `mentor-ai-ks-wired` |
| Pós PR-CI-10 | `architecture-tests-ci` · regressões verdes |
| Pós PR-CI-11 | `consumer-integration-complete` · `consumersWired: true` (quando aplicável) |
| Permanentes | `foundation-runtime-complete` · `search-runtime-complete` · `intelligence-runtime-complete` |

Regras:

1. Metadata de Consumer Integration **não** altera status permanentes de Foundation/Search/Intelligence.
2. Readiness de consumers é lida via Services/LE metadata — nunca via schemas físicos.
3. `consumersWired: false` permanece até o wiring real validado por testes AT-CI-*.

---

## 12. Non-goals da Sprint 4

| Non-goal | Motivo |
|----------|--------|
| Novo schema `kl_*` | Runtimes fechados |
| Redesign KS thin+ → KL-07 completo | P2 / evolução posterior |
| LLM / prompts / agentes Mentor | Infra; fora do núcleo de integração |
| Algoritmos avançados de ranking | Intelligence já entregue no núcleo |
| Flashcards / Analytics wiring completo | Fora do núcleo PR-CI |
| Fusão Contest knowledge × KL | G-01 |
| Endpoints HTTP novos obrigatórios | Fora deste contrato |
| Mutação canônica por consumers | Proibido |

---

## 13. Roadmap Sprint 4

```
CI-01 Architecture
  → AV-CI-01 Architecture Gate
  → PR-CI-01 Consumer Boundary
  → PR-CI-02 Knowledge Services Integration
  → PR-CI-03 Learning Engine Wiring
  → PR-CI-04 Dashboard Integration
  → PR-CI-05 Study Session Integration
  → PR-CI-06 Coach Integration
  → PR-CI-07 Review Integration
  → PR-CI-08 Practice Integration
  → PR-CI-09 Mentor AI Integration
  → PR-CI-10 Architecture Tests
  → PR-CI-11 Cleanup
  → AV-CI-02 Final Validation
```

Guided Study é coberto sob o boundary de Session (PR-CI-01 / PR-CI-05), sem PR dedicado, por ser modo operacional da mesma superfície.

Detalhamento: Epic Plan CI-IMPLEMENTATION-01.

---

## 14. PR Breakdown (visão arquitetural)

| Ordem | PR | Nome | Entrega |
|------:|----|------|---------|
| 0 | AV-CI-01 | Architecture Gate | Autoriza implementação |
| 1 | PR-CI-01 | Consumer Boundary | Freeze de imports e fronteiras oficiais |
| 2 | PR-CI-02 | Knowledge Services Integration | Contratos de consumo KS estáveis para LE/Mentor |
| 3 | PR-CI-03 | Learning Engine Wiring | LE → KS operacional (sem Search/Interpret/Recommend no LE) |
| 4 | PR-CI-04 | Dashboard Integration | recommendations · priorities · mission |
| 5 | PR-CI-05 | Study Session Integration | assembled context · recommendations · summary (+ Guided) |
| 6 | PR-CI-06 | Coach Integration | recommendations · evidence · graph |
| 7 | PR-CI-07 | Review Integration | review signals · confidence |
| 8 | PR-CI-08 | Practice Integration | recommendation · weakness |
| 9 | PR-CI-09 | Mentor AI Integration | KS + LE públicos; zero bypass |
| 10 | PR-CI-10 | Architecture Tests | AT-CI-* + regressão AT-*/AT-SR-*/AT-INT-* |
| 11 | PR-CI-11 | Cleanup | Docs sync · metadata · `consumer-integration-complete` |
| 12 | AV-CI-02 | Final Validation | Encerra Sprint 4 |

---

## 15. Relação com contratos anteriores

| Contrato | Relação |
|----------|---------|
| KL-06.3 | Fronteira LE ↔ KL **preservada**; Sprint 4 operacionaliza o consumo |
| KL-06.4 | Consumer Context **preservado** como visão conceitual comum |
| KL-SR-01 / KL-INT-01 | Runtimes **fechados**; só consumidos via KS |
| LE-11 / LE-12 | Barrel LE permanece porta pedagógica de product consumers |
| MAI-01 | Mentor AI permanece orquestrador conversacional; wiring na Sprint 4 |
| G-01 | Contest knowledge permanece namespace separado |

---

## 16. Diagramas

### 16.1 Plataforma (C4-L1)

```
┌─────────────────────────────────────────────────────────────────┐
│ Applications                                                     │
│  Dashboard · Session · Guided · Coach · Review · Practice · MAI │
└───────────────┬───────────────────────────────┬─────────────────┘
                │                               │
                ▼                               ▼
┌───────────────────────────┐     ┌─────────────────────────────┐
│     LEARNING ENGINE       │────▶│   KNOWLEDGE SERVICES        │
│     (pedagogia)           │     │   @/knowledge_layer         │
└───────────────────────────┘     └──────────────┬──────────────┘
                                                 ▼
                                  ┌─────────────────────────────┐
                                  │ Knowledge Intelligence      │
                                  └──────────────┬──────────────┘
                                                 ▼
                                  ┌─────────────────────────────┐
                                  │ Search Runtime              │
                                  └──────────────┬──────────────┘
                                                 ▼
                                  ┌─────────────────────────────┐
                                  │ Foundation Runtime          │
                                  └─────────────────────────────┘
```

### 16.2 Separação de autoridade

```
Pedagogia          → Learning Engine
Conversação        → Mentor AI
Conhecimento       → Knowledge Layer (via Knowledge Services)
Locate/Select/Org  → Search Runtime
Interpret/Recommend→ Intelligence Runtime
Canônico           → Foundation Runtime
```

---

## 17. Decisões de governança (G-CI-*)

| ID | Decisão |
|----|----------|
| **G-CI-01** | Product Consumers nunca acessam `@/knowledge_layer` |
| **G-CI-02** | Learning Engine é o único orquestrador pedagógico de product consumers |
| **G-CI-03** | Mentor AI consome KS + LE públicos; nunca runtimes internos |
| **G-CI-04** | Foundation / Search / Intelligence intocados em redesign |
| **G-CI-05** | Sem migrations KL na Sprint 4 |
| **G-CI-06** | Guided Study sob Study Session (sem PR dedicado) |
| **G-CI-07** | Preferência LE = Recommendation |
| **G-CI-08** | AT-CI-* obrigatórios antes de AV-CI-02 |
| **G-CI-09** | `consumersWired` só após wiring validado |
| **G-CI-10** | Contest knowledge port permanece fora da porta KS |

---

## 18. Architecture Gate

Este desenho é auditado por **AV-CI-01**.  
Implementação só inicia após PASS (ou PASS WITH OBSERVATIONS ratificado).  
Sprint 4 encerra em **AV-CI-02**.

---

## 19. Síntese

A Consumer Integration fecha o ciclo operacional da Knowledge Layer:

> Consumidores pedem experiência → Learning Engine orquestra pedagogia → Knowledge Services entrega conhecimento → Intelligence interpreta e recomenda → Search localiza/seleciona/organiza → Foundation preserva o canônico.

Foundation, Search e Intelligence permanecem **fechados**.  
Knowledge Services permanece a **única porta pública**.  
Learning Engine permanece **orquestrador**, nunca executor de Search/Interpret/Recommend.  
Mentor AI permanece **orquestrador conversacional**, sem bypass.

---

## 20. Artefatos relacionados

| Artefato | Papel |
|----------|-------|
| Este documento (CI-01) | Arquitetura canônica Sprint 4 |
| [`CI_IMPLEMENTATION_01_EPIC_PLAN.md`](../../implementation/consumer_integration/CI_IMPLEMENTATION_01_EPIC_PLAN.md) | Epic Plan |
| [`AV_CI_01_ARCHITECTURE_GATE.md`](../../implementation/consumer_integration/AV_CI_01_ARCHITECTURE_GATE.md) | Gate de desenho |
| KL-06.3 / KL-06.4 | Fronteiras de integração / Consumer Context |
| KL-SR-01 / KL-INT-01 | Runtimes consumidos |
| MAI-01 / LE-11 | Consumidores orquestradores |
