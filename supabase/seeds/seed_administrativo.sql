-- =============================================================================
-- Catálogo Oficial — Direito Administrativo
-- Estrutura alinhada a CEBRASPE, FCC, FGV, CESGRANRIO, VUNESP, AOCP, IBFC e
-- CONSULPLAN (inclui regime da Lei 14.133/2021 e improbidade).
-- =============================================================================

select public.ensure_official_subject(
  'direito-administrativo',
  'Direito Administrativo',
  'juridico',
  'Jurídico',
  'landmark',
  30,
  'Regime jurídico-administrativo, organização da Administração, atos, servidores, licitações, serviços públicos e controle.',
  20,
  'scale'
);

select public.seed_official_subject_tree(
  'direito-administrativo',
  $json$
[
    {
      "slug": "introducao-e-regime-juridico",
      "name": "Introdução e regime jurídico-administrativo",
      "sort_order": 10,
      "subtopics": [
        {"slug": "conceito-objeto-e-fontes", "name": "Conceito, objeto e fontes do Direito Administrativo", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 30},
        {"slug": "principios-expressos-e-implicitos", "name": "Princípios expressos e implícitos da Administração Pública", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 45},
        {"slug": "interesse-publico-e-supremacia", "name": "Interesse público, supremacia e disponibilidade", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "organizacao-administrativa",
      "name": "Organização administrativa",
      "sort_order": 20,
      "subtopics": [
        {"slug": "administracao-direta-e-indireta", "name": "Administração direta e indireta", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "autarquias-fundacoes-empresas-e-sociedades", "name": "Autarquias, fundações, empresas públicas e sociedades de economia mista", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 45},
        {"slug": "consorcios-e-convenios", "name": "Consórcios públicos e convênios", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "agencias-reguladoras-e-executivas", "name": "Agências reguladoras e executivas", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "entes-de-cooperacao", "name": "Entes de cooperação e terceiro setor (noções)", "sort_order": 5, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "poderes-administrativos",
      "name": "Poderes da Administração",
      "sort_order": 30,
      "subtopics": [
        {"slug": "poder-vinculado-e-discricionario", "name": "Poder vinculado e discricionário", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "poder-hierarquico-e-disciplinar", "name": "Poder hierárquico e disciplinar", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "poder-regulamentar", "name": "Poder regulamentar", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "poder-de-policia", "name": "Poder de polícia", "sort_order": 4, "difficulty": "hard", "estimated_minutes": 40},
        {"slug": "abuso-de-poder", "name": "Abuso de poder (excesso e desvio)", "sort_order": 5, "difficulty": "medium", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "atos-administrativos",
      "name": "Atos administrativos",
      "sort_order": 40,
      "subtopics": [
        {"slug": "conceito-requisitos-e-atributos", "name": "Conceito, requisitos e atributos", "sort_order": 1, "difficulty": "hard", "estimated_minutes": 45},
        {"slug": "classificacao-dos-atos", "name": "Classificação dos atos administrativos", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "extincao-anulado-revogado", "name": "Extinção: anulação, revogação, cassação e caducidade", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 40},
        {"slug": "convalidacao-e-prescricao", "name": "Convalidação, prescrição e decadência", "sort_order": 4, "difficulty": "hard", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "agentes-publicos",
      "name": "Agentes públicos e servidores",
      "sort_order": 50,
      "subtopics": [
        {"slug": "especie-de-agentes", "name": "Espécies de agentes públicos", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 30},
        {"slug": "cargo-emprego-e-funcao", "name": "Cargo, emprego e função pública", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "ingresso-estabilidade-e-provimento", "name": "Ingresso, provimento, vacância e estabilidade", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 45},
        {"slug": "direitos-deveres-e-responsabilidades", "name": "Direitos, deveres e responsabilidades do servidor", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "regime-disciplinar", "name": "Regime disciplinar e processo administrativo disciplinar", "sort_order": 5, "difficulty": "hard", "estimated_minutes": 45},
        {"slug": "lei-8112-pontos-recorrentes", "name": "Regime jurídico dos servidores federais (Lei 8.112/1990) — pontos recorrentes", "sort_order": 6, "difficulty": "hard", "estimated_minutes": 50}
      ]
    },
    {
      "slug": "processo-administrativo",
      "name": "Processo administrativo",
      "sort_order": 60,
      "subtopics": [
        {"slug": "principios-do-processo-administrativo", "name": "Princípios do processo administrativo", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "lei-9784", "name": "Lei 9.784/1999 — processo administrativo federal", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 45},
        {"slug": "recursos-administrativos", "name": "Recursos administrativos e coisa julgada administrativa", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "licitacoes-e-contratos",
      "name": "Licitações e contratos administrativos",
      "sort_order": 70,
      "subtopics": [
        {"slug": "principios-e-dispensas-inexigibilidades", "name": "Princípios, dispensa e inexigibilidade", "sort_order": 1, "difficulty": "hard", "estimated_minutes": 45},
        {"slug": "lei-14133-modalidades-e-fases", "name": "Lei 14.133/2021: modalidades, fases e critérios de julgamento", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 60},
        {"slug": "contratacao-direta-e-procedimentos-auxiliares", "name": "Contratação direta e procedimentos auxiliares", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 40},
        {"slug": "contratos-administrativos", "name": "Contratos administrativos: cláusulas, alteração, extinção e sanções", "sort_order": 4, "difficulty": "hard", "estimated_minutes": 50},
        {"slug": "registro-de-precos", "name": "Sistema de registro de preços", "sort_order": 5, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "servicos-publicos",
      "name": "Serviços públicos",
      "sort_order": 80,
      "subtopics": [
        {"slug": "conceito-e-classificacao", "name": "Conceito e classificação dos serviços públicos", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "principios-do-servico-publico", "name": "Princípios do serviço público", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 25},
        {"slug": "delegacao-concessao-permissao", "name": "Delegação: concessão, permissão e autorização", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 45},
        {"slug": "parcerias-publico-privadas", "name": "Parcerias público-privadas (noções)", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "bens-publicos",
      "name": "Bens públicos",
      "sort_order": 90,
      "subtopics": [
        {"slug": "classificacao-dos-bens", "name": "Classificação dos bens públicos", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "regime-juridico-dos-bens", "name": "Regime jurídico: inalienabilidade, impenhorabilidade e imprescritibilidade", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "afetacao-e-desafetacao", "name": "Afetação e desafetação", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 20},
        {"slug": "uso-de-bens-publicos", "name": "Uso de bens públicos por particulares", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "intervencao-na-propriedade",
      "name": "Intervenção do Estado na propriedade",
      "sort_order": 100,
      "subtopics": [
        {"slug": "limitacoes-administrativas", "name": "Limitações administrativas", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 25},
        {"slug": "ocupacao-temporaria-e-requisicao", "name": "Ocupação temporária e requisição", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 25},
        {"slug": "servidao-administrativa", "name": "Servidão administrativa", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 25},
        {"slug": "desapropriacao", "name": "Desapropriação", "sort_order": 4, "difficulty": "hard", "estimated_minutes": 45}
      ]
    },
    {
      "slug": "responsabilidade-civil-do-estado",
      "name": "Responsabilidade civil do Estado",
      "sort_order": 110,
      "subtopics": [
        {"slug": "teoria-do-risco-administrativo", "name": "Evolução das teorias e risco administrativo", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "responsabilidade-por-acao-e-omissao", "name": "Responsabilidade por ação e omissão", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 40},
        {"slug": "excludentes-e-direito-de-regresso", "name": "Excludentes de responsabilidade e direito de regresso", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "controle-da-administracao",
      "name": "Controle da Administração Pública",
      "sort_order": 120,
      "subtopics": [
        {"slug": "controle-interno-e-externo", "name": "Controle interno e externo", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "controle-legislativo-e-tribunais-de-contas", "name": "Controle legislativo e Tribunais de Contas", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "controle-judicial", "name": "Controle judicial da Administração", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 40},
        {"slug": "lei-de-acesso-a-informacao", "name": "Lei de Acesso à Informação (Lei 12.527/2011)", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "improbidade-administrativa",
      "name": "Improbidade administrativa",
      "sort_order": 130,
      "subtopics": [
        {"slug": "lei-8429-sujeitos-e-atos", "name": "Lei 8.429/1992 (com alterações): sujeitos e atos de improbidade", "sort_order": 1, "difficulty": "hard", "estimated_minutes": 50},
        {"slug": "sancoes-e-procedimento", "name": "Sanções, prescrição e procedimento", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 40}
      ]
    }
  ]$json$::jsonb
);
