# Sprint DOC — Matriz de Conformidade PR-DOC ↔ DOC-01 / AV-DOC-01

| Campo | Valor |
|-------|-------|
| **Epic** | DOC-01 / Real Document Ingestion |
| **Sprint** | Sprint 3 — KS Handoff + Hardening (PR-DOC-06) |
| **Após** | PR-DOC-06 |
| **Uso** | Evidência de conformidade arquitetural |
| **Status** | Completo — `document-ingestion-runtime-complete` |
| **Upload meta** | Upload Service `document-ingestion-runtime-complete` · permanentes complete |
| **Próximo gate** | AV-DOC-02 |

Esta matriz mapeia as PRs do DOC-01 aos documentos arquiteturais aprovados.  
Não redesenha contratos. Não altera Foundation / Search / Intelligence / CI / LE / Acquisition / Product Publication / Product Flow.

---

## Matriz PR × Documento

| Documento | Tema | 01 | 02 | 03 | 04 | 05 | 06 |
|-----------|------|:--:|:--:|:--:|:--:|:--:|:--:|
| **AV-DOC-01** | Gate de desenho | ● | ● | ● | ● | ● | ● |
| **DOC-01** | Physical Upload Architecture | ● | ● | ● | ● | ● | ● |
| **DOC-01 §1** | Upload fora do KL | ● | ● | ● | ● | ● | ● |
| **DOC-01 §2.3** | Handoff `file_ref` | ● | ● | ● | ● | ● | ● |
| **DOC-01 §4** | Upload Lifecycle | ● | ○ | ○ | ● | ● | ● |
| **DOC-01 §5** | Storage Architecture | ● | ○ | ● | ● | ○ | ● |
| **DOC-01 §7** | Upload Service boundary | ● | ● | ● | ● | ● | ● |
| **DOC-01 §8** | Dependency Direction | ● | ● | ● | ● | ● | ● |
| **KA-01** | Acquisition (intacto · consome `file_ref`) | ● | ● | ● | ● | ● | ● |
| **PUB-01** | Product Publication (intacto) | ● | ● | ● | ● | ● | ● |
| **USER-01** | Product Flow (intacto) | ● | ● | ● | ● | ● | ● |
| **KL-01 / Boundary** | Porta `@/knowledge_layer` | ● | ● | ● | ● | ● | ● |
| **AV-KL-01** | Foundation preservada | ● | ● | ● | ● | ● | ● |
| **AV-SR-02** | Search preservado | ● | ● | ● | ● | ● | ● |
| **AV-INT-02** | Intelligence preservado | ● | ● | ● | ● | ● | ● |
| **AV-CI-01** | CI preservado | ● | ● | ● | ● | ● | ● |
| **AV-KA-01** | Acquisition preservado | ● | ● | ● | ● | ● | ● |
| **AV-PUB-01** | Product Publication preservado | ● | ● | ● | ● | ● | ● |
| **AV-DOC-02** | Final Runtime Validation (prep) | ○ | ○ | ○ | ○ | ○ | ● |

**Legenda:** ● = conformidade materializada · ○ = fora do escopo da PR  
Coluna **06** = PR-DOC-06 Architecture Tests & Final Cleanup.

---

## Invariantes DOC × PR

