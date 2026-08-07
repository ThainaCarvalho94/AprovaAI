# Sprint USER — Matriz de Conformidade PR-USER ↔ USER-01 / AV-USER-01

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-IMPLEMENTATION-03 |
| **Sprint** | Final Cleanup (PR-USER-08) |
| **Após** | PR-USER-08 |
| **Uso** | Evidência de conformidade arquitetural / preparação AV-USER-02 |
| **Status** | Fechado — `product-flow-complete` |
| **Composition meta** | Product Flow `product-flow-complete` · Foundation / Search / Intelligence / CI / Acquisition / PUB complete |

Esta matriz mapeia as PRs do PRODUCT-03 aos documentos arquiteturais aprovados.  
Não redesenha contratos. Não altera Foundation / Search / Intelligence / CI / LE / Acquisition / Product Publication.

---

## Matriz PR × Documento

| Documento | Tema | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 |
|-----------|------|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| **AV-USER-01** | Gate de desenho | ● | ● | ● | ● | ● | ● | ● | ● |
| **USER-01** | Real User Pipeline Architecture | ● | ● | ● | ● | ● | ● | ● | ● |
| **USER-01 §5** | Estados `requested`…`consumed` | ● | ○ | ● | ○ | ○ | ○ | ● | ● |
| **USER-01 §6** | Eventos arquiteturais (contratos) | ● | ○ | ○ | ● | ● | ● | ● | ● |
| **USER-01 / LE refresh** | Learning Refresh via LE | ● | ○ | ○ | ○ | ● | ● | ● | ● |
| **USER-01 / Consumer refresh** | Consumers via fulfill* LE | ● | ○ | ○ | ○ | ○ | ● | ● | ● |
| **PUB-01** | Product Publication (intacto) | ● | ● | ● | ● | ● | ● | ● | ● |
| **KA-01** | Acquisition (intacto) | ● | ● | ● | ● | ● | ● | ● | ● |
| **KL-01 / Boundary** | Porta `@/knowledge_layer` | ● | ● | ● | ● | ● | ● | ● | ● |
| **LE / CI-01** | Porta `@/learning_engine` | ● | ● | ● | ● | ● | ● | ● | ● |
| **AV-KL-01** | Foundation preservada | ● | ● | ● | ● | ● | ● | ● | ● |
| **AV-SR-02** | Search preservado | ● | ● | ● | ● | ● | ● | ● | ● |
| **AV-INT-02** | Intelligence preservado | ● | ● | ● | ● | ● | ● | ● | ● |
| **AV-CI-01** | CI preservado | ● | ● | ● | ● | ● | ● | ● | ● |
| **AV-KA-01** | Acquisition preservado | ● | ● | ● | ● | ● | ● | ● | ● |
| **AV-PUB-01** | Product Publication preservado | ● | ● | ● | ● | ● | ● | ● | ● |
| **AV-USER-02** | Gate final de composição | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ● |

**Legenda:** ● = conformidade materializada · ○ = fora do escopo da PR  
Coluna **07** = PR-USER-07 Architecture Tests & Cleanup.  
Coluna **08** = PR-USER-08 Final Cleanup & Docs Sync.

---

## Invariantes USER × PR

