# KL-INT-01 — Knowledge Intelligence Runtime Architecture

| Campo | Valor |
|-------|-------|
| **ID** | KL-INT-01 |
| **Épico** | KL-IMPLEMENTATION-03 · Sprint 3 — Knowledge Intelligence |
| **Tipo** | Arquitetura de runtime (sem implementação) |
| **Status** | Desenho aprovado — AV-INT-01 PASS WITH OBSERVATIONS (ARB · 2026-07-31) |
| **Pré-requisito** | AV-KL-01 Final · PASS WITH OBSERVATIONS · AV-SR-02 · PASS (Search Runtime permanente) |
| **Não altera** | KL-01 … KL-06.4 · Foundation Runtime · Search Runtime · Knowledge Services thin+ existentes |
| **Implementação** | Bloqueada até AV-INT-01 PASS · depois PR-INT-01…PR-INT-0N |

---

## 0. Mandato e limites

### Missão

Projetar **integralmente** a arquitetura do **Knowledge Intelligence Runtime**: o bounded context operacional que materializa as capabilities KL-06.1 (Intelligence) e KL-06.2 (Recommendation) — e as famílias de sinais reutilizáveis da Sprint 3 — sobre Foundation Runtime + Search Runtime + Knowledge Services já consolidados, **sem** redesenhar nenhuma dessas camadas.

### Resultado esperado deste documento

1. Bounded context Intelligence definido (responsabilidades, entidades, aggregates, pipelines, ports, services).
2. Famílias de capacidade (Signals, Recommendation, Ranking, Evidence, Confidence, Priority, Weakness, Review) especificadas como contratos de interpretação — sem algoritmos.
3. Integração com Search Runtime restrita a **Assembled Context** (sem Locate / Select).
4. Extensão thin dos Knowledge Services (`intelligence` / `recommendation`) sem segunda porta.
5. Direção de dependência fechada e não invertível.
6. Integração futura com Learning Engine e Mentor AI delimitada (consumo; sem ownership).
7. Runtime metadata, Roadmap Sprint 3, PR Breakdown e Architecture Gate INT-01.

### Explicitamente fora de escopo (proibido nesta etapa)

| Proibido | Motivo |
|----------|--------|
| Código de runtime Intelligence / Recommendation | Próximas PRs |
| Migrations / DDL / criação de tabelas | Após Gate INT-01 |
| Criação de serviços concretos | Implementação |
| Implementação de IA / LLM / prompts / RAG | Fora do mandato |
| Implementação de algoritmos de recomendação | Fora do mandato |
| Learning Engine Integration operacional | Sprint 4 (KL-06.3) |
| Consumers Mentor AI / Coach / Dashboard reais | Sprint 4+ |
| Redesign de Foundation / Search / KS existentes | Permanentes |
| Mutação de `kl_core` / `kl_search` | Proibido |

### Documentos canônicos respeitados (leitura obrigatória)

| ID | Documento |
|----|-----------|
| KL-01 | `../KNOWLEDGE_LAYER_ARCHITECTURE.md` |
| KL-02 / 02A.* | Domain Model · Entity Catalog · Behavior · Governance |
| KL-03.* | Persistence Strategy · Logical · Physical (`kl_intelligence`) |
| KL-04.* | Ingestion · Chunk · Derived Artifacts · Publication |
| KL-05.1–05.3 | Search · Retrieval · Context Assembly |
| KL-05A | Consumption Architecture Review |
| KL-06.1 | `./KNOWLEDGE_INTELLIGENCE_CAPABILITY.md` |
| KL-06.2 | `./KNOWLEDGE_RECOMMENDATION_CAPABILITY.md` |
| KL-06.3 | `../integration/LEARNING_ENGINE_INTEGRATION_ARCHITECTURE.md` (fronteira futura) |
| KL-06.4 | `../integration/CONSUMER_CONTEXT_ARCHITECTURE.md` (fronteira futura) |
| KL-SR-01 | `../search/SEARCH_RUNTIME_ARCHITECTURE.md` |
| AV-KL-01 / AV-SR-02 | Foundation e Search Runtime permanentes |

Este documento **implementa contratos** KL-06.1 / KL-06.2 em nível de runtime. **Não os substitui.**

---

## 1. Posicionamento na plataforma

### 1.1 Onde o Intelligence Runtime se encaixa

```
┌─────────────────────────────────────────────────────────────────┐
│                    Knowledge Layer Runtime                        │
│                                                                   │
│  ┌──────────────┐   ┌──────────────────┐   ┌──────────────────┐ │
│  │ Foundation   │   │ Search Runtime   │   │ Intelligence     │ │
│  │ (Sprint 1)   │──▶│ (Sprint 2)       │──▶│ (Sprint 3) ←ESTE │ │
│  │ permanente   │   │ permanente       │   │ kl_intelligence  │ │
│  │ kl_core      │   │ kl_search        │   │ Interpret/Rec    │ │
│  │ kl_processing│   │ Search/Ret/Asm   │   │                  │ │
│  └──────────────┘   └──────────────────┘   └──────────────────┘ │
│              ▲                                                    │
│              │ única porta pública                                │
│       Knowledge Services (@/knowledge_layer)                      │
└─────────────────────────────────────────────────────────────────┘
                              ▲
                              │ (Sprint 4 — consumo)
                    Learning Engine / Mentor AI / produto
```

### 1.2 Verbos canônicos (congelados)

| Capability | Verbo | Produto efêmero | Runtime owner |
|------------|-------|-----------------|---------------|
| **Publication** | Autorizar disponibilidade | — | Foundation |
| **Knowledge Search** | Localizar | Search Result | Search Runtime |
| **Knowledge Retrieval** | Selecionar | Retrieval Set | Search Runtime |
| **Knowledge Context Assembly** | Organizar | Assembled Context | Search Runtime |
| **Knowledge Intelligence** | Interpretar | Intelligence Outcome / Signals | **Intelligence Runtime** |
| **Knowledge Recommendation** | Recomendar | Recommendation Outcome | **Intelligence Runtime** |

### 1.3 Premissa operacional Sprint 3

Intelligence Runtime **não** reabre Locate / Select / Assemble.  
Consome **exclusivamente** Assembled Context já elegível (publicado · Scope · ready), obtido pela superfície pública consolidada dos Knowledge Services / contrato de Context Assembly do Search Runtime — **sem** executar Search e **sem** executar Retrieval.

---

## 2. Bounded Context — Intelligence

### 2.1 Definição

**Intelligence** é o bounded context da Knowledge Layer responsável por:

1. **Interpretar** Assembled Context e produzir sinais / insights / decisões reutilizáveis (KL-06.1).
2. **Recomendar** a partir de Intelligence Outcomes (KL-06.2).
3. **Possuir** o schema `kl_intelligence` (canônico organizacional + derivados de inteligência), conforme KL-03.3 — materialização física **após** Gate INT-01.
4. **Expor** interpretações e recomendações **somente** via Knowledge Services.
5. **Permanecer desacoplado** de Learning Engine e Mentor AI (consumidores futuros; nunca owners).

Não é dono da verdade canônica de conteúdo (`kl_core`).  
Não é dono de localização / seleção / organização (`kl_search` / Search Runtime).  
Não autoriza Publication.  
Não conhece estado pedagógico do aluno.

### 2.2 Responsabilidades (in / out)

#### Dentro do contexto

