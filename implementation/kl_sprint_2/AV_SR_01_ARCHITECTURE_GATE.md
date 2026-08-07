# AV-SR-01 — Architecture Gate SR-01 (Search Runtime Design)

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-01 |
| **Gate** | AV-SR-01 / Architecture Gate SR-01 |
| **Sprint** | Sprint 2 — Search Runtime |
| **Tipo** | Architecture Review Board — validação do **desenho** |
| **Documento auditado** | [`../../knowledge_layer/search/SEARCH_RUNTIME_ARCHITECTURE.md`](../../knowledge_layer/search/SEARCH_RUNTIME_ARCHITECTURE.md) (KL-SR-01) |
| **Pré-requisito** | AV-KL-01 Final · PASS WITH OBSERVATIONS |
| **Antes de** | PR-SR-01 |
| **Fecha** | Fase de desenho do Search Runtime |
| **Não fecha** | Runtime Sprint 2 · Épico KL-10 |
| **Autoriza (se PASS)** | PR-SR-01 … PR-SR-09 |
| **Data** | 2026-07-31 |
| **Veredito** | **PASS WITH OBSERVATIONS** (ratificado ARB · 2026-07-31) |

Este gate **não implementa código**, **não cria migrations**, **não abre features** e **não redesenha** KL-01…KL-06 nem a Foundation Runtime.

---

## 1. Mandato

Auditar se KL-SR-01 é **suficiente e seguro** para iniciar a implementação do Search Runtime:

1. Conformidade com KL-01…KL-06 e KL-05A  
2. Preservação da Foundation Runtime (AV-KL-01)  
3. Separação Locate × Select × Assemble  
4. Isolamento de derivados em `kl_search`  
5. Dependências unidirecionais (`Services → Search → Publication → Core`)  
6. Extensão de Knowledge Services sem segunda porta  
7. Caminho operacional para P-Avail-6  
8. PR Breakdown executável  

---

## 2. Escopo auditado

| Artefato | Papel |
|----------|-------|
| KL-SR-01 Search Runtime Architecture | Desenho completo |
| KL-05.1 / 05.2 / 05.3 | Contratos de capability (congelados) |
| KL-03.3 Physical Persistence | Planta `kl_search` |
| KL-04.1 / 04.3 / 04.4 | Pipeline · Derivados · Publication |
| AV-KL-01 | Foundation autorizada |
| KL-IMPLEMENTATION-02 Epic Plan | Sequência de PRs |

### Fora do mandato deste Gate

- Escolha de fornecedor de vetores / FTS  
- DDL concreto  
- Código  
- Runtime Intelligence / LE  

---

## 3. Checklist G1–G18

| # | Critério | Evidência KL-SR-01 | Resultado |
|---|----------|--------------------|-----------|
| G1 | Bounded context Search in/out | §2 | ✅ |
| G2 | Entidades alinhadas ao catálogo | §3 | ✅ |
| G3 | Sem novos Aggregates canônicos | §3.1 | ✅ |
| G4 | Schema `kl_search` = KL-03.3 | §4 | ✅ |
| G5 | Embedding lifecycle regenerável | §5 | ✅ |
| G6 | Index lifecycle sem verdade | §6 | ✅ |
| G7 | Etapa 11 sem reordenar pipeline | §7.1 | ✅ |
| G8 | Retrieval pipeline = KL-05.* | §7.2–7.3 | ✅ |
| G9 | Assembly sem IA/busca/seleção | §8 | ✅ |
| G10 | Ports + porta única Services | §9 · §13 | ✅ |
| G11 | `kl_core` read-only para Search | §10 | ✅ |
| G12 | `kl_processing` só sinaliza | §11 | ✅ |
| G13 | P-Avail-6 matriz operacional | §12 | ✅ |
| G14 | Services sem redesign Foundation | §13 | ✅ |
| G15 | Invariantes SR-01…14 | §18 | ✅ |
| G16 | Non-goals explícitos | §19 | ✅ |
| G17 | PR Breakdown ordenado | §21 | ✅ |
| G18 | Gate de desenho sem DDL/código | §0 · este doc | ✅ |

**Score checklist:** 18 / 18.

---

## 4. Dimensões de avaliação

