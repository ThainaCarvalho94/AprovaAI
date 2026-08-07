-- =============================================================================
-- Catálogo Oficial — Ética no Serviço Público
-- Conteúdo típico de editais (Decreto 1.171/1994, conduta, conflitos de
-- interesse, transparência) nas bancas CESGRANRIO, CEBRASPE, FGV, FCC,
-- VUNESP, AOCP, IBFC e CONSULPLAN.
-- =============================================================================

select public.ensure_official_subject(
  'etica-servico-publico',
  'Ética no Serviço Público',
  'basico',
  'Básico',
  'scale',
  70,
  'Ética, moral, conduta do servidor público, Código de Ética Profissional do Servidor e normas correlatas recorrentes em provas.',
  10,
  'book-open'
);

select public.seed_official_subject_tree(
  'etica-servico-publico',
  $json$
[
    {
      "slug": "etica-e-moral",
      "name": "Ética e moral",
      "sort_order": 10,
      "subtopics": [
        {"slug": "conceito-de-etica-e-moral", "name": "Conceitos de ética e moral", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "etica-profissional", "name": "Ética profissional", "sort_order": 2, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "valores-e-principios-eticos", "name": "Valores e princípios éticos", "sort_order": 3, "difficulty": "easy", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "etica-no-servico-publico",
      "name": "Ética no serviço público",
      "sort_order": 20,
      "subtopics": [
        {"slug": "finalidade-do-servico-publico", "name": "Finalidade do serviço público e interesse público", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "conduta-do-servidor", "name": "Conduta do servidor público", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "dignidade-e-decoro", "name": "Dignidade, decoro e urbanidade", "sort_order": 3, "difficulty": "easy", "estimated_minutes": 20},
        {"slug": "imparcialidade-e-honestidade", "name": "Imparcialidade, honestidade e lealdade às instituições", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "codigo-de-etica-do-servidor",
      "name": "Código de Ética Profissional do Servidor (Decreto 1.171/1994)",
      "sort_order": 30,
      "subtopics": [
        {"slug": "regras-deontologicas", "name": "Seção I — Das regras deontológicas", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "deveres-do-servidor", "name": "Seção II — Dos principais deveres do servidor público", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "vedacoes-ao-servidor", "name": "Seção III — Das vedações ao servidor público", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "comissoes-de-etica", "name": "Comissões de Ética (organização e competências)", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "conflito-de-interesses",
      "name": "Conflito de interesses",
      "sort_order": 40,
      "subtopics": [
        {"slug": "conceito-de-conflito-de-interesses", "name": "Conceito de conflito de interesses", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 25},
        {"slug": "lei-12813", "name": "Lei 12.813/2013 — conflito de interesses no Executivo federal (pontos recorrentes)", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 40},
        {"slug": "prevencao-e-impedimentos", "name": "Prevenção, impedimentos e suspeições", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "transparencia-e-integridade",
      "name": "Transparência, integridade e accountability",
      "sort_order": 50,
      "subtopics": [
        {"slug": "transparencia-ativa-e-passiva", "name": "Transparência ativa e passiva", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "acesso-a-informacao-e-sigilo", "name": "Acesso à informação e sigilo (limites éticos e legais)", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "programas-de-integridade", "name": "Programas de integridade e compliance no setor público (noções)", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "assedio-e-relacionamento-interpessoal",
      "name": "Relacionamento interpessoal e assédios",
      "sort_order": 60,
      "subtopics": [
        {"slug": "respeito-e-diversidade", "name": "Respeito, inclusão e diversidade no ambiente de trabalho", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "assedio-moral-e-sexual", "name": "Assédio moral e sexual: noção ética e dever de comunicação", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "uso-de-redes-sociais", "name": "Uso de redes sociais e imagem institucional", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "responsabilizacao-etica-e-correlatos",
      "name": "Responsabilização ética e normas correlatas",
      "sort_order": 70,
      "subtopics": [
        {"slug": "sancoes-eticas", "name": "Sanções éticas e processo perante Comissão de Ética", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "relacao-com-improbidade", "name": "Relação com improbidade administrativa e ilícitos disciplinares", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 35},
        {"slug": "decreto-1171-e-outros-codigos", "name": "Decreto 1.171/1994 e códigos setoriais (quando previstos no edital)", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 25}
      ]
    }
  ]$json$::jsonb
);
