-- =============================================================================
-- Catálogo Oficial — Raciocínio Lógico / Raciocínio Lógico-Matemático (RLM)
-- Estrutura recorrente em CESGRANRIO, CEBRASPE, FGV, FCC, VUNESP, AOCP, IBFC
-- e CONSULPLAN (lógica proposicional, quantitativo e interpretativo).
-- =============================================================================

select public.ensure_official_subject(
  'raciocinio-logico',
  'Raciocínio Lógico',
  'basico',
  'Básico',
  'brain',
  40,
  'Lógica proposicional, argumentação, estruturas quantitativas e interpretação de dados cobrados como RLM/RL em concursos.',
  10,
  'book-open'
);

select public.seed_official_subject_tree(
  'raciocinio-logico',
  $json$
[
    {
      "slug": "proposicoes-e-conectivos",
      "name": "Proposições e conectivos lógicos",
      "sort_order": 10,
      "subtopics": [
        {"slug": "proposicoes-simples-e-compostas", "name": "Proposições simples e compostas", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 30},
        {"slug": "conectivos-negacao-e-e-ou", "name": "Conectivos: negação, conjunção e disjunção", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "condicional-e-bicondicional", "name": "Condicional e bicondicional", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "tautologia-contradicao-contingencia", "name": "Tautologia, contradição e contingência", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "tabelas-verdade",
      "name": "Tabelas-verdade",
      "sort_order": 20,
      "subtopics": [
        {"slug": "construcao-de-tabelas-verdade", "name": "Construção de tabelas-verdade", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "valor-logico-de-proposicoes", "name": "Determinação do valor lógico de proposições", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "equivalencias-e-negacoes",
      "name": "Equivalências e negações",
      "sort_order": 30,
      "subtopics": [
        {"slug": "equivalencias-basicas", "name": "Equivalências lógicas básicas", "sort_order": 1, "difficulty": "hard", "estimated_minutes": 40},
        {"slug": "negacao-de-proposicoes-compostas", "name": "Negação de proposições compostas", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 40},
        {"slug": "contrapositiva-reciproca-e-inversa", "name": "Contrapositiva, recíproca e inversa", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "argumentacao-logica",
      "name": "Argumentação lógica",
      "sort_order": 40,
      "subtopics": [
        {"slug": "validade-de-argumentos", "name": "Validade de argumentos", "sort_order": 1, "difficulty": "hard", "estimated_minutes": 40},
        {"slug": "silogismos-categoricos", "name": "Silogismos categóricos", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 40},
        {"slug": "implicacao-e-inferencia", "name": "Implicações e regras de inferência", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "diagramas-logicos",
      "name": "Diagramas lógicos",
      "sort_order": 50,
      "subtopics": [
        {"slug": "diagramas-de-euler-e-venn", "name": "Diagramas de Euler e de Venn", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "proposicoes-categoricas", "name": "Proposições categóricas e representação gráfica", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "logica-de-primeira-ordem-basica",
      "name": "Quantificadores e lógica de predicados (noções)",
      "sort_order": 60,
      "subtopics": [
        {"slug": "quantificadores-universal-e-existencial", "name": "Quantificadores universal e existencial", "sort_order": 1, "difficulty": "hard", "estimated_minutes": 35},
        {"slug": "negacao-de-quantificadores", "name": "Negação de proposições com quantificadores", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "associacao-logica-e-problemas",
      "name": "Associação lógica e problemas contextualizados",
      "sort_order": 70,
      "subtopics": [
        {"slug": "verdades-e-mentiras", "name": "Problemas de verdades e mentiras", "sort_order": 1, "difficulty": "hard", "estimated_minutes": 40},
        {"slug": "ordenacao-e-relacionamento", "name": "Ordenação, parentesco e relacionamentos", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "calendarios-e-relogios", "name": "Calendários, relógios e problemas de tempo", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "sequencias-e-padroes",
      "name": "Sequências e padrões",
      "sort_order": 80,
      "subtopics": [
        {"slug": "sequencias-numericas", "name": "Sequências numéricas", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "sequencias-de-palavras-e-figuras", "name": "Sequências de palavras, letras e figuras", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "analogias", "name": "Analogias", "sort_order": 3, "difficulty": "easy", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "raciocinio-matematico-basico",
      "name": "Raciocínio matemático básico",
      "sort_order": 90,
      "subtopics": [
        {"slug": "operacoes-fundamentais-e-fracoes", "name": "Operações fundamentais, frações e números mistos", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 35},
        {"slug": "razoes-e-proporcoes", "name": "Razões e proporções", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "regra-de-tres", "name": "Regra de três simples e composta", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "porcentagem", "name": "Porcentagem", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "juros-simples-e-compostos", "name": "Juros simples e compostos (noções de prova)", "sort_order": 5, "difficulty": "medium", "estimated_minutes": 40}
      ]
    },
    {
      "slug": "analise-combinatoria-e-probabilidade",
      "name": "Análise combinatória e probabilidade",
      "sort_order": 100,
      "subtopics": [
        {"slug": "principio-fundamental-da-contagem", "name": "Princípio fundamental da contagem", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "arranjos-permutacoes-combinacoes", "name": "Arranjos, permutações e combinações", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 45},
        {"slug": "probabilidade-simples", "name": "Probabilidade simples e condicional (noções)", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 45}
      ]
    },
    {
      "slug": "interpretacao-de-dados",
      "name": "Interpretação de tabelas, gráficos e dados",
      "sort_order": 110,
      "subtopics": [
        {"slug": "tabelas-e-graficos", "name": "Leitura e interpretação de tabelas e gráficos", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "medias-e-medidas-elementares", "name": "Médias e medidas estatísticas elementares", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "problemas-com-conjuntos", "name": "Problemas com conjuntos", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 35}
      ]
    }
  ]$json$::jsonb
);