| Invariante | Documento | Materializado em | Teste |
|------------|-----------|------------------|-------|
| Composição (não novo BC/runtime) | USER-01 · USER-11 · AP-USER-08 | PR-USER-02…08 | AT-USER-00 · AT-USER-05 · AT-USER-06 |
| Portas públicas KS + LE apenas | USER-03/04 · G14 | PR-USER-02…08 | AT-USER-00…06 |
| Dependency Direction sem bypass | USER-01 §4 · AP-USER-* | PR-USER-02…08 | AT-USER-00 · AT-USER-05 |
| Cadeia Import→…→Consumers (contratos) | USER-01 §2 | PR-USER-02 | AT-USER-00 |
| Estados `requested`…`consumed` projetados | USER-01 §5 | PR-USER-03 | AT-USER-01 · AT-USER-05 |
| Eventos tipados sem bus | USER-01 §6 · E-USER-01 | PR-USER-04 | AT-USER-02 · AT-USER-05 |
| Precedência Publication→Indexed | E-USER-03 | PR-USER-04 | AT-USER-02 |
| Precedência Recommendations→LearningRefresh | E-USER-04 | PR-USER-04/05 | AT-USER-02/03 |
| Refresh consumers só via LE | E-USER-05 | PR-USER-04/05/06 | AT-USER-02/03/04 · AT-USER-05 |
| Learning Engine único orquestrador de refresh | P2-USER-REFRESH · USER-08 | PR-USER-05/06 | AT-USER-03/04 · AT-USER-05 |
| Consumers não acessam KS | AP-USER-12 · E-USER-05 | PR-USER-05/06 | AT-USER-03/04 · AT-USER-05 |
| Consumer refresh só via fulfill* | USER-01 · E-USER-05 | PR-USER-06 | AT-USER-04 · AT-USER-05 |
| Projeção sem verdade paralela | P2-USER-CORR · Epic | PR-USER-03 | AT-USER-01 |
| Sem execução nesta fase | Epic · non-goals | PR-USER-02…08 | AT-USER-00…06 |
| Sem Event Bus / UI / upload / OCR | AV-USER-01 | PR-USER-02…08 | AT-USER-00…06 |
| Permanentes + Acquisition + PUB congelados | AP-USER-10 · G21 | Contínuo | AT-USER-00 · AT-USER-05 · AT-USER-06 · `test:kl` |
| Suite AT-USER consolidada | Epic · PR-USER-07 | PR-USER-07 | AT-USER-05 · `test:kl-product-flow` |
| Docs sync final + meta complete | Epic · PR-USER-08 | PR-USER-08 | AT-USER-06 |

---

## Conformidade AV-USER-01 (pós PR-USER-08)

| Observação / Gate | Tratamento |
|-------------------|------------|
| Boundary de composição (não runtime/BC) | ✅ AT-USER-00 · AT-USER-05 · AT-USER-06 |
| Dependency Direction intake + consumo | ✅ AT-USER-00 · AT-USER-05 · factory KS+LE |
| Portas públicas exclusivas | ✅ só `@/knowledge_layer` + `@/learning_engine` |
| Sem bypass / runtime interno | ✅ AT-USER-00 · AT-USER-05 forbidden imports |
| Sem upload / OCR / processing / UI / migrations / bus | ✅ AT-USER-00…06 + meta flags |
| Runtimes permanentes intocados | ✅ statuses complete preservados |
| P2-USER-CORR — projeção Import↔…↔LE sem verdade paralela | ✅ PR-USER-03 · AT-USER-01 |
| P2-USER-EVT — tipagem dos event contracts | ✅ PR-USER-04 · AT-USER-02 |
| P2-USER-REFRESH — Learning Refresh via API pública LE | ✅ PR-USER-05/06 · AT-USER-03/04 (estrutural; sem LE edit) |
| Consumer Refresh Composition via fulfill* | ✅ PR-USER-06 · AT-USER-04 |
| Suite AT-USER consolidada (registry + docs sync) | ✅ PR-USER-07 · AT-USER-05 |
| Meta `product-flow-architecture-tests-cleanup` | ✅ PR-USER-07 (histórico) |
| Meta `product-flow-complete` | ✅ PR-USER-08 · AT-USER-06 |
| AC-USER-01…08 fechados | ✅ Acceptance · AT-USER-06 |
| Roadmap PR-USER-01…08 fechado | ✅ Epic Plan · este doc |
| Readiness AV-USER-02 | ✅ `AV_USER_02_PREPARATION.md` |

---

## Evidência de suite

```
npm run test:kl-product-flow-boundary
→ AT-USER-00

npm run test:kl-product-flow-projection
→ AT-USER-01

npm run test:kl-product-flow-events
→ AT-USER-02

npm run test:kl-product-flow-learning-refresh
→ AT-USER-03

npm run test:kl-product-flow-consumer-refresh
→ AT-USER-04

npm run test:kl-product-flow-architecture
→ AT-USER-05

npm run test:kl-product-flow-docs
→ AT-USER-06

npm run test:kl-product-flow
→ AT-USER-00…06

npm run test:kl
→ AT-01…AT-10 + AT-SR-* + AT-INT-* + AT-CI-* + AT-KA-00…08 + AT-PUB-00…11 + AT-USER-00…06
```

Scripts: `test:kl-product-flow-boundary` · `test:kl-product-flow-projection` · `test:kl-product-flow-events` · `test:kl-product-flow-learning-refresh` · `test:kl-product-flow-consumer-refresh` · `test:kl-product-flow-architecture` · `test:kl-product-flow-docs` · `test:kl-product-flow`.

---

*Mentor Concursos — PRODUCT-03 · Conformity Matrix · PR-USER-08*
