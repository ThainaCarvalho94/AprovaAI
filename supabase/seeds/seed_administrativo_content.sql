-- =============================================================================
-- Conteúdo Oficial — Direito Administrativo (todos os subassuntos)
-- Pré-requisito: seed_administrativo.sql + migration official_content_module
-- Idempotente via public.seed_official_subtopic_content (UPSERT / republish)
-- status = published | version = 1
-- =============================================================================

select public.seed_official_subtopic_content(
  'conceito-objeto-e-fontes',
  $json$
{
  "theory": {
    "title": "Conceito, objeto e fontes do Direito Administrativo",
    "difficulty": "easy",
    "estimated_reading_minutes": 20,
    "version": 1,
    "markdown_content": "# Conceito, objeto e fontes do Direito Administrativo\n\nO Direito Administrativo é o ramo que disciplina a **organização da Administração Pública**, a **atividade administrativa** e as **relações jurídicas** entre Administração e administrados.\n\n## Objeto típico\n\n- organização administrativa (direta e indireta)\n- atos e processos administrativos\n- agentes públicos\n- bens públicos\n- serviços públicos\n- controle da Administração\n- responsabilidade do Estado\n\n## Fontes\n\n| Fonte | Papel em prova |\n| --- | --- |\n| Constituição e leis | Fonte primária e vinculante |\n| Atos infralegais | Detalham a lei, sem inovar contra ela |\n| Jurisprudência | Orienta interpretação e uniformiza decisões |\n| Doutrina | Sistematiza conceitos |\n| Costumes | Uso residual, com peso menor |\n\n:::tip Hierarquia\nConstituição > lei > regulamento/ato infralegal. Regulamento **não** cria obrigação nova em desacordo com a lei.\n:::\n\n:::attention Atenção\nNão trate “Direito Administrativo” como sinônimo exclusivo de “leis de servidores”. O objeto é mais amplo.\n:::"
  },
  "objectives": [
    {
      "code": "DA-01.01",
      "title": "Definir o objeto do Direito Administrativo",
      "bloom_level": 1,
      "sort_order": 1
    },
    {
      "code": "DA-01.01b",
      "title": "Identificar e hierarquizar as fontes",
      "bloom_level": 2,
      "sort_order": 2
    },
    {
      "code": "DA-01.01c",
      "title": "Distinguir lei e ato infralegal",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Fonte legal vs. infralegal",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nUm decreto que inventa obrigação não prevista em lei ofende a **legalidade**. Ele só pode regulamentar o que a lei autoriza.\n:::",
      "version": 1
    },
    {
      "title": "Abrangência do objeto",
      "sort_order": 2,
      "markdown_content": "Estudar apenas Lei 8.112 é insufiente: atos, licitações, bens e controle também integram o objeto.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Regulamento acima da lei",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nAtos infralegais **não** prevalecem sobre a lei. Hierarquia normativa é decisiva.\n:::",
      "version": 1
    },
    {
      "title": "Costumes como fonte principal",
      "sort_order": 2,
      "markdown_content": "Em regra, costumes têm peso reduzido frente à lei escrita.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo\n\n- DA organiza e regula a Administração e suas relações.\n- Fontes: Constituição/leis, atos infralegais, jurisprudência, doutrina e costumes.\n- Hierarquia: lei supera regulamento.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37 e seguintes",
      "markdown_content": "Base constitucional do regime jurídico-administrativo e da organização da Administração.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF",
      "summary": "A Administração vincula-se à legalidade e aos princípios constitucionais; atos infralegais não podem contrariar a lei ou a Constituição.",
      "process_number": "Tese reiterada — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Conceito, objeto e fontes do Direito Administrativo — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=conceito+objeto+e+fontes+direito+administrativo+concurso",
      "duration_minutes": 18,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Conceito, objeto e fontes do Direito Administrativo",
      "image_url": "https://placehold.co/800x480/png?text=conceito-objeto-e-fontes",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'principios-expressos-e-implicitos',
  $json$
{
  "theory": {
    "title": "Princípios expressos e implícitos da Administração Pública",
    "difficulty": "medium",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Princípios expressos e implícitos da Administração Pública\n\nOs princípios guiam toda a atuação administrativa. Em concurso, separe **expressos** (art. 37, *caput*, CF) e **implícitos** (construção doutrinária e jurisprudencial).\n\n## Expressos (LIMPE)\n\n1. Legalidade\n2. Impessoalidade\n3. Moralidade\n4. Publicidade\n5. Eficiência\n\n:::tip Mnemônico\n**LIMPE** — Legalidade, Impessoalidade, Moralidade, Publicidade, Eficiência.\n:::\n\n### Legalidade administrativa\n\nA Administração só age quando a lei **autoriza** (diferente do particular, que pode fazer o que a lei não proíbe).\n\n## Implícitos mais cobrados\n\n| Princípio | Ideia-chave |\n| --- | --- |\n| Supremacia do interesse público | Interesse coletivo prepondera |\n| Indisponibilidade | Agente não “dispõe” do interesse público |\n| Continuidade | Serviço público não deve parar |\n| Autotutela | Administração controla próprios atos |\n| Razoabilidade / proporcionalidade | Meios adequados e necessários |\n| Motivação | Dever de justificar (com nuances) |\n\n:::observation Observação\nEficiência foi inserida pela EC 19/1998. Bancas exploram essa cronologia.\n:::"
  },
  "objectives": [
    {
      "code": "DA-01.02",
      "title": "Enunciar o LIMPE do art. 37",
      "bloom_level": 1,
      "sort_order": 1
    },
    {
      "code": "DA-01.03",
      "title": "Distinguir legalidade administrativa e liberdade do particular",
      "bloom_level": 4,
      "sort_order": 2
    },
    {
      "code": "DA-01.04",
      "title": "Reconhecer princípios implícitos recorrentes",
      "bloom_level": 2,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Legalidade em ato administrativo",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nCriação de taxa sem lei: viola **legalidade**.\n:::",
      "version": 1
    },
    {
      "title": "Impessoalidade na publicidade",
      "sort_order": 2,
      "markdown_content": "Propaganda oficial que exalte agente determinado pode ofender impessoalidade e moralidade.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Incluir supremacia no art. 37, caput",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nSupremacia é **implícito**. O *caput* traz o LIMPE.\n:::",
      "version": 1
    },
    {
      "title": "Eficiência na CF originária",
      "sort_order": 2,
      "markdown_content": "Eficiência entrou com a EC 19/1998.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo\n\n- Expressos: LIMPE.\n- Legalidade administrativa = só o autorizado em lei.\n- Implícitos: supremacia, indisponibilidade, continuidade, autotutela, proporcionalidade.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37, caput",
      "markdown_content": "Princípios expressos da Administração direta e indireta de qualquer dos Poderes.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    },
    {
      "law_name": "Lei nº 9.784/1999",
      "article": "Art. 2º",
      "markdown_content": "Princípios do processo administrativo federal (complementam o estudo).",
      "url": "https://www.planalto.gov.br/ccivil_03/leis/l9784.htm",
      "sort_order": 2,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF",
      "summary": "A vinculação aos princípios do art. 37 orienta o controle de desvios de finalidade e de publicidade oficial abusiva.",
      "process_number": "Tema reiterado — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Princípios expressos e implícitos da Administração Pública — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=principios+expressos+e+implicitos+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Princípios expressos e implícitos da Administração Pública",
      "image_url": "https://placehold.co/800x480/png?text=principios-expressos-e-implicitos",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'interesse-publico-e-supremacia',
  $json$
{
  "theory": {
    "title": "Interesse público, supremacia e disponibilidade",
    "difficulty": "medium",
    "estimated_reading_minutes": 20,
    "version": 1,
    "markdown_content": "# Interesse público, supremacia e disponibilidade\n\nO interesse público é a finalidade última da atuação administrativa. Em prova, conecte três ideias:\n\n1. **Supremacia** do interesse público sobre o particular (quando houver colisão justificada)\n2. **Indisponibilidade** do interesse público (o agente não “renuncia” nem barganha o interesse público como bem privado)\n3. **Disponibilidade** residual apenas nos limites da lei (ex.: convenções processuais administrativas quando autorizadas)\n\n## Supremacia\n\nNão significa arbítrio. A Administração prevalece **nos termos da lei**, com proporcionalidade e respeito a direitos fundamentais.\n\n## Indisponibilidade\n\nO servidor não pode abrir mão do interesse público por favoritismo, omissão injustificada ou acordo irregular.\n\n:::tip Prova\nSe o enunciado fala em “abrir mão do interesse público”, pense em **indisponibilidade** (violação).\n:::\n\n:::attention Atenção\nSupremacia ≠ licença para ferir direitos sem fundamentação legal e proporcional.\n:::"
  },
  "objectives": [
    {
      "code": "DA-03.01",
      "title": "Compreender os conceitos centrais de: Interesse público, supremacia e disponibilidade",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-03.02",
      "title": "Aplicar Interesse público, supremacia e disponibilidade em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-03.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Interesse público, supremacia e disponibilidade",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Interesse público, supremacia e disponibilidade",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Interesse público, supremacia e disponibilidade**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Interesse público, supremacia e disponibilidade com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Interesse público, supremacia e disponibilidade** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Interesse público, supremacia e disponibilidade\n\n- Domine a definição nuclear de Interesse público, supremacia e disponibilidade.\n- Separe regras, exceções e efeitos.\n- Relacione o tema aos princípios administrativos.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Interesse público, supremacia e disponibilidade** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Interesse público, supremacia e disponibilidade — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=interesse+publico+e+supremacia+direito+administrativo+concurso",
      "duration_minutes": 18,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Interesse público, supremacia e disponibilidade",
      "image_url": "https://placehold.co/800x480/png?text=interesse-publico-e-supremacia",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'administracao-direta-e-indireta',
  $json$
{
  "theory": {
    "title": "Administração direta e indireta",
    "difficulty": "medium",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Administração direta e indireta\n\n## Administração direta\n\nÓrgãos integrados à pessoa jurídica política (União, Estados, DF, Municípios). **Não** têm personalidade jurídica própria: a pessoa jurídica é o ente político.\n\n## Administração indireta\n\nEntes com **personalidade jurídica própria**, criados para executar atividades específicas:\n\n- autarquias\n- fundações públicas\n- empresas públicas\n- sociedades de economia mista\n\n:::observation Observação\n“Descentralização” cria nova pessoa; “desconcentração” cria órgãos dentro da mesma pessoa.\n:::\n\n| Critério | Direta | Indireta |\n| --- | --- | --- |\n| Personalidade | Do ente político | Própria |\n| Relação | Órgãos | Entes |\n| Criação | Organização interna | Lei (e outros requisitos legais) |\n\n:::tip Mnemônico\nDesconcentração = órgão. Descentralização = nova pessoa.\n:::"
  },
  "objectives": [
    {
      "code": "DA-04.01",
      "title": "Compreender os conceitos centrais de: Administração direta e indireta",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-04.02",
      "title": "Aplicar Administração direta e indireta em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-04.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Administração direta e indireta",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Administração direta e indireta",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Administração direta e indireta**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Administração direta e indireta com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Administração direta e indireta** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Administração direta e indireta\n\n- autarquias\n- fundações públicas\n- empresas públicas\n- sociedades de economia mista\n- Personalidade: Do ente político",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Administração direta e indireta** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Administração direta e indireta — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=administracao+direta+e+indireta+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Administração direta e indireta",
      "image_url": "https://placehold.co/800x480/png?text=administracao-direta-e-indireta",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'autarquias-fundacoes-empresas-e-sociedades',
  $json$
{
  "theory": {
    "title": "Autarquias, fundações, empresas públicas e sociedades de economia mista",
    "difficulty": "medium",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Autarquias, fundações, empresas públicas e sociedades de economia mista\n\n## Autarquia\n\nPessoa jurídica de direito público, criada por lei, para serviço típico de Estado, com autonomia administrativa e financeira relativa.\n\n## Fundação pública\n\nPessoa jurídica para fins de interesse coletivo (educação, saúde, pesquisa etc.). Pode ter regime de direito público ou privado, conforme criação e lei.\n\n## Empresa pública\n\nCapital **exclusivamente público**; pode ter forma de sociedade. Atua em exploração econômica ou prestação de serviços.\n\n## Sociedade de economia mista\n\nCapital público + privado, com controle estatal majoritário; forma de sociedade anônima.\n\n:::attention Atenção\nNão confunda: empresa pública ≠ sociedade de economia mista. O ponto decisivo é a **composição do capital**.\n:::\n\n## Regime\n\nEm regra, sujeitam-se a concurso, licitação (com nuances), controle e princípios da Administração, observada a natureza de cada ente e o regime jurídico aplicável."
  },
  "objectives": [
    {
      "code": "DA-05.01",
      "title": "Compreender os conceitos centrais de: Autarquias, fundações, empresas públicas e sociedades de economia mista",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-05.02",
      "title": "Aplicar Autarquias, fundações, empresas públicas e sociedades de economia mista em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-05.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Autarquias, fundações, empresas públicas e sociedades de economia mista",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Autarquias, fundações, empresas públicas e sociedades de economia mista",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Autarquias, fundações, empresas públicas e sociedades de economia mista**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Autarquias, fundações, empresas públicas e sociedades de economia mista com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Autarquias, fundações, empresas públicas e sociedades de economia mista** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Autarquias, fundações, empresas públicas e sociedades de economia mista\n\n- Domine a definição nuclear de Autarquias, fundações, empresas públicas e sociedades de economia mista.\n- Separe regras, exceções e efeitos.\n- Relacione o tema aos princípios administrativos.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Autarquias, fundações, empresas públicas e sociedades de economia mista** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Autarquias, fundações, empresas públicas e sociedades de economia mista — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=autarquias+fundacoes+empresas+e+sociedades+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Autarquias, fundações, empresas públicas e sociedades de economia mista",
      "image_url": "https://placehold.co/800x480/png?text=autarquias-fundacoes-empresas-e-sociedad",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'consorcios-e-convenios',
  $json$
{
  "theory": {
    "title": "Consórcios públicos e convênios",
    "difficulty": "medium",
    "estimated_reading_minutes": 20,
    "version": 1,
    "markdown_content": "# Consórcios públicos e convênios\n\n## Convênio\n\nAcordo de cooperação entre entes/órgãos para interesse comum, **sem** intuito de lucro típico de contrato comercial. Destaca mútua colaboração.\n\n## Consórcio público\n\nPessoa jurídica formada por entes federativos para gestão associada de serviços e interesses comuns (Lei 11.107/2005), podendo assumir forma de associação pública ou pessoa jurídica de direito privado.\n\n:::tip Diferencial\nConsórcio cria ente associativo federativo; convênio, em regra, é instrumento de cooperação sem criar necessariamente a mesma figura.\n:::\n\n## Pontos de prova\n\n- gestão associada\n- rateio de despesas\n- contrato de rateio\n- transferências voluntárias e fiscalização\n\n:::observation Observação\nLeia o enunciado: “consórcio” e “convênio” não são sinônimos perfeitos.\n:::"
  },
  "objectives": [
    {
      "code": "DA-06.01",
      "title": "Compreender os conceitos centrais de: Consórcios públicos e convênios",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-06.02",
      "title": "Aplicar Consórcios públicos e convênios em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-06.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Consórcios públicos e convênios",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Consórcios públicos e convênios",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Consórcios públicos e convênios**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Consórcios públicos e convênios com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Consórcios públicos e convênios** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Consórcios públicos e convênios\n\n- gestão associada\n- rateio de despesas\n- contrato de rateio\n- transferências voluntárias e fiscalização",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Lei nº 11.107/2005",
      "article": "Arts. 1º a 6º",
      "markdown_content": "Normas gerais de contratação de consórcios públicos.",
      "url": "https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2005/lei/l11107.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Consórcios públicos e convênios** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Consórcios públicos e convênios — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=consorcios+e+convenios+direito+administrativo+concurso",
      "duration_minutes": 18,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Consórcios públicos e convênios",
      "image_url": "https://placehold.co/800x480/png?text=consorcios-e-convenios",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'agencias-reguladoras-e-executivas',
  $json$
{
  "theory": {
    "title": "Agências reguladoras e executivas",
    "difficulty": "medium",
    "estimated_reading_minutes": 22,
    "version": 1,
    "markdown_content": "# Agências reguladoras e executivas\n\n## Agências reguladoras\n\nAutarquias sob regime especial que regulam setores (telecomunicações, energia, saneamento etc.), com autonomia reforçada, mandatos e funções normativas/fiscalizatórias típicas.\n\n## Agências executivas\n\nQualificação conferida a autarquia ou fundação que celebre **contrato de gestão** e atinja padrões de eficiência, com maior autonomia gerencial.\n\n:::attention Atenção\nReguladora ≠ executiva. A primeira enfatiza regulação setorial; a segunda, qualificação por desempenho/contrato de gestão.\n:::\n\n## Em prova\n\n- criação por lei\n- poder normativo secundário (não pode inovar contra a lei)\n- autonomia e mandatos\n- controle parlamentar e judicial"
  },
  "objectives": [
    {
      "code": "DA-07.01",
      "title": "Compreender os conceitos centrais de: Agências reguladoras e executivas",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-07.02",
      "title": "Aplicar Agências reguladoras e executivas em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-07.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Agências reguladoras e executivas",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Agências reguladoras e executivas",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Agências reguladoras e executivas**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Agências reguladoras e executivas com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Agências reguladoras e executivas** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Agências reguladoras e executivas\n\n- criação por lei\n- poder normativo secundário (não pode inovar contra a lei)\n- autonomia e mandatos\n- controle parlamentar e judicial",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Agências reguladoras e executivas** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Agências reguladoras e executivas — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=agencias+reguladoras+e+executivas+direito+administrativo+concurso",
      "duration_minutes": 20,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Agências reguladoras e executivas",
      "image_url": "https://placehold.co/800x480/png?text=agencias-reguladoras-e-executivas",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'entes-de-cooperacao',
  $json$
{
  "theory": {
    "title": "Entes de cooperação e terceiro setor (noções)",
    "difficulty": "medium",
    "estimated_reading_minutes": 20,
    "version": 1,
    "markdown_content": "# Entes de cooperação e terceiro setor (noções)\n\nO “terceiro setor” abrange entidades privadas sem fins lucrativos que colaboram com o Estado em atividades de interesse público (associações, fundações privadas, OS, OSCIP, em regimes específicos).\n\n## Ideias-chave\n\n- **não** integram a Administração indireta clássica pelo só fato de firmarem parceria\n- atuam por instrumentos de parceria (contratos de gestão, termos de parceria etc., conforme legislação)\n- sujeitam-se a controles de finalidade, transparência e legalidade dos instrumentos\n\n:::tip Prova\nPergunta clássica: entidade do terceiro setor **não** se confunde automaticamente com autarquia.\n:::\n\n:::attention Atenção\nParceria não transforma particular em órgão da Administração.\n:::"
  },
  "objectives": [
    {
      "code": "DA-08.01",
      "title": "Compreender os conceitos centrais de: Entes de cooperação e terceiro setor (noções)",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-08.02",
      "title": "Aplicar Entes de cooperação e terceiro setor (noções) em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-08.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Entes de cooperação e terceiro setor (noções)",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Entes de cooperação e terceiro setor (noções)",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Entes de cooperação e terceiro setor (noções)**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Entes de cooperação e terceiro setor (noções) com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Entes de cooperação e terceiro setor (noções)** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Entes de cooperação e terceiro setor (noções)\n\n- **não** integram a Administração indireta clássica pelo só fato de firmarem parceria\n- atuam por instrumentos de parceria (contratos de gestão, termos de parceria etc., conforme legislação)\n- sujeitam-se a controles de finalidade, transparência e legalidade dos instrumentos",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Entes de cooperação e terceiro setor (noções)** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Entes de cooperação e terceiro setor (noções) — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=entes+de+cooperacao+direito+administrativo+concurso",
      "duration_minutes": 18,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Entes de cooperação e terceiro setor (noções)",
      "image_url": "https://placehold.co/800x480/png?text=entes-de-cooperacao",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'poder-vinculado-e-discricionario',
  $json$
{
  "theory": {
    "title": "Poder vinculado e discricionário",
    "difficulty": "medium",
    "estimated_reading_minutes": 20,
    "version": 1,
    "markdown_content": "# Poder vinculado e discricionário\n\n## Vinculado\n\nA lei fixa todos os elementos da atuação: havendo a hipótese, a Administração **deve** praticar o ato nos termos legais. Controle judicial pleno dos requisitos legais.\n\n## Discricionário\n\nA lei deixa margem de escolha quanto a **conveniência e oportunidade** (mérito), dentro de limites legais. O juiz controla legalidade, motivação, desvio e proporcionalidade; **não** substitui o mérito administrativo regularmente exercido.\n\n| Aspecto | Vinculado | Discricionário |\n| --- | --- | --- |\n| Margem | Nenhuma (em regra) | Conveniência/oportunidade |\n| Controle judicial | Ampla sobre legalidade | Legalidade + limites; não o mérito legítimo |\n\n:::alert Pegadinha clássica\nDiscricionariedade **não** é arbítrio. Excesso ou desvio de finalidade viciam o ato.\n:::"
  },
  "objectives": [
    {
      "code": "DA-09.01",
      "title": "Compreender os conceitos centrais de: Poder vinculado e discricionário",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-09.02",
      "title": "Aplicar Poder vinculado e discricionário em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-09.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Poder vinculado e discricionário",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Poder vinculado e discricionário",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Poder vinculado e discricionário**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Poder vinculado e discricionário com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Poder vinculado e discricionário** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Poder vinculado e discricionário\n\n- Margem: Nenhuma (em regra)\n- Controle judicial: Ampla sobre legalidade",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Poder vinculado e discricionário** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Poder vinculado e discricionário — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=poder+vinculado+e+discricionario+direito+administrativo+concurso",
      "duration_minutes": 18,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Poder vinculado e discricionário",
      "image_url": "https://placehold.co/800x480/png?text=poder-vinculado-e-discricionario",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'poder-hierarquico-e-disciplinar',
  $json$
{
  "theory": {
    "title": "Poder hierárquico e disciplinar",
    "difficulty": "medium",
    "estimated_reading_minutes": 22,
    "version": 1,
    "markdown_content": "# Poder hierárquico e disciplinar\n\n## Hierárquico\n\nOrganiza a estrutura: ordem, fiscalização, delegação e avocação (nos limites legais), distribuição de competências internas.\n\n## Disciplinar\n\nAplica sanções a servidores e, em certos regimes, a particulares vinculados (ex.: licitantes contratados), após devido processo.\n\n:::tip Distinção\nHierárquico = organização e comando interno. Disciplinar = sanção por infração.\n:::\n\n## Limites\n\n- legalidade\n- contraditório e ampla defesa\n- proporcionalidade da pena\n- competência da autoridade\n\n:::observation Observação\nDelegação de competência não se confunde com transferência de titularidade do cargo.\n:::"
  },
  "objectives": [
    {
      "code": "DA-10.01",
      "title": "Compreender os conceitos centrais de: Poder hierárquico e disciplinar",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-10.02",
      "title": "Aplicar Poder hierárquico e disciplinar em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-10.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Poder hierárquico e disciplinar",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Poder hierárquico e disciplinar",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Poder hierárquico e disciplinar**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Poder hierárquico e disciplinar com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Poder hierárquico e disciplinar** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Poder hierárquico e disciplinar\n\n- legalidade\n- contraditório e ampla defesa\n- proporcionalidade da pena\n- competência da autoridade",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Poder hierárquico e disciplinar** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Poder hierárquico e disciplinar — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=poder+hierarquico+e+disciplinar+direito+administrativo+concurso",
      "duration_minutes": 20,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Poder hierárquico e disciplinar",
      "image_url": "https://placehold.co/800x480/png?text=poder-hierarquico-e-disciplinar",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'poder-regulamentar',
  $json$
{
  "theory": {
    "title": "Poder regulamentar",
    "difficulty": "medium",
    "estimated_reading_minutes": 20,
    "version": 1,
    "markdown_content": "# Poder regulamentar\n\nCompete ao Chefe do Executivo (e, em regramentos específicos, a outras autoridades) editar normas para **fiel execução da lei**.\n\n## Traços\n\n- caráter secundário / infralegal\n- não pode criar direito novo contrário à lei\n- detalha procedimentos e organização\n\n## Decreto regulamentar × decreto autônomo\n\nO decreto regulamentar executa a lei. Hipóteses de decreto “autônomo” são restritas e controvertidas; em prova, priorize a vinculação à lei.\n\n:::attention Atenção\nRegulamento que inovar criando obrigação sem base legal = ilegalidade.\n:::"
  },
  "objectives": [
    {
      "code": "DA-11.01",
      "title": "Compreender os conceitos centrais de: Poder regulamentar",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-11.02",
      "title": "Aplicar Poder regulamentar em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-11.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Poder regulamentar",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Poder regulamentar",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Poder regulamentar**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Poder regulamentar com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Poder regulamentar** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Poder regulamentar\n\n- caráter secundário / infralegal\n- não pode criar direito novo contrário à lei\n- detalha procedimentos e organização",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Poder regulamentar** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Poder regulamentar — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=poder+regulamentar+direito+administrativo+concurso",
      "duration_minutes": 18,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Poder regulamentar",
      "image_url": "https://placehold.co/800x480/png?text=poder-regulamentar",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'poder-de-policia',
  $json$
{
  "theory": {
    "title": "Poder de polícia",
    "difficulty": "hard",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Poder de polícia\n\nÉ a atividade que limita/disciplina direitos, interesses e liberdades em prol do interesse público (fiscalização, autorização, interdição, multa etc.).\n\n## Atributos clássicos\n\n- discricionariedade (com limites)\n- autoexecutoriedade (quando a lei permitir)\n- coercibilidade\n\n## Ciclo (fase) do poder de polícia\n\nordem → consentimento → fiscalização → sanção (modelo didático recorrente)\n\n:::tip Prova\nNem todo ato de polícia exige autorização prévia; há medidas imediatas legais (ex.: interdição emergencial).\n:::\n\n:::alert Pegadinha\n“Polícia administrativa” ≠ “polícia judiciária” (investigação criminal).\n:::"
  },
  "objectives": [
    {
      "code": "DA-12.01",
      "title": "Compreender os conceitos centrais de: Poder de polícia",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-12.02",
      "title": "Aplicar Poder de polícia em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-12.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Poder de polícia",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Poder de polícia",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Poder de polícia**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Poder de polícia com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Poder de polícia** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Poder de polícia\n\n- discricionariedade (com limites)\n- autoexecutoriedade (quando a lei permitir)\n- coercibilidade",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Poder de polícia** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Poder de polícia — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=poder+de+policia+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Poder de polícia",
      "image_url": "https://placehold.co/800x480/png?text=poder-de-policia",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'abuso-de-poder',
  $json$
{
  "theory": {
    "title": "Abuso de poder (excesso e desvio)",
    "difficulty": "medium",
    "estimated_reading_minutes": 17,
    "version": 1,
    "markdown_content": "# Abuso de poder: excesso e desvio\n\n## Excesso de poder\n\nAgente age **fora da competência** (ultrapassa limites materiais ou territoriais).\n\n## Desvio de poder (desvio de finalidade)\n\nAge na competência aparente, mas com **finalidade alheia** à prevista em lei (ex.: punir por vingança pessoal).\n\n| Tipo | Núcleo |\n| --- | --- |\n| Excesso | Competência violada |\n| Desvio | Finalidade distorcida |\n\n:::tip Mnemônico\nExcesso = “não podia aquele ato”. Desvio = “podia o ato, mas com outro fim”.\n:::\n\nConsequência típica: **invalidade** do ato e possível responsabilização."
  },
  "objectives": [
    {
      "code": "DA-13.01",
      "title": "Compreender os conceitos centrais de: Abuso de poder (excesso e desvio)",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-13.02",
      "title": "Aplicar Abuso de poder (excesso e desvio) em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-13.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Abuso de poder (excesso e desvio)",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Abuso de poder (excesso e desvio)",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Abuso de poder (excesso e desvio)**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Abuso de poder (excesso e desvio) com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Abuso de poder (excesso e desvio)** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Abuso de poder (excesso e desvio)\n\n- Excesso: Competência violada\n- Desvio: Finalidade distorcida",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Abuso de poder (excesso e desvio)** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Abuso de poder (excesso e desvio) — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=abuso+de+poder+direito+administrativo+concurso",
      "duration_minutes": 15,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Abuso de poder (excesso e desvio)",
      "image_url": "https://placehold.co/800x480/png?text=abuso-de-poder",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'conceito-requisitos-e-atributos',
  $json$
{
  "theory": {
    "title": "Conceito, requisitos e atributos",
    "difficulty": "hard",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Atos administrativos: conceito, requisitos e atributos\n\n## Conceito (didático de prova)\n\nDeclaração do Estado (ou de quem lhe faça as vezes) no exercício da função administrativa, sob regime de direito público, que produz efeitos jurídicos imediatos.\n\n## Requisitos / elementos (visão clássica)\n\n1. competência\n2. finalidade\n3. forma\n4. motivo\n5. objeto\n\n## Atributos\n\n- presunção de legitimidade/veracidade\n- imperatividade\n- autoexecutoriedade (quando couber)\n- tipicidade (em algumas classificações)\n\n:::attention Atenção\nPresunção de legitimidade é **relativa**: admite prova em contrário.\n:::\n\n:::tip Prova\nSepare **requisitos** (existência/validade) de **atributos** (características do ato típico).\n:::"
  },
  "objectives": [
    {
      "code": "DA-14.01",
      "title": "Compreender os conceitos centrais de: Conceito, requisitos e atributos",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-14.02",
      "title": "Aplicar Conceito, requisitos e atributos em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-14.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Conceito, requisitos e atributos",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Conceito, requisitos e atributos",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Conceito, requisitos e atributos**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Conceito, requisitos e atributos com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Conceito, requisitos e atributos** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Conceito, requisitos e atributos\n\n- presunção de legitimidade/veracidade\n- imperatividade\n- autoexecutoriedade (quando couber)\n- tipicidade (em algumas classificações)",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Conceito, requisitos e atributos** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Conceito, requisitos e atributos — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=conceito+requisitos+e+atributos+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Conceito, requisitos e atributos",
      "image_url": "https://placehold.co/800x480/png?text=conceito-requisitos-e-atributos",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'classificacao-dos-atos',
  $json$
{
  "theory": {
    "title": "Classificação dos atos administrativos",
    "difficulty": "medium",
    "estimated_reading_minutes": 22,
    "version": 1,
    "markdown_content": "# Classificação dos atos administrativos\n\nCritérios mais cobrados:\n\n| Critério | Exemplos |\n| --- | --- |\n| Quanto aos destinatários | Gerais × individuais |\n| Quanto ao regramento | Vinculados × discricionários |\n| Quanto à formação | Simples, complexos, compostos |\n| Quanto aos efeitos | Constitutivos × declaratórios |\n| Quanto à eficácia | Válidos, nulos, anuláveis (conforme escola) |\n\n## Atos complexos × compostos\n\n- **Complexo**: vontade de órgãos diversos funde-se em um só ato\n- **Composto**: um ato principal + ato acessório que o completa\n\n:::observation Observação\nBancas variam nomenclatura. Foque na ideia de **quantas vontades** e **como se articulam**.\n:::"
  },
  "objectives": [
    {
      "code": "DA-15.01",
      "title": "Compreender os conceitos centrais de: Classificação dos atos administrativos",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-15.02",
      "title": "Aplicar Classificação dos atos administrativos em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-15.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Classificação dos atos administrativos",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Classificação dos atos administrativos",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Classificação dos atos administrativos**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Classificação dos atos administrativos com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Classificação dos atos administrativos** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Classificação dos atos administrativos\n\n- Quanto aos destinatários: Gerais × individuais\n- Quanto ao regramento: Vinculados × discricionários\n- Quanto à formação: Simples, complexos, compostos\n- Quanto aos efeitos: Constitutivos × declaratórios\n- Quanto à eficácia: Válidos, nulos, anuláveis (conforme escola)",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Classificação dos atos administrativos** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Classificação dos atos administrativos — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=classificacao+dos+atos+direito+administrativo+concurso",
      "duration_minutes": 20,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Classificação dos atos administrativos",
      "image_url": "https://placehold.co/800x480/png?text=classificacao-dos-atos",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'extincao-anulado-revogado',
  $json$
{
  "theory": {
    "title": "Extinção: anulação, revogação, cassação e caducidade",
    "difficulty": "hard",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Extinção do ato: anulação, revogação, cassação e caducidade\n\n| Forma | Motivo | Efeitos típicos |\n| --- | --- | --- |\n| Anulação | Ilegalidade | Ex tunc (em regra) |\n| Revogação | Conveniência/oportunidade | Ex nunc |\n| Cassação | Descumprimento de condição pelo beneficiário | Retira o ato |\n| Caducidade | Norma posterior torna o ato incompatível | Perda de eficácia |\n\n:::tip Diferencial clássico\nAnula = ilegal. Revoga = mérito (ato válido).\n:::\n\n:::alert Pegadinha\nRevogação **não** se presta a convalidar ilegalidade; ato ilegal se anula (ou convalida, se possível).\n:::\n\nDireitos adquiridos e boa-fé modulam efeitos — leituras frequentes em prova."
  },
  "objectives": [
    {
      "code": "DA-16.01",
      "title": "Compreender os conceitos centrais de: Extinção: anulação, revogação, cassação e caducidade",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-16.02",
      "title": "Aplicar Extinção: anulação, revogação, cassação e caducidade em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-16.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Extinção: anulação, revogação, cassação e caducidade",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Extinção: anulação, revogação, cassação e caducidade",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Extinção: anulação, revogação, cassação e caducidade**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Extinção: anulação, revogação, cassação e caducidade com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Extinção: anulação, revogação, cassação e caducidade** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Extinção: anulação, revogação, cassação e caducidade\n\n- Anulação: Ilegalidade\n- Revogação: Conveniência/oportunidade\n- Cassação: Descumprimento de condição pelo beneficiário\n- Caducidade: Norma posterior torna o ato incompatível",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Extinção: anulação, revogação, cassação e caducidade** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Extinção: anulação, revogação, cassação e caducidade — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=extincao+anulado+revogado+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Extinção: anulação, revogação, cassação e caducidade",
      "image_url": "https://placehold.co/800x480/png?text=extincao-anulado-revogado",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'convalidacao-e-prescricao',
  $json$
{
  "theory": {
    "title": "Convalidação, prescrição e decadência",
    "difficulty": "hard",
    "estimated_reading_minutes": 22,
    "version": 1,
    "markdown_content": "# Convalidação, prescrição e decadência\n\n## Convalidação\n\nSanar vício sanável, com efeitos retroativos, quando a lei permitir e não houver prejuízo a terceiros de boa-fé. Vícios de competência (relativa), forma e, em certos casos, outros elementos podem ser sanáveis; desvio de finalidade e incompetência absoluta costumam ser mais graves.\n\n## Decadência / prazo para anular\n\nNo âmbito federal, a Lei 9.784/1999 prevê prazo decadencial (em regra **5 anos**) para a Administração anular atos que produzam efeitos favoráveis ao administrado, salvo comprovada má-fé.\n\n## Prescrição\n\nÉ a perda da pretensão pelo decurso do tempo; não se confunde com decadência do direito de anular.\n\n:::attention Atenção\nMá-fé do beneficiário impede o aproveitamento do prazo decadencial protetivo.\n:::"
  },
  "objectives": [
    {
      "code": "DA-17.01",
      "title": "Compreender os conceitos centrais de: Convalidação, prescrição e decadência",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-17.02",
      "title": "Aplicar Convalidação, prescrição e decadência em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-17.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Convalidação, prescrição e decadência",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Convalidação, prescrição e decadência",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Convalidação, prescrição e decadência**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Convalidação, prescrição e decadência com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Convalidação, prescrição e decadência** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Convalidação, prescrição e decadência\n\n- Domine a definição nuclear de Convalidação, prescrição e decadência.\n- Separe regras, exceções e efeitos.\n- Relacione o tema aos princípios administrativos.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Convalidação, prescrição e decadência** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Convalidação, prescrição e decadência — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=convalidacao+e+prescricao+direito+administrativo+concurso",
      "duration_minutes": 20,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Convalidação, prescrição e decadência",
      "image_url": "https://placehold.co/800x480/png?text=convalidacao-e-prescricao",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'especie-de-agentes',
  $json$
{
  "theory": {
    "title": "Espécies de agentes públicos",
    "difficulty": "easy",
    "estimated_reading_minutes": 20,
    "version": 1,
    "markdown_content": "# Espécies de agentes públicos\n\nAgente público, em sentido amplo, é quem exerce função estatal, remunerada ou não, permanente ou transitória.\n\n## Classificação didática frequente\n\n- agentes políticos\n- servidores públicos (estatutários)\n- empregados públicos (CLT)\n- particulares em colaboração (mesários, convocados, permissionários etc.)\n\n:::tip Prova\nNem todo agente público é servidor estatutário. “Agente” é gênero.\n:::\n\n## Critério prático\n\nOlhe o **vínculo** e a **forma de investidura** no enunciado antes de marcar a espécie."
  },
  "objectives": [
    {
      "code": "DA-18.01",
      "title": "Compreender os conceitos centrais de: Espécies de agentes públicos",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-18.02",
      "title": "Aplicar Espécies de agentes públicos em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-18.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Espécies de agentes públicos",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Espécies de agentes públicos",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Espécies de agentes públicos**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Espécies de agentes públicos com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Espécies de agentes públicos** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Espécies de agentes públicos\n\n- agentes políticos\n- servidores públicos (estatutários)\n- empregados públicos (CLT)\n- particulares em colaboração (mesários, convocados, permissionários etc.)",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Espécies de agentes públicos** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Espécies de agentes públicos — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=especie+de+agentes+direito+administrativo+concurso",
      "duration_minutes": 18,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Espécies de agentes públicos",
      "image_url": "https://placehold.co/800x480/png?text=especie-de-agentes",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'cargo-emprego-e-funcao',
  $json$
{
  "theory": {
    "title": "Cargo, emprego e função pública",
    "difficulty": "medium",
    "estimated_reading_minutes": 22,
    "version": 1,
    "markdown_content": "# Cargo, emprego e função pública\n\n| Instituto | Traço |\n| --- | --- |\n| Cargo público | Criado por lei, quadro, vínculo estatutário típico |\n| Emprego público | Vínculo celetista com a Administração |\n| Função | Atribuição em sentido amplo; pode existir função sem cargo (ex.: funções de confiança) |\n\n## Função de confiança × cargo em comissão\n\n- função de confiança: em regra, exclusivo de servidor efetivo\n- cargo em comissão: livre nomeação/exoneração, nos limites constitucionais\n\n:::alert Pegadinha\nCargo em comissão **não** se confunde automaticamente com cargo efetivo estável.\n:::"
  },
  "objectives": [
    {
      "code": "DA-19.01",
      "title": "Compreender os conceitos centrais de: Cargo, emprego e função pública",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-19.02",
      "title": "Aplicar Cargo, emprego e função pública em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-19.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Cargo, emprego e função pública",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Cargo, emprego e função pública",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Cargo, emprego e função pública**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Cargo, emprego e função pública com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Cargo, emprego e função pública** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Cargo, emprego e função pública\n\n- Cargo público: Criado por lei, quadro, vínculo estatutário típico\n- Emprego público: Vínculo celetista com a Administração\n- Função: Atribuição em sentido amplo; pode existir função sem cargo (ex.: funções de confiança)\n- função de confiança: em regra, exclusivo de servidor efetivo\n- cargo em comissão: livre nomeação/exoneração, nos limites constitucionais",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Cargo, emprego e função pública** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Cargo, emprego e função pública — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=cargo+emprego+e+funcao+direito+administrativo+concurso",
      "duration_minutes": 20,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Cargo, emprego e função pública",
      "image_url": "https://placehold.co/800x480/png?text=cargo-emprego-e-funcao",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'ingresso-estabilidade-e-provimento',
  $json$
{
  "theory": {
    "title": "Ingresso, provimento, vacância e estabilidade",
    "difficulty": "hard",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Ingresso, provimento, vacância e estabilidade\n\n## Ingresso\n\nEm regra, **concurso público** (art. 37, II, CF), ressalvadas as hipóteses constitucionais (cargo em comissão, etc.).\n\n## Provimento\n\nFormas: nomeação, promoção, readaptação, reversão, aproveitamento, reintegração, recondução (conforme regime).\n\n## Vacância\n\nAbertura de vaga: exoneração, demissão, promoção, aposentadoria, posse em outro cargo inacumulável, falecimento etc.\n\n## Estabilidade\n\nServidor nomeado para cargo efetivo em virtude de concurso adquire estabilidade após **3 anos** de efetivo exercício, com avaliação especial (art. 41, CF), observadas regras e exceções.\n\n:::tip Prova\nEstabilidade ≠ vitaliciedade (magistrados, membros do MP etc.).\n:::"
  },
  "objectives": [
    {
      "code": "DA-20.01",
      "title": "Compreender os conceitos centrais de: Ingresso, provimento, vacância e estabilidade",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-20.02",
      "title": "Aplicar Ingresso, provimento, vacância e estabilidade em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-20.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Ingresso, provimento, vacância e estabilidade",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Ingresso, provimento, vacância e estabilidade",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Ingresso, provimento, vacância e estabilidade**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Ingresso, provimento, vacância e estabilidade com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Ingresso, provimento, vacância e estabilidade** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Ingresso, provimento, vacância e estabilidade\n\n- Domine a definição nuclear de Ingresso, provimento, vacância e estabilidade.\n- Separe regras, exceções e efeitos.\n- Relacione o tema aos princípios administrativos.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Ingresso, provimento, vacância e estabilidade** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Ingresso, provimento, vacância e estabilidade — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=ingresso+estabilidade+e+provimento+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Ingresso, provimento, vacância e estabilidade",
      "image_url": "https://placehold.co/800x480/png?text=ingresso-estabilidade-e-provimento",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'direitos-deveres-e-responsabilidades',
  $json$
{
  "theory": {
    "title": "Direitos, deveres e responsabilidades do servidor",
    "difficulty": "medium",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Direitos, deveres e responsabilidades do servidor\n\n## Direitos típicos (visão geral)\n\n- remuneração\n- férias e licenças (conforme regime)\n- associação sindical (limites legais)\n- petição e revisão\n\n## Deveres\n\n- assiduidade e pontualidade\n- lealdade às instituições\n- observância das normas\n- urbanidade\n- zelo pelo patrimônio público\n\n## Responsabilidades\n\n- civil (ressarcir dano)\n- administrativa/disciplinar (sanção estatutária)\n- penal (quando tipificada)\n\n:::observation Observação\nAs esferas são **independentes**, em regra, podendo haver repercussão entre elas conforme a lei e a decisão judicial.\n:::"
  },
  "objectives": [
    {
      "code": "DA-21.01",
      "title": "Compreender os conceitos centrais de: Direitos, deveres e responsabilidades do servidor",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-21.02",
      "title": "Aplicar Direitos, deveres e responsabilidades do servidor em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-21.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Direitos, deveres e responsabilidades do servidor",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Direitos, deveres e responsabilidades do servidor",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Direitos, deveres e responsabilidades do servidor**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Direitos, deveres e responsabilidades do servidor com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Direitos, deveres e responsabilidades do servidor** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Direitos, deveres e responsabilidades do servidor\n\n- remuneração\n- férias e licenças (conforme regime)\n- associação sindical (limites legais)\n- petição e revisão\n- assiduidade e pontualidade",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Direitos, deveres e responsabilidades do servidor** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Direitos, deveres e responsabilidades do servidor — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=direitos+deveres+e+responsabilidades+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Direitos, deveres e responsabilidades do servidor",
      "image_url": "https://placehold.co/800x480/png?text=direitos-deveres-e-responsabilidades",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'regime-disciplinar',
  $json$
{
  "theory": {
    "title": "Regime disciplinar e processo administrativo disciplinar",
    "difficulty": "hard",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Regime disciplinar e PAD\n\nO processo administrativo disciplinar (PAD) apura infrações e aplica sanções com **contraditório e ampla defesa**.\n\n## Sanções frequentes (regime federal como referência didática)\n\nadvertência, suspensão, demissão, cassação de aposentadoria, destituição de cargo em comissão (conforme o caso).\n\n## Garantias\n\n- citação\n- prazo para defesa\n- produção de provas\n- julgamento por autoridade competente\n\n:::attention Atenção\nDemissão exige tipificação legal da falta e devido processo; não basta “juízo moral” solto.\n:::\n\n:::tip Prova\nNulidades absolutas × relativas: veja prejuízo e momento da alegação.\n:::"
  },
  "objectives": [
    {
      "code": "DA-22.01",
      "title": "Compreender os conceitos centrais de: Regime disciplinar e processo administrativo disciplinar",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-22.02",
      "title": "Aplicar Regime disciplinar e processo administrativo disciplinar em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-22.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Regime disciplinar e processo administrativo disciplinar",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Regime disciplinar e processo administrativo disciplinar",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Regime disciplinar e processo administrativo disciplinar**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Regime disciplinar e processo administrativo disciplinar com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Regime disciplinar e processo administrativo disciplinar** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Regime disciplinar e processo administrativo disciplinar\n\n- citação\n- prazo para defesa\n- produção de provas\n- julgamento por autoridade competente",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Regime disciplinar e processo administrativo disciplinar** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Regime disciplinar e processo administrativo disciplinar — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=regime+disciplinar+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Regime disciplinar e processo administrativo disciplinar",
      "image_url": "https://placehold.co/800x480/png?text=regime-disciplinar",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'lei-8112-pontos-recorrentes',
  $json$
{
  "theory": {
    "title": "Regime jurídico dos servidores federais (Lei 8.112/1990) — pontos recorrentes",
    "difficulty": "hard",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Lei 8.112/1990 — pontos recorrentes\n\nA Lei 8.112 disciplina o regime jurídico dos **servidores públicos civis da União**, autarquias e fundações públicas federais.\n\n## Temas mais cobrados\n\n- provimento e vacância\n- direitos e vantagens\n- regime disciplinar\n- licenças\n- acumulação de cargos\n- aposentadoria (com leituras constitucionais atuais)\n\n:::tip Estratégia\nNão tente decorar a lei inteira de uma vez: priorize quadros de prazos, sanções e hipóteses de vacância/acumulação.\n:::\n\n:::alert Pegadinha\nLei 8.112 **não** se aplica automaticamente a todo servidor estadual/municipal — regimes locais podem divergir.\n:::"
  },
  "objectives": [
    {
      "code": "DA-23.01",
      "title": "Compreender os conceitos centrais de: Regime jurídico dos servidores federais (Lei 8.112/1990) — pontos recorrentes",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-23.02",
      "title": "Aplicar Regime jurídico dos servidores federais (Lei 8.112/1990) — pontos recorrentes em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-23.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Regime jurídico dos servidores federais (Lei 8.112/1990) — pontos recorrentes",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Regime jurídico dos servidores federais (Lei 8.112/1990) — pontos recorrentes",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Regime jurídico dos servidores federais (Lei 8.112/1990) — pontos recorrentes**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Regime jurídico dos servidores federais (Lei 8.112/1990) — pontos recorrentes com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Regime jurídico dos servidores federais (Lei 8.112/1990) — pontos recorrentes** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Regime jurídico dos servidores federais (Lei 8.112/1990) — pontos recorrentes\n\n- provimento e vacância\n- direitos e vantagens\n- regime disciplinar\n- licenças\n- acumulação de cargos",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Lei nº 8.112/1990",
      "article": "Regime jurídico dos servidores federais",
      "markdown_content": "Direitos, deveres, provimento, vacância e regime disciplinar dos servidores civis federais.",
      "url": "https://www.planalto.gov.br/ccivil_03/leis/l8112cons.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Regime jurídico dos servidores federais (Lei 8.112/1990) — pontos recorrentes** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Regime jurídico dos servidores federais (Lei 8.112/1990) — pontos recorrentes — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=lei+8112+pontos+recorrentes+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Regime jurídico dos servidores federais (Lei 8.112/1990) — pontos recorrentes",
      "image_url": "https://placehold.co/800x480/png?text=lei-8112-pontos-recorrentes",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'principios-do-processo-administrativo',
  $json$
{
  "theory": {
    "title": "Princípios do processo administrativo",
    "difficulty": "medium",
    "estimated_reading_minutes": 20,
    "version": 1,
    "markdown_content": "# Princípios do processo administrativo\n\nAlém do LIMPE, o processo administrativo reforça:\n\n- ampla defesa e contraditório\n- formalismo moderado\n- oficialidade\n- impulsão de ofício\n- gratuidade (em regra, no federal)\n- segurança jurídica\n- motivação\n- razoabilidade e proporcionalidade\n\n:::tip Prova\nProcesso administrativo **também** exige contraditório quando houver litigiosidade ou sanção.\n:::"
  },
  "objectives": [
    {
      "code": "DA-24.01",
      "title": "Compreender os conceitos centrais de: Princípios do processo administrativo",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-24.02",
      "title": "Aplicar Princípios do processo administrativo em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-24.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Princípios do processo administrativo",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Princípios do processo administrativo",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Princípios do processo administrativo**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Princípios do processo administrativo com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Princípios do processo administrativo** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Princípios do processo administrativo\n\n- ampla defesa e contraditório\n- formalismo moderado\n- oficialidade\n- impulsão de ofício\n- gratuidade (em regra, no federal)",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Princípios do processo administrativo** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Princípios do processo administrativo — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=principios+do+processo+administrativo+direito+administrativo+concurso",
      "duration_minutes": 18,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Princípios do processo administrativo",
      "image_url": "https://placehold.co/800x480/png?text=principios-do-processo-administrativo",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'lei-9784',
  $json$
{
  "theory": {
    "title": "Lei 9.784/1999 — processo administrativo federal",
    "difficulty": "medium",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Lei 9.784/1999 — processo administrativo federal\n\nAplica-se à Administração federal direta e indireta, no que couber, disciplinando direitos dos administrados, deveres, competência, impedimentos, forma, recurso e anulação.\n\n## Destaques de prova\n\n- legitimados\n- intimação e contagem de prazos\n- dever de decidir\n- recurso administrativo (em regra, no máximo três instâncias)\n- prazo decadencial de 5 anos para anular atos favoráveis (salvo má-fé)\n\n:::observation Observação\nEstados e Municípios podem ter leis próprias; a 9.784 é o modelo federal mais cobrado.\n:::"
  },
  "objectives": [
    {
      "code": "DA-25.01",
      "title": "Compreender os conceitos centrais de: Lei 9.784/1999 — processo administrativo federal",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-25.02",
      "title": "Aplicar Lei 9.784/1999 — processo administrativo federal em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-25.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Lei 9.784/1999 — processo administrativo federal",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Lei 9.784/1999 — processo administrativo federal",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Lei 9.784/1999 — processo administrativo federal**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Lei 9.784/1999 — processo administrativo federal com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Lei 9.784/1999 — processo administrativo federal** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Lei 9.784/1999 — processo administrativo federal\n\n- legitimados\n- intimação e contagem de prazos\n- dever de decidir\n- recurso administrativo (em regra, no máximo três instâncias)\n- prazo decadencial de 5 anos para anular atos favoráveis (salvo má-fé)",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Lei nº 9.784/1999",
      "article": "Inteiro teor (foco em arts. 1º a 69)",
      "markdown_content": "Processo administrativo no âmbito da Administração Pública Federal.",
      "url": "https://www.planalto.gov.br/ccivil_03/leis/l9784.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Lei 9.784/1999 — processo administrativo federal** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Lei 9.784/1999 — processo administrativo federal — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=lei+9784+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Lei 9.784/1999 — processo administrativo federal",
      "image_url": "https://placehold.co/800x480/png?text=lei-9784",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'recursos-administrativos',
  $json$
{
  "theory": {
    "title": "Recursos administrativos e coisa julgada administrativa",
    "difficulty": "medium",
    "estimated_reading_minutes": 20,
    "version": 1,
    "markdown_content": "# Recursos administrativos e “coisa julgada” administrativa\n\n## Recursos\n\nInstrumentos para reexame (hierárquico, pedido de reconsideração, revisão — conforme a lei). Em regra, não possuem efeito suspensivo automático, salvo previsão.\n\n## Coisa julgada administrativa\n\nEstabilidade relativa da decisão no âmbito administrativo; **não** impede, em regra, controle judicial, nem se confunde com coisa julgada judicial.\n\n:::attention Atenção\nDecisão administrativa definitiva ≠ trânsito em julgado judicial.\n:::"
  },
  "objectives": [
    {
      "code": "DA-26.01",
      "title": "Compreender os conceitos centrais de: Recursos administrativos e coisa julgada administrativa",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-26.02",
      "title": "Aplicar Recursos administrativos e coisa julgada administrativa em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-26.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Recursos administrativos e coisa julgada administrativa",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Recursos administrativos e coisa julgada administrativa",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Recursos administrativos e coisa julgada administrativa**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Recursos administrativos e coisa julgada administrativa com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Recursos administrativos e coisa julgada administrativa** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Recursos administrativos e coisa julgada administrativa\n\n- Domine a definição nuclear de Recursos administrativos e coisa julgada administrativa.\n- Separe regras, exceções e efeitos.\n- Relacione o tema aos princípios administrativos.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Recursos administrativos e coisa julgada administrativa** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Recursos administrativos e coisa julgada administrativa — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=recursos+administrativos+direito+administrativo+concurso",
      "duration_minutes": 18,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Recursos administrativos e coisa julgada administrativa",
      "image_url": "https://placehold.co/800x480/png?text=recursos-administrativos",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'principios-e-dispensas-inexigibilidades',
  $json$
{
  "theory": {
    "title": "Princípios, dispensa e inexigibilidade",
    "difficulty": "hard",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Princípios, dispensa e inexigibilidade\n\n## Princípios (Lei 14.133/2021 e tradição licitatória)\n\nlegalidade, impessoalidade, moralidade, publicidade, eficiência, interesse público, probidade, igualdade, planejamento, transparência, eficácia, segregação de funções, motivação, vinculação ao edital, julgamento objetivo, segurança jurídica, razoabilidade, competitividade, proporcionalidade, celeridade, economicidade, desenvolvimento nacional sustentável, entre outros expressos.\n\n## Dispensa × inexigibilidade\n\n| Instituto | Ideia |\n| --- | --- |\n| Dispensa | Há possibilidade de competição, mas a lei autoriza não licitar |\n| Inexigibilidade | Inviabilidade de competição |\n\n:::tip Diferencial\nInexigibilidade = **não compete**. Dispensa = **pode competir, mas a lei faculta/autoriza**.\n:::"
  },
  "objectives": [
    {
      "code": "DA-27.01",
      "title": "Compreender os conceitos centrais de: Princípios, dispensa e inexigibilidade",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-27.02",
      "title": "Aplicar Princípios, dispensa e inexigibilidade em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-27.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Princípios, dispensa e inexigibilidade",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Princípios, dispensa e inexigibilidade",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Princípios, dispensa e inexigibilidade**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Princípios, dispensa e inexigibilidade com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Princípios, dispensa e inexigibilidade** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Princípios, dispensa e inexigibilidade\n\n- Dispensa: Há possibilidade de competição, mas a lei autoriza não licitar\n- Inexigibilidade: Inviabilidade de competição",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Princípios, dispensa e inexigibilidade** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Princípios, dispensa e inexigibilidade — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=principios+e+dispensas+inexigibilidades+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Princípios, dispensa e inexigibilidade",
      "image_url": "https://placehold.co/800x480/png?text=principios-e-dispensas-inexigibilidades",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'lei-14133-modalidades-e-fases',
  $json$
{
  "theory": {
    "title": "Lei 14.133/2021: modalidades, fases e critérios de julgamento",
    "difficulty": "hard",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Lei 14.133/2021: modalidades, fases e critérios\n\n## Modalidades\n\npregão, concorrência, concurso, leilão e diálogo competitivo (conforme a lei).\n\n## Fases (visão didática)\n\npreparação → divulgação do edital → apresentação de propostas e lances → julgamento → habilitação → recursal → homologação (a ordem pode variar conforme modalidade, ex.: pregão).\n\n## Critérios de julgamento\n\nmenor preço, maior desconto, técnica e preço, melhor técnica ou conteúdo artístico, maior retorno econômico, maior lance — conforme o objeto.\n\n:::attention Atenção\nA 14.133 substitui o regime geral da 8.666 para novas contratações (respeitadas regras de transição). Foque na lei nova em editais atuais.\n:::"
  },
  "objectives": [
    {
      "code": "DA-28.01",
      "title": "Compreender os conceitos centrais de: Lei 14.133/2021: modalidades, fases e critérios de julgamento",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-28.02",
      "title": "Aplicar Lei 14.133/2021: modalidades, fases e critérios de julgamento em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-28.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Lei 14.133/2021: modalidades, fases e critérios de julgamento",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Lei 14.133/2021: modalidades, fases e critérios de julgamento",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Lei 14.133/2021: modalidades, fases e critérios de julgamento**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Lei 14.133/2021: modalidades, fases e critérios de julgamento com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Lei 14.133/2021: modalidades, fases e critérios de julgamento** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Lei 14.133/2021: modalidades, fases e critérios de julgamento\n\n- Domine a definição nuclear de Lei 14.133/2021: modalidades, fases e critérios de julgamento.\n- Separe regras, exceções e efeitos.\n- Relacione o tema aos princípios administrativos.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Lei nº 14.133/2021",
      "article": "Arts. 28 a 32 e arts. 11 a 17 (visão didática)",
      "markdown_content": "Modalidades, critérios de julgamento e processo licitatório.",
      "url": "https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14133.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Lei 14.133/2021: modalidades, fases e critérios de julgamento** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Lei 14.133/2021: modalidades, fases e critérios de julgamento — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=lei+14133+modalidades+e+fases+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Lei 14.133/2021: modalidades, fases e critérios de julgamento",
      "image_url": "https://placehold.co/800x480/png?text=lei-14133-modalidades-e-fases",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'contratacao-direta-e-procedimentos-auxiliares',
  $json$
{
  "theory": {
    "title": "Contratação direta e procedimentos auxiliares",
    "difficulty": "hard",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Contratação direta e procedimentos auxiliares\n\n## Contratação direta\n\nGênero que abrange **dispensa** e **inexigibilidade**, com processo formal de justificativa, autorização e, quando cabível, empenho/contrato.\n\n## Procedimentos auxiliares (14.133)\n\n- credenciamento\n- pré-qualificação\n- procedimento de manifestação de interesse\n- sistema de registro de preços\n- registro cadastral\n\n:::tip Prova\nProcedimento auxiliar **não** substitui, por si, a modalidade; estrutura a competição ou a gestão.\n:::"
  },
  "objectives": [
    {
      "code": "DA-29.01",
      "title": "Compreender os conceitos centrais de: Contratação direta e procedimentos auxiliares",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-29.02",
      "title": "Aplicar Contratação direta e procedimentos auxiliares em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-29.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Contratação direta e procedimentos auxiliares",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Contratação direta e procedimentos auxiliares",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Contratação direta e procedimentos auxiliares**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Contratação direta e procedimentos auxiliares com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Contratação direta e procedimentos auxiliares** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Contratação direta e procedimentos auxiliares\n\n- credenciamento\n- pré-qualificação\n- procedimento de manifestação de interesse\n- sistema de registro de preços\n- registro cadastral",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Contratação direta e procedimentos auxiliares** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Contratação direta e procedimentos auxiliares — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=contratacao+direta+e+procedimentos+auxiliares+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Contratação direta e procedimentos auxiliares",
      "image_url": "https://placehold.co/800x480/png?text=contratacao-direta-e-procedimentos-auxil",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'contratos-administrativos',
  $json$
{
  "theory": {
    "title": "Contratos administrativos: cláusulas, alteração, extinção e sanções",
    "difficulty": "hard",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Contratos administrativos\n\nContratos firmados pela Administração sob predominância do direito público, com **cláusulas exorbitantes** (alteração unilateral, fiscalização, rescisão, sanções), observados limites legais e equilíbrio econômico-financeiro.\n\n## Temas quentes\n\n- prazo e prorrogação\n- alteração qualitativa/quantitativa\n- inexecução e sanções\n- extinção\n- garantia\n- responsabilidade do contratado\n\n:::alert Pegadinha\n“Cláusula exorbitante” não significa poder absoluto: há limites legais e dever de motivação.\n:::"
  },
  "objectives": [
    {
      "code": "DA-30.01",
      "title": "Compreender os conceitos centrais de: Contratos administrativos: cláusulas, alteração, extinção e sanções",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-30.02",
      "title": "Aplicar Contratos administrativos: cláusulas, alteração, extinção e sanções em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-30.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Contratos administrativos: cláusulas, alteração, extinção e sanções",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Contratos administrativos: cláusulas, alteração, extinção e sanções",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Contratos administrativos: cláusulas, alteração, extinção e sanções**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Contratos administrativos: cláusulas, alteração, extinção e sanções com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Contratos administrativos: cláusulas, alteração, extinção e sanções** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Contratos administrativos: cláusulas, alteração, extinção e sanções\n\n- prazo e prorrogação\n- alteração qualitativa/quantitativa\n- inexecução e sanções\n- extinção\n- garantia",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Contratos administrativos: cláusulas, alteração, extinção e sanções** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Contratos administrativos: cláusulas, alteração, extinção e sanções — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=contratos+administrativos+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Contratos administrativos: cláusulas, alteração, extinção e sanções",
      "image_url": "https://placehold.co/800x480/png?text=contratos-administrativos",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'registro-de-precos',
  $json$
{
  "theory": {
    "title": "Sistema de registro de preços",
    "difficulty": "medium",
    "estimated_reading_minutes": 20,
    "version": 1,
    "markdown_content": "# Sistema de registro de preços (SRP)\n\nInstrumento auxiliar que registra preços para contratações futuras, conforme demanda, com ata de registro de preços e regras de adesão (“carona”), vigência e cancelamento.\n\n## Vantagens didáticas\n\n- planejamento\n- economia de escala\n- agilidade nas aquisições parceladas\n\n:::attention Atenção\nAta de registro **não** é, por si, empenho obrigatório; cria condições para futuras contratações.\n:::"
  },
  "objectives": [
    {
      "code": "DA-31.01",
      "title": "Compreender os conceitos centrais de: Sistema de registro de preços",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-31.02",
      "title": "Aplicar Sistema de registro de preços em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-31.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Sistema de registro de preços",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Sistema de registro de preços",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Sistema de registro de preços**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Sistema de registro de preços com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Sistema de registro de preços** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Sistema de registro de preços\n\n- planejamento\n- economia de escala\n- agilidade nas aquisições parceladas",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Sistema de registro de preços** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Sistema de registro de preços — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=registro+de+precos+direito+administrativo+concurso",
      "duration_minutes": 18,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Sistema de registro de preços",
      "image_url": "https://placehold.co/800x480/png?text=registro-de-precos",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'conceito-e-classificacao',
  $json$
{
  "theory": {
    "title": "Conceito e classificação dos serviços públicos",
    "difficulty": "medium",
    "estimated_reading_minutes": 20,
    "version": 1,
    "markdown_content": "# Conceito e classificação dos serviços públicos\n\nServiço público é atividade de interesse coletivo prestada pelo Estado (direta ou indiretamente) sob regime predominantemente público.\n\n## Classificações frequentes\n\n| Critério | Exemplos |\n| --- | --- |\n| Titularidade | Públicos × de utilidade pública (terminologias variam) |\n| Usuários | Uti universi × uti singuli |\n| Adequação | Necessários × úteis (didático) |\n| Forma de prestação | Centralizada × descentralizada × delegada |\n\n:::tip Prova\nServiço *uti singuli* tem usuário determinado e, em regra, remuneração (tarifa/taxa conforme o caso).\n:::"
  },
  "objectives": [
    {
      "code": "DA-32.01",
      "title": "Compreender os conceitos centrais de: Conceito e classificação dos serviços públicos",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-32.02",
      "title": "Aplicar Conceito e classificação dos serviços públicos em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-32.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Conceito e classificação dos serviços públicos",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Conceito e classificação dos serviços públicos",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Conceito e classificação dos serviços públicos**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Conceito e classificação dos serviços públicos com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Conceito e classificação dos serviços públicos** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Conceito e classificação dos serviços públicos\n\n- Titularidade: Públicos × de utilidade pública (terminologias variam)\n- Usuários: Uti universi × uti singuli\n- Adequação: Necessários × úteis (didático)\n- Forma de prestação: Centralizada × descentralizada × delegada",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Conceito e classificação dos serviços públicos** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Conceito e classificação dos serviços públicos — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=conceito+e+classificacao+direito+administrativo+concurso",
      "duration_minutes": 18,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Conceito e classificação dos serviços públicos",
      "image_url": "https://placehold.co/800x480/png?text=conceito-e-classificacao",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'principios-do-servico-publico',
  $json$
{
  "theory": {
    "title": "Princípios do serviço público",
    "difficulty": "medium",
    "estimated_reading_minutes": 17,
    "version": 1,
    "markdown_content": "# Princípios do serviço público\n\nPrincípios clássicos (especialmente a doutrina francesa adaptada):\n\n- generalidade / universalidade\n- igualdade\n- continuidade\n- mutabilidade (atualização do regime)\n- modicidade das tarifas (quando couber)\n\n:::observation Observação\nContinuidade **não** impede greve legítima com serviços essenciais mínimos — leituras constitucionais e legais.\n:::"
  },
  "objectives": [
    {
      "code": "DA-33.01",
      "title": "Compreender os conceitos centrais de: Princípios do serviço público",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-33.02",
      "title": "Aplicar Princípios do serviço público em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-33.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Princípios do serviço público",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Princípios do serviço público",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Princípios do serviço público**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Princípios do serviço público com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Princípios do serviço público** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Princípios do serviço público\n\n- generalidade / universalidade\n- igualdade\n- continuidade\n- mutabilidade (atualização do regime)\n- modicidade das tarifas (quando couber)",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Princípios do serviço público** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Princípios do serviço público — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=principios+do+servico+publico+direito+administrativo+concurso",
      "duration_minutes": 15,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Princípios do serviço público",
      "image_url": "https://placehold.co/800x480/png?text=principios-do-servico-publico",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'delegacao-concessao-permissao',
  $json$
{
  "theory": {
    "title": "Delegação: concessão, permissão e autorização",
    "difficulty": "hard",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Delegação: concessão, permissão e autorização\n\n| Instituto | Traço típico |\n| --- | --- |\n| Concessão | Contrato; serviço adequado; licitação (regra); prazo |\n| Permissão | Ato negocioso; precária em maior grau (com nuances); licitação (regra) |\n| Autorização | Ato unilateral, discricionário e precário (regimes setoriais) |\n\n:::tip Diferencial clássico\nConcessão = mais estabilidade contratual. Permissão = maior precariedade. Autorização = precariedade máxima tipicamente.\n:::\n\n:::alert Pegadinha\nNem toda “autorização” setorial segue o modelo clássico — leia a lei do setor no enunciado.\n:::"
  },
  "objectives": [
    {
      "code": "DA-34.01",
      "title": "Compreender os conceitos centrais de: Delegação: concessão, permissão e autorização",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-34.02",
      "title": "Aplicar Delegação: concessão, permissão e autorização em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-34.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Delegação: concessão, permissão e autorização",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Delegação: concessão, permissão e autorização",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Delegação: concessão, permissão e autorização**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Delegação: concessão, permissão e autorização com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Delegação: concessão, permissão e autorização** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Delegação: concessão, permissão e autorização\n\n- Concessão: Contrato; serviço adequado; licitação (regra); prazo\n- Permissão: Ato negocioso; precária em maior grau (com nuances); licitação (regra)\n- Autorização: Ato unilateral, discricionário e precário (regimes setoriais)",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Delegação: concessão, permissão e autorização** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Delegação: concessão, permissão e autorização — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=delegacao+concessao+permissao+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Delegação: concessão, permissão e autorização",
      "image_url": "https://placehold.co/800x480/png?text=delegacao-concessao-permissao",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'parcerias-publico-privadas',
  $json$
{
  "theory": {
    "title": "Parcerias público-privadas (noções)",
    "difficulty": "medium",
    "estimated_reading_minutes": 20,
    "version": 1,
    "markdown_content": "# Parcerias público-privadas (noções)\n\nPPPs (Lei 11.079/2004) são concessões especiais:\n\n- **patrocinada**: tarifa + contraprestação pública\n- **administrativa**: remuneração sobretudo do parceiro público\n\n## Traços\n\n- prazo longo\n- rateio de riscos\n- Sociedade de Propósito Específico (SPE)\n- garantias e limites orçamentários/percentuais legais\n\n:::attention Atenção\nPPP não é sinônimo genérico de qualquer parceria com o privado.\n:::"
  },
  "objectives": [
    {
      "code": "DA-35.01",
      "title": "Compreender os conceitos centrais de: Parcerias público-privadas (noções)",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-35.02",
      "title": "Aplicar Parcerias público-privadas (noções) em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-35.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Parcerias público-privadas (noções)",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Parcerias público-privadas (noções)",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Parcerias público-privadas (noções)**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Parcerias público-privadas (noções) com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Parcerias público-privadas (noções)** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Parcerias público-privadas (noções)\n\n- **patrocinada**: tarifa + contraprestação pública\n- **administrativa**: remuneração sobretudo do parceiro público\n- prazo longo\n- rateio de riscos\n- Sociedade de Propósito Específico (SPE)",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Lei nº 11.079/2004",
      "article": "Arts. 1º a 5º",
      "markdown_content": "Normas gerais de PPP (patrocinada e administrativa).",
      "url": "https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2004/lei/l11079.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Parcerias público-privadas (noções)** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Parcerias público-privadas (noções) — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=parcerias+publico+privadas+direito+administrativo+concurso",
      "duration_minutes": 18,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Parcerias público-privadas (noções)",
      "image_url": "https://placehold.co/800x480/png?text=parcerias-publico-privadas",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'classificacao-dos-bens',
  $json$
{
  "theory": {
    "title": "Classificação dos bens públicos",
    "difficulty": "easy",
    "estimated_reading_minutes": 17,
    "version": 1,
    "markdown_content": "# Classificação dos bens públicos\n\n| Espécie | Uso |\n| --- | --- |\n| Uso comum do povo | Ruas, praças, mares (em regra) |\n| Uso especial | Edifícios públicos, escolas em funcionamento |\n| Dominicais | Patrimônio disponível, sem destinação pública específica atual |\n\n:::tip Mnemônico\nComum / Especial / Dominical — CED.\n:::"
  },
  "objectives": [
    {
      "code": "DA-36.01",
      "title": "Compreender os conceitos centrais de: Classificação dos bens públicos",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-36.02",
      "title": "Aplicar Classificação dos bens públicos em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-36.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Classificação dos bens públicos",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Classificação dos bens públicos",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Classificação dos bens públicos**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Classificação dos bens públicos com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Classificação dos bens públicos** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Classificação dos bens públicos\n\n- Uso comum do povo: Ruas, praças, mares (em regra)\n- Uso especial: Edifícios públicos, escolas em funcionamento\n- Dominicais: Patrimônio disponível, sem destinação pública específica atual",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Classificação dos bens públicos** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Classificação dos bens públicos — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=classificacao+dos+bens+direito+administrativo+concurso",
      "duration_minutes": 15,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Classificação dos bens públicos",
      "image_url": "https://placehold.co/800x480/png?text=classificacao-dos-bens",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'regime-juridico-dos-bens',
  $json$
{
  "theory": {
    "title": "Regime jurídico: inalienabilidade, impenhorabilidade e imprescritibilidade",
    "difficulty": "medium",
    "estimated_reading_minutes": 20,
    "version": 1,
    "markdown_content": "# Regime jurídico dos bens públicos\n\nCaracterísticas clássicas (com nuances para dominicais):\n\n- **inalienabilidade** (relativa: pode alienar nas hipóteses legais, especialmente dominicais)\n- **impenhorabilidade**\n- **imprescritibilidade** (não aquisição por usucapião, em regra)\n\n:::alert Pegadinha\nDominicais podem ser alienados com observância da lei; não são “absolutamente intocáveis”.\n:::"
  },
  "objectives": [
    {
      "code": "DA-37.01",
      "title": "Compreender os conceitos centrais de: Regime jurídico: inalienabilidade, impenhorabilidade e imprescritibilidade",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-37.02",
      "title": "Aplicar Regime jurídico: inalienabilidade, impenhorabilidade e imprescritibilidade em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-37.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Regime jurídico: inalienabilidade, impenhorabilidade e imprescritibilidade",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Regime jurídico: inalienabilidade, impenhorabilidade e imprescritibilidade",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Regime jurídico: inalienabilidade, impenhorabilidade e imprescritibilidade**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Regime jurídico: inalienabilidade, impenhorabilidade e imprescritibilidade com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Regime jurídico: inalienabilidade, impenhorabilidade e imprescritibilidade** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Regime jurídico: inalienabilidade, impenhorabilidade e imprescritibilidade\n\n- **inalienabilidade** (relativa: pode alienar nas hipóteses legais, especialmente dominicais)\n- **impenhorabilidade**\n- **imprescritibilidade** (não aquisição por usucapião, em regra)",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Regime jurídico: inalienabilidade, impenhorabilidade e imprescritibilidade** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Regime jurídico: inalienabilidade, impenhorabilidade e imprescritibilidade — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=regime+juridico+dos+bens+direito+administrativo+concurso",
      "duration_minutes": 18,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Regime jurídico: inalienabilidade, impenhorabilidade e imprescritibilidade",
      "image_url": "https://placehold.co/800x480/png?text=regime-juridico-dos-bens",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'afetacao-e-desafetacao',
  $json$
{
  "theory": {
    "title": "Afetação e desafetação",
    "difficulty": "medium",
    "estimated_reading_minutes": 15,
    "version": 1,
    "markdown_content": "# Afetação e desafetação\n\n## Afetação\n\nAtribuição de destinação pública ao bem (passa a uso comum ou especial).\n\n## Desafetação\n\nRetirada da destinação pública, permitindo, em regra, o ingresso na categoria de dominical e eventual alienação.\n\n:::tip Prova\nSem desafetação adequada, bem de uso comum/especial não segue o regime típico dos dominicais alienáveis.\n:::"
  },
  "objectives": [
    {
      "code": "DA-38.01",
      "title": "Compreender os conceitos centrais de: Afetação e desafetação",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-38.02",
      "title": "Aplicar Afetação e desafetação em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-38.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Afetação e desafetação",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Afetação e desafetação",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Afetação e desafetação**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Afetação e desafetação com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Afetação e desafetação** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Afetação e desafetação\n\n- Domine a definição nuclear de Afetação e desafetação.\n- Separe regras, exceções e efeitos.\n- Relacione o tema aos princípios administrativos.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Afetação e desafetação** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Afetação e desafetação — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=afetacao+e+desafetacao+direito+administrativo+concurso",
      "duration_minutes": 13,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Afetação e desafetação",
      "image_url": "https://placehold.co/800x480/png?text=afetacao-e-desafetacao",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'uso-de-bens-publicos',
  $json$
{
  "theory": {
    "title": "Uso de bens públicos por particulares",
    "difficulty": "medium",
    "estimated_reading_minutes": 17,
    "version": 1,
    "markdown_content": "# Uso de bens públicos por particulares\n\nInstrumentos didáticos frequentes:\n\n- autorização de uso\n- permissão de uso\n- cessão de uso\n- concessão de uso / concessão de direito real de uso\n- fretes / locações (conforme regime)\n\n:::observation Observação\nA precariedade e a necessidade de licitação variam conforme o instrumento e a legislação aplicável.\n:::"
  },
  "objectives": [
    {
      "code": "DA-39.01",
      "title": "Compreender os conceitos centrais de: Uso de bens públicos por particulares",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-39.02",
      "title": "Aplicar Uso de bens públicos por particulares em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-39.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Uso de bens públicos por particulares",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Uso de bens públicos por particulares",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Uso de bens públicos por particulares**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Uso de bens públicos por particulares com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Uso de bens públicos por particulares** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Uso de bens públicos por particulares\n\n- autorização de uso\n- permissão de uso\n- cessão de uso\n- concessão de uso / concessão de direito real de uso\n- fretes / locações (conforme regime)",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Uso de bens públicos por particulares** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Uso de bens públicos por particulares — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=uso+de+bens+publicos+direito+administrativo+concurso",
      "duration_minutes": 15,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Uso de bens públicos por particulares",
      "image_url": "https://placehold.co/800x480/png?text=uso-de-bens-publicos",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'limitacoes-administrativas',
  $json$
{
  "theory": {
    "title": "Limitações administrativas",
    "difficulty": "medium",
    "estimated_reading_minutes": 17,
    "version": 1,
    "markdown_content": "# Limitações administrativas\n\nRestrições gerais e impersonais ao uso da propriedade, em prol do interesse público (zoneamento, gabarito, posturas), **sem** indenização em regra, por não retirarem o núcleo essencial do direito.\n\n:::tip Diferencial\nLimitação = geral e não indenizável (regra). Intervenção específica com ônus anormal pode gerar indenização.\n:::"
  },
  "objectives": [
    {
      "code": "DA-40.01",
      "title": "Compreender os conceitos centrais de: Limitações administrativas",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-40.02",
      "title": "Aplicar Limitações administrativas em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-40.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Limitações administrativas",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Limitações administrativas",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Limitações administrativas**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Limitações administrativas com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Limitações administrativas** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Limitações administrativas\n\n- Domine a definição nuclear de Limitações administrativas.\n- Separe regras, exceções e efeitos.\n- Relacione o tema aos princípios administrativos.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Limitações administrativas** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Limitações administrativas — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=limitacoes+administrativas+direito+administrativo+concurso",
      "duration_minutes": 15,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Limitações administrativas",
      "image_url": "https://placehold.co/800x480/png?text=limitacoes-administrativas",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'ocupacao-temporaria-e-requisicao',
  $json$
{
  "theory": {
    "title": "Ocupação temporária e requisição",
    "difficulty": "medium",
    "estimated_reading_minutes": 17,
    "version": 1,
    "markdown_content": "# Ocupação temporária e requisição\n\n## Ocupação temporária\n\nUso transitório de imóvel particular para obra/serviço público, com indenização dos prejuízos.\n\n## Requisição\n\nUso forçado de bens ou serviços em situação de perigo público iminente, com indenização ulterior, se houver dano.\n\n:::attention Atenção\nRequisição administrativa ≠ confisco. Há dever de indenizar danos.\n:::"
  },
  "objectives": [
    {
      "code": "DA-41.01",
      "title": "Compreender os conceitos centrais de: Ocupação temporária e requisição",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-41.02",
      "title": "Aplicar Ocupação temporária e requisição em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-41.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Ocupação temporária e requisição",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Ocupação temporária e requisição",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Ocupação temporária e requisição**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Ocupação temporária e requisição com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Ocupação temporária e requisição** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Ocupação temporária e requisição\n\n- Domine a definição nuclear de Ocupação temporária e requisição.\n- Separe regras, exceções e efeitos.\n- Relacione o tema aos princípios administrativos.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Ocupação temporária e requisição** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Ocupação temporária e requisição — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=ocupacao+temporaria+e+requisicao+direito+administrativo+concurso",
      "duration_minutes": 15,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Ocupação temporária e requisição",
      "image_url": "https://placehold.co/800x480/png?text=ocupacao-temporaria-e-requisicao",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'servidao-administrativa',
  $json$
{
  "theory": {
    "title": "Servidão administrativa",
    "difficulty": "medium",
    "estimated_reading_minutes": 17,
    "version": 1,
    "markdown_content": "# Servidão administrativa\n\nÔnus real de direito público que grava imóvel particular para utilidade pública (ex.: passagem de redes), mantida a propriedade com o particular, em regra com indenização se houver prejuízo.\n\n:::tip Diferencial\nServidão = gravame parcial. Desapropriação = perda da propriedade (em regra).\n:::"
  },
  "objectives": [
    {
      "code": "DA-42.01",
      "title": "Compreender os conceitos centrais de: Servidão administrativa",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-42.02",
      "title": "Aplicar Servidão administrativa em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-42.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Servidão administrativa",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Servidão administrativa",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Servidão administrativa**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Servidão administrativa com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Servidão administrativa** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Servidão administrativa\n\n- Domine a definição nuclear de Servidão administrativa.\n- Separe regras, exceções e efeitos.\n- Relacione o tema aos princípios administrativos.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Servidão administrativa** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Servidão administrativa — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=servidao+administrativa+direito+administrativo+concurso",
      "duration_minutes": 15,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Servidão administrativa",
      "image_url": "https://placehold.co/800x480/png?text=servidao-administrativa",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'desapropriacao',
  $json$
{
  "theory": {
    "title": "Desapropriação",
    "difficulty": "hard",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Desapropriação\n\nProcedimento e ato pelo qual o Poder Público retira coativamente a propriedade privada, mediante **indenização justa e prévia em dinheiro**, ressalvadas hipóteses constitucionais específicas (reforma agrária, urbana sancionatória etc.).\n\n## Etapas didáticas\n\n1. declaração de utilidade/necessidade/interesse social\n2. fase judicial ou acordo\n3. imissão na posse / transferência\n\n:::alert Pegadinhas frequentes\n- indenização prévia (regra geral)\n- destinação vinculada à declaração\n- desapropriação indireta (esbulho estatal) e seus efeitos\n:::"
  },
  "objectives": [
    {
      "code": "DA-43.01",
      "title": "Compreender os conceitos centrais de: Desapropriação",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-43.02",
      "title": "Aplicar Desapropriação em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-43.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Desapropriação",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Desapropriação",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Desapropriação**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Desapropriação com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Desapropriação** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Desapropriação\n\n- indenização prévia (regra geral)\n- destinação vinculada à declaração\n- desapropriação indireta (esbulho estatal) e seus efeitos",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 5º, XXIV; arts. 182 e 184",
      "markdown_content": "Fundamento constitucional da desapropriação e hipóteses especiais.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Desapropriação** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Desapropriação — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=desapropriacao+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Desapropriação",
      "image_url": "https://placehold.co/800x480/png?text=desapropriacao",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'teoria-do-risco-administrativo',
  $json$
{
  "theory": {
    "title": "Evolução das teorias e risco administrativo",
    "difficulty": "medium",
    "estimated_reading_minutes": 20,
    "version": 1,
    "markdown_content": "# Evolução das teorias e risco administrativo\n\n## Linha evolutiva didática\n\n1. irresponsabilidade do Estado\n2. culpa civil / teoria civilista\n3. culpa administrativa\n4. risco administrativo (objetiva, com excludentes)\n5. risco integral (casos excepcionais/especiais)\n\n## Risco administrativo (regra no Brasil — art. 37, §6º, CF)\n\nResponsabilidade **objetiva** por atos comissivos: dano + ação + nexo, independentemente de culpa comprovada do serviço (sem prejuízo de excludentes).\n\n:::tip Prova\nRisco administrativo admite excludentes; risco integral, em tese, não (aplicação restrita).\n:::"
  },
  "objectives": [
    {
      "code": "DA-44.01",
      "title": "Compreender os conceitos centrais de: Evolução das teorias e risco administrativo",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-44.02",
      "title": "Aplicar Evolução das teorias e risco administrativo em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-44.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Evolução das teorias e risco administrativo",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Evolução das teorias e risco administrativo",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Evolução das teorias e risco administrativo**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Evolução das teorias e risco administrativo com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Evolução das teorias e risco administrativo** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Evolução das teorias e risco administrativo\n\n- Domine a definição nuclear de Evolução das teorias e risco administrativo.\n- Separe regras, exceções e efeitos.\n- Relacione o tema aos princípios administrativos.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37, § 6º",
      "markdown_content": "Responsabilidade civil objetiva das pessoas jurídicas de direito público e das de direito privado prestadoras de serviço público.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Evolução das teorias e risco administrativo** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Evolução das teorias e risco administrativo — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=teoria+do+risco+administrativo+direito+administrativo+concurso",
      "duration_minutes": 18,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Evolução das teorias e risco administrativo",
      "image_url": "https://placehold.co/800x480/png?text=teoria-do-risco-administrativo",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'responsabilidade-por-acao-e-omissao',
  $json$
{
  "theory": {
    "title": "Responsabilidade por ação e omissão",
    "difficulty": "hard",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Responsabilidade por ação e omissão\n\n## Ação (comissiva)\n\nEm regra, responsabilidade objetiva (risco administrativo).\n\n## Omissão\n\nCorrente majoritária em prova: responsabilidade **subjetiva** (falta do serviço — faute du service), exigindo dever jurídico de agir, omissão e nexo. Há decisões e leituras que objetivam cenários específicos — leia o enunciado.\n\n:::attention Atenção\nNem toda omissão gera dever de indenizar: é preciso dever legal e nexo com o dano.\n:::"
  },
  "objectives": [
    {
      "code": "DA-45.01",
      "title": "Compreender os conceitos centrais de: Responsabilidade por ação e omissão",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-45.02",
      "title": "Aplicar Responsabilidade por ação e omissão em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-45.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Responsabilidade por ação e omissão",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Responsabilidade por ação e omissão",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Responsabilidade por ação e omissão**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Responsabilidade por ação e omissão com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Responsabilidade por ação e omissão** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Responsabilidade por ação e omissão\n\n- Domine a definição nuclear de Responsabilidade por ação e omissão.\n- Separe regras, exceções e efeitos.\n- Relacione o tema aos princípios administrativos.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Responsabilidade por ação e omissão** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Responsabilidade por ação e omissão — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=responsabilidade+por+acao+e+omissao+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Responsabilidade por ação e omissão",
      "image_url": "https://placehold.co/800x480/png?text=responsabilidade-por-acao-e-omissao",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'excludentes-e-direito-de-regresso',
  $json$
{
  "theory": {
    "title": "Excludentes de responsabilidade e direito de regresso",
    "difficulty": "medium",
    "estimated_reading_minutes": 20,
    "version": 1,
    "markdown_content": "# Excludentes e direito de regresso\n\n## Excludentes clássicas\n\n- força maior\n- caso fortuito (com debates)\n- culpa exclusiva da vítima\n- fato de terceiro (quando rompe o nexo)\n\n## Direito de regresso\n\nO Estado indeniza a vítima e **regressa** contra o agente responsável, nos casos de dolo ou culpa (art. 37, §6º, CF).\n\n:::tip Prova\nA ação da vítima é, em regra, contra a pessoa jurídica de direito público ou a de direito privado prestadora de serviço público — não necessariamente contra o agente.\n:::"
  },
  "objectives": [
    {
      "code": "DA-46.01",
      "title": "Compreender os conceitos centrais de: Excludentes de responsabilidade e direito de regresso",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-46.02",
      "title": "Aplicar Excludentes de responsabilidade e direito de regresso em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-46.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Excludentes de responsabilidade e direito de regresso",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Excludentes de responsabilidade e direito de regresso",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Excludentes de responsabilidade e direito de regresso**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Excludentes de responsabilidade e direito de regresso com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Excludentes de responsabilidade e direito de regresso** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Excludentes de responsabilidade e direito de regresso\n\n- força maior\n- caso fortuito (com debates)\n- culpa exclusiva da vítima\n- fato de terceiro (quando rompe o nexo)",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Excludentes de responsabilidade e direito de regresso** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Excludentes de responsabilidade e direito de regresso — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=excludentes+e+direito+de+regresso+direito+administrativo+concurso",
      "duration_minutes": 18,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Excludentes de responsabilidade e direito de regresso",
      "image_url": "https://placehold.co/800x480/png?text=excludentes-e-direito-de-regresso",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'controle-interno-e-externo',
  $json$
{
  "theory": {
    "title": "Controle interno e externo",
    "difficulty": "medium",
    "estimated_reading_minutes": 22,
    "version": 1,
    "markdown_content": "# Controle interno e externo\n\n## Interno\n\nExercido pela própria Administração (chefia, auditorias, CGU no federal etc.).\n\n## Externo\n\nExercido por órgão estranho à estrutura controlada (Legislativo com apoio dos Tribunais de Contas; Judiciário; controle social).\n\n:::observation Observação\nControle interno **não** exclui o externo; são complementares.\n:::"
  },
  "objectives": [
    {
      "code": "DA-47.01",
      "title": "Compreender os conceitos centrais de: Controle interno e externo",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-47.02",
      "title": "Aplicar Controle interno e externo em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-47.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Controle interno e externo",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Controle interno e externo",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Controle interno e externo**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Controle interno e externo com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Controle interno e externo** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Controle interno e externo\n\n- Domine a definição nuclear de Controle interno e externo.\n- Separe regras, exceções e efeitos.\n- Relacione o tema aos princípios administrativos.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Controle interno e externo** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Controle interno e externo — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=controle+interno+e+externo+direito+administrativo+concurso",
      "duration_minutes": 20,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Controle interno e externo",
      "image_url": "https://placehold.co/800x480/png?text=controle-interno-e-externo",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'controle-legislativo-e-tribunais-de-contas',
  $json$
{
  "theory": {
    "title": "Controle legislativo e Tribunais de Contas",
    "difficulty": "medium",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Controle legislativo e Tribunais de Contas\n\nO Legislativo controla politicamente e financeiramente a Administração, com auxílio dos **Tribunais de Contas** (arts. 70 a 75, CF).\n\n## Competências típicas dos TCs\n\n- apreciar contas\n- registrar atos de pessoal (com nuances)\n- realizar auditorias\n- aplicar sanções previstas em lei\n- representar irregularidades\n\n:::alert Pegadinha\nTribunal de Contas **não** é órgão do Judiciário.\n:::"
  },
  "objectives": [
    {
      "code": "DA-48.01",
      "title": "Compreender os conceitos centrais de: Controle legislativo e Tribunais de Contas",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-48.02",
      "title": "Aplicar Controle legislativo e Tribunais de Contas em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-48.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Controle legislativo e Tribunais de Contas",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Controle legislativo e Tribunais de Contas",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Controle legislativo e Tribunais de Contas**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Controle legislativo e Tribunais de Contas com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Controle legislativo e Tribunais de Contas** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Controle legislativo e Tribunais de Contas\n\n- apreciar contas\n- registrar atos de pessoal (com nuances)\n- realizar auditorias\n- aplicar sanções previstas em lei\n- representar irregularidades",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Controle legislativo e Tribunais de Contas** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Controle legislativo e Tribunais de Contas — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=controle+legislativo+e+tribunais+de+contas+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Controle legislativo e Tribunais de Contas",
      "image_url": "https://placehold.co/800x480/png?text=controle-legislativo-e-tribunais-de-cont",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'controle-judicial',
  $json$
{
  "theory": {
    "title": "Controle judicial da Administração",
    "difficulty": "hard",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Controle judicial da Administração\n\nO Judiciário controla a **legalidade** dos atos administrativos, sem substituir o mérito discricionário legítimo.\n\n## Instrumentos\n\nmandado de segurança, ação popular, ação civil pública, habeas data, habeas corpus, ações ordinárias, controle concentrado etc.\n\n:::tip Prova\nInafastabilidade da jurisdição (art. 5º, XXXV): não se pode excluir da apreciação judicial lesão ou ameaça a direito.\n:::"
  },
  "objectives": [
    {
      "code": "DA-49.01",
      "title": "Compreender os conceitos centrais de: Controle judicial da Administração",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-49.02",
      "title": "Aplicar Controle judicial da Administração em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-49.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Controle judicial da Administração",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Controle judicial da Administração",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Controle judicial da Administração**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Controle judicial da Administração com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Controle judicial da Administração** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Controle judicial da Administração\n\n- Domine a definição nuclear de Controle judicial da Administração.\n- Separe regras, exceções e efeitos.\n- Relacione o tema aos princípios administrativos.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Constituição Federal de 1988",
      "article": "Art. 37",
      "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Controle judicial da Administração** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Controle judicial da Administração — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=controle+judicial+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Controle judicial da Administração",
      "image_url": "https://placehold.co/800x480/png?text=controle-judicial",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'lei-de-acesso-a-informacao',
  $json$
{
  "theory": {
    "title": "Lei de Acesso à Informação (Lei 12.527/2011)",
    "difficulty": "medium",
    "estimated_reading_minutes": 22,
    "version": 1,
    "markdown_content": "# Lei de Acesso à Informação (Lei 12.527/2011)\n\nGarante o direito fundamental de acesso a informações públicas, com transparência ativa e passiva, e hipóteses de sigilo (reservada, secreta, ultrassecreta) proporcionalmente limitadas.\n\n## Ideias-chave\n\n- publicidade como regra; sigilo como exceção\n- pedido de informação e recursos\n- dados pessoais e proteção\n- transparência ativa (divulgação espontânea)\n\n:::attention Atenção\nSigilo deve ser motivado e temporário, nos termos da lei.\n:::"
  },
  "objectives": [
    {
      "code": "DA-50.01",
      "title": "Compreender os conceitos centrais de: Lei de Acesso à Informação (Lei 12.527/2011)",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-50.02",
      "title": "Aplicar Lei de Acesso à Informação (Lei 12.527/2011) em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-50.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Lei de Acesso à Informação (Lei 12.527/2011)",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Lei de Acesso à Informação (Lei 12.527/2011)",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Lei de Acesso à Informação (Lei 12.527/2011)**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Lei de Acesso à Informação (Lei 12.527/2011) com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Lei de Acesso à Informação (Lei 12.527/2011)** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Lei de Acesso à Informação (Lei 12.527/2011)\n\n- publicidade como regra; sigilo como exceção\n- pedido de informação e recursos\n- dados pessoais e proteção\n- transparência ativa (divulgação espontânea)",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Lei nº 12.527/2011",
      "article": "Arts. 1º a 45 (estrutura geral)",
      "markdown_content": "Regula o acesso a informações previsto na Constituição.",
      "url": "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Lei de Acesso à Informação (Lei 12.527/2011)** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Lei de Acesso à Informação (Lei 12.527/2011) — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=lei+de+acesso+a+informacao+direito+administrativo+concurso",
      "duration_minutes": 20,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Lei de Acesso à Informação (Lei 12.527/2011)",
      "image_url": "https://placehold.co/800x480/png?text=lei-de-acesso-a-informacao",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'lei-8429-sujeitos-e-atos',
  $json$
{
  "theory": {
    "title": "Lei 8.429/1992 (com alterações): sujeitos e atos de improbidade",
    "difficulty": "hard",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Improbidade administrativa — sujeitos e atos (Lei 8.429/1992)\n\nCom as alterações (especialmente Lei 14.230/2021), a improbidade exige, em regra, **dolo** e tipificação nos tipos legais.\n\n## Sujeitos\n\n- ativos: agentes públicos e, em hipóteses, particulares que induzam/contribuam\n- passivos: entidades da Administração e outras previstas\n\n## Atos (espécies)\n\n- enriquecimento ilícito\n- prejuízo ao erário\n- atentar contra os princípios (com tipificação mais restrita após a reforma)\n\n:::tip Prova\nEstude a redação atual: elementos típicos e dolo importam muito após a reforma.\n:::"
  },
  "objectives": [
    {
      "code": "DA-51.01",
      "title": "Compreender os conceitos centrais de: Lei 8.429/1992 (com alterações): sujeitos e atos de improbidade",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-51.02",
      "title": "Aplicar Lei 8.429/1992 (com alterações): sujeitos e atos de improbidade em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-51.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Lei 8.429/1992 (com alterações): sujeitos e atos de improbidade",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Lei 8.429/1992 (com alterações): sujeitos e atos de improbidade",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Lei 8.429/1992 (com alterações): sujeitos e atos de improbidade**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Lei 8.429/1992 (com alterações): sujeitos e atos de improbidade com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Lei 8.429/1992 (com alterações): sujeitos e atos de improbidade** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Lei 8.429/1992 (com alterações): sujeitos e atos de improbidade\n\n- ativos: agentes públicos e, em hipóteses, particulares que induzam/contribuam\n- passivos: entidades da Administração e outras previstas\n- enriquecimento ilícito\n- prejuízo ao erário\n- atentar contra os princípios (com tipificação mais restrita após a reforma)",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Lei nº 8.429/1992",
      "article": "Com alterações da Lei 14.230/2021",
      "markdown_content": "Define atos de improbidade, sujeitos e elementos típicos.",
      "url": "https://www.planalto.gov.br/ccivil_03/leis/l8429.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Lei 8.429/1992 (com alterações): sujeitos e atos de improbidade** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Lei 8.429/1992 (com alterações): sujeitos e atos de improbidade — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=lei+8429+sujeitos+e+atos+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Lei 8.429/1992 (com alterações): sujeitos e atos de improbidade",
      "image_url": "https://placehold.co/800x480/png?text=lei-8429-sujeitos-e-atos",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

select public.seed_official_subtopic_content(
  'sancoes-e-procedimento',
  $json$
{
  "theory": {
    "title": "Sanções, prescrição e procedimento",
    "difficulty": "hard",
    "estimated_reading_minutes": 25,
    "version": 1,
    "markdown_content": "# Sanções, prescricão e procedimento da improbidade\n\n## Sanções típicas\n\nperda de bens, perda da função pública, suspensão de direitos políticos, multa, proibição de contratar — conforme o tipo e a lei vigente.\n\n## Prescrição\n\nRegras específicas de prazo e interrupção após a reforma — memorize o regime atual do edital.\n\n## Procedimento\n\nAção civil de improbidade, legitimidade do MP e da pessoa jurídica interessada, acordo de não persecução cível (quando cabível), contraditório pleno.\n\n:::alert Pegadinha\nImprobidade **não** se confunde automaticamente com crime, embora possa haver concurso de responsabilizações.\n:::"
  },
  "objectives": [
    {
      "code": "DA-52.01",
      "title": "Compreender os conceitos centrais de: Sanções, prescrição e procedimento",
      "description": "Dominar a definição e os elementos cobrados em prova.",
      "bloom_level": 2,
      "sort_order": 1
    },
    {
      "code": "DA-52.02",
      "title": "Aplicar Sanções, prescrição e procedimento em situações típicas de concurso",
      "description": "Resolver casos práticos e enunciados objetivos.",
      "bloom_level": 3,
      "sort_order": 2
    },
    {
      "code": "DA-52.03",
      "title": "Diferenciar pegadinhas recorrentes sobre Sanções, prescrição e procedimento",
      "description": "Evitar confusões clássicas de banca.",
      "bloom_level": 4,
      "sort_order": 3
    }
  ],
  "examples": [
    {
      "title": "Caso aplicado — Sanções, prescrição e procedimento",
      "sort_order": 1,
      "markdown_content": ":::example Exemplo\nEm um item de prova sobre **Sanções, prescrição e procedimento**, isole a regra principal do texto teórico, relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::",
      "version": 1
    },
    {
      "title": "Leitura de enunciado",
      "sort_order": 2,
      "markdown_content": "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta mesmo quando o tema está correto em tese.",
      "version": 1
    }
  ],
  "mistakes": [
    {
      "title": "Confundir Sanções, prescrição e procedimento com instituto próximo",
      "sort_order": 1,
      "markdown_content": ":::alert Pegadinha\nBancas aproximam **Sanções, prescrição e procedimento** de figura semelhante. Use o quadro comparativo da teoria antes de marcar.\n:::",
      "version": 1
    },
    {
      "title": "Absolutizar a regra sem exceções legais",
      "sort_order": 2,
      "markdown_content": "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção expressa no tema.",
      "version": 1
    }
  ],
  "summary": {
    "markdown_content": "## Resumo — Sanções, prescrição e procedimento\n\n- Domine a definição nuclear de Sanções, prescrição e procedimento.\n- Separe regras, exceções e efeitos.\n- Relacione o tema aos princípios administrativos.",
    "version": 1
  },
  "laws": [
    {
      "law_name": "Lei nº 8.429/1992",
      "article": "Sanções e procedimento (redação atual)",
      "markdown_content": "Sanções, prazos e disciplina processual da ação de improbidade.",
      "url": "https://www.planalto.gov.br/ccivil_03/leis/l8429.htm",
      "sort_order": 1,
      "version": 1
    }
  ],
  "jurisprudence": [
    {
      "court": "STF/STJ",
      "summary": "A jurisprudência superior reitera a leitura sistemática do tema **Sanções, prescrição e procedimento** à luz da legalidade, proporcionalidade e primazia do interesse público.",
      "process_number": "Síntese didática — demonstrativo",
      "url": "https://portal.stf.jus.br/",
      "sort_order": 1,
      "version": 1
    }
  ],
  "videos": [
    {
      "title": "Sanções, prescrição e procedimento — revisão para concurso",
      "provider": "youtube",
      "url": "https://www.youtube.com/results?search_query=sancoes+e+procedimento+direito+administrativo+concurso",
      "duration_minutes": 23,
      "sort_order": 1,
      "version": 1
    }
  ],
  "mindmaps": [
    {
      "title": "Mapa — Sanções, prescrição e procedimento",
      "image_url": "https://placehold.co/800x480/png?text=sancoes-e-procedimento",
      "sort_order": 1,
      "version": 1
    }
  ]
}
$json$
);

-- Subassuntos populados: 52
