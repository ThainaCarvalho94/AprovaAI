# Sprint KA — Matriz de Conformidade PR-KA ↔ KA-01 / AV-KA-01

| Campo | Valor |
|-------|-------|
| **Epic** | PRODUCT-IMPLEMENTATION-01 |
| **Sprint** | Knowledge Acquisition — Acquisition Runtime |
| **Após** | PR-KA-09 |
| **Uso** | Evidência para AV-KA-02 Final |
| **Status** | Completa — `acquisition-runtime-complete` |
| **Runtime meta** | Acquisition `acquisition-runtime-complete` · Foundation / Search / Intelligence / CI complete |

Esta matriz mapeia as PRs da Sprint KA aos documentos arquiteturais aprovados.  
Não redesenha contratos. Não altera Foundation / Search / Intelligence / CI / LE.

---

## Matriz PR × Documento

| Documento | Tema | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 | 09 |
|-----------|------|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| **AV-KA-01** | Gate de desenho | ● | ○ | ○ | ○ | ○ | ○ | ○ | ● | ● |
| **KA-01** | Knowledge Acquisition Architecture | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **KL-04.1** | Pipeline ingestão | ○ | ● | ● | ● | ● | ● | ● | ● | ● |
| **KL-04.4** | Publication (separada) | ○ | ○ | ○ | ○ | ○ | ● | ● | ● | ● |
| **KL-07 thin** | Knowledge Services porta | ○ | ○ | ○ | ○ | ○ | ○ | ● | ● | ● |
| **KL-01 / Boundary** | Porta única | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **AV-KL-01** | Foundation preservada | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **AV-SR-02** | Search preservado | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **AV-INT-02** | Intelligence preservado | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **AV-CI-01** | CI preservado | ● | ● | ● | ● | ● | ● | ● | ● | ● |

**Legenda:** ● = conformidade materializada · ○ = fora do escopo da PR  
Coluna **09** = PR-KA-09 Final Cleanup & Docs Sync (executada).

---

## Invariantes KA × PR

| Invariante | Documento | Materializado em | Teste |
|------------|-----------|------------------|-------|
| Acquisition Boundary isolada | KA-01 · G1 | PR-KA-01 | AT-KA-00 |
| Job lifecycle + canais | KA-01 §7 | PR-KA-02 | AT-KA-01 |
| Validation estrutural | KA-01 §6 | PR-KA-03 | AT-KA-02 |
| Normalization determinística | KA-01 §6 | PR-KA-04 | AT-KA-03 |
| Extraction canônica | KA-01 §6–7 | PR-KA-05 | AT-KA-04 |
| Publication Preparation; Acquire ≠ Publish | KA-01 §12 · G12 | PR-KA-06 | AT-KA-05 |
| KS thin; sem leak runtime | KL-07 · G14 | PR-KA-07 | AT-KA-06 |
| Encapsulamento + Dependency Direction | KA-01 §8–9 · AV-KA-01 | PR-KA-08 | AT-KA-07 |
| Regressão permanentes | AV-KL/SR/INT/CI | Contínuo | `test:kl` |
| Docs / `acquisition-runtime-complete` | Epic DoD | PR-KA-09 | AT-KA-08 |

---

## Conformidade AV-KA-01 (pós implementação)

| Observação / Gate | Tratamento na Sprint KA |
|-------------------|-------------------------|
| Acquisition nunca Search/Recommend/Interpret/LE | ✅ AT-KA-07 |
| Dependency Direction de entrada | ✅ AT-KA-07 |
| Publication separada | ✅ AT-KA-05 / 07 |
| Porta única via Knowledge Services | ✅ AT-KA-06 / 07 |
| Foundation / Search / Intelligence / CI congelados | ✅ statuses complete |
| Suite AT-KA consolidada | ✅ PR-KA-08 / AT-KA-07 |
| Meta architecture cleanup | ✅ PR-KA-08 (`acquisition-architecture-tests-cleanup`) |
| Meta complete | ✅ PR-KA-09 / AT-KA-08 (`acquisition-runtime-complete`) |

---

## Evidência de suite

```
npm run test:kl-acquisition
→ AT-KA-00…AT-KA-08

npm run test:kl
→ AT-01…AT-10 + AT-SR-* + AT-INT-* + AT-CI-* + AT-KA-00…08
```

Scripts KA: `test:kl-acquisition-boundary` · `job` · `validation` · `normalization` · `extraction` · `publication-preparation` · `services` · `architecture` · `docs` · agregador `test:kl-acquisition`.

---

*Mentor Concursos — Knowledge Acquisition · SPRINT_KA_CONFORMITY_MATRIX · PR-KA-09*
