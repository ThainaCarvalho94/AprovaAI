# GOV-01 — Architecture Governance

Documento canônico da **governança arquitetural** da plataforma Mentor Concursos.

Consolida e respeita como canônicos e válidos:

- Documentos da Platform:
  - PLA-01 — Platform Architecture
  - PLA-02 — Session Lifecycle Architecture
- Documentos da Knowledge Layer **até KL-06.4**
- Documentos do Learning Engine **LEA-01** e **LE-01 até LE-06**
- Documento do Mentor AI **MAI-01**

**Este documento NÃO define** novas arquiteturas.  
**Não altera** nenhum bounded context, contrato, decisão ou documento aprovado.  
**Não descreve** implementação, código, tecnologias, banco de dados, APIs, eventos nem infraestrutura.

A arquitetura da plataforma encontra-se **aprovada**.  
Este documento **inaugura oficialmente** a fase de Governança Arquitetural.

GOV-01 **governa a evolução**.  
GOV-01 **não redesenha**.  
GOV-01 **não reabre**.

---

## 1. Objetivo

### Missão

Definir **como a arquitetura deverá evoluir** ao longo do desenvolvimento do produto Mentor Concursos — estabelecendo regras, critérios, ownership e processos de aprovação para toda mudança arquitetural futura.

### Resultado esperado

Ao aderir a este contrato de governança, a plataforma garante:

1. Evolução controlada dos bounded contexts aprovados.
2. Classificação explícita de toda mudança arquitetural.
3. Obrigatoriedade de Architecture Decision Records quando cabível.
4. Architecture Review nos pontos de risco corretos.
5. Ownership estável e não ambíguo de cada bounded context.
6. Integração exclusiva por contratos públicos.
7. Versionamento claro dos documentos arquiteturais.
8. Checklist de aceitação para qualquer Pull Request arquitetural.

### O que este documento não é

| Não é | Motivo |
|-------|--------|
| Nova arquitetura de plataforma | PLA-01 permanece canônico |
| Nova arquitetura de Session Lifecycle | PLA-02 permanece canônico |
| Redefinição de Knowledge Layer, Learning Engine ou Mentor AI | Bounded contexts permanecem aprovados e intactos |
| Especificação de implementação | Fora de escopo de governança |
| Definição de tecnologias, banco ou APIs | Infraestrutura / implementação; fora de escopo |
| Substituição de DOMAIN_GOVERNANCE (KL-02A.3) | Governança de domínio da KL permanece no documento respectivo |

### Relação com documentos anteriores

| Documento | Relação com GOV-01 |
|-----------|-------------------|
| **PLA-01** | Permanece canônico; GOV-01 governa como a plataforma evolui sem reabri-lo |
| **PLA-02** | Permanece canônico; alterações de Session Lifecycle exigem Architecture Review |
| **KL-01–KL-06.4** | Permanecem canônicos; Knowledge Layer evolui sob ownership próprio |
| **LEA-01 / LE-01–LE-06** | Permanecem canônicos; Learning Engine evolui sob ownership próprio |
| **MAI-01** | Permanece canônico; Mentor AI evolui sob ownership próprio |
| **KL-02A.3** | Governança de domínio da Knowledge Layer; complementar, não substituído |

---

## 2. Escopo

Este documento define:

| Dimensão | Conteúdo |
|----------|----------|
| **Princípios de evolução** | Normas obrigatórias para qualquer mudança futura |
| **Classificação de mudanças** | Correção, Refatoração, Extensão, Novo Bounded Context, Breaking Change |
| **Architecture Decision Records** | Quando ADR é obrigatório |
| **Architecture Review** | Quando revisão arquitetural é exigida |
| **Critérios para novos módulos** | Condições para ingresso de novos contextos ou consumidores |
| **Critérios para mudanças** | Condições para alterar arquitetura existente |
| **Ownership** | Responsabilidade exclusiva de cada bounded context |
| **Contratos públicos** | Regra de integração exclusiva |
| **Versionamento arquitetural** | Como documentos evoluem, deprecam e arquivam |
| **Processo de aprovação** | Fluxo de autorização de mudanças |
| **Critérios de aceitação** | Checklist obrigatório de Pull Request arquitetural |

