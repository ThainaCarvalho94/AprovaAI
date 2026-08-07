-- =============================================================================
-- Conteúdo Oficial demonstrativo — Língua Portuguesa
-- Pré-requisito: seed_portugues.sql (árvore) + migration official_content_module
-- =============================================================================

select public.seed_official_subtopic_content(
  'leitura-e-inferencia',
  $json$
{
  "theory": {
    "title": "Leitura, inferência e implícitos",
    "difficulty": "medium",
    "estimated_reading_minutes": 18,
    "markdown_content": "# Leitura, inferência e implícitos\n\nA leitura em provas de concurso exige ir além da decodificação literal. Bancas cobram a capacidade de **reconhecer informações explícitas**, **inferir o não dito** e **identificar o propósito comunicativo** do texto.\n\n## Informação explícita vs. implícita\n\n| Tipo | O que é | Como aparece na prova |\n| --- | --- | --- |\n| Explícita | Dita diretamente no texto | \"De acordo com o texto...\" |\n| Implícita | Deduzida de pistas | \"Infere-se que...\" |\n| Pressuposto | Assumido como verdadeiro | Relativo a conhecimentos compartilhados |\n| Subentendido | Intenção do enunciador | Ironia, sugestão, crítica |\n\n:::tip Estratégia de prova\nAntes de marcar a alternativa, localize **no texto** o trecho que respalda a resposta. Inferência válida ≠ opinião pessoal.\n:::\n\n## Como inferir com segurança\n\n1. Leia o enunciado e grife o que se pede (explica, infere, pressupõe).\n2. Volte ao parágrafo indicado (quando houver).\n3. Cruze pistas lexicais, conectores e conhecimento de mundo **compatível** com o texto.\n4. Elimine alternativas que **exageram**, **contradizem** ou **extrapolam**.\n\n:::attention Atenção\nExtrapolação é a pegadinha nº 1: a ideia pode ser \"possível\", mas **não autorizada** pelo texto.\n:::\n\n## Checklist rápido\n\n- [ ] Localizei o trecho-chave\n- [ ] Separei fato explícito de inferência\n- [ ] Descartei alternativas com absolutos indevidos (\"sempre\", \"nunca\", \"todos\")\n"
  },
  "objectives": [
    {
      "code": "LP-01.01",
      "title": "Distinguir informação explícita e implícita",
      "description": "Identificar o que o texto diz e o que permite concluir.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "LP-01.02",
      "title": "Inferir sentido a partir de pistas textuais",
      "description": "Usar conectores, léxico e contexto para validar inferências.",
      "bloom_level": 4,
      "sort_order": 2
    },
    {
      "code": "LP-01.03",
      "title": "Evitar extrapolação em questões de interpretação",
      "description": "Reconhecer alternativas que vão além do autorizado pelo texto.",
      "bloom_level": 3,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Inferência autorizada",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\n**Texto:** \"Embora o projeto tenha sido aprovado, parte da comunidade segue reticente.\"\n\n**Pergunta:** Infere-se que...\n\n**Resposta adequada:** existem discordâncias entre aprovação formal e aceitação social.\n\n**Por quê?** O conector *embora* sinaliza contraste entre aprovação e reticência.\n:::"
    },
    {
      "title": "Extrapolação indevida",
      "sort_order": 2,
      "markdown_content": "Do mesmo trecho, **não** se conclui que \"a comunidade rejeitou o projeto\" — o texto fala em *reticência*, não em rejeição total."
    }
  ],
  "tips": [
    {
      "title": "Marque conectores",
      "sort_order": 1,
      "markdown_content": "Conectores (*embora*, *portanto*, *contudo*, *logo*) costumam carregar a relação lógica cobrada na inferência."
    },
    {
      "title": "Fuja do senso comum solto",
      "sort_order": 2,
      "markdown_content": ":::observation Observação\nConhecimento de mundo ajuda, mas só vale se **dialogar** com o texto. Senso comum sem âncora textual costuma errar.\n:::"
    }
  ],
  "mistakes": [
    {
      "title": "Trocar pressuposto por conclusão forte",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nPressuposto é o que o enunciador **toma como dado**. Não confunda com a tese principal defendida no texto.\n:::"
    },
    {
      "title": "Aceitar alternativa 'quase certa'",
      "sort_order": 2,
      "markdown_content": "Em CEBRASPE/FCC, uma palavra exagerada (*totalmente*, *jamais*) basta para anular uma alternativa aparentemente correta."
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Leitura e inferência\n\n- Explícito: está no texto.\n- Implícito: se deduz com pistas.\n- Inferência válida precisa de **base textual**.\n- Extrapolação e absolutos indevidos = erro clássico.\n- Estratégia: localizar trecho → relacionar → eliminar exageros."
  },
  "laws": [],
  "jurisprudence": [],
  "videos": [
    {
      "title": "Inferência em provas de concurso (demonstrativo)",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=inferencia+interpretacao+texto+concurso",
      "duration_minutes": 12,
      "sort_order": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — explícito × implícito",
      "image_url": "https://placehold.co/800x480/png?text=Leitura+e+Inferencia",
      "sort_order": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'regras-gerais-de-acentuacao',
  $json$
{
  "theory": {
    "title": "Regras gerais de acentuação gráfica",
    "difficulty": "easy",
    "estimated_reading_minutes": 14,
    "markdown_content": "# Regras gerais de acentuação\n\nA acentuação na norma culta segue critérios de **tonicidade** e **terminação**. Em concursos, cobram-se oxítonas, paroxítonas, proparoxítonas e casos especiais pós-Acordo Ortográfico.\n\n## Por posição da sílaba tônica\n\n1. **Proparoxítonas**: todas são acentuadas (*lâmpada*, *próximo*).\n2. **Paroxítonas**: acentuam-se em terminações específicas (-l, -n, -r, -x, -ps, -ã(s), -ão(s), -um/-uns, -om/-ons, ditongo oral, etc.).\n3. **Oxítonas**: acentuam-se nas terminações -a(s), -e(s), -o(s), -em/-ens.\n\n:::tip Dica rápida\nSe a palavra for **proparoxítona**, acentuação é regra geral — sem lista de terminações.\n:::\n\n## Ditongos abertos\n\nEm oxítonas, ditongos abertos *éi*, *ói*, *éu* recebem acento (*papéis*, *herói*, *céu*). Em paroxítonas, o Acordo removeu o acento de vários casos (*ideia*, *assembleia*).\n\n:::attention Atenção\n*Idea* **não** existe na norma padrão; a forma correta é *ideia* (sem acento).\n:::"
  },
  "objectives": [
    {
      "code": "LP-04.01",
      "title": "Classificar palavras pela tonicidade",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "LP-04.02",
      "title": "Aplicar regras de oxítonas, paroxítonas e proparoxítonas",
      "bloom_level": 3,
      "sort_order": 2
    }
  ],
  "examples": [
    {
      "title": "Paroxítona com -i",
      "markdown_content": "*júri*, *táxi*, *próton* — paroxítonas acentuadas por terminação.",
      "sort_order": 1
    }
  ],
  "tips": [
    {
      "title": "Separe sílabas mentalmente",
      "markdown_content": "Errar a sílaba tônica leva a escolher a regra errada. Pratique falando em voz alta.",
      "sort_order": 1
    }
  ],
  "mistakes": [
    {
      "title": "Acentuar todas as paroxítonas terminadas em -a",
      "markdown_content": ":::alert Pegadinha\nParoxítonas em -a/-e/-o **não** levam acento só por serem paroxítonas (*mesa*, *parede*).\n:::",
      "sort_order": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Acentuação\n\n- Proparoxítonas: todas.\n- Oxítonas: -a(s), -e(s), -o(s), -em/-ens.\n- Paroxítonas: lista específica de terminações.\n- Revisar mudanças do Acordo Ortográfico em ditongos abertos de paroxítonas."
  },
  "videos": [
    {
      "title": "Acentuação gráfica — revisão rápida",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=acentuacao+grafica+concurso",
      "duration_minutes": 10,
      "sort_order": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — regras de acentuação",
      "image_url": "https://placehold.co/800x480/png?text=Acentuacao",
      "sort_order": 1
    }
  ]
}
$json$
);