| Responsabilidade | Detalhe |
|------------------|---------|
| Ownership lógico de `kl_intelligence` | Subject · Topic · Concept · Relation (org.); Summary · Graph View (derivados) |
| Interpretação | Assembled Context → Intelligence Outcome |
| Famílias de sinais | Signals · Ranking · Evidence · Confidence · Priority · Weakness · Review |
| Recommendation | Intelligence Outcome → Recommendation Outcome |
| Ports internos de interpretação | Adapters; nunca superfície pública |
| Pacotes efêmeros | Intelligence Outcome · Signal Set · Recommendation Outcome · Ranking View |
| Explicabilidade + rastreabilidade | Toda saída vinculável à cadeia até Source via Assembled Context |
| Enforcement de Scope | Nunca vazar interpretação entre Scopes |

#### Fora do contexto (proibido)

| Não faz | Owner correto |
|---------|---------------|
| Mutar Document / Version / Chunk / Source / Asset | Foundation / `kl_core` |
| Escrever Embedding / Search Index | Search Runtime / `kl_search` |
| Executar Locate (Search) | Search Runtime |
| Executar Select (Retrieval) | Search Runtime |
| Organizar Assembled Context | Search Runtime (Context Assembly) |
| Autorizar Publication | Foundation / Publication |
| Orquestrar Ingestion Job / Freeze / Cutover | `kl_processing` |
| Regras pedagógicas / mastery / cronograma | Learning Engine |
| UX / diálogo / grounding de produto | Mentor AI / produto |
| Expor Asset / Index / Embedding bruto | — (proibido) |
| Contornar Knowledge Services | — (proibido) |

### 2.3 Ubiquitous language (runtime)

| Termo | Significado operacional |
|-------|-------------------------|
| **Interpretation Intent** | Entrada de Intelligence (tipo de sinal / perfil de interpretação + Scope) |
| **Recommendation Intent** | Entrada de Recommendation (tipo de recomendação + Scope) |
| **Assembled Context** | Única entrada de conhecimento; produto do Search Runtime |
| **Intelligence Outcome** | Pacote efêmero de interpretação (sinais / insights / decisões) |
| **Signal** | Elemento atômico de interpretação, tipado por família |
| **Signal Family** | Classe arquitetural de sinal (ver §5) |
| **Recommendation Outcome** | Pacote efêmero de recomendações derivadas de Outcomes |
| **Knowledge Ranking View** | Ordenação / priorização relativa de itens de conhecimento (efêmera) |
| **Learning Evidence Signal** | Evidência *do conhecimento* útil ao aprendizado — não estado do aluno |
| **Knowledge Confidence** | Grau de confiança arquitetural sobre cobertura / grounding do conhecimento |
| **Study Priority Signal** | Prioridade sugerida *do conhecimento* no Scope — sem cronograma LE |
| **Weakness Signal** | Lacuna / fragilidade detectada no conhecimento organizado |
| **Review Signal** | Sinal de reforço / revisão ancorado em conhecimento publicado |
| **Organizational Fact** | Subject / Topic / Concept / Relation em `kl_intelligence` |
| **Intelligence Derived** | Summary / Graph View — regeneráveis, sem autoridade de verdade |

---

## 3. Entidades e Aggregates

### 3.1 Classificação

| Classe | Itens | Persistência |
|--------|-------|--------------|
| **Canônico organizacional (Aggregate-like)** | Subject · Topic · Concept · Relation | `kl_intelligence` (planta KL-03.3) |
| **Derivado durável** | Summary · Graph View | `kl_intelligence` |
| **Efêmero (não Aggregate)** | Intelligence Outcome · Signal · Recommendation Outcome · Ranking View | Sem estrutura física padrão |
| **Canônico referenciado (não owned)** | Chunk · Version · Document · Source · Workspace · Citation | `kl_core` / `kl_publication` (somente leitura indireta via Assembled Context) |
| **Entrada referenciada (não owned)** | Assembled Context | Efêmero do Search Runtime |
| **VO / políticas** | Scope · Interpretation Intent · Signal Family · Confidence Band | Embutidos / metadados |

Intelligence Runtime **não introduz** novas entidades canônicas de conteúdo.  
Outcomes / Signals / Rankings **nunca** viram Aggregates nem tabelas canônicas.

### 3.2 Organizational Facts (`kl_intelligence`)

Alinhados ao Entity Catalog (KL-02A.1) e à planta física (KL-03.3):

| Entidade | Papel runtime | Proibições |
|----------|---------------|------------|
| **Subject** | Matéria / área ampla | ≠ progresso do aluno |
| **Topic** | Assunto temático | ≠ mastery LE |
| **Concept** | Unidade semântica reutilizável | ≠ Chunk; sem Asset |
| **Relation** | Aresta tipada entre identidades | Nunca aponta a Asset |

Escrita organizacional ocorre **apenas** no Intelligence Runtime (Administration pode orquestrar via Services).  
Search Runtime e Foundation **não** escrevem `kl_intelligence`.

### 3.3 Intelligence Derived

| Derivado | Âncora | Natureza |
|----------|--------|----------|
| **Summary** | Citations / Version·Chunk via Assembled Context | Regenerável; não substitui Document |
| **Graph View** | Relations ativas | Regenerável; fato permanece em Relation |

Derivados de inteligência **nunca** vivem em `kl_core` nem em `kl_search`.  
Descarte de Summary / Graph View **nunca** apaga Chunk / Version / Document / Source / Relation factual indevidamente.

### 3.4 Pacotes efêmeros

```
Assembled Context  (entrada — Search Runtime)
        ↓ interpret
Intelligence Outcome
  ├── Signal[]          (tipados por Signal Family)
  ├── Ranking View?     (opcional na mesma interpretação)
  └── Explanation links → itens do Assembled Context → cadeia canônica
        ↓ recommend (capability distinta)
Recommendation Outcome
  └── Recommendation[]  (cada uma ancora em Signal / Outcome)
```

| Pacote | Persistência padrão | Autoridade |
|--------|---------------------|------------|
| Intelligence Outcome | Nenhuma | Nenhuma sobre verdade |
| Signal | Nenhuma | Nenhuma sobre verdade |
| Ranking View | Nenhuma | Nenhuma sobre verdade |
| Recommendation Outcome | Nenhuma | Nenhuma sobre verdade |

---

## 4. Capacidades esperadas (contratos — sem implementação)

Todas as capacidades abaixo são **interpretações arquiteturais** sobre Assembled Context (e, no caso de Recommendation, sobre Intelligence Outcome).  
Nenhuma define algoritmo, modelo, score numérico obrigatório ou regra pedagógica do LE.

### 4.1 Mapa de capacidades

| Capacidade | Verbo | Entrada | Saída | Capability owner |
|------------|-------|---------|-------|------------------|
| **Signals** | Emitir | Assembled Context + Interpretation Intent | Signal Set ⊆ Intelligence Outcome | Intelligence |
| **Recommendation** | Recomendar | Intelligence Outcome + Recommendation Intent | Recommendation Outcome | Recommendation (dentro do BC Intelligence) |
| **Knowledge Ranking** | Ordenar / priorizar conhecimento | Assembled Context (+ sinais) | Ranking View | Intelligence |
| **Learning Evidence** | Evidenciar | Assembled Context | Learning Evidence Signals | Intelligence |
| **Knowledge Confidence** | Avaliar confiança | Assembled Context (+ org. facts opcionais) | Confidence Signals | Intelligence |
| **Study Priority** | Priorizar estudo *do conhecimento* | Assembled Context + sinais | Study Priority Signals | Intelligence |
| **Weakness Detection** | Detectar lacunas | Assembled Context (+ Ranking / Confidence) | Weakness Signals | Intelligence |
| **Review Signals** | Sinalizar reforço | Assembled Context + sinais | Review Signals | Intelligence |

### 4.2 Contratos por capacidade

#### Signals (núcleo)

- Produz sinais arquiteturais reutilizáveis sob um contrato único.
- Todo Signal declara: `signal_family`, Scope, âncoras no Assembled Context, explicabilidade.
- Não localiza, não seleciona, não organiza, não muta canônico.

