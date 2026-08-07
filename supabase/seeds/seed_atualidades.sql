-- =============================================================================
-- Catálogo Oficial — Atualidades
-- Eixos temáticos permanentes cobrados pelas bancas (não usa notícias fictícias
-- nem datas inventadas). O conteúdo factual do ciclo deve ser atualizado via
-- recursos/questões vinculadas a estes subassuntos.
-- Bancas: CESGRANRIO, CEBRASPE, FGV, FCC, VUNESP, AOCP, IBFC, CONSULPLAN.
-- =============================================================================

select public.ensure_official_subject(
  'atualidades',
  'Atualidades',
  'basico',
  'Básico',
  'globe',
  90,
  'Eixos de atualidades e conhecimentos gerais cobrados em concursos: política, economia, sociedade, meio ambiente, ciência, tecnologia e relações internacionais.',
  10,
  'book-open'
);

select public.seed_official_subject_tree(
  'atualidades',
  $json$
[
    {
      "slug": "politica-nacional",
      "name": "Política e instituições nacionais",
      "sort_order": 10,
      "subtopics": [
        {"slug": "poderes-e-governabilidade", "name": "Poderes da República, governabilidade e reformas", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "politicas-publicas", "name": "Políticas públicas: formulação, implementação e avaliação (noções)", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "eleicoes-e-participacao", "name": "Processo eleitoral e participação política", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "federacao-e-relacoes-intergovernamentais", "name": "Federação e relações intergovernamentais", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "economia-brasileira",
      "name": "Economia brasileira",
      "sort_order": 20,
      "subtopics": [
        {"slug": "indicadores-macroeconomicos", "name": "Indicadores macroeconômicos (PIB, inflação, emprego, juros)", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "politica-fiscal-e-monetaria", "name": "Política fiscal e monetária (noções)", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 40},
        {"slug": "mercado-de-trabalho-e-desigualdade", "name": "Mercado de trabalho, renda e desigualdade", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "comercio-exterior-e-industria", "name": "Comércio exterior, indústria e agropecuária", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "questoes-sociais",
      "name": "Questões sociais",
      "sort_order": 30,
      "subtopics": [
        {"slug": "educacao-e-desigualdades", "name": "Educação e desigualdades educacionais", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "saude-publica", "name": "Saúde pública e Sistema Único de Saúde (noções de atualidade)", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "seguranca-publica", "name": "Segurança pública e violência", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "direitos-humanos-e-cidadania", "name": "Direitos humanos, cidadania e inclusão", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "demografia-e-urbanizacao", "name": "Demografia, migrações e urbanização", "sort_order": 5, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "meio-ambiente-e-sustentabilidade",
      "name": "Meio ambiente e sustentabilidade",
      "sort_order": 40,
      "subtopics": [
        {"slug": "mudancas-climaticas", "name": "Mudanças climáticas e acordos internacionais", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "amazonia-e-biomas", "name": "Amazônia, biomas brasileiros e desmatamento", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "energia-e-transicao-energetica", "name": "Energia e transição energética", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "recursos-hidricos-e-saneamento", "name": "Recursos hídricos e saneamento", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "ciencia-tecnologia-e-inovacao",
      "name": "Ciência, tecnologia e inovação",
      "sort_order": 50,
      "subtopics": [
        {"slug": "inteligencia-artificial-e-sociedade", "name": "Inteligência artificial e impactos sociais", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "transformacao-digital", "name": "Transformação digital do Estado e da economia", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "privacidade-e-dados-pessoais", "name": "Privacidade e proteção de dados pessoais", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "ciencia-e-saude", "name": "Avanços científicos e sanitaristas de relevância pública", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "relacoes-internacionais",
      "name": "Relações internacionais e geopolítica",
      "sort_order": 60,
      "subtopics": [
        {"slug": "organismos-internacionais", "name": "Organismos internacionais (ONU, OMC, FMI, Banco Mundial) — noções", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "blocos-economicos-e-integracao", "name": "Blocos econômicos e integração regional", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "politica-externa-brasileira", "name": "Política externa brasileira (eixos recorrentes)", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "conflitos-e-cooperacao-internacional", "name": "Conflitos, cooperação e segurança internacional", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "cultura-comunicacao-e-sociedade",
      "name": "Cultura, comunicação e sociedade",
      "sort_order": 70,
      "subtopics": [
        {"slug": "midia-e-desinformacao", "name": "Mídia, desinformação e alfabetização midiática", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "diversidade-cultural", "name": "Diversidade cultural e patrimônio", "sort_order": 2, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "esporte-e-grandes-eventos", "name": "Esporte e grandes eventos de impacto nacional", "sort_order": 3, "difficulty": "easy", "estimated_minutes": 20}
      ]
    },
    {
      "slug": "administracao-publica-em-atualidades",
      "name": "Estado, administração pública e atualidade",
      "sort_order": 80,
      "subtopics": [
        {"slug": "transparencia-e-controle-social", "name": "Transparência e controle social", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 25},
        {"slug": "integridade-e-combate-a-corrupcao", "name": "Integridade e combate à corrupção", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "servicos-publicos-digitais", "name": "Serviços públicos digitais e governo eletrônico", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 25}
      ]
    }
  ]$json$::jsonb
);
