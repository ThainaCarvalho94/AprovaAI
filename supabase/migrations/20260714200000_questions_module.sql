-- =============================================================================
-- Módulo Questões: seed do banco + RPCs de sessão/resposta/estatísticas.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- start_practice_session: abre um bloco de resolução (contadores em zero).
-- -----------------------------------------------------------------------------

create or replace function public.start_practice_session(
  p_subject_id uuid default null,
  p_topic_id uuid default null,
  p_title text default null,
  p_total_questions integer default 0
)
returns public.practice_sessions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_row public.practice_sessions;
begin
  if v_user_id is null then
    raise exception 'Usuário não autenticado.';
  end if;

  insert into public.practice_sessions (
    user_id,
    subject_id,
    topic_id,
    title,
    total_questions
  )
  values (
    v_user_id,
    p_subject_id,
    p_topic_id,
    nullif(trim(coalesce(p_title, '')), ''),
    greatest(coalesce(p_total_questions, 0), 0)
  )
  returning * into v_row;

  return v_row;
end;
$$;

comment on function public.start_practice_session(uuid, uuid, text, integer) is
  'Cria uma sessão de prática de questões para o usuário autenticado.';

revoke all on function public.start_practice_session(uuid, uuid, text, integer) from public;
grant execute on function public.start_practice_session(uuid, uuid, text, integer) to authenticated;

-- -----------------------------------------------------------------------------
-- submit_question_attempt: registra resposta, atualiza sessão e stats do dia.
-- -----------------------------------------------------------------------------