### Fora de escopo

- Implementação, código, frameworks ou bibliotecas.
- Tecnologias, provedores ou infraestrutura.
- Banco de dados, schemas, índices ou migrações.
- APIs, eventos, protocolos ou formatos de serialização.
- Redesenho de bounded contexts aprovados.
- Definição de novas capacidades de domínio (pertence aos documentos canônicos de cada contexto).

---

## 3. Contexto Arquitetural Aprovado

A plataforma Mentor Concursos possui arquitetura consolidada e aprovada, composta por:

```
┌─────────────────────────────────────────────────────────────────┐
│                         APPLICATIONS                             │
│  Dashboard · Coach · Study Session · Analytics                   │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                          MENTOR AI                               │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                       LEARNING ENGINE                            │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                       KNOWLEDGE LAYER                            │
└─────────────────────────────────────────────────────────────────┘
```

Além dos bounded contexts, a Platform possui:

| Componente | Documento canônico | Status |
|------------|-------------------|--------|
| **Platform Architecture** | PLA-01 | Aprovado |
| **Session Lifecycle** | PLA-02 | Aprovado |
| **Knowledge Layer** | KL-01–KL-06.4 | Aprovado |
| **Learning Engine** | LEA-01 / LE-01–LE-06 | Aprovado |
| **Mentor AI** | MAI-01 | Aprovado |
| **Applications** | Previstas em PLA-01 | Consumidores previstos |

Esta fase de governança **parte dessa aprovação**.  
Não a questiona.  
Não a reabre.  
Não a substitui.

---

## 4. Princípios de Evolução

Estes princípios são **obrigatórios** para toda evolução arquitetural da plataforma.

| # | Princípio | Significado operacional |
|---|-----------|-------------------------|
| E1 | **Baixo acoplamento** | Nenhum módulo conhece persistência, estruturas internas ou detalhes de implementação de outro |
| E2 | **Alta coesão** | Tudo que pertence a um domínio permanece nesse domínio |
| E3 | **Responsabilidade única** | Nenhum contexto invade o propósito de outro |
| E4 | **Rastreabilidade** | Fundamentação em conhecimento permanece vinculável até a origem canônica |
| E5 | **Explicabilidade** | Orquestrações e orientações inteligentes permanecem compreensíveis e fundamentadas |
| E6 | **Fail closed** | Na ausência de condição válida (identidade, contrato, pré-condição), a operação é recusada — nunca degradada em silêncio |
| E7 | **Isolamento de sessão** | Estado personalizado é particionado por usuário e encerrado pelo Session Lifecycle; não sobrevive a logout |
| E8 | **Independência entre bounded contexts** | Cada contexto evolui sem forçar reabertura mútua |
| E9 | **Contratos públicos exclusivos** | Toda integração ocorre apenas por superfícies públicas estáveis |
| E10 | **Evolução por adição** | Preferir novos consumidores, contratos ou contextos à fusão ou reabertura dos existentes |
| E11 | **Não reabertura silenciosa** | Nenhuma mudança altera arquitetura aprovada sem classificação, registro e aprovação conforme este documento |
| E12 | **Consumo sem ownership** | Consumir uma capacidade não transfere ownership |

Violação de qualquer princípio é **erro arquitetural grave**.

---

## 5. Ownership dos Bounded Contexts

Ownership = **autoridade exclusiva sobre consistência, evolução e contratos públicos** do contexto.  
Consumir não implica ownership.

### 5.1 Matriz de ownership

