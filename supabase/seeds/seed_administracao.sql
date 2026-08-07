-- =============================================================================
-- Catálogo Oficial — Administração Geral
-- Estrutura clássica de Administração (planejar, organizar, dirigir, controlar)
-- cobrada por CESGRANRIO, CEBRASPE, FGV, FCC, VUNESP, AOCP, IBFC e CONSULPLAN.
-- =============================================================================

select public.ensure_official_subject(
  'administracao-geral',
  'Administração Geral',
  'especifico',
  'Específico',
  'users',
  60,
  'Teorias administrativas, funções da administração, gestão de pessoas, qualidade, processos e administração pública.',
  30,
  'briefcase'
);

select public.seed_official_subject_tree(
  'administracao-geral',
  $json$
[
    {
      "slug": "evolucao-do-pensamento-administrativo",
      "name": "Evolução do pensamento administrativo",
      "sort_order": 10,
      "subtopics": [
        {"slug": "administracao-cientifica-e-classica", "name": "Administração científica e teoria clássica", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "abordagem-humanistica-e-comportamental", "name": "Abordagens humanística e comportamental", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "abordagem-estruturalista-e-sistemica", "name": "Abordagens estruturalista, sistêmica e contingencial", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "abordagens-contemporaneas", "name": "Abordagens contemporâneas (qualidade, processos, aprendizagem)", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "funcoes-administrativas-planejamento",
      "name": "Funções administrativas — Planejamento",
      "sort_order": 20,
      "subtopics": [
        {"slug": "niveis-e-tipos-de-planejamento", "name": "Níveis e tipos de planejamento", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "missao-visao-valores-e-objetivos", "name": "Missão, visão, valores e objetivos", "sort_order": 2, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "analise-swot-e-ferramentas", "name": "Análise SWOT e ferramentas de planejamento", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "planejamento-estrategico", "name": "Planejamento estratégico, tático e operacional", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 40}
      ]
    },
    {
      "slug": "funcoes-administrativas-organizacao",
      "name": "Funções administrativas — Organização",
      "sort_order": 30,
      "subtopics": [
        {"slug": "estrutura-organizacional", "name": "Estrutura organizacional e organogramas", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "departamentalizacao", "name": "Departamentalização", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "centralizacao-e-descentralizacao", "name": "Centralização, descentralização e delegação", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "linhas-de-autoridade-e-assessoria", "name": "Linha, assessoria e amplitude de controle", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "funcoes-administrativas-direcao",
      "name": "Funções administrativas — Direção",
      "sort_order": 40,
      "subtopics": [
        {"slug": "lideranca", "name": "Liderança: estilos e teorias", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "motivacao", "name": "Motivação: teorias clássicas e contemporâneas", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "comunicacao-organizacional", "name": "Comunicação organizacional", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "trabalho-em-equipe-e-conflitos", "name": "Trabalho em equipe e gestão de conflitos", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "funcoes-administrativas-controle",
      "name": "Funções administrativas — Controle",
      "sort_order": 50,
      "subtopics": [
        {"slug": "processo-de-controle", "name": "Processo de controle e tipos de controle", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "indicadores-de-desempenho", "name": "Indicadores de desempenho e metas", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "balanced-scorecard", "name": "Balanced Scorecard (noções)", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "gestao-de-pessoas",
      "name": "Gestão de pessoas",
      "sort_order": 60,
      "subtopics": [
        {"slug": "recrutamento-e-selecao", "name": "Recrutamento e seleção", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 30},
        {"slug": "treinamento-e-desenvolvimento", "name": "Treinamento e desenvolvimento", "sort_order": 2, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "avaliacao-de-desempenho", "name": "Avaliação de desempenho", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "gestao-por-competencias", "name": "Gestão por competências", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "qualidade-de-vida-no-trabalho", "name": "Qualidade de vida no trabalho e clima organizacional", "sort_order": 5, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "cultura-e-mudanca-organizacional",
      "name": "Cultura e mudança organizacional",
      "sort_order": 70,
      "subtopics": [
        {"slug": "cultura-organizacional", "name": "Cultura organizacional", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "clima-organizacional", "name": "Clima organizacional", "sort_order": 2, "difficulty": "easy", "estimated_minutes": 20},
        {"slug": "gestao-da-mudanca", "name": "Gestão da mudança e resistência", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "aprendizagem-organizacional", "name": "Aprendizagem organizacional", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "gestao-da-qualidade",
      "name": "Gestão da qualidade",
      "sort_order": 80,
      "subtopics": [
        {"slug": "conceitos-e-principios-da-qualidade", "name": "Conceitos e princípios da qualidade", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "ciclo-pdca", "name": "Ciclo PDCA", "sort_order": 2, "difficulty": "easy", "estimated_minutes": 20},
        {"slug": "ferramentas-da-qualidade", "name": "Ferramentas da qualidade (Ishikawa, Pareto, fluxograma, 5W2H)", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "gestao-por-processos", "name": "Gestão por processos", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "administracao-publica",
      "name": "Administração pública",
      "sort_order": 90,
      "subtopics": [
        {"slug": "modelos-de-administracao-publica", "name": "Modelos: patrimonialista, burocrático e gerencial", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "reforma-do-estado-e-ngp", "name": "Reforma do Estado e Nova Gestão Pública", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "governanca-e-accountability", "name": "Governança, transparência e accountability", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "gestao-por-resultados", "name": "Gestão por resultados no setor público", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "tomada-de-decisao-e-eficiencia",
      "name": "Tomada de decisão, eficiência e eficácia",
      "sort_order": 100,
      "subtopics": [
        {"slug": "processo-decisorio", "name": "Processo decisório", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "eficiencia-eficacia-efetividade", "name": "Eficiência, eficácia e efetividade", "sort_order": 2, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "priorizacao-e-matriz-eisenhower", "name": "Priorização e matriz de Eisenhower (noções de prova)", "sort_order": 3, "difficulty": "easy", "estimated_minutes": 20}
      ]
    }
  ]$json$::jsonb
);
