-- =============================================================================
-- Catálogo Oficial — Redação
-- Discursiva e redação oficial (Manual de Redação da Presidência da República),
-- critérios típicos de CESGRANRIO, CEBRASPE, FGV, FCC, VUNESP, AOCP, IBFC e
-- CONSULPLAN.
-- =============================================================================

select public.ensure_official_subject(
  'redacao',
  'Redação',
  'basico',
  'Básico',
  'pen-line',
  80,
  'Produção textual dissertativo-argumentativa e redação oficial cobradas em provas discursivas e objetivas de concursos.',
  10,
  'book-open'
);

select public.seed_official_subject_tree(
  'redacao',
  $json$
[
    {
      "slug": "textos-dissertativo-argumentativos",
      "name": "Texto dissertativo-argumentativo",
      "sort_order": 10,
      "subtopics": [
        {"slug": "estrutura-introducao-desenvolvimento-conclusao", "name": "Estrutura: introdução, desenvolvimento e conclusão", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 40},
        {"slug": "tese-e-argumentos", "name": "Tese, argumentos e repertório sociocultural", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 45},
        {"slug": "tipos-de-argumentacao", "name": "Tipos de argumentação (autoridade, exemplificação, causa e consequência)", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "proposta-de-intervencao", "name": "Proposta de intervenção (quando exigida)", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "coesao-coerencia-e-progressao",
      "name": "Coesão, coerência e progressão textual",
      "sort_order": 20,
      "subtopics": [
        {"slug": "articuladores-textuais-na-redacao", "name": "Articuladores textuais na redação", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "progressao-tematica", "name": "Progressão temática e unidade de sentido", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "paragrafacao", "name": "Paragrafação e tópico frasal", "sort_order": 3, "difficulty": "easy", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "adequacao-a-norma-culta",
      "name": "Adequação à norma culta",
      "sort_order": 30,
      "subtopics": [
        {"slug": "concordancia-e-regencia-na-producao", "name": "Concordância e regência na produção textual", "sort_order": 1, "difficulty": "hard", "estimated_minutes": 35},
        {"slug": "pontuacao-e-clareza", "name": "Pontuação e clareza frasal", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "precisao-vocabular", "name": "Precisão vocabular e formalidade", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 25},
        {"slug": "erros-que-prejudicam-a-nota", "name": "Desvios frequentes que prejudicam a correção", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "criterios-de-correcao-das-bancas",
      "name": "Critérios de correção das bancas",
      "sort_order": 40,
      "subtopics": [
        {"slug": "conteudo-e-adequacao-ao-tema", "name": "Conteúdo e adequação ao tema / comando", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "estrutura-e-organizacao", "name": "Estrutura e organização do texto", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 25},
        {"slug": "expressao-e-correcao-gramatical", "name": "Expressão e correção gramatical", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 25},
        {"slug": "fugas-ao-tema-e-ao-genero", "name": "Fuga ao tema, ao gênero e textos insuficientes", "sort_order": 4, "difficulty": "easy", "estimated_minutes": 20}
      ]
    },
    {
      "slug": "redacao-oficial-principios",
      "name": "Redação oficial — princípios",
      "sort_order": 50,
      "subtopics": [
        {"slug": "clareza-concisao-e-objetividade", "name": "Clareza, concisão, objetividade e impessoalidade", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 30},
        {"slug": "formalidade-e-padronizacao", "name": "Formalidade e padronização", "sort_order": 2, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "manual-da-presidencia", "name": "Manual de Redação da Presidência da República — fundamentos", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 40}
      ]
    },
    {
      "slug": "redacao-oficial-documentos",
      "name": "Redação oficial — documentos",
      "sort_order": 60,
      "subtopics": [
        {"slug": "oficio-e-oficio-circular", "name": "Ofício e ofício circular", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "memorandos-e-comunicacoes-internas", "name": "Memorandos e comunicações internas", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "email-oficial", "name": "E-mail oficial", "sort_order": 3, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "exposicao-de-motivos-e-mensagem", "name": "Exposição de motivos e mensagem (noções)", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "formas-de-tratamento-e-fechos", "name": "Formas de tratamento e fechos", "sort_order": 5, "difficulty": "medium", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "generos-discursivos-de-prova",
      "name": "Gêneros discursivos frequentes em prova",
      "sort_order": 70,
      "subtopics": [
        {"slug": "resumo-e-resenha", "name": "Resumo e resenha", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "parecer-e-relatorio", "name": "Parecer e relatório (noções)", "sort_order": 2, "difficulty": "hard", "estimated_minutes": 35},
        {"slug": "carta-argumentativa", "name": "Carta argumentativa / resposta a questionamento", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "questao-discursiva-juridica", "name": "Questão discursiva com raciocínio jurídico (quando o cargo exigir)", "sort_order": 4, "difficulty": "hard", "estimated_minutes": 40}
      ]
    }
  ]$json$::jsonb
);