#### Recommendation

- Consome **apenas** Intelligence Outcome (KL-06.2).
- Não consome Assembled Context diretamente.
- Não define algoritmo; apenas o contrato de Recommendation Outcome.
- Não pertence ao LE, Mentor AI ou Dashboard.

#### Knowledge Ranking

- Ordena / prioriza **itens de conhecimento** já presentes no Assembled Context (ou referenciados por sinais).
- Ranking View é efêmera; não é Search Score nem verdade.
- Não busca novos candidatos (isso seria Locate).

#### Learning Evidence

- Emite evidências de que o **conhecimento publicado** suporta determinado aprendizado / cobertura.
- **Não** lê mastery, tentativas ou estado do aluno (LE).
- LE poderá combinar Evidence Signals com estado pedagógico **na Sprint 4**.

#### Knowledge Confidence

- Expressa confiança arquitetural sobre grounding, cobertura ou consistência do conhecimento organizado.
- Em conflito, canônico publicado vence qualquer Confidence Signal.
- Não é probabilidade de modelo de IA.

#### Study Priority

- Sugere prioridade relativa de **unidades de conhecimento** no Scope.
- Não agenda sessões, não cria missões, não define spaced-repetition schedule (LE).

#### Weakness Detection

- Detecta lacunas / fragilidades **no conhecimento organizado** (cobertura, inconsistência, ausência de âncora).
- Não diagnostica o aluno; diagnostica o conhecimento disponível para consumo.

#### Review Signals

- Emite sinais de reforço / revisão ancorados em conhecimento publicado.
- Não implementa algoritmo de revisão espaçada; apenas o sinal consumível.

### 4.3 Separação normativa permanente

| Camada | Faz | Não faz |
|--------|-----|---------|
| Search Runtime | Locate · Select · Assemble | Interpretar · Recomendar |
| Intelligence Runtime | Interpretar · Recomendar · Sinais | Locate · Select · Assemble · mutar `kl_core`/`kl_search` |
| Learning Engine (futuro) | Pedagogia · progresso · agenda | Ownership de Intelligence |
| Mentor AI (futuro) | Diálogo · grounding de produto | Ownership de Intelligence |

---

## 5. Signal Families (catálogo arquitetural)

| Family ID | Nome | Propósito | Entrada mínima | Saída |
|-----------|------|-----------|----------------|-------|
| `SIG.GENERIC` | Signals | Sinal genérico reutilizável | Assembled Context | Signal |
| `SIG.RANKING` | Knowledge Ranking | Ordem / peso relativo de conhecimento | Assembled Context | Ranking View + Signals |
| `SIG.EVIDENCE` | Learning Evidence | Evidência de conhecimento para aprendizado | Assembled Context | Evidence Signals |
| `SIG.CONFIDENCE` | Knowledge Confidence | Confiança de grounding / cobertura | Assembled Context | Confidence Signals |
| `SIG.PRIORITY` | Study Priority | Prioridade de estudo do conhecimento | Assembled Context + sinais | Priority Signals |
| `SIG.WEAKNESS` | Weakness Detection | Lacunas no conhecimento organizado | Assembled Context + sinais | Weakness Signals |
| `SIG.REVIEW` | Review Signals | Reforço / revisão ancorada | Assembled Context + sinais | Review Signals |
| `REC.OUTCOME` | Recommendation | Conversão de sinais em recomendações | Intelligence Outcome | Recommendation Outcome |

Novas families **estendem** este catálogo sem reabrir Search / Foundation.  
Families **não** autorizam superfície divergente por consumidor.

---

## 6. Pipelines

### 6.1 Interpretation Pipeline (runtime)

```
Consumer
  → Knowledge Services
    → Intelligence Application (Interpret)
      → (obtém) Assembled Context   ← Search Runtime / Context Assembly
                                      [NÃO chama Locate]
                                      [NÃO chama Select]
      → Signal Pipeline (por Family)
      → Intelligence Outcome
    → Deliver DTO público
```

| # | Estágio | Owner | Entrada | Saída | Proibições |
|---|---------|-------|---------|-------|------------|
| 1 | **Authorize Scope** | Shared (Services) | Consumer + Scope | Scope autorizado | Sem Scope |
| 2 | **Obtain Context** | Intelligence via Assembled Context Port | Interpretation Intent + Scope | Assembled Context | Não Locate; não Select; não ler `kl_search` |
| 3 | **Interpret** | Intelligence Domain | Assembled Context + Intent | Signal Set / Outcome parcial | Não mutar canônico; não IA como definição |
| 4 | **Explain & Trace** | Intelligence Domain | Outcome parcial | Outcome com vínculos | Sem Asset/Index/Embedding |
| 5 | **Deliver** | Knowledge Services | Intelligence Outcome | DTO público | Sem estruturas internas |

### 6.2 Recommendation Pipeline (runtime)

```
Consumer
  → Knowledge Services
    → Recommendation Application
      → (obtém) Intelligence Outcome   ← Intelligence Interpret
      → Convert Signals → Recommendations
      → Recommendation Outcome
    → Deliver DTO público
```

| # | Estágio | Owner | Entrada | Saída | Proibições |
|---|---------|-------|---------|-------|------------|
| 1 | **Authorize Scope** | Shared | Consumer + Scope | Scope ok | Sem Scope |
| 2 | **Obtain Signals** | Recommendation → Intelligence | Recommendation Intent | Intelligence Outcome | Não consumir Assembled Context direto |
| 3 | **Recommend** | Recommendation Domain | Outcome + Intent | Recommendation Outcome | Não Locate/Select/Assemble; sem algoritmo neste doc |
| 4 | **Explain & Trace** | Recommendation Domain | Outcome | Outcome vinculável | Sem Asset |
| 5 | **Deliver** | Knowledge Services | Recommendation Outcome | DTO público | Sem leak interno |

### 6.3 Derived Intelligence Pipeline (planejado — pós Gate)

Fatia da etapa 11 / pós-Publication alinhada a KL-04.3, **sem** reordenar o Ingestion Pipeline:

```
Freeze → Cutover → (Search derived: embedding/index) → Publication
                         ↓
              Intelligence derived (summary / graph_view)  ← ownership Intelligence
                         ↓
              Organizational facts (subject/topic/concept/relation) conforme curadoria
```

| Regra | Contrato |
|-------|----------|
| Search derived | Continua em `kl_search` — intocado |
| Intelligence derived | Só em `kl_intelligence` |
| Falha de Summary/Graph | Não invalida Version `ready` nem Publication já autorizada |
| Intelligence **não** rebuilda embeddings/index | A-C7 preservado |

### 6.4 O que os pipelines nunca fazem

- Não executam Search (Locate).
- Não executam Retrieval (Select).
- Não reorganizam Assembled Context.
- Não escrevem `kl_core` / `kl_search`.
- Não chamam Learning Engine / Mentor AI.
- Não promovem Outcome a verdade.
- Não expõem Asset / Embedding / Index row.

---

## 7. Ports e Services

### 7.1 Direção de dependência (obrigatória)

```
Consumers
        ↓
Knowledge Services          (@/knowledge_layer — única porta pública)
        ↓
Knowledge Intelligence      (application + domain)
        ↓
Search Runtime              (somente Assembled Context / Context Assembly)
        ↓
Foundation Runtime          (kl_core · kl_processing · Publication eligibility)
```

**Nunca permitir dependências inversas.**