| Dimensão | Score | Nota |
|----------|------:|------|
| Document sufficiency | 10 | KL-SR-01 cobre contexto, persistência, pipelines, ports, gate |
| Foundation preservation | 10 | Zero redesign; `kl_core`/`processing` intocados no desenho |
| Capability separation | 10 | Locate / Select / Assemble explícitos |
| Derived isolation | 10 | Só `kl_search`; efêmeros sem tabela |
| Dependency direction | 10 | Unidirecional; KL ↛ LE |
| Services surface | 9.5 | Extensão thin clara; KL-07 completo = P2 |
| P-Avail-6 path | 9 | Matriz proposta; fecha em PR-SR-04 |
| Executability (PRs) | 10 | PR-SR-01…09 + AV-SR-02 |
| Extensibility → Intelligence | 10 | Assembly alimenta Sprint 3 |
| Technical debt clarity | 9.5 | Débitos rastreados |
| **Média** | **9.8** | Critério: ≥ 8 e zero P0 de desenho |

---

## 5. Achados

### P0 (bloqueantes)

Nenhum.

### P1

Nenhum.

### P2 (rastreio)

| ID | Item | Destino |
|----|------|---------|
| P2-01 | Fechar P-Avail-6 na implementação | PR-SR-04 |
| P2-04 | KL-07 contrato completo | Evolução pós thin+ |
| A-C7 | Embedding ownership Search×Intelligence | Sprint 2: Search escreve `kl_search` |
| V-01 | Vendor/mecanismo de projeção | Ports em PR-SR-02/05 |
| O-SR-01 | Wording KL-03.3 “após VersionPublished” vs ordem Freeze→Derived→Publication (KL-04.*) | Docs sync PR-SR-02/09 — KL-04.3 vence |
| O-SR-02 | Alias “Search Persistence Foundation” ≠ nome oficial PR-SR-01 | Nome canônico: Search Boundary & Module Skeleton; Persistence = PR-SR-02 |
| O-SR-03 | Diagrama de containers §15 sugere app→core/repo; disciplina via Ports | Enforce em PR-SR-01 |

---

## 6. Verificações de anti-padrões

| Anti-padrão | Presente no desenho? |
|-------------|----------------------|
| Derivados em `kl_core` | **Não** |
| Search Result como Aggregate/tabela canônica | **Não** |
| Fusão Search×Retrieval×Assembly sob “RAG” | **Não** (fachada pode orquestrar; estágios distintos) |
| Search escreve canônico | **Não** |
| Segunda porta pública | **Não** |
| Dependência compile-time de LE | **Não** |
| Embedding na superfície DTO | **Não** |
| Redesign Freeze/Cutover/Publication | **Não** |

---

## 7. Critérios de veredito

| Veredito | Condição | Aplicação |
|----------|----------|-----------|
| **PASS** | G1–G18; sem observações materiais | — |
| **PASS WITH OBSERVATIONS** | G1–G18; apenas P2 | **← RATIFICADO** |
| **FAIL** | Redesign fundação; fusão de capabilities; derivados canônicos; segunda porta; LE invertido | — |

---

## 8. Declaração oficial (ARB ratificado)

**A arquitetura do Search Runtime (KL-SR-01) está APTA a iniciar implementação.**

Resposta à pergunta do Gate: **sim** — o Search Runtime é consistente com a Foundation Runtime e pode ser implementado **sem refatoração estrutural**.

A Foundation Runtime permanece a base permanente.  
Capabilities KL-05.1–05.3 permanecem o contrato; KL-SR-01 é a planta de runtime.

### Autorização explícita

Com veredito **PASS WITH OBSERVATIONS**:

1. **PR-SR-01 — Search Boundary & Module Skeleton** está **autorizado** a iniciar.  
2. PRs subsequentes seguem o Epic Plan KL-IMPLEMENTATION-02 (`PR-SR-02`…`PR-SR-09` → `AV-SR-02`).  
3. Nenhum PR pode reabrir KL-01…KL-06 ou redesenhar AV-KL-01.  
4. Sprint 3 Intelligence permanece bloqueada até **AV-SR-02**.  
5. **Não** autorizado neste Gate: DDL `kl_search`, embeddings reais, Search/Retrieval/Assembly runtime (pertencem a PRs posteriores).

### Declaração de preservação

Todas as decisões aprovadas em KL-01…KL-06, KL-05A e AV-KL-01 **permanecem preservadas**. Este Gate não as substitui; apenas **autoriza materializar** o Search Runtime conforme KL-SR-01.

---

## 9. Ratificação

| Papel | Ação | Status |
|-------|------|--------|
| Architecture Review Board | Ratificar veredito | ☑ **Ratificado** · 2026-07-31 |
| Implementação | Iniciar PR-SR-01 somente após ratificação | ☑ Autorizado |

**Veredito:** `PASS WITH OBSERVATIONS`  
**Score ARB (média):** 9.7 / 10  
**Próximo passo:** PR-SR-01 — Search Boundary & Module Skeleton

---

*Mentor Concursos — Knowledge Layer · AV-SR-01 · Architecture Gate SR-01 · RATIFIED · 2026-07-31*
