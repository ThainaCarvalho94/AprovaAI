-- =============================================================================
-- Catálogo Oficial — Direito Constitucional
-- Base CF/1988 e tópicos recorrentes em CEBRASPE, FCC, FGV, CESGRANRIO,
-- VUNESP, AOCP, IBFC e CONSULPLAN.
-- =============================================================================

select public.ensure_official_subject(
  'direito-constitucional',
  'Direito Constitucional',
  'juridico',
  'Jurídico',
  'scale',
  20,
  'Constituição Federal de 1988 e teoria constitucional cobrada nas principais bancas de concursos públicos.',
  20,
  'scale'
);

select public.seed_official_subject_tree(
  'direito-constitucional',
  $json$
[
    {
      "slug": "teoria-da-constituicao",
      "name": "Teoria da Constituição e constitucionalismo",
      "sort_order": 10,
      "subtopics": [
        {"slug": "conceito-e-classificacao-das-constituicoes", "name": "Conceito, objeto e classificação das Constituições", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "constitucionalismo", "name": "Constitucionalismo e neoconstitucionalismo", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "hierarquia-normativa-e-bloco-de-constitucionalidade", "name": "Hierarquia normativa e bloco de constitucionalidade", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 40},
        {"slug": "mutacao-constitucional", "name": "Mutação constitucional", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "poder-constituinte",
      "name": "Poder constituinte",
      "sort_order": 20,
      "subtopics": [
        {"slug": "poder-constituinte-originario", "name": "Poder constituinte originário", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "poder-constituinte-derivado", "name": "Poder constituinte derivado (reformador e decorrente)", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "limitacoes-ao-poder-de-reforma", "name": "Limitações ao poder de reforma (cláusulas pétreas)", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 40}
      ]
    },
    {
      "slug": "principios-fundamentais",
      "name": "Princípios fundamentais (arts. 1º a 4º)",
      "sort_order": 30,
      "subtopics": [
        {"slug": "fundamentos-da-republica", "name": "Fundamentos da República Federativa do Brasil", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 30},
        {"slug": "objetivos-fundamentais", "name": "Objetivos fundamentais", "sort_order": 2, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "principios-das-relacoes-internacionais", "name": "Princípios das relações internacionais", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 25},
        {"slug": "separacao-de-poderes-e-forma-de-estado", "name": "Forma de Estado, forma de governo e separação de Poderes", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "direitos-e-garantias-fundamentais",
      "name": "Direitos e garantias fundamentais",
      "sort_order": 40,
      "subtopics": [
        {"slug": "teoria-geral-dos-direitos-fundamentais", "name": "Teoria geral dos direitos fundamentais", "sort_order": 1, "difficulty": "hard", "estimated_minutes": 45},
        {"slug": "direitos-individuais-e-coletivos", "name": "Direitos e deveres individuais e coletivos (art. 5º)", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 70},
        {"slug": "direitos-sociais", "name": "Direitos sociais (arts. 6º a 11)", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 45},
        {"slug": "nacionalidade", "name": "Nacionalidade (arts. 12 e 13)", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "direitos-politicos", "name": "Direitos políticos (arts. 14 a 16)", "sort_order": 5, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "partidos-politicos", "name": "Partidos políticos (art. 17)", "sort_order": 6, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "remedios-constitucionais", "name": "Remédios constitucionais (HC, MS, MI, HD, ação popular)", "sort_order": 7, "difficulty": "hard", "estimated_minutes": 55}
      ]
    },
    {
      "slug": "organizacao-do-estado",
      "name": "Organização do Estado",
      "sort_order": 50,
      "subtopics": [
        {"slug": "federacao-e-reparticao-de-competencias", "name": "Federação e repartição de competências", "sort_order": 1, "difficulty": "hard", "estimated_minutes": 55},
        {"slug": "uniao", "name": "União: bens e competências", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "estados-df-e-territorios", "name": "Estados, Distrito Federal e Territórios", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "municipios", "name": "Municípios", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "intervencao", "name": "Intervenção federal e estadual", "sort_order": 5, "difficulty": "hard", "estimated_minutes": 40},
        {"slug": "administracao-publica-na-cf", "name": "Administração Pública na Constituição (arts. 37 a 41)", "sort_order": 6, "difficulty": "hard", "estimated_minutes": 55}
      ]
    },
    {
      "slug": "organizacao-dos-poderes",
      "name": "Organização dos Poderes",
      "sort_order": 60,
      "subtopics": [
        {"slug": "poder-legislativo", "name": "Poder Legislativo: estrutura, atribuições e processo legislativo", "sort_order": 1, "difficulty": "hard", "estimated_minutes": 60},
        {"slug": "poder-executivo", "name": "Poder Executivo: atribuições, responsabilidade e Ministros", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 45},
        {"slug": "poder-judiciario", "name": "Poder Judiciário: organização, garantias e STF/STJ", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 55},
        {"slug": "funcoes-essenciais-a-justica", "name": "Funções essenciais à Justiça (MP, Advocacia Pública, Defensoria, Advocacia)", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 45}
      ]
    },
    {
      "slug": "controle-de-constitucionalidade",
      "name": "Controle de constitucionalidade",
      "sort_order": 70,
      "subtopics": [
        {"slug": "sistemas-de-controle", "name": "Sistemas de controle (difuso e concentrado)", "sort_order": 1, "difficulty": "hard", "estimated_minutes": 45},
        {"slug": "adi-adc-ado-adpf", "name": "ADI, ADC, ADO e ADPF", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 55},
        {"slug": "efeitos-das-decisoes-e-modulacao", "name": "Efeitos das decisões e modulação temporal", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 35},
        {"slug": "sumula-vinculante-e-repercussao-geral", "name": "Súmula vinculante e repercussão geral", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "defesa-do-estado",
      "name": "Defesa do Estado e das instituições democráticas",
      "sort_order": 80,
      "subtopics": [
        {"slug": "estado-de-defesa-e-de-sitio", "name": "Estado de defesa e estado de sítio", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "forcas-armadas-e-seguranca-publica", "name": "Forças Armadas e segurança pública", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "tributacao-e-orcamento",
      "name": "Tributação e orçamento",
      "sort_order": 90,
      "subtopics": [
        {"slug": "sistema-tributario-nacional", "name": "Sistema Tributário Nacional (noções constitucionais)", "sort_order": 1, "difficulty": "hard", "estimated_minutes": 50},
        {"slug": "limitacoes-ao-poder-de-tributar", "name": "Limitações constitucionais ao poder de tributar", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 45},
        {"slug": "orcamento-publico-na-cf", "name": "Orçamento público na Constituição", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 40}
      ]
    },
    {
      "slug": "ordem-economica-e-financeira",
      "name": "Ordem econômica e financeira",
      "sort_order": 100,
      "subtopics": [
        {"slug": "principios-da-ordem-economica", "name": "Princípios gerais da atividade econômica", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "politica-urbana-agricola-e-fundiaria", "name": "Política urbana, agrícola e fundiária", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "sistema-financeiro-nacional", "name": "Sistema Financeiro Nacional (noções)", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "ordem-social",
      "name": "Ordem social",
      "sort_order": 110,
      "subtopics": [
        {"slug": "seguridade-social", "name": "Seguridade social (saúde, previdência e assistência)", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 45},
        {"slug": "educacao-cultura-e-desporto", "name": "Educação, cultura e desporto", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "ciencia-tecnologia-e-meio-ambiente", "name": "Ciência, tecnologia, inovação e meio ambiente", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "familia-crianca-adolescente-e-idoso", "name": "Família, criança, adolescente, jovem e idoso", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "indios", "name": "Índios", "sort_order": 5, "difficulty": "easy", "estimated_minutes": 20}
      ]
    },
    {
      "slug": "disposicoes-constitucionais-gerais",
      "name": "Disposições constitucionais gerais e transitórias (seleção de banca)",
      "sort_order": 120,
      "subtopics": [
        {"slug": "disposicoes-gerais", "name": "Disposições constitucionais gerais", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 25},
        {"slug": "adct-pontos-recorrentes", "name": "ADCT: pontos recorrentes em provas", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 30}
      ]
    }
  ]$json$::jsonb
);
