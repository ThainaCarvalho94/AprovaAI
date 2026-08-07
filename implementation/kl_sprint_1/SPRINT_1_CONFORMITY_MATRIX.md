# Sprint 1 — Matriz de Conformidade PR-KL ↔ KL-01…KL-06

| Campo | Valor |
|-------|-------|
| **Epic** | KL-IMPLEMENTATION-01 |
| **Sprint** | Sprint 1 — Runtime Foundation |
| **Após** | PR-KL-08 |
| **Uso** | Evidência para AV-KL-01 Final |
| **Status** | Completa (fundação) |

Esta matriz mapeia as PRs da Sprint 1 aos documentos arquiteturais aprovados.  
Não redesenha contratos. Não abre Search / Intelligence / integração LE.

---

## Matriz PR × Documento

| Documento | Tema | PR-KL-01 | PR-KL-02 | PR-KL-03 | PR-KL-04 | PR-KL-05 | PR-KL-06 | PR-KL-07 | PR-KL-08 |
|-----------|------|:--------:|:--------:|:--------:|:--------:|:--------:|:--------:|:--------:|:--------:|
| **KL-01** | Arquitetura / Boundary | ● | ○ | ○ | ○ | ○ | ● | ● | ● |
| **KL-02 / KL-02A** | Domain Catalog | ○ | ○ | ● | ○ | ○ | ○ | ● | ● |
| **KL-02A.3 §6** | Compliance Checklist | ○ | ○ | ● | ● | ● | ● | ● | ● |
| **KL-02B** | Freeze Review | ○ | ○ | ● | ● | ○ | ○ | ● | ● |
| **KL-02C** | Consistency Audit | ● | ● | ● | ● | ● | ● | ● | ● |
| **KL-03 / KL-03.3** | Persistência física | ○ | ● | ● | ○ | ○ | ○ | ● | ● |
| **KL-04.1** | Ingestion Pipeline | ○ | ○ | ○ | ● | ○ | ○ | ● | ● |
| **KL-04.2** | Chunk Domain | ○ | ○ | ● | ○ | ○ | ○ | ● | ● |
| **KL-04.3** | Derived Artifacts | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○† |
| **KL-04.4** | Publication | ○ | ○ | ○ | ○ | ● | ● | ● | ● |
| **KL-05.*** | Search / Retrieval / Assembly | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○† |
| **KL-05A** | Consumption Review | ○ | ○ | ○ | ○ | ○ | ●‡ | ● | ● |
| **KL-06.*** | Intelligence / LE / Context | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○† |
| **KL-07** | Services (thin) | ○ | ○ | ○ | ○ | ○ | ● | ● | ● |

**Legenda:** ● = conformidade materializada na PR · ○ = fora do escopo da PR · † = runtime deferido (contrato documental intacto) · ‡ = superfície pública mínima sem consumers

---

## Invariantes de fundação × PR

| Invariante | Documento | Materializado em | Teste |
|------------|-----------|------------------|-------|
| Boundary Freeze | KL-01 · KL-02C | PR-KL-01 | AT-01 |
| KL ↛ LE | KL-01 · KL-06.3 | PR-KL-01 | AT-02 |
| Namespace ≠ Contest knowledge | KL-01 / G-01 | PR-KL-01 | AT-03 |
| `kl_core` / `kl_processing` | KL-03.3 | PR-KL-02 | AT-04 |
| Version `ready` imutável | KL-02B · KL-02A | PR-KL-03 | AT-05 |
| Current única · Chunk ownership | KL-02A · KL-04.2 | PR-KL-03 | AT-05 |
| Freeze → Cutover → Publication | KL-04.1 · KL-04.4 | PR-KL-04/05 | AT-06 / AT-08 |
| Asset internal-only | KL-02A.3 · KL-05A | PR-KL-03…06 | AT-07 |
| Publication ortogonal | KL-04.4 | PR-KL-05 | AT-08 |
| Única porta pública | KL-01 · KL-07 thin | PR-KL-06 | AT-09 |
| Foundation cleanup | Epic Plan AT-10 | PR-KL-08 | AT-10 |

---

## Non-goals confirmados (Sprint 1)

| Capability | Documento | Status Sprint 1 |
|------------|-----------|-----------------|
| Search Runtime | KL-05.1 | Fora — Sprint 2 |
| Retrieval | KL-05.2 | Fora — Sprint 2 |
| Context Assembly | KL-05.3 | Fora — Sprint 2 |
| Embeddings / OCR | KL-04.3 / vendor | Fora |
| Intelligence / Recommendation | KL-06.1–06.2 | Fora — Sprint 3 |
| LE Integration | KL-06.3 | Fora — Sprint 4 |
| Mentor / Dashboard / Coach consumers | KL-06.4 | Fora |
| Publication Record obrigatório | KL-09 | P2 tracked |
| KL-10 Epic Gate | KL-01 Gate | Após runtime completo |

---

## Evidência de suite

```
npm run test:kl
→ AT-01…AT-10
```

Scripts: `test:kl-boundary` · `test:kl-persistence` · `test:kl-freeze` · `test:kl-ingestion` · `test:kl-publication` · `test:kl-services` · `test:kl-architecture` · `test:kl-cleanup`.

---

*Mentor Concursos — Knowledge Layer · Sprint 1 Conformity Matrix · PR-KL-08*