| De | Para | Status |
|----|------|--------|
| Consumers | `@/knowledge_layer` apenas | Obrigatório |
| Knowledge Services | Intelligence Runtime | Permitido (wiring) |
| Knowledge Services | Search Runtime | Permitido (já existe; Assembly) |
| Intelligence | Search Runtime (Assembled Context) | Permitido |
| Intelligence | Foundation (`kl_core` write) | **Proibido** |
| Intelligence | `kl_search` read/write | **Proibido** |
| Intelligence | Locate / Select APIs | **Proibido** |
| Search Runtime | Intelligence | **Proibido** |
| Foundation | Intelligence | **Proibido** |
| Intelligence | Learning Engine / Mentor AI | **Proibido** |
| Learning Engine / Mentor AI | Intelligence direto (bypass KS) | **Proibido** |

### 7.2 Resolução do consumo de Assembled Context

Contrato normativo (anti-ciclo):

1. **Consumidores** nunca chamam Intelligence Runtime interno.
2. **Knowledge Services** orquestra a superfície pública.
3. **Intelligence** obtém Assembled Context **apenas** via `AssembledContextPort` (contrato de leitura do produto de Context Assembly).
4. `AssembledContextPort` é satisfeito pelo Search Runtime **sem** expor Locate/Select a Intelligence.
5. Intelligence **não** importa adapters de `kl_search`, Embedding ou Search Index.
6. Se a orquestração em KS pré-monta o contexto e o injeta em Intelligence, isso é equivalente e preferível — Intelligence continua sem executar Search/Retrieval.

```
KS.intelligence.interpret(intent, scope)
        │
        ├─▶ AssembledContextPort.ensure(need, scope)  → Search Runtime Assembly
        │         (interno: Locate→Select→Assemble permanecem no Search Runtime)
        │
        └─▶ Interpret(assembled, intent) → Intelligence Outcome DTO
```

### 7.3 Ports internos (não públicos)

| Port | Direção | Contrato |
|------|---------|----------|
| `AssembledContextPort` | Intelligence → Search Runtime | Obter Assembled Context elegível; **sem** Locate/Select na API do port |
| `OrganizationalWritePort` | Intelligence → `kl_intelligence` | CRUD organizacional Subject/Topic/Concept/Relation |
| `OrganizationalReadPort` | Intelligence → `kl_intelligence` | Leitura de fatos org. para enriquecer interpretação |
| `IntelligenceDerivedWritePort` | Intelligence → `kl_intelligence` | Create/obsolete Summary · rebuild Graph View |
| `IntelligenceDerivedReadPort` | Intelligence → `kl_intelligence` | Leitura interna de derivados |
| `InterpretationPort` | Recommendation → Intelligence | Obter Intelligence Outcome |
| `ScopeGatePort` | Shared | Scope autorizado |
| `CanonicalTrailPort` | Intelligence → (via Assembled Context refs) | Reconstruir trilha até Source **sem** ler storage canônico fora do contexto |

Ports **não** incluem: `LocatePort`, `SelectPort`, `DerivedReadPort` de `kl_search`, `CanonicalWritePort`.

### 7.4 Extensão dos Knowledge Services (público — thin+)

A porta pública permanece `@/knowledge_layer`. Sprint 3 **estende** o thin+ da Sprint 2 sem abrir segunda porta.

| Sub-porta pública | Capability | Status Sprint 3 |
|-------------------|------------|-----------------|
| `documents` / `versions` / `ingestion` / `publication` / `citations` | Foundation | Já existente — **não alterar contrato** |
| `search` / `retrieval` / `context` | Search Runtime | Já existente — **não alterar contrato** |
| **`intelligence`** | Interpret → Intelligence Outcome DTO | Novo (após Gate) |
| **`recommendation`** | Recommend → Recommendation Outcome DTO | Novo (após Gate) |

**Contrato de superfície:**

1. Única porta = Knowledge Services.
2. DTOs públicos **nunca** incluem Asset, embedding vector, `search_index` row, Graph View bruto interno, Summary como substituto de Document.
3. Intelligence / Recommendation internos **não** são importáveis por `app/**` / LE / Mentor.
4. LE / Mentor / produto só importam `@/knowledge_layer` (Sprint 4+).
5. Não fundir Interpret + Recommend + Assemble em um único método “RAG/IA” que apague a separação (fachada composta **pode** orquestrar; capabilities permanecem distintas).

### 7.5 Application services (internos ao módulo — planejamento)

| Service interno | Responsabilidade |
|-----------------|------------------|
| `KnowledgeIntelligenceService` | Interpret · orquestra Signal Families |
| `SignalEmissionService` | Materializa Signals tipados |
| `KnowledgeRankingService` | Ranking View |
| `LearningEvidenceService` | Evidence Signals |
| `KnowledgeConfidenceService` | Confidence Signals |
| `StudyPriorityService` | Priority Signals |
| `WeaknessDetectionService` | Weakness Signals |
| `ReviewSignalService` | Review Signals |
| `KnowledgeRecommendationService` | Recommendation Outcome |
| `OrganizationalKnowledgeService` | Subject/Topic/Concept/Relation |
| `IntelligenceDerivedService` | Summary / Graph View lifecycle |

Fachada pública orquestra; **não** implementa regras de domínio nos controllers de app.  
Nenhum destes serviços é criado nesta etapa — apenas arquitetura.

---

## 8. Runtime Metadata

### 8.1 Metadados de desenho (este Gate)

| Chave | Valor |
|-------|-------|
| `architecture.id` | `KL-INT-01` |
| `architecture.gate` | `AV-INT-01` / `INT-01` |
| `bounded_context` | `intelligence` |
| `depends_on` | `foundation-runtime-complete` · `search-runtime-complete` |
| `public_surface` | `@/knowledge_layer` |
| `schema_owner_planned` | `kl_intelligence` |
| `consumes` | `Assembled Context` only |
| `forbids` | `Locate` · `Select` · `kl_core write` · `kl_search *` · `LE` · `Mentor AI` |
| `design_status` | `intelligence-runtime-design` |

### 8.1.1 Metadados pós PR-INT-01 (skeleton)

| Chave | Valor |
|-------|-------|
| `KNOWLEDGE_INTELLIGENCE_RUNTIME.status` | `intelligence-runtime-skeleton` |
| `KNOWLEDGE_INTELLIGENCE_RUNTIME.phase` | `PR-INT-01` |
| `KNOWLEDGE_INTELLIGENCE_RUNTIME.wired` | `false` |
| `KNOWLEDGE_INTELLIGENCE_RUNTIME.foundation` | `foundation-runtime-complete` |
| `KNOWLEDGE_INTELLIGENCE_RUNTIME.search` | `search-runtime-complete` |
| `INTELLIGENCE_RUNTIME_META.persistence` | `false` (DDL = PR-INT-02) |

### 8.1.2 Metadados pós PR-INT-10 (architecture-tests-cleanup)

| Chave | Valor |
|-------|-------|
| `INTELLIGENCE_RUNTIME_META.status` | `architecture-tests-cleanup` |
| `INTELLIGENCE_RUNTIME_META.phase` | `PR-INT-10` |
| `INTELLIGENCE_RUNTIME_META.wired` | `true` |
| `INTELLIGENCE_RUNTIME_META.consumersWired` | `false` |
| `INTELLIGENCE_RUNTIME_META.schemaOwner` | `kl_intelligence` |
| Suite | AT-INT-00…AT-INT-09 (`test:kl-intelligence` / `test:kl`) |
| `intelligence-runtime-complete` | reservado a **PR-INT-11** |

### 8.1.3 Metadados pós PR-INT-11 (intelligence-runtime-complete)