| Contexto | Owner | Ownership exclusivo | Não ownership |
|----------|-------|---------------------|---------------|
| **Platform** | Platform Architecture | Visão global, direção de dependências, Session Lifecycle, regras de integração entre contextos | Domínio interno de KL, LE ou Mentor AI |
| **Knowledge Layer** | Knowledge Layer | Conhecimento: gestão, publicação, recuperação, inteligência e recomendação | Pedagogia, conversação, superfícies de produto |
| **Learning Engine** | Learning Engine | Pedagogia: estratégia, planejamento, missão, progresso, revisões e aprendizagem | Conhecimento canônico, conversação, UI de produto |
| **Mentor AI** | Mentor AI | Experiência conversacional, orquestração e interação inteligente | Conhecimento, pedagogia, ownership de Applications |
| **Applications** | Product / Applications | Apresentação e execução da experiência de produto | Domínio de KL, LE ou Mentor AI |

### 5.2 Regras de ownership

1. Cada bounded context **evolui independentemente**.
2. Alteração de ownership exige **Architecture Review** e **ADR**.
3. Nenhum contexto pode assumir ownership de outro por conveniência de implementação.
4. Applications **nunca** ownership Knowledge Layer, Learning Engine ou Mentor AI.
5. Platform **consolida e governa fronteiras**; não redefine o interior dos bounded contexts aprovados.
6. Conflitos de autoridade resolvem-se pela matriz de PLA-01:
   - Autoridade de conhecimento → Knowledge Layer
   - Autoridade pedagógica → Learning Engine
   - Autoridade conversacional → Mentor AI
   - Autoridade de apresentação → Applications (sem ownership de domínio)
   - Autoridade de Session Lifecycle → Platform (PLA-02)

### 5.3 Evolução independente

| Contexto | Pode evoluir internamente sem | Não pode evoluir sem |
|----------|-------------------------------|----------------------|
| Knowledge Layer | Alterar LE, Mentor AI ou Applications | Respeitar contratos públicos e direção de dependências |
| Learning Engine | Alterar KL interna, Mentor AI ou Applications | Respeitar contratos públicos da KL e não ownership de conhecimento |
| Mentor AI | Alterar internos de KL/LE | Respeitar contratos públicos e não substituir pedagogia/conhecimento |
| Applications | Alterar bounded contexts | Respeitar contratos públicos e Session Lifecycle |
| Platform | Redefinir domínios internos | Architecture Review para alterações de fronteira ou Session Lifecycle |

---

## 6. Contratos Públicos

### Princípio

Toda integração ocorre **exclusivamente** por contratos públicos.

É **proibido** acessar estruturas internas de outro bounded context.

### Normas

| Norma | Significado |
|-------|-------------|
| **Superfície única legítima** | Contratos públicos são a única via de colaboração entre contextos e Applications |
| **Opacidade interna** | Persistência, pipelines, estruturas e artefatos internos permanecem invisíveis aos consumidores |
| **Estabilidade** | Contratos públicos evoluem versionados; mudanças breaking exigem classificação e aprovação |
| **Sem atalhos** | Nenhum consumidor contorna contrato público por acoplamento interno |
| **Sem superfícies privilegiadas** | Nenhum consumidor anula o contrato comum |

### Proibições

- Ler ou escrever estruturas internas de outro bounded context.
- Dependência de detalhes de persistência alheios.
- Atalhos de Applications ou Mentor AI para Knowledge Layer ou Learning Engine que ignorem contratos públicos.
- Ownership cruzado disfarçado de “integração técnica”.
- Expor internos como se fossem contrato público sem Architecture Review e ADR.

Violação desta seção é **erro arquitetural grave**.

---

## 7. Classificação de Mudanças Arquiteturais

Toda alteração com impacto arquitetural **deve** ser classificada em exatamente uma categoria primária antes de prosseguir.

### 7.1 Correção