create or replace function public.submit_question_attempt(
  p_question_id uuid,
  p_selected_option_id uuid,
  p_practice_session_id uuid default null,
  p_time_spent_seconds integer default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_question public.questions;
  v_selected public.question_options;
  v_correct_option_id uuid;
  v_is_correct boolean;
  v_attempt public.question_attempts;
  v_session public.practice_sessions;
  v_timezone text;
  v_today date;
  v_last_study date;
  v_streak integer;
  v_best integer;
begin
  if v_user_id is null then
    raise exception 'Usuário não autenticado.';
  end if;

  if p_question_id is null then
    raise exception 'Informe a questão.';
  end if;

  if p_selected_option_id is null then
    raise exception 'Informe a alternativa selecionada.';
  end if;

  select *
  into v_question
  from public.questions q
  where q.id = p_question_id
    and q.is_active
  for share;

  if not found then
    raise exception 'Questão não encontrada.';
  end if;

  select *
  into v_selected
  from public.question_options o
  where o.id = p_selected_option_id
    and o.question_id = p_question_id;

  if not found then
    raise exception 'Alternativa inválida para esta questão.';
  end if;

  select o.id
  into v_correct_option_id
  from public.question_options o
  where o.question_id = p_question_id
    and o.is_correct
  limit 1;

  v_is_correct := coalesce(v_selected.is_correct, false);

  if p_practice_session_id is not null then
    select *
    into v_session
    from public.practice_sessions ps
    where ps.id = p_practice_session_id
      and ps.user_id = v_user_id
    for update;

    if not found then
      raise exception 'Sessão de prática não encontrada.';
    end if;

    if v_session.finished_at is not null then
      raise exception 'Esta sessão de prática já foi finalizada.';
    end if;
  end if;

  insert into public.question_attempts (
    user_id,
    question_id,
    practice_session_id,
    selected_option_id,
    is_correct,
    time_spent_seconds
  )
  values (
    v_user_id,
    p_question_id,
    p_practice_session_id,
    p_selected_option_id,
    v_is_correct,
    case
      when p_time_spent_seconds is null then null
      else greatest(p_time_spent_seconds, 0)
    end
  )
  returning * into v_attempt;

  if p_practice_session_id is not null then
    update public.practice_sessions ps
    set
      correct_count = ps.correct_count + case when v_is_correct then 1 else 0 end,
      wrong_count = ps.wrong_count + case when v_is_correct then 0 else 1 end,
      total_questions = greatest(
        ps.total_questions,
        ps.correct_count + ps.wrong_count + ps.skipped_count + 1
      )
    where ps.id = p_practice_session_id
    returning * into v_session;
  end if;

  select coalesce(nullif(trim(p.timezone), ''), 'America/Sao_Paulo')
  into v_timezone
  from public.profiles p
  where p.id = v_user_id;

  v_today := (timezone(v_timezone, now()))::date;

  insert into public.user_daily_stats (
    user_id,
    day,
    questions_answered,
    questions_correct
  )
  values (
    v_user_id,
    v_today,
    1,
    case when v_is_correct then 1 else 0 end
  )
  on conflict (user_id, day) do update
    set
      questions_answered =
        public.user_daily_stats.questions_answered + excluded.questions_answered,
      questions_correct =
        public.user_daily_stats.questions_correct + excluded.questions_correct,
      updated_at = timezone('utc', now());

  -- Streak de estudo (mesmo critério das sessões de estudo).
  select p.last_study_date, p.streak_current, p.streak_best
  into v_last_study, v_streak, v_best
  from public.profiles p
  where p.id = v_user_id
  for update;

  if v_last_study is distinct from v_today then
    if v_last_study = v_today - 1 then
      v_streak := coalesce(v_streak, 0) + 1;
    else
      v_streak := 1;
    end if;

    v_best := greatest(coalesce(v_best, 0), v_streak);

    update public.profiles
    set
      last_study_date = v_today,
      streak_current = v_streak,
      streak_best = v_best
    where id = v_user_id;
  end if;

  -- Atualiza último estudo da matéria acompanhada (se existir vínculo).
  update public.user_subjects us
  set last_studied_at = timezone('utc', now())
  where us.user_id = v_user_id
    and us.subject_id = v_question.subject_id;

  -- Domínio do tópico: média móvel simples das tentativas do usuário naquele tópico.
  if v_question.topic_id is not null then
    insert into public.user_topic_progress (user_id, topic_id, mastery_percent)
    values (
      v_user_id,
      v_question.topic_id,
      case when v_is_correct then 100 else 0 end
    )
    on conflict (user_id, topic_id) do update
      set
        mastery_percent = least(
          100,
          greatest(
            0,
            round(
              (
                coalesce(public.user_topic_progress.mastery_percent, 0) * 0.7
                + (case when v_is_correct then 100 else 0 end) * 0.3
              )::numeric,
              2
            )
          )
        ),
        updated_at = timezone('utc', now());
  end if;

  return jsonb_build_object(
    'attemptId', v_attempt.id,
    'questionId', v_attempt.question_id,
    'selectedOptionId', v_attempt.selected_option_id,
    'correctOptionId', v_correct_option_id,
    'isCorrect', v_is_correct,
    'explanation', v_question.explanation,
    'answeredAt', v_attempt.answered_at,
    'session', case
      when v_session.id is null then null
      else jsonb_build_object(
        'id', v_session.id,
        'correctCount', v_session.correct_count,
        'wrongCount', v_session.wrong_count,
        'skippedCount', v_session.skipped_count,
        'totalQuestions', v_session.total_questions,
        'finishedAt', v_session.finished_at
      )
    end
  );
end;
$$;

comment on function public.submit_question_attempt(uuid, uuid, uuid, integer) is
  'Registra resposta, atualiza sessão/práticas, stats do dia, streak e domínio do tópico.';

revoke all on function public.submit_question_attempt(uuid, uuid, uuid, integer) from public;
grant execute on function public.submit_question_attempt(uuid, uuid, uuid, integer) to authenticated;

-- -----------------------------------------------------------------------------
-- finish_practice_session: encerra o bloco e normaliza total_questions.
-- -----------------------------------------------------------------------------

create or replace function public.finish_practice_session(
  p_practice_session_id uuid
)
returns public.practice_sessions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_row public.practice_sessions;
begin
  if v_user_id is null then
    raise exception 'Usuário não autenticado.';
  end if;

  if p_practice_session_id is null then
    raise exception 'Informe a sessão de prática.';
  end if;

  update public.practice_sessions ps
  set
    finished_at = coalesce(ps.finished_at, timezone('utc', now())),
    total_questions = greatest(
      ps.total_questions,
      ps.correct_count + ps.wrong_count + ps.skipped_count
    )
  where ps.id = p_practice_session_id
    and ps.user_id = v_user_id
  returning * into v_row;

  if not found then
    raise exception 'Sessão de prática não encontrada.';
  end if;

  return v_row;
end;
$$;

comment on function public.finish_practice_session(uuid) is
  'Finaliza a sessão de prática do usuário autenticado.';

revoke all on function public.finish_practice_session(uuid) from public;
grant execute on function public.finish_practice_session(uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- Seed: bancas + questões iniciais alinhadas ao catálogo de matérias.
-- -----------------------------------------------------------------------------

insert into public.exam_boards (name, acronym)
values
  ('Centro Brasileiro de Pesquisa em Avaliação e Seleção e de Promoção de Eventos', 'CESPE'),
  ('Fundação Carlos Chagas', 'FCC'),
  ('Fundação Getulio Vargas', 'FGV')
on conflict (acronym) do nothing;

-- Questões (idempotente por enunciado + matéria).
with seed as (
  select * from (
    values
      (
        'direito-constitucional',
        'controle-de-constitucionalidade',
        'CESPE',
        2023,
        'medium'::public.difficulty_level,
        'Sobre o controle de constitucionalidade no ordenamento jurídico brasileiro, assinale a alternativa correta a respeito da competência e dos efeitos das decisões.',
        'O STF atua como guardião da Constituição no controle concentrado, com decisões de efeito erga omnes e vinculante nas ações típicas (ADI, ADC, ADPF).',
        'CESPE • 2023',
        'A',
        'O controle concentrado é exercido por qualquer juiz ou tribunal.',
        'B',
        'O STF é o guardião da Constituição no controle concentrado.',
        'C',
        'A ADI pode ser proposta por qualquer cidadão isoladamente.',
        'D',
        'O efeito da decisão em ADI é sempre inter partes.',
        'B'
      ),
      (
        'direito-constitucional',
        'principios-fundamentais',
        'CESPE',
        2022,
        'easy'::public.difficulty_level,
        'Nos termos da Constituição Federal, constituem objetivos fundamentais da República Federativa do Brasil, EXCETO:',
        'Os objetivos fundamentais estão no art. 3º da CF/88. A soberania é fundamento (art. 1º), não objetivo fundamental.',
        'CESPE • 2022',
        'A',
        'Construir uma sociedade livre, justa e solidária.',
        'B',
        'Garantir o desenvolvimento nacional.',
        'C',
        'Soberania.',
        'D',
        'Erradicar a pobreza e a marginalização.',
        'C'
      ),
      (
        'direito-administrativo',
        'atos-administrativos',
        'FCC',
        2021,
        'medium'::public.difficulty_level,
        'Quanto aos atributos dos atos administrativos, é correto afirmar:',
        'A autoexecutoriedade permite à Administração executar certos atos sem precisar de autorização judicial prévia, nas hipóteses previstas em lei.',
        'FCC • 2021',
        'A',
        'A imperatividade impede que o ato produza efeitos sem a concordância do administrado.',
        'B',
        'A autoexecutoriedade autoriza, em regra, execução forçada sem intervenção judicial.',
        'C',
        'A tipicidade é atributo exclusivo dos atos vinculados.',
        'D',
        'A presunção de legitimidade só ocorre após o trânsito em julgado.',
        'B'
      ),
      (
        'direito-administrativo',
        'licitacoes',
        'FGV',
        2024,
        'hard'::public.difficulty_level,
        'À luz da Lei nº 14.133/2021 (nova Lei de Licitações), assinale a alternativa correta:',
        'A Lei 14.133/2021 prevê, entre outros, o diálogo competitivo como modalidade licitatória, além de pregão, concorrência, concurso e leilão.',
        'FGV • 2024',
        'A',
        'O convite permanece como modalidade ordinária de licitação.',
        'B',
        'O diálogo competitivo é modalidade prevista na nova lei.',
        'C',
        'A tomada de preços foi mantida como modalidade típica.',
        'D',
        'O pregão eletrônico foi extinto pela nova lei.',
        'B'
      ),
      (
        'portugues',
        'interpretacao-de-texto',
        'CESPE',
        2023,
        'easy'::public.difficulty_level,
        'Em interpretação de textos oficiais e jornalísticos, a ideia central do parágrafo costuma estar:',
        'Em textos dissertativos, o tópico frasal (ideia principal) geralmente aparece no início do parágrafo, podendo haver variações.',
        'CESPE • 2023',
        'A',
        'Sempre no último período, por obrigação normativa.',
        'B',
        'Preferencialmente no início, no tópico frasal.',
        'C',
        'Apenas nas notas de rodapé.',
        'D',
        'Exclusivamente no título da matéria.',
        'B'
      ),
      (
        'portugues',
        'gramatica',
        'FCC',
        2022,
        'medium'::public.difficulty_level,
        'Assinale a alternativa em que a concordância verbal está correta:',
        'Com sujeito composto anteposto, o verbo vai ao plural. “Eu e ela vamos” é a forma adequada.',
        'FCC • 2022',
        'A',
        'Eu e ela vou ao curso amanhã.',
        'B',
        'Eu e ela vamos ao curso amanhã.',
        'C',
        'Fazem dois anos que ele saiu.',
        'D',
        'Houveram muitos problemas na prova.',
        'B'
      ),
      (
        'raciocinio-logico',
        'proposicoes',
        'CESPE',
        2021,
        'medium'::public.difficulty_level,
        'A negação da proposição “Todo concursando estuda diariamente” é:',
        'A negação de “Todo S é P” é “Algum S não é P” (existe ao menos um que não estuda diariamente).',
        'CESPE • 2021',
        'A',
        'Nenhum concursando estuda diariamente.',
        'B',
        'Algum concursando não estuda diariamente.',
        'C',
        'Todo concursando não estuda diariamente.',
        'D',
        'Algum concursando estuda diariamente.',
        'B'
      ),
      (
        'matematica',
        'porcentagem',
        'FGV',
        2023,
        'easy'::public.difficulty_level,
        'Um servidor recebe R$ 4.000,00 e obtém um aumento de 15%. O novo salário será:',
        '15% de 4.000 = 600; novo salário = 4.000 + 600 = 4.600.',
        'FGV • 2023',
        'A',
        'R$ 4.400,00',
        'B',
        'R$ 4.500,00',
        'C',
        'R$ 4.600,00',
        'D',
        'R$ 4.800,00',
        'C'
      ),
      (
        'atualidades',
        'conjuntura-nacional',
        'CESPE',
        2024,
        'medium'::public.difficulty_level,
        'No contexto da organização político-administrativa brasileira, a União, os Estados, o Distrito Federal e os Municípios são:',
        'São entes federativos autônomos (art. 18 da CF/88), cada qual com competências próprias.',
        'CESPE • 2024',
        'A',
        'Hierarquicamente subordinados ao Poder Executivo federal.',
        'B',
        'Entes federativos autônomos.',
        'C',
        'Órgãos da administração direta federal.',
        'D',
        'Pessoas jurídicas de direito privado.',
        'B'
      ),
      (
        'raciocinio-logico',
        'diagramas-logicos',
        'FCC',
        2020,
        'hard'::public.difficulty_level,
        'Se todo A é B e algum C é A, então é necessariamente verdadeiro que:',
        'Se algum C é A e todo A é B, então algum C é B (transitividade parcial via interseção).',
        'FCC • 2020',
        'A',
        'Todo C é B.',
        'B',
        'Algum C é B.',
        'C',
        'Nenhum C é B.',
        'D',
        'Todo B é C.',
        'B'
      )
  ) as t(
    subject_slug,
    topic_slug,
    board_acronym,
    year,
    difficulty,
    stem,
    explanation,
    source_label,
    opt_a_letter,
    opt_a_body,
    opt_b_letter,
    opt_b_body,
    opt_c_letter,
    opt_c_body,
    opt_d_letter,
    opt_d_body,
    correct_letter
  )
),
inserted_questions as (
  insert into public.questions (
    subject_id,
    topic_id,
    exam_board_id,
    year,
    kind,
    difficulty,
    stem,
    explanation,
    source_label,
    is_active
  )
  select
    s.id,
    tp.id,
    eb.id,
    seed.year,
    'multiple_choice'::public.question_kind,
    seed.difficulty,
    seed.stem,
    seed.explanation,
    seed.source_label,
    true
  from seed
  join public.subjects s on s.slug = seed.subject_slug
  left join public.topics tp
    on tp.subject_id = s.id
   and tp.slug = seed.topic_slug
  join public.exam_boards eb on eb.acronym = seed.board_acronym
  where not exists (
    select 1
    from public.questions q
    where q.stem = seed.stem
      and q.subject_id = s.id
  )
  returning id, stem
)
insert into public.question_options (question_id, letter, body, is_correct, sort_order)
select
  q.id,
  opt.letter,
  opt.body,
  opt.letter = seed.correct_letter,
  opt.sort_order
from inserted_questions q
join seed on seed.stem = q.stem
cross join lateral (
  values
    (seed.opt_a_letter, seed.opt_a_body, 1),
    (seed.opt_b_letter, seed.opt_b_body, 2),
    (seed.opt_c_letter, seed.opt_c_body, 3),
    (seed.opt_d_letter, seed.opt_d_body, 4)
) as opt(letter, body, sort_order);