| Chave | Valor |
|-------|-------|
| `INTELLIGENCE_RUNTIME_META.status` | `intelligence-runtime-complete` |
| `INTELLIGENCE_RUNTIME_META.phase` | `PR-INT-11` |
| `KNOWLEDGE_INTELLIGENCE_RUNTIME.status` | `intelligence-runtime-complete` |
| `KNOWLEDGE_INTELLIGENCE_RUNTIME.phase` | `PR-INT-11` |
| `KNOWLEDGE_INTELLIGENCE_RUNTIME.wired` | `true` |
| `KNOWLEDGE_INTELLIGENCE_RUNTIME.foundation` | `foundation-runtime-complete` |
| `KNOWLEDGE_INTELLIGENCE_RUNTIME.search` | `search-runtime-complete` |
| Suite | AT-INT-00…AT-INT-10 (`test:kl-intelligence` / `test:kl`) |
| Gate seguinte | **AV-INT-02** |

### 8.2 Metadados de runtime (após implementação — alcançado)

| Chave | Valor |
|-------|-------|
| `INTELLIGENCE_RUNTIME_META.status` | `intelligence-runtime-complete` |
| `INTELLIGENCE_RUNTIME_META.schemaOwner` | `kl_intelligence` |
| `INTELLIGENCE_RUNTIME_META.publicPorts` | `intelligence` · `recommendation` · `derived` (thin via KS) |
| `INTELLIGENCE_RUNTIME_META.signalFamilies` | catálogo §5 |
| `KNOWLEDGE_LAYER_RUNTIME` | permanece com Foundation + Search + Intelligence flags compostos |

### 8.3 Regras de metadata

1. Metadata de Intelligence **não** altera metadata de Foundation/Search.
2. `search-runtime-complete` e `foundation-runtime-complete` permanecem imutáveis por Sprint 3.
3. Consumers futuros leem readiness via Services/metadata — nunca via schemas físicos.

---

## 9. Contratos públicos (conceituais)

### 9.1 Superfície alvo (pós implementação)

```ts
// Conceitual — NÃO implementar nesta etapa
import { createKnowledgeServices } from '@/knowledge_layer'

const kl = createKnowledgeServices()

// Já consolidado (Sprint 2) — intocado
await kl.context.assembleContext({ need, scope, retrieval_set? })

// Sprint 3 (após PRs)
await kl.intelligence.interpret({ intent, scope, assembled_context? })
await kl.recommendation.recommend({ intent, scope, intelligence_outcome? })
```

### 9.2 Contratos de DTO (conceituais)

| DTO | Contém | Nunca contém |
|-----|--------|--------------|
| `IntelligenceOutcomeView` | Signals tipados · Scope · links de explicabilidade · refs canônicas via Assembled Context | Asset · vector · index row · mastery LE |
| `SignalView` | family · âncoras · explanation · confidence band opcional | Algoritmo · estado do aluno |
| `RankingView` | itens ordenados do contexto · critérios declarativos | Search score interno · Embedding |
| `RecommendationOutcomeView` | recommendations · links a Signals · Scope | Assembled Context bruto obrigatório · Asset |

### 9.3 Contratos já consolidados (consumo obrigatório)

Sprint 3 utiliza **exclusivamente**:

- Knowledge Services barrel `@/knowledge_layer`
- `KlAssembledContextView` / `assembleContext`
- Publication / Scope / cadeias canônicas já enforced pelo Search Runtime
- Invariantes SR-* e Foundation AT-*

Nenhum contrato público Search/Foundation é redesenhado.

---

## 10. Relação com Search Runtime

```
Knowledge Intelligence
        ↓ (Assembled Context only)
Search Runtime — Context Assembly
        ↓
Retrieval → Search → Publication → kl_search → kl_core
```

| Regra | Contrato |
|-------|----------|
| Entrada legítima | Assembled Context |
| Locate | **Proibido** a Intelligence |
| Select | **Proibido** a Intelligence |
| Write `kl_search` | **Proibido** |
| Read `kl_search` | **Proibido** |
| Search Runtime depende de Intelligence? | **Não** |
| Redesign KL-SR-01 / código Search? | **Não** |
| Alias Retrieval Context | Permanece alias de Assembled Context |

Search Runtime permanece **independente** e **permanente**.  
Intelligence é **dependente**.

---

## 11. Relação com Foundation Runtime

| Dimensão | Contrato |
|----------|----------|
| `kl_core` | Somente referências indiretas via Assembled Context; **zero writes** |
| `kl_processing` | Pode sinalizar rebuild de Summary/Graph **sem** Intelligence avançar Job canônico |
| Publication | Pré-condição herdada; Intelligence não publica |
| Asset | Invisível |
| Redesign Foundation | **Proibido** |

```
kl_intelligence  ──reads refs──▶  (via Assembled Context / ids)  kl_core
kl_core          ──✕──▶           kl_intelligence
kl_search        ──✕──▶           kl_intelligence
kl_intelligence  ──✕──▶           kl_search
```

---

## 12. Integração futura com Learning Engine

Contrato herdado de KL-06.3 — **não implementado** na Sprint 3:

```
Learning Engine
        ↓ (somente @/knowledge_layer)
Knowledge Services
        ↓
Intelligence / Recommendation Outcomes
```

| LE pode | LE não pode |
|---------|-------------|
| Consumir Signals / Recommendations via KS (Sprint 4) | Importar `knowledge_layer/intelligence/**` |
| Combinar Evidence/Priority/Review com estado do aluno | Escrever `kl_intelligence` / `kl_core` / `kl_search` |
| Aplicar regras pedagógicas sobre Outcomes | Contornar Assembly / Intelligence |
| Evoluir independentemente | Tornar-se owner de Intelligence |

Sprint 3 **não** cria adapters LE, eventos LE, nem `knowledgePort` Contest wiring.

---

## 13. Integração futura com Mentor AI

```
Mentor AI
        ↓ (somente @/knowledge_layer)
Knowledge Services
        ↓
Assembled Context + Intelligence / Recommendation Outcomes
```

| Mentor AI pode | Mentor AI não pode |
|----------------|--------------------|
| Consumir insights grounded (Sprint 4+) | Ownership de Intelligence |
| Usar Outcomes como base de orientação | Executar Locate/Select/Interpret internos |
| Apresentar explicabilidade ao usuário | Mutar canônico ou derivados KL |

Intelligence permanece **capability da Knowledge Layer**, não do Mentor AI.

---

## 14. Diagramas

### 14.1 Contexto (C4-L1)

```mermaid
flowchart TB
  subgraph Consumers["Consumidores futuros — Sprint 4+"]
    LE[Learning Engine]
    MAI[Mentor AI]
    APP[Apps / Coach / Dashboard]
  end

  KS[Knowledge Services<br/>@/knowledge_layer]

  subgraph IR["Bounded Context Intelligence Runtime"]
    INT[Intelligence — Interpretar]
    SIG[Signal Families]
    REC[Recommendation — Recomendar]
    ORG[Organizational Knowledge]
    DER[Intelligence Derived<br/>Summary · Graph View]
  end

  subgraph SR["Bounded Context Search Runtime — permanente"]
    ASM[Context Assembly]
    SEL[Retrieval]
    LOC[Search]
  end

  subgraph Found["Foundation Runtime — permanente"]
    CORE[(kl_core)]
    PROC[(kl_processing)]
    PUB[Publication Eligibility]
  end

  INTELDB[(kl_intelligence)]
  SEARCHDB[(kl_search)]

  LE --> KS
  MAI --> KS
  APP --> KS
  KS --> INT
  KS --> REC
  KS --> ASM
  INT --> SIG
  REC --> INT
  INT --> ASM
  ASM --> SEL
  SEL --> LOC
  LOC --> PUB
  LOC --> SEARCHDB
  LOC --> CORE
  ORG --> INTELDB
  DER --> INTELDB
  INT -.->|refs via Assembled Context| CORE
```