| Atributo | Definição |
|----------|-----------|
| **Definição** | Ajuste que restaura conformidade com arquitetura já aprovada, sem alterar intenção, contratos públicos nem ownership |
| **Critérios** | Corrige inconsistência, omissão documental local ou desalinhamento com invariante existente; não introduz capacidade nova; não muda fronteiras |
| **ADR** | Não obrigatório, salvo se a correção revelar exceção permanente |
| **Architecture Review** | Não obrigatório, salvo impacto em contrato público, pipeline, persistência ou Session Lifecycle |
| **Versionamento típico** | Minor (documento) |

### 7.2 Refatoração

| Atributo | Definição |
|----------|-----------|
| **Definição** | Reorganização interna que preserva contratos públicos, ownership e invariantes externos |
| **Critérios** | Melhora coesão ou clareza interna; consumidores externos não precisam mudar comportamento contratual; fronteiras permanecem estáveis |
| **ADR** | Obrigatório se a refatoração alterar modelo canônico permanente ou criar exceção |
| **Architecture Review** | Obrigatório se tocar ownership, contratos públicos, pipeline, persistência ou Session Lifecycle |
| **Versionamento típico** | Minor |

### 7.3 Extensão

| Atributo | Definição |
|----------|-----------|
| **Definição** | Adição de capacidade, consumidor ou superfície pública **compatível** com a arquitetura existente |
| **Critérios** | Respeita direção de dependências; não funde contextos; não acessa internos alheios; preserva rastreabilidade, explicabilidade, fail closed e isolamento de sessão |
| **ADR** | Obrigatório quando a extensão cria decisão permanente ou novo contrato público |
| **Architecture Review** | Obrigatório para novo contrato público, novo módulo relevante ou alteração de pipeline/persistência |
| **Versionamento típico** | Minor (compatível) ou Major (se expandir superfície normativa de forma estrutural) |

### 7.4 Novo Bounded Context

| Atributo | Definição |
|----------|-----------|
| **Definição** | Introdução de um novo domínio com missão, ownership, linguagem e contratos próprios |
| **Critérios** | Missão não coberta pelos contextos existentes; colaboração apenas por contratos públicos; não inverte dependências; não absorve ownership de contextos aprovados; evolui independentemente |
| **ADR** | **Obrigatório** |
| **Architecture Review** | **Obrigatório** |
| **Versionamento típico** | Major (plataforma) + documento canônico próprio do novo contexto |

### 7.5 Breaking Change

| Atributo | Definição |
|----------|-----------|
| **Definição** | Mudança que invalida contrato público, invariante, ownership, direção de dependência ou comportamento arquitetural garantido a consumidores |
| **Critérios** | Consumidores existentes precisam adaptar-se; ou um invariante aprovado deixa de valer; ou uma fronteira é reposicionada |
| **ADR** | **Obrigatório** |
| **Architecture Review** | **Obrigatório** |
| **Versionamento típico** | Major; documento anterior pode ser Deprecated e, após migração, Archived |

### 7.6 Matriz resumida

| Tipo | Pode alterar contrato público? | Pode alterar ownership? | ADR | Architecture Review |
|------|--------------------------------|-------------------------|-----|---------------------|
| Correção | Não | Não | Condicional | Condicional |
| Refatoração | Não | Não | Condicional | Condicional |
| Extensão | Sim (compatível / versionada) | Não | Condicional / Sim se contrato novo | Condicional / Sim se risco |
| Novo Bounded Context | Sim (novos contratos) | Sim (novo owner) | Obrigatório | Obrigatório |
| Breaking Change | Sim | Possível | Obrigatório | Obrigatório |

Classificação ambígua resolve-se **para cima** (maior rigor).

---

## 8. Critérios para Novos Módulos

Um novo módulo, consumidor ou bounded context só é admitido se atender a todos os critérios abaixo.

### 8.1 Critérios obrigatórios