| Invariante | Documento | Materializado em | Teste |
|------------|-----------|------------------|-------|
| Upload fora do Knowledge Layer | DOC-01 · G-DOC-01 | PR-DOC-02 | AT-DOC-00/04 |
| Handoff exclusivo `file_ref` | DOC-01 · DOC-09 | PR-DOC-04/05 | AT-DOC-02/03/04 |
| Storage desacoplado | DOC-01 §5 · §8 | PR-DOC-03 | AT-DOC-01/04 |
| Bucket privado + ACL | DOC-01 §5.2 · §5.7 | PR-DOC-03 | AT-DOC-01 |
| Path convention | DOC-01 §5.3 | PR-DOC-03 | AT-DOC-01 |
| Signed URL ≠ `file_ref` | DOC-01 §5.8 | PR-DOC-03/04 | AT-DOC-01/02/04 |
| Lifecycle até `registered` | DOC-01 §4 | PR-DOC-04 | AT-DOC-02/04 |
| `file_ref` imutável / opaco | DOC-01 §2.3 | PR-DOC-04 | AT-DOC-02/04 |
| Correlação Upload↔Import↔Acquisition | DOC-01 · P2-DOC-CORR | PR-DOC-05 | AT-DOC-03/04 |
| Product Publication porta de entrada | DOC-01 · PUB-01 | PR-DOC-05 | AT-DOC-03/04 |
| Acquire ≠ Publish | KA-01 · PUB-01 | PR-DOC-05 | AT-DOC-03/04 |
| Sem transferência de bytes nesta fase | Epic · PR-DOC-06 | Contínuo | AT-DOC-02/03/04 |
| Dependency Direction sem bypass | DOC-01 §8 · AP-DOC-* | PR-DOC-02…06 | AT-DOC-00/03/04 |
| Sem Runtime / BC novo no KL | AV-DOC-01 | Contínuo | AT-DOC-00/04 |
| Portas públicas KS apenas | DOC-01 · KL-01 | Contínuo | AT-DOC-00/03/04 |
| Permanentes + Acquisition + PUB + Flow congelados | AP-DOC · G | Contínuo | AT-DOC-00/04/05 |
| Knowledge conhece só `file_ref` opaco | DOC-01 §2.3 | Contínuo | AT-DOC-00/02/03/04 |
| Docs / registries sincronizados | Epic · DOC-DOC-01 | PR-DOC-06 | AT-DOC-05 |
| Meta `document-ingestion-runtime-complete` | PR-DOC-06 | PR-DOC-06 | AT-DOC-04/05 |

---

## Conformidade AV-DOC-01 (pós PR-DOC-06)

| Observação / Gate | Tratamento |
|-------------------|------------|
| Boundary Upload vs Knowledge | ✅ AT-DOC-00/04 · `application/upload` |
| Dependency Direction Frontend→…→Consumers | ✅ AT-DOC-00/03/04 · factory KS + adapter público |
| Storage Architecture DOC-01 §5 | ✅ bucket · path · policies · adapter |
| Lifecycle DOC-01 §4 | ✅ AT-DOC-02/04 · selected…registered |
| `file_ref` handoff | ✅ emissão (04) + correlação KS (05) + architecture (06) |
| Sem upload de bytes | ✅ meta `bytesTransfer: false` · put estrutural |
| Sem Runtime / BC novo | ✅ módulo de aplicação |
| Runtimes permanentes intocados | ✅ AT-DOC-00/04/05 |
| P2-DOC-REF-FMT — forma de `file_ref` | ✅ resolvido em PR-DOC-04 |
| P2-DOC-SIZE-VIDEO — limites | ✅ `STORAGE_SIZE_LIMITS` + teto bucket 500 MiB |
| P2-DOC-DEDUP | ✅ política (A) · estado `duplicate` |
| P2-DOC-CORR — correlação operacional | ✅ resolvido em PR-DOC-05 · AT-DOC-03/04 |
| DOC-DOC-01 — README aponta épico DOC | ✅ sync PR-DOC-06 · AT-DOC-05 |
| Roadmap AV-DOC-02 habilitado | ✅ [`AV_DOC_02_PREPARATION.md`](./AV_DOC_02_PREPARATION.md) |

---

## Evidência de suite

```
npm run test:doc-upload-boundary
→ AT-DOC-00

npm run test:doc-storage-provisioning
→ AT-DOC-01

npm run test:doc-upload-lifecycle
→ AT-DOC-02

npm run test:doc-knowledge-handoff
→ AT-DOC-03

npm run test:doc-architecture
→ AT-DOC-04

npm run test:doc-docs
→ AT-DOC-05

npm run test:doc
→ AT-DOC-00 · AT-DOC-01 · AT-DOC-02 · AT-DOC-03 · AT-DOC-04 · AT-DOC-05

npm run test:all
→ test:kl + test:doc
```

---

*Mentor Concursos — Document Ingestion · Conformity Matrix · PR-DOC-06 · 2026-08-07*