### 14.2 Containers (módulo — planejamento)

```mermaid
flowchart LR
  subgraph Public["knowledge_layer public"]
    IDX[index.ts barrel]
    PORTS[ports/ intelligence·recommendation]
    SVCS[services/ facade]
  end

  subgraph IntelMod["knowledge_layer/intelligence runtime — futuro"]
    APP_I[application: interpret/recommend]
    DOM_I[domain: signal families]
    ORG_I[organizational + derived lifecycle]
  end

  subgraph SearchMod["knowledge_layer/search — permanente"]
    ASM_S[context assembly]
  end

  subgraph Existing["Foundation — permanente"]
    CORE_A[core/]
    PROC_A[processing/]
  end

  IDX --> SVCS
  SVCS --> PORTS
  SVCS --> APP_I
  APP_I --> DOM_I
  APP_I --> ORG_I
  APP_I -->|AssembledContextPort| ASM_S
  ASM_S --> CORE_A
  ORG_I --> PROC_A
```

### 14.3 Sequência — interpretação

```mermaid
sequenceDiagram
  autonumber
  participant C as Consumer
  participant KS as Knowledge Services
  participant I as Intelligence
  participant A as Context Assembly
  participant R as Retrieval
  participant S as Search
  participant K as kl_core

  C->>KS: interpret(intent, scope)
  KS->>I: interpret(intent, scope)
  I->>A: AssembledContextPort.ensure(need, scope)
  Note over I,A: Intelligence não chama Locate/Select
  A->>R: select(intent, scope)
  R->>S: locate(discovery, scope)
  S->>K: resolve canonical trail
  S-->>R: Search Result
  R-->>A: Retrieval Set
  A-->>I: Assembled Context
  I->>I: emit Signals by Family + explain/trace
  I-->>KS: Intelligence Outcome
  KS-->>C: DTO (sem Asset/Index/Embedding/LE state)
```

### 14.4 Sequência — recomendação

```mermaid
sequenceDiagram
  autonumber
  participant C as Consumer
  participant KS as Knowledge Services
  participant Rec as Recommendation
  participant I as Intelligence

  C->>KS: recommend(intent, scope)
  KS->>Rec: recommend(intent, scope)
  Rec->>I: InterpretationPort.interpret(...)
  I-->>Rec: Intelligence Outcome
  Rec->>Rec: convert Signals → Recommendations
  Rec-->>KS: Recommendation Outcome
  KS-->>C: DTO rastreável até Signals → Assembled Context → Source
```

### 14.5 Dependency Direction (normativa)

```mermaid
flowchart TB
  C[Consumers] --> KS[Knowledge Services]
  KS --> INT[Knowledge Intelligence]
  INT --> SR[Search Runtime]
  SR --> FR[Foundation Runtime]

  LE[Learning Engine] -.->|Sprint 4 only via KS| KS
  MAI[Mentor AI] -.->|Sprint 4+ only via KS| KS

  INT -.->|proibido| LE
  INT -.->|proibido| MAI
  SR -.->|proibido| INT
  FR -.->|proibido| INT
```

---

## 15. Persistência planejada (`kl_intelligence`)

> **Esta etapa não cria migrations, tabelas nem DDL.**  
> A planta permanece a de KL-03.3.

| Estrutura | Classe | Owner escrita | Sprint de materialização |
|-----------|--------|---------------|---------------------------|
| `subject` | Canônico org. | Intelligence | PR-INT-02+ |
| `topic` | Canônico org. | Intelligence | PR-INT-02+ |
| `concept` | Canônico org. | Intelligence | PR-INT-02+ |
| `relation` | Canônico org. | Intelligence | PR-INT-02+ |
| `summary` | Derivado | Intelligence | PR-INT-03+ |
| `graph_view` | Derivado | Intelligence | PR-INT-03+ |
| Outcomes / Signals / Rankings | Efêmero | — | Sem tabela |

**Proibições físicas:**

- Nenhuma estrutura Intelligence em `kl_core` ou `kl_search`.
- Nenhuma FK de `kl_core` / `kl_search` → `kl_intelligence`.
- Nenhuma tabela para Intelligence Outcome / Recommendation Outcome.

---

## 16. Invariantes do Intelligence Runtime (INT-*)

### 16.1 Herdados (não negociáveis)

Incluem K1–K15 / I1–I23 (KL-06.1), R1–R16 / I1–I26 (KL-06.2), SR-01…14 (KL-SR-01), Pub* (KL-04.4), Freeze (KL-02B), D1–D12 (KL-04.3).

### 16.2 Invariantes específicos de runtime (INT-*)

| # | Invariante |
|---|------------|
| **INT-01** | Toda interpretação consome exclusivamente Assembled Context. |
| **INT-02** | Intelligence nunca executa Locate (Search). |
| **INT-03** | Intelligence nunca executa Select (Retrieval). |
| **INT-04** | Intelligence nunca escreve `kl_core` nem `kl_search`. |
| **INT-05** | Intelligence nunca lê `kl_search` (embedding / search_index). |
| **INT-06** | Search Runtime e Foundation nunca dependem de Intelligence. |
| **INT-07** | Outcomes / Signals / Rankings / Recommendations não possuem tabela canônica. |
| **INT-08** | Toda saída é explicável e rastreável até Source via Assembled Context. |
| **INT-09** | DTOs públicos nunca incluem Asset, vector ou index row. |
| **INT-10** | Recommendation consome apenas Intelligence Outcome. |
| **INT-11** | `knowledge_layer/**` continua sem imports de `@/learning_engine` / Mentor AI. |
| **INT-12** | Learning Evidence / Priority / Weakness / Review não embutem estado do aluno. |
| **INT-13** | Em conflito, canônico publicado vence qualquer Outcome / Signal / Ranking. |
| **INT-14** | Única porta pública permanece `@/knowledge_layer`. |
| **INT-15** | Schema planejado `kl_intelligence` nunca recebe entidades de conteúdo de `kl_core`. |
| **INT-16** | Descarte de Summary / Graph View nunca apaga Chunk / Version / Document / Source. |
| **INT-17** | Signal Families não criam superfície divergente por consumidor. |
| **INT-18** | Sprint 3 não implementa integração operacional LE / Mentor AI. |

Violação de qualquer INT-* é **erro arquitetural grave**.

---

## 17. Non-goals da Sprint 3

| Non-goal | Destino |
|----------|---------|
| Código / DDL nesta etapa | Após AV-INT-01 |
| LLM / prompts / agentes | Produto / docs posteriores |
| Algoritmos de recomendação / ranking | Docs / PRs de política posteriores |
| LE consumindo KL real | Sprint 4 |
| Mentor AI wiring | Sprint 4+ |
| Redesign Search / Foundation / KS existentes | Proibido |
| Publication Record obrigatório | KL-09 (P2) |
| Segunda porta pública | Proibido |
| Mastery / sessões / missões na KL | Learning Engine |

---

## 18. Roadmap da Sprint 3

### 18.1 Objetivo da sprint

Materializar o **Intelligence Runtime** sobre Foundation + Search permanentes: boundary `intelligence`, planta `kl_intelligence`, Interpretation + Recommendation pipelines, Signal Families, extensão thin dos Knowledge Services — **sem** acoplar LE / Mentor AI e **sem** alterar Search/Foundation.

### 18.2 Sequência

```
KL-INT-01 Architecture (este documento)
    → AV-INT-01 / Architecture Gate INT-01
    → PR-INT-01 … PR-INT-0N (implementação)
    → AV-INT-02 Final Runtime Validation
    → Sprint 4 Consumer Integration (LE / Mentor) autorizada
```

### 18.3 Entregáveis conceituais