1. **Missão clara** — propósito único e não redundante com contextos aprovados.
2. **Ownership explícito** — owner único e matriz de “pode / não pode”.
3. **Contratos públicos** — integração apenas por superfícies públicas; sem acesso a internos.
4. **Direção de dependências** — respeita Applications → Mentor AI → Learning Engine → Knowledge Layer (ou posicionamento equivalente aprovado via Review).
5. **Princípios de evolução** — E1–E12 aplicáveis sem exceção silenciosa.
6. **Fail closed e isolamento** — se manipular estado personalizado, subordina-se a PLA-02.
7. **Rastreabilidade e explicabilidade** — preservadas quando houver fundamentação em conhecimento ou orquestração inteligente.
8. **Documento canônico** — novo bounded context exige documento arquitetural próprio aprovado.
9. **Classificação** — mudança classificada (Extensão ou Novo Bounded Context).
10. **Aprovação** — Architecture Review e ADR quando exigidos por este documento.

### 8.2 Critérios de rejeição

Um novo módulo é **rejeitado** se:

- fundir responsabilidades de contextos distintos;
- exigir acesso a estruturas internas;
- inverter dependências;
- transferir ownership por conveniência;
- contornar Session Lifecycle;
- degradar fail closed, rastreabilidade ou explicabilidade;
- existir apenas como atalho de implementação sem missão de domínio.

---

## 9. Critérios para Mudanças

Toda mudança arquitetural deve responder, antes da aprovação:

| Pergunta | Resposta esperada |
|----------|-------------------|
| Qual a classificação? | Correção / Refatoração / Extensão / Novo Bounded Context / Breaking Change |
| Qual o owner afetado? | Um owner explícito; se múltiplos, Review obrigatório |
| Altera contrato público? | Se sim → Review + versionamento; se breaking → ADR + Review |
| Altera ownership? | Se sim → ADR + Review |
| Quebra invariante aprovado? | Se sim → Breaking Change + ADR + Review |
| Afeta pipeline, persistência ou Session Lifecycle? | Se sim → Review |
| Exige ADR? | Conforme §10 |
| Exige Architecture Review? | Conforme §11 |
| Preserva E1–E12? | Obrigatório |

### Mudanças permitidas sem reabrir arquitetura

- Extensões compatíveis sob contratos públicos existentes.
- Novos consumidores Applications.
- Refatorações internas que preservem fronteiras.
- Correções de conformidade documental.

### Mudanças que exigem processo completo

- Novo bounded context.
- Breaking change de contrato público.
- Alteração de ownership.
- Alteração de Session Lifecycle.
- Alteração de pipeline ou persistência com impacto arquitetural.
- Qualquer desvio temporário ou exceção permanente.

---

## 10. Architecture Decision Records (ADR)

### Propósito

Registrar decisões arquiteturais de forma permanente, rastreável e revisável — sem confundir ADR com especificação de implementação.

### Obrigatoriedade

ADR é **obrigatório** para:

| Caso | Motivo |
|------|--------|
| **Decisões permanentes** | Escolhas que passam a vincular a evolução futura da arquitetura |
| **Exceções arquiteturais** | Desvios conscientes e justificados de princípio, invariante ou norma de GOV-01 / PLA / contextos |
| **Desvios temporários** | Permissões de prazo limitado; devem declarar condição de encerramento e data-alvo de remoção |

### Quando ADR não é obrigatório

- Correções puramente documentais sem mudança de norma.
- Refatorações internas sem impacto em contratos, ownership ou invariantes.
- Extensões triviais já previstas explicitamente por documento canônico aprovado.

Na dúvida, **produzir ADR**.

### Conteúdo mínimo de um ADR

| Seção | Conteúdo |
|-------|----------|
| **Identificador** | ADR-XXX |
| **Título** | Decisão em uma linha |
| **Status** | Proposed / Accepted / Deprecated / Superseded |
| **Contexto** | Problema e restrições |
| **Decisão** | O que foi decidido |
| **Classificação da mudança** | Conforme §7 |
| **Consequências** | Impactos positivos, negativos e trade-offs |
| **Escopo temporal** | Permanente ou temporário (com critério de saída) |
| **Documentos afetados** | Lista de canônicos impactados |
| **Aprovação** | Registro de Architecture Review quando aplicável |

