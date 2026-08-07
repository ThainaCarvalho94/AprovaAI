-- =============================================================================
-- Conteúdo Oficial demonstrativo — Direito Constitucional
-- Pré-requisito: seed_constitucional.sql + migration official_content_module
-- =============================================================================

select public.seed_official_subtopic_content(
  'conceito-e-classificacao-das-constituicoes',
  $json$
{
  "theory": {
    "title": "Conceito, objeto e classificação das Constituições",
    "difficulty": "medium",
    "estimated_reading_minutes": 22,
    "markdown_content": "# Conceito e classificação das Constituições\n\nA Constituição é a **norma fundamental** do ordenamento: organiza o Estado, limita o poder e consagra direitos. Em prova, cobra-se tanto o **conceito** quanto a **classificação** sob critérios clássicos.\n\n## Conceito\n\n:::observation Observação\nEm sentido jurídico, Constituição é o conjunto de normas supremas que estruturam o Estado e fundamentam a validade das demais normas.\n:::\n\n## Critérios de classificação (resumo de prova)\n\n| Critério | Exemplos |\n| --- | --- |\n| Origem | Outorgada × Democratizada/Promulgada |\n| Forma | Escrita × Costumeira |\n| Extensão | Analítica × Sintética |\n| Conteúdo | Formal × Material |\n| Estabilidade | Rígida × Flexível × Semirrígida |\n| Correspondência | Normativa × Nominativa × Semântica (Loewenstein) |\n\n## Constituição brasileira de 1988\n\nA CF/1988 é tipicamente descrita como:\n\n- **Escrita** e **analítica**\n- **Promulgada** (origem democrática)\n- **Rígida** (processo agravado de reforma)\n- Normativa (em grau elevado de efetividade, na classificação de Loewenstein)\n\n:::tip Para memorizar\n\"1988 = escrita + analítica + promulgada + rígida\" — combinação mais cobrada nas bancas.\n:::\n\n## Rigidez constitucional\n\nA rigidez **não** significa imutabilidade. Significa que a alteração exige procedimento mais solene do que o da lei ordinária (emendas, limites materiais, formais e circunstanciais).\n\n:::attention Atenção\nNão confunda Constituição rígida com Constituição imutável. Cláusulas pétreas limitam a reforma, mas não tornam todo o texto intocável.\n:::"
  },
  "objectives": [
    {
      "code": "DC-01.01",
      "title": "Definir Constituição em sentido jurídico",
      "bloom_level": 1,
      "sort_order": 1
    },
    {
      "code": "DC-01.02",
      "title": "Classificar a CF/1988 nos critérios clássicos",
      "bloom_level": 2,
      "sort_order": 2
    },
    {
      "code": "DC-01.03",
      "title": "Diferenciar rigidez e imutabilidade",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Classificação da CF/1988",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo de questão\nAfirmar que a CF/1988 é **flexível** está incorreto, pois emendas exigem quórum e rito próprios (arts. 60 e seguintes).\n:::"
    }
  ],
  "tips": [
    {
      "title": "Separe critérios",
      "sort_order": 1,
      "markdown_content": "Bancas misturam origem (promulgada) com estabilidade (rígida). Responda pedaço a pedaço."
    }
  ],
  "mistakes": [
    {
      "title": "CF/1988 como outorgada",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha clássica\nOutorgada = imposta. A CF/1988 foi **promulgada** pela Assembleia Nacional Constituinte.\n:::"
    },
    {
      "title": "Rigidez = impossibilidade de emenda",
      "sort_order": 2,
      "markdown_content": "Há emendas constitucionais; o que existe são **limites** ao poder de reforma."
    }
  ],
  "summary": {
    "markdown_content": "## Resumo\n\n- Constituição = norma fundamental.\n- Classifique por origem, forma, extensão, conteúdo, estabilidade e correspondência.\n- CF/1988: escrita, analítica, promulgada, rígida.\n- Rigidez ≠ imutabilidade."
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Preâmbulo e Título I (arts. 1º a 4º — contexto introdutório)",
      "markdown_content": "O Preâmbulo e os princípios fundamentais orientam a interpretação do texto constitucional. Para classificação, o dado essencial é o **status normativo supremo** da Carta.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1
    },
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 60 (processo de emenda)",
      "markdown_content": "O art. 60 materializa a **rigidez**: iniciativa qualificada, quórum de 3/5 em dois turnos e limites ao poder reformador.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 2
    }
  ],
  "jurisprudence": [
    {
      "court": "STF",
      "summary": "O STF reitera a supremacia da Constituição e o papel das cláusulas pétreas como limites materiais ao poder de reforma, sem transformar a Carta em texto imutável.",
      "process_number": "ADI (tese consolidada — demonstrativo)",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1
    }
  ],
  "videos": [
    {
      "title": "Classificação das Constituições — revisão",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=classificacao+das+constituicoes+concurso",
      "duration_minutes": 15,
      "sort_order": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — classificação constitucional",
      "image_url": "https://placehold.co/800x480/png?text=Classificacao+Constituicoes",
      "sort_order": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'fundamentos-da-republica',
  $json$
{
  "theory": {
    "title": "Fundamentos da República Federativa do Brasil",
    "difficulty": "easy",
    "estimated_reading_minutes": 12,
    "markdown_content": "# Fundamentos da República (art. 1º, CF/1988)\n\nO art. 1º enumera os **fundamentos** da República Federativa do Brasil:\n\n1. soberania\n2. cidadania\n3. dignidade da pessoa humana\n4. valores sociais do trabalho e da livre iniciativa\n5. pluralismo político\n\n:::tip Mnemônico clássico\n**SO-CI-DI-VA-PLU** (Soberania, Cidadania, Dignidade, Valores do trabalho/livre iniciativa, Pluralismo).\n:::\n\nParágrafo único: todo o poder emana do povo, que o exerce por meio de representantes eleitos ou **diretamente**, nos termos da Constituição.\n\n:::attention Atenção\nFundamentos (art. 1º) ≠ objetivos fundamentais (art. 3º). Não misture as listas.\n:::"
  },
  "objectives": [
    {
      "code": "DC-03.01",
      "title": "Memorizar os cinco fundamentos do art. 1º",
      "bloom_level": 1,
      "sort_order": 1
    },
    {
      "code": "DC-03.02",
      "title": "Distinguir fundamentos e objetivos fundamentais",
      "bloom_level": 2,
      "sort_order": 2
    }
  ],
  "examples": [
    {
      "title": "Questão típica",
      "markdown_content": "Incluir \"erradicação da pobreza\" entre os fundamentos está **errado** — esse é objetivo do art. 3º.",
      "sort_order": 1
    }
  ],
  "tips": [
    {
      "title": "Decore as duas listas separadamente",
      "markdown_content": "Art. 1º = fundamentos. Art. 3º = objetivos. Treine com flashcards oficiais depois de ler a teoria.",
      "sort_order": 1
    }
  ],
  "mistakes": [
    {
      "title": "Colocar separação de poderes no art. 1º",
      "markdown_content": ":::alert Pegadinha\nSeparação de poderes está no art. 2º, não nos fundamentos do art. 1º.\n:::",
      "sort_order": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Art. 1º\n\n- SOCIDIVAPLU\n- Poder emana do povo (parágrafo único)\n- Não confundir com arts. 2º e 3º"
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 1º",
      "markdown_content": "Dispositivo central dos fundamentos da República. Leitura literal + mnemônico costuma bastar para a maioria das questões objetivas.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1
    }
  ],
  "jurisprudence": [],
  "videos": [
    {
      "title": "Art. 1º CF — fundamentos",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=artigo+1+constituicao+fundamentos",
      "duration_minutes": 8,
      "sort_order": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — art. 1º CF",
      "image_url": "https://placehold.co/800x480/png?text=Art+1+CF",
      "sort_order": 1
    }
  ]
}
$json$
);