| # | Entregável | Evidência |
|---|------------|-----------|
| 1 | Boundary Intelligence no módulo | Pastas + ESLint + AT |
| 2 | DDL `kl_intelligence` alinhado a KL-03.3 | Migration + AT schema |
| 3 | Organizational facts lifecycle | Serviços internos + testes |
| 4 | Interpretation pipeline + Signal Families | Intelligence Service + AT-INT-* |
| 5 | Recommendation pipeline | Recommendation Service + testes |
| 6 | Summary / Graph View lifecycle | Derived service + testes |
| 7 | Extensão Knowledge Services | Ports `intelligence` / `recommendation` |
| 8 | Suite AT-INT-* + regressão Foundation/Search | `test:kl` expandido |
| 9 | Docs sync + meta `intelligence-runtime-complete` | README + acceptance |

### 18.4 Fases lógicas

| Fase | Foco | Gate |
|------|------|------|
| **3.0 Design** | Este documento | AV-INT-01 |
| **3.1 Boundary + Persistence** | Skeleton + `kl_intelligence` | — |
| **3.2 Interpret Core** | Signals + Outcome | — |
| **3.3 Signal Families** | Ranking · Evidence · Confidence · Priority · Weakness · Review | — |
| **3.4 Recommendation** | Recommendation Outcome | — |
| **3.5 Derived + Services** | Summary/Graph + KS extension | — |
| **3.6 Hardening** | AT-INT-* · cleanup · meta | AV-INT-02 |

---

## 19. PR Breakdown

> Numeração **PR-INT-*** = Sprint 3 Intelligence Runtime.  
> Não redesigna PR-KL-* nem PR-SR-*.  
> **Nenhuma PR abaixo é executada neste documento.**

| Ordem | PR | Nome | Objetivo | Depende de | Fora de escopo |
|------:|----|------|----------|------------|----------------|
| 0 | **AV-INT-01** | Architecture Gate INT-01 | Aprovar KL-INT-01 | Este doc | Código / DDL |
| 1 | **PR-INT-01** | Intelligence Boundary & Module Skeleton | Pastas runtime; ports internos stub; ESLint; zero DDL | AV-INT-01 | Mecanismos; LE |
| 2 | **PR-INT-02** | Physical Persistence `kl_intelligence` | Migration org. + derivados conforme KL-03.3; catálogo físico | PR-INT-01 | Interpretação; IA |
| 3 | **PR-INT-03** | Organizational Knowledge Runtime | Subject/Topic/Concept/Relation lifecycle | PR-INT-02 | Signals; LE |
| 4 | **PR-INT-04** | Assembled Context Port & Interpretation Core | `AssembledContextPort`; Intelligence Outcome; SIG.GENERIC | PR-INT-01 | Families avançadas |
| 5 | **PR-INT-05** | Signal Families — Ranking · Confidence · Evidence | SIG.RANKING / CONFIDENCE / EVIDENCE | PR-INT-04 | Recommendation; LE state |
| 6 | **PR-INT-06** | Signal Families — Priority · Weakness · Review | SIG.PRIORITY / WEAKNESS / REVIEW | PR-INT-05 | Spaced repetition LE |
| 7 | **PR-INT-07** | Recommendation Runtime | REC.OUTCOME; Recommendation Outcome | PR-INT-04 | Algoritmos avançados |
| 8 | **PR-INT-08** | Intelligence Derived Artifacts | Summary + Graph View lifecycle | PR-INT-03 | LLM summarization real |
| 9 | **PR-INT-09** | Knowledge Services Extension | Ports públicos `intelligence` / `recommendation`; factory | PR-INT-07 | Contrato KL-07 infinito |
| 10 | **PR-INT-10** | Architectural Tests AT-INT | Suite INT-*; regressão AT + AT-SR | PR-INT-09 | Features novas |
| 11 | **PR-INT-11** | Final Cleanup & Docs Sync | README; acceptance; meta `intelligence-runtime-complete` | PR-INT-10 | — |
| 12 | **AV-INT-02** | Final Runtime Validation | Gate pós-implementação; autoriza Sprint 4 | PR-INT-11 | Redesign |

### 19.1 Critérios de aceite por PR (resumo)

| PR | Aceite mínimo |
|----|---------------|
| PR-INT-01 | Boundary; zero import LE/Mentor; Search/Foundation intocados |
| PR-INT-02 | Estruturas só em `kl_intelligence`; sem derivados em `kl_core`/`kl_search` |
| PR-INT-03 | Org. facts sem mastery; Relations sem Asset |
| PR-INT-04 | Interpret só via Assembled Context; INT-01…05 testáveis |
| PR-INT-05/06 | Families emitem Signals explicáveis; sem estado do aluno |
| PR-INT-07 | Recommend só via Intelligence Outcome; R5/INT-10 |
| PR-INT-08 | Summary/Graph regeneráveis; falha ≠ invalidate ready |
| PR-INT-09 | Barrel único; DTOs limpos; sem leak `intelligence/` |
| PR-INT-10 | AT-INT verdes + regressão Foundation/Search |
| PR-INT-11 | Docs sync; meta complete |

### 19.2 Decisões pré-PR (Sprint 3)

| ID | Decisão |
|----|----------|
| **G-INT-01** | Intelligence Runtime sob `knowledge_layer/intelligence/**`; docs KL-06.* permanecem contratos |
| **G-INT-02** | Sprint 3 = Intelligence + Recommendation architecture/runtime; sem LE/Mentor wiring |
| **G-INT-03** | Consumo de conhecimento = Assembled Context only |
| **G-INT-04** | Recommendation é capability do BC Intelligence, contrato separado (KL-06.2) |
| **G-INT-05** | Signal Families são extensíveis sem nova porta pública |
| **G-INT-06** | Nenhuma tabela para Outcomes / Signals / Rankings |
| **G-INT-07** | `kl_intelligence` materializa KL-03.3 sem reabrir KL-03 |
| **G-INT-08** | KS extension thin+; Search/Foundation ports preservados |

---

## 20. Architecture Gate INT-01

| Campo | Valor |
|-------|-------|
| **Gate** | AV-INT-01 / Architecture Gate INT-01 |
| **Tipo** | Architecture Review Board — validação do **desenho** (não do runtime) |
| **Após** | KL-INT-01 (este documento) |
| **Antes de** | PR-INT-01 |
| **Fecha** | Fase de desenho do Intelligence Runtime |
| **Autoriza** | Implementação Sprint 3 (PR-INT-01…) |
| **Não fecha** | Sprint 3 runtime · Épico KL-10 · Sprint 4 LE |

### 20.1 Mandato do Gate

Auditar se a arquitetura proposta:

1. Respeita integralmente KL-01…KL-06.4, KL-SR-01, AV-KL-01 e AV-SR-02.
2. Não redesenha Foundation Runtime nem Search Runtime.
3. Preserva separação Locate × Select × Assemble × Interpret × Recommend.
4. Consome apenas Assembled Context (sem Locate/Select).
5. Isola persistência planejada em `kl_intelligence`.
6. Mantém dependências unidirecionais obrigatórias.
7. Define extensão de Knowledge Services sem segunda porta.
8. Mantém desacoplamento de Learning Engine e Mentor AI.
9. Entrega PR Breakdown executável.
10. Não inclui código, migrations, tabelas ou serviços concretos nesta etapa.

### 20.2 Checklist de conformidade