### Normas

1. ADR aceito torna-se parte do corpus normativo até ser Deprecated ou Superseded.
2. Desvio temporário **sem** ADR é proibido.
3. ADR não substitui documento canônico de bounded context; referencia e condiciona.
4. Breaking Change sem ADR aceito é **bloqueante**.

---

## 11. Architecture Review

### Propósito

Avaliar se uma mudança proposta preserva a arquitetura aprovada, os princípios de evolução e as fronteiras de ownership.

### Quando a Architecture Review é obrigatória

Uma alteração **exige** Architecture Review quando envolver qualquer um dos casos abaixo:

| Gatilho | Exemplos |
|---------|----------|
| **Novo bounded context** | Novo domínio com ownership próprio |
| **Alteração de ownership** | Transferência ou compartilhamento de autoridade entre contextos |
| **Alteração de contratos públicos** | Criação, quebra, expansão incompatível ou redefinição de superfície pública |
| **Alteração de pipeline** | Mudança arquitetural em fluxo de ingestão, publicação, recuperação ou orquestração |
| **Alteração de persistência** | Mudança de fronteira, ownership ou invariantes de persistência (não detalhe técnico) |
| **Alteração de Session Lifecycle** | Qualquer mudança normativa em PLA-02 ou seu comportamento arquitetural |
| **Breaking Change** | Qualquer mudança classificada como Breaking Change |
| **Exceção ou desvio** | Exceção permanente ou desvio temporário de princípio/invariante |

### Quando a Review não é obrigatória

- Correção documental local sem mudança de norma.
- Refatoração interna sem tocar gatilhos acima.
- Extensão já autorizada explicitamente por canônico aprovado e sem novo contrato.

### Resultado da Review

| Resultado | Significado |
|-----------|-------------|
| **Aprovado** | Mudança pode seguir para versionamento e integração normativa |
| **Aprovado com condições** | Exige ADR, ajustes de fronteira ou restrições temporais |
| **Rejeitado** | Mudança viola princípios, ownership, contratos ou invariantes |
| **Devolver para reclassificação** | Classificação inadequada; processo reinicia |

Architecture Review **não redesenha** a solução.  
Decide conformidade com a arquitetura aprovada e com GOV-01.

---

## 12. Processo de Aprovação

### Fluxo obrigatório

```
1. Proposta de mudança
        │
        ▼
2. Classificação (§7)
        │
        ▼
3. Avaliação de ADR (§10) ──── se obrigatório → redigir ADR
        │
        ▼
4. Avaliação de Architecture Review (§11)
        │
        ├── não exigida → seguir critérios de aceitação (§13)
        │
        └── exigida → Review
                │
                ├── rejeitado → encerrar / reformular
                └── aprovado / aprovado com condições
                        │
                        ▼
5. Checklist de aceitação (§13)
        │
        ▼
6. Versionamento do documento (§14)
        │
        ▼
7. Integração ao corpus canônico
```

### Regras do processo

1. Nenhuma mudança arquitetural entra no corpus canônico sem classificação.
2. Breaking Change e Novo Bounded Context **nunca** bypassam Review + ADR.
3. Desvio temporário exige ADR com critério de saída; vencido o prazo sem resolução, o desvio é tratado como não conformidade.
4. Aprovação de implementação **não** substitui aprovação arquitetural.
5. Pull Request arquitetural sem checklist §13 completo é **incompleto**.

### Autoridade de aprovação

| Tipo de mudança | Autoridade mínima |
|-----------------|-------------------|
| Correção / Refatoração sem gatilhos de Review | Owner do bounded context afetado |
| Extensão com novo contrato público | Owner + Architecture Review |
| Novo Bounded Context | Architecture Review + ADR aceito |
| Breaking Change | Architecture Review + ADR aceito |
| Alteração de Platform / Session Lifecycle | Architecture Review obrigatória |
| Exceção / desvio | Architecture Review + ADR |

---

## 13. Critérios de Aceitação — Pull Request Arquitetural

