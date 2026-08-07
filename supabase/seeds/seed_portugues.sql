-- =============================================================================
-- Catálogo Oficial — Língua Portuguesa
-- Estrutura recorrente em editais CESGRANRIO, CEBRASPE, FGV, FCC, VUNESP,
-- AOCP, IBFC e CONSULPLAN (interpretação, gramática normativa e textualidade).
-- =============================================================================

select public.ensure_official_subject(
  'lingua-portuguesa',
  'Língua Portuguesa',
  'basico',
  'Básico',
  'book-text',
  10,
  'Compreensão e interpretação textual, gramática normativa da língua portuguesa e aspectos de textualidade cobrados em concursos públicos.',
  10,
  'book-open'
);

select public.seed_official_subject_tree(
  'lingua-portuguesa',
  $json$
[
    {
      "slug": "compreensao-e-interpretacao-de-textos",
      "name": "Compreensão e interpretação de textos",
      "sort_order": 10,
      "subtopics": [
        {"slug": "leitura-e-inferencia", "name": "Leitura, inferência e implícitos", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 45},
        {"slug": "ideia-central-e-secundarias", "name": "Ideia central, ideias secundárias e propósito comunicativo", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "informacoes-explicitas-e-implicitas", "name": "Informações explícitas e implícitas", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "relacoes-intertextuais", "name": "Intertextualidade e paráfrase", "sort_order": 4, "difficulty": "hard", "estimated_minutes": 40},
        {"slug": "textos-nao-verbais", "name": "Textos verbais, não verbais e mistos", "sort_order": 5, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "tipologia-e-generos-textuais",
      "name": "Tipologia e gêneros textuais",
      "sort_order": 20,
      "subtopics": [
        {"slug": "tipologias-narracao-descricao-dissertacao", "name": "Tipologias: narração, descrição, dissertação, exposição e injunção", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 35},
        {"slug": "generos-jornalisticos-e-digitais", "name": "Gêneros jornalísticos, digitais e utilitários", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "funcoes-da-linguagem", "name": "Funções da linguagem", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "variedades-linguisticas", "name": "Variedades linguísticas e adequação ao contexto", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "ortografia-oficial",
      "name": "Ortografia oficial",
      "sort_order": 30,
      "subtopics": [
        {"slug": "emprego-de-letras", "name": "Emprego de letras (s/z, ç/ss, g/j, x/ch)", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "hifen-e-acordo-ortografico", "name": "Hífen e Acordo Ortográfico", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "homonimos-e-paronimos", "name": "Homônimos, parônimos e vocabulário", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "acentuacao-grafica",
      "name": "Acentuação gráfica",
      "sort_order": 40,
      "subtopics": [
        {"slug": "regras-gerais-de-acentuacao", "name": "Regras gerais de acentuação", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 30},
        {"slug": "acentos-diferenciais", "name": "Acentos diferenciais e casos especiais", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 25},
        {"slug": "homografos-e-casos-especiais", "name": "Homógrafos e demais casos especiais de acentuação", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 20}
      ]
    },
    {
      "slug": "classes-de-palavras",
      "name": "Estrutura e formação das palavras; classes gramaticais",
      "sort_order": 50,
      "subtopics": [
        {"slug": "estrutura-e-formacao", "name": "Estrutura e formação de palavras (derivação e composição)", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "substantivo-adjetivo-artigo", "name": "Substantivo, adjetivo e artigo", "sort_order": 2, "difficulty": "easy", "estimated_minutes": 35},
        {"slug": "pronome", "name": "Pronomes (pessoais, possessivos, demonstrativos, relativos, indefinidos)", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 45},
        {"slug": "verbo", "name": "Verbo: tempos, modos, vozes e locuções", "sort_order": 4, "difficulty": "hard", "estimated_minutes": 50},
        {"slug": "adverbio-preposicao-conjuncao", "name": "Advérbio, preposição, conjunção e interjeição", "sort_order": 5, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "numeral", "name": "Numeral", "sort_order": 6, "difficulty": "easy", "estimated_minutes": 15}
      ]
    },
    {
      "slug": "sintaxe-da-oracao-e-do-periodo",
      "name": "Sintaxe da oração e do período",
      "sort_order": 60,
      "subtopics": [
        {"slug": "termos-essenciais", "name": "Termos essenciais: sujeito e predicado", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "termos-integrantes", "name": "Termos integrantes: complementos verbais e nominais; agente da passiva", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 45},
        {"slug": "termos-acessorios-e-apotivo", "name": "Termos acessórios e aposto", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "periodo-composto-coordenacao", "name": "Período composto por coordenação", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "periodo-composto-subordinacao", "name": "Período composto por subordinação (substantivas, adjetivas e adverbiais)", "sort_order": 5, "difficulty": "hard", "estimated_minutes": 55}
      ]
    },
    {
      "slug": "concordancia",
      "name": "Concordância verbal e nominal",
      "sort_order": 70,
      "subtopics": [
        {"slug": "concordancia-verbal", "name": "Concordância verbal (casos gerais e especiais)", "sort_order": 1, "difficulty": "hard", "estimated_minutes": 50},
        {"slug": "concordancia-nominal", "name": "Concordância nominal", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "concordancia-com-pronomes-relativos", "name": "Concordância com pronomes relativos e expressões partitivas", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "regencia",
      "name": "Regência verbal e nominal",
      "sort_order": 80,
      "subtopics": [
        {"slug": "regencia-verbal", "name": "Regência verbal", "sort_order": 1, "difficulty": "hard", "estimated_minutes": 45},
        {"slug": "regencia-nominal", "name": "Regência nominal", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "emprego-do-pronome-obliquo", "name": "Emprego do pronome oblíquo em função da regência", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "crase",
      "name": "Crase",
      "sort_order": 90,
      "subtopics": [
        {"slug": "casos-obrigatorios-de-crase", "name": "Casos obrigatórios de crase", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "casos-proibidos-e-facultativos", "name": "Casos proibidos e facultativos", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "crase-com-pronomes-e-locucoes", "name": "Crase com pronomes e locuções adverbiais/prepositivas", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "colocacao-pronominal",
      "name": "Colocação pronominal",
      "sort_order": 100,
      "subtopics": [
        {"slug": "proclise", "name": "Próclise", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 25},
        {"slug": "mesoclise-e-enclise", "name": "Mesóclise e ênclise", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 25},
        {"slug": "colocacao-em-locucoes-verbais", "name": "Colocação em locuções verbais", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "pontuacao",
      "name": "Pontuação",
      "sort_order": 110,
      "subtopics": [
        {"slug": "virgula", "name": "Emprego da vírgula", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "ponto-e-virgula-e-dois-pontos", "name": "Ponto e vírgula, dois-pontos e travessão", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "aspas-parenteses-reticencias", "name": "Aspas, parênteses e reticências", "sort_order": 3, "difficulty": "easy", "estimated_minutes": 20}
      ]
    },
    {
      "slug": "semantica-e-estilistica",
      "name": "Semântica, estilo e figuras de linguagem",
      "sort_order": 120,
      "subtopics": [
        {"slug": "sinonimia-antonimia-polissemia", "name": "Sinônimia, antonímia, polissemia e ambiguidade", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "denotacao-e-conotacao", "name": "Denotação e conotação", "sort_order": 2, "difficulty": "easy", "estimated_minutes": 20},
        {"slug": "figuras-de-linguagem", "name": "Figuras de linguagem", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "vicios-de-linguagem", "name": "Vícios de linguagem", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "coesao-e-coerencia",
      "name": "Coesão e coerência textual",
      "sort_order": 130,
      "subtopics": [
        {"slug": "mecanismos-de-coesao", "name": "Mecanismos de coesão referencial e sequencial", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "conectivos-e-articuladores", "name": "Conectivos e articuladores textuais", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "coerencia-e-progressao-tematica", "name": "Coerência e progressão temática", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "reescrita-e-equivalencia",
      "name": "Reescrita de frases e equivalência semântica",
      "sort_order": 140,
      "subtopics": [
        {"slug": "substituicao-lexical-e-sintatica", "name": "Substituição lexical e sintática sem alteração de sentido", "sort_order": 1, "difficulty": "hard", "estimated_minutes": 40},
        {"slug": "correcao-de-periodos", "name": "Correção e reorganização de períodos", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 40}
      ]
    }
  ]$json$::jsonb
);