| # | Critério | Evidência neste doc | Status |
|---|----------|---------------------|--------|
| G1 | Bounded context Intelligence com in/out claros | §2 | ☐ |
| G2 | Entidades alinhadas ao Entity Catalog / KL-03.3 | §3 · §15 | ☐ |
| G3 | Sem novos Aggregates canônicos de conteúdo | §3.1 | ☐ |
| G4 | Capacidades Signals…Review especificadas sem algoritmos | §4 · §5 | ☐ |
| G5 | Interpretation pipeline sem Locate/Select | §6.1 | ☐ |
| G6 | Recommendation pipeline consome só Intelligence Outcome | §6.2 | ☐ |
| G7 | Ports + AssembledContextPort; sem ports de Search/Retrieval | §7.3 | ☐ |
| G8 | Dependency Direction Consumers→KS→INT→SR→Foundation | §7.1 · §14.5 | ☐ |
| G9 | `kl_core` / `kl_search` intocados | §10 · §11 | ☐ |
| G10 | Extensão KS sem segunda porta / sem redesign Search ports | §7.4 · §9 | ☐ |
| G11 | LE / Mentor AI apenas integração futura | §12 · §13 | ☐ |
| G12 | Runtime Metadata definido | §8 | ☐ |
| G13 | Invariantes INT-01…18 | §16 | ☐ |
| G14 | Non-goals explícitos | §17 | ☐ |
| G15 | Roadmap Sprint 3 | §18 | ☐ |
| G16 | PR Breakdown ordenado | §19 | ☐ |
| G17 | Zero DDL/código como entrega deste Gate | §0 · este gate | ☐ |
| G18 | Diagramas de contexto / sequência / dependência | §14 | ☐ |

### 20.3 Critérios de veredito

| Veredito | Condição |
|----------|----------|
| **PASS** | Todos G1–G18 satisfeitos; zero redesign de fundação/search |
| **PASS WITH OBSERVATIONS** | G1–G18 satisfeitos; apenas débitos P2 rastreados |
| **FAIL** | Redesign Foundation/Search; Intelligence executa Locate/Select; writes em `kl_core`/`kl_search`; segunda porta; dependência LE/Mentor; Outcomes como verdade canônica |

### 20.4 Débitos rastreados (não bloqueantes do Gate de desenho)

| ID | Item | Destino |
|----|------|---------|
| P2-04 | KL-07 contrato completo | Evolução contínua; Sprint 3 = extensão thin+ |
| A-C7 | Embedding ownership | Preservado: Search escreve `kl_search`; Intelligence não |
| ALG-01 | Políticas finas de ranking / confidence | PRs de política pós core |
| LLM-01 | Summarization real / grounding LLM | Fora Sprint 3 core; derivado pode stub |
| LE-01 | Wiring Learning Engine | Sprint 4 |
| MAI-01 | Wiring Mentor AI | Sprint 4+ |

### 20.5 Declaração para o ARB

Este Gate **não implementa código**.  
**Não cria migrations.**  
**Não cria tabelas.**  
**Não cria serviços.**  
**Não implementa IA.**  
**Não implementa recomendações.**  
**Não implementa Learning Engine Integration.**

Aprova o **desenho** do Knowledge Intelligence Runtime como base das PRs PR-INT-01…11.

**Veredito proposto ao ARB:** `PASS WITH OBSERVATIONS` — arquitetura suficiente para iniciar implementação da Sprint 3, com políticas finas de scoring, summarization real e wiring LE/Mentor explicitamente diferidos.

---

## 21. Mapa de compliance (INT-01 × runtimes permanentes)

| Eixo | Fundação / Search | Intelligence Runtime | Resultado |
|------|-------------------|----------------------|-----------|
| Cadeia Source→…→Chunk | KL-01/02/03 | Via Assembled Context apenas | Preservado |
| Freeze imutável | KL-02B | Derivados Intelligence pós-ready | Preservado |
| Locate ≠ Select ≠ Assemble | KL-SR-01 | Não reabre estágios | Preservado |
| Interpret ≠ Recommend | KL-06.1/06.2 | Pipelines distintos | Preservado |
| `kl_search` ownership | Search | Zero touch | Preservado |
| `kl_core` ownership | Foundation | Zero write | Preservado |
| Porta única Services | PR-KL-06 / PR-SR-07 | Extensão thin+ | Preservado |
| KL ↛ LE | AT-02 / SR-10 | INT-11 / INT-18 | Preservado |
| Assembled Context only | KL-06.1 | INT-01…03 | Preservado |
| Foundation/Search permanentes | AV-KL-01 / AV-SR-02 | Não alterados | Preservado |

---

## 22. Síntese canônica

O **Knowledge Intelligence Runtime** é o bounded context que:

- materializa **Interpret → Recommend** sobre Assembled Context;
- possui **`kl_intelligence`** (org. + Summary/Graph View) como planta física (pós Gate);
- trata Outcomes / Signals / Rankings / Recommendations como **efêmeros**;
- **nunca** executa Search ou Retrieval;
- **nunca** modifica `kl_core` / `kl_search`;
- expõe-se **somente** via Knowledge Services;
- permanece **desacoplado** de Learning Engine e Mentor AI;
- prepara a plataforma para Consumer Integration (Sprint 4) **sem** reabrir Foundation ou Search.

```
Consumers
    ↓
Knowledge Services
    ↓
Knowledge Intelligence     ← interpreta / recomenda / emite sinais
    ↓ (Assembled Context only)
Search Runtime             ← organiza / seleciona / localiza (permanente)
    ↓
Foundation Runtime         ← verdade + publication (permanente)
    ↓
Chunk → Version → Document → Source
```

Separação congelada:

| Capability | Responsabilidade |
|------------|------------------|
| **Search** | Localizar |
| **Retrieval** | Selecionar |
| **Context Assembly** | Organizar |
| **Knowledge Intelligence** | Interpretar · Signals · Ranking · Evidence · Confidence · Priority · Weakness · Review |
| **Knowledge Recommendation** | Recomendar a partir de Outcomes |

---

## 23. Artefatos relacionados

| Artefato | Papel |
|----------|-------|
| Este documento | Arquitetura canônica KL-INT-01 |
| [`KNOWLEDGE_INTELLIGENCE_CAPABILITY.md`](./KNOWLEDGE_INTELLIGENCE_CAPABILITY.md) | Contrato capability Interpret |
| [`KNOWLEDGE_RECOMMENDATION_CAPABILITY.md`](./KNOWLEDGE_RECOMMENDATION_CAPABILITY.md) | Contrato capability Recommend |
| [`../search/SEARCH_RUNTIME_ARCHITECTURE.md`](../search/SEARCH_RUNTIME_ARCHITECTURE.md) | Search Runtime permanente |
| [`../persistence/PHYSICAL_PERSISTENCE_MODEL.md`](../persistence/PHYSICAL_PERSISTENCE_MODEL.md) | Planta `kl_intelligence` |
| [`../integration/LEARNING_ENGINE_INTEGRATION_ARCHITECTURE.md`](../integration/LEARNING_ENGINE_INTEGRATION_ARCHITECTURE.md) | Fronteira LE (Sprint 4) |
| [`../integration/CONSUMER_CONTEXT_ARCHITECTURE.md`](../integration/CONSUMER_CONTEXT_ARCHITECTURE.md) | Consumer Context |
| [`../../implementation/kl_sprint_3/AV_INT_01_ARCHITECTURE_GATE.md`](../../implementation/kl_sprint_3/AV_INT_01_ARCHITECTURE_GATE.md) | Gate formal INT-01 |
| [`../../implementation/kl_sprint_3/KL_IMPLEMENTATION_03_EPIC_PLAN.md`](../../implementation/kl_sprint_3/KL_IMPLEMENTATION_03_EPIC_PLAN.md) | Epic plan Sprint 3 |

---

*Mentor Concursos — Knowledge Layer · KL-INT-01 — Knowledge Intelligence Runtime Architecture · Sprint 3 · 2026-07-31*