Todo Pull Request que altere documento arquitetural canônico, ADR normativo ou fronteira de contexto deve passar pelo checklist abaixo.

### Checklist obrigatório

| # | Critério | Pergunta |
|---|----------|----------|
| C1 | **Ownership** | Respeita ownership do(s) bounded context(s) afetado(s)? |
| C2 | **Contrato público** | Altera contrato público? Se sim, está classificado e versionado? |
| C3 | **Estruturas internas** | Evita acesso ou exposição de estruturas internas de outro contexto? |
| C4 | **Invariantes** | Quebra invariantes aprovados? Se sim, está como Breaking Change com ADR + Review? |
| C5 | **Princípios** | Preserva E1–E12 (acoplamento, coesão, responsabilidade, rastreabilidade, explicabilidade, fail closed, isolamento, independência)? |
| C6 | **ADR** | Exige ADR? Se sim, o ADR está presente, completo e no status adequado? |
| C7 | **Architecture Review** | Exige Architecture Review? Se sim, há resultado registrado (aprovado / condicional)? |
| C8 | **Classificação** | A mudança está classificada (Correção / Refatoração / Extensão / Novo Bounded Context / Breaking Change)? |
| C9 | **Dependências** | Mantém a direção canônica de dependências? |
| C10 | **Session Lifecycle** | Se tocar estado personalizado ou autenticação/sessão, respeita PLA-02? |
| C11 | **Escopo documental** | O PR permanece em governança/arquitetura e não introduz implementação, tecnologia ou banco? |
| C12 | **Versionamento** | O documento afetado tem evolução de versão correta (Minor / Major / Deprecated / Archived)? |

### Resultado

| Estado | Condição |
|--------|----------|
| **Aceito** | Todos os critérios aplicáveis satisfeitos |
| **Bloqueado** | Qualquer critério obrigatório falho ou não respondido |
| **Condicional** | Aceito apenas após ADR/Review/ajustes explícitos pendentes |

Pull Request arquitetural **bloqueado** não integra o corpus canônico.

---

## 14. Versionamento Arquitetural

Documentos arquiteturais evoluem de forma explícita.  
Versionamento aqui é **normativo-documental**, não de biblioteca ou API de runtime.

### 14.1 Estados e tipos de evolução

| Tipo / estado | Significado | Quando usar |
|---------------|-------------|-------------|
| **Minor** | Evolução compatível: esclarecimento, extensão não breaking, correção alinhada à intenção existente | Não invalida consumidores nem invariantes |
| **Major** | Evolução estrutural ou breaking: novo contexto, quebra de contrato, mudança de ownership, alteração de Session Lifecycle normativa | Exige Review; ADR quando §10 aplicar |
| **Deprecated** | Documento (ou seção) ainda válido temporariamente, mas marcado para substituição | Deve indicar sucessor e horizonte de migração |
| **Archived** | Documento retirado do corpus normativo ativo | Somente após migração concluída ou superação formal |

### 14.2 Regras

1. Todo documento canônico declara identificação estável (ex.: GOV-01, PLA-01, KL-01).
2. Mudança Minor não pode silenciar Breaking Change.
3. Documento Deprecated permanece consultável e vinculante até Archived.
4. Documento Archived **não** autoriza novas implementações.
5. Supersessão de ADR ou documento exige referência explícita ao sucessor.
6. GOV-01 governa o versionamento; não versiona código nem schemas.

### 14.3 Relação mudança → versão

| Classificação | Versionamento documental típico |
|---------------|----------------------------------|
| Correção | Minor |
| Refatoração | Minor |
| Extensão compatível | Minor |
| Extensão estrutural de superfície normativa | Major |
| Novo Bounded Context | Major + novo documento canônico |
| Breaking Change | Major (+ Deprecated/Archived do artefato substituído, se houver) |

---

## 15. Invariantes de Governança

| # | Invariante |
|---|------------|
| G1 | A arquitetura aprovada **não** é reaberta sem classificação, ADR (quando exigido) e aprovação conforme este documento. |
| G2 | Toda integração ocorre **exclusivamente** por contratos públicos. |
| G3 | É **proibido** acessar estruturas internas de outro bounded context. |
| G4 | Cada bounded context possui ownership exclusivo e evolui independentemente. |
| G5 | Applications **nunca** ownership Knowledge Layer, Learning Engine ou Mentor AI. |
| G6 | Novo Bounded Context e Breaking Change **sempre** exigem ADR e Architecture Review. |
| G7 | Desvio temporário **sem** ADR é proibido. |
| G8 | Fail closed, isolamento de sessão, rastreabilidade e explicabilidade **não** são opcionais. |
| G9 | GOV-01 **não** define implementação, código, tecnologia nem banco de dados. |
| G10 | GOV-01 **não** altera PLA-01, PLA-02, KL-01–KL-06.4, LEA-01, LE-01–LE-06 nem MAI-01. |

Violação de qualquer invariante é **erro arquitetural grave**.

---

## 16. O que este documento congela

Este documento congela as **regras de evolução**, não o conteúdo interno dos bounded contexts.

### Congelado por GOV-01

- Obrigatoriedade de classificação de mudanças.
- Obrigatoriedade de ADR nos casos definidos.
- Gatilhos de Architecture Review.
- Matriz de ownership de Platform, Knowledge Layer, Learning Engine, Mentor AI e Applications.
- Integração exclusiva por contratos públicos.
- Checklist de aceitação de PRs arquiteturais.
- Modelo de versionamento documental (Minor / Major / Deprecated / Archived).
- Princípios de evolução E1–E12.

### Não congelado por GOV-01

- Evolução interna legítima de cada bounded context sob seus canônicos.
- Novos consumidores Applications compatíveis.
- Novos ADRs e Reviews futuros.
- Novos bounded contexts aprovados pelo processo deste documento.

---

## 17. Extensões Permitidas e Proibidas

### Extensões permitidas (documentos posteriores)

- Catálogo de ADRs.
- Guias operacionais de Architecture Review.
- Checklists derivados por bounded context (sem enfraquecer GOV-01).
- Documentos canônicos de novos bounded contexts aprovados via este processo.
- Refinamentos Minor de GOV-01 que esclareçam normas sem reduzir rigor.

### Extensões proibidas

- Usar GOV-01 para redesenhar PLA-01, PLA-02 ou qualquer bounded context aprovado.
- Autorizar acesso a estruturas internas “por exceção informal”.
- Transformar Applications em owners de domínio.
- Contornar Architecture Review em Breaking Change ou Novo Bounded Context.
- Introduzir implementação, tecnologia ou banco neste documento.
- Criar atalhos que anulem fail closed, isolamento de sessão, rastreabilidade ou explicabilidade.

---

## 18. Declaração Formal

A plataforma Mentor Concursos possui arquitetura consolidada e aprovada (Platform, Session Lifecycle, Knowledge Layer, Learning Engine, Mentor AI e Applications previstas).

**GOV-01 inaugura oficialmente a fase de Governança Arquitetural.**

A partir deste documento:

1. Toda evolução arquitetural obedece aos princípios E1–E12.
2. Toda mudança arquitetural é classificada.
3. ADRs registram decisões permanentes, exceções e desvios temporários.
4. Architecture Review ocorre nos gatilhos definidos.
5. Ownership permanece explícito e não ambíguo.
6. Integração permanece exclusivamente contratual.
7. Documentos arquiteturais versionam-se de forma normativa.
8. Pull Requests arquiteturais só são aceitos com o checklist completo.

GOV-01 **estabelece as regras**.  
GOV-01 **não define novas arquiteturas**.  
GOV-01 **não reabre o que foi aprovado**.

Este documento é a **referência oficial de Governança Arquitetural** do Mentor Concursos e deve orientar toda evolução futura da plataforma.
)