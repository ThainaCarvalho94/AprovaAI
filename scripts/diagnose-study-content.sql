-- =============================================================================
-- Diagnóstico: Sessão de Estudos × Conteúdo Oficial
-- Cole no Supabase → SQL Editor → Run
-- Não precisa informar user_contest_id: descobre o(s) concurso(s) ativo(s).
-- =============================================================================

-- 1) Concursos ativos
select
  uc.id as user_contest_id,
  uc.name as contest_name,
  uc.is_active,
  uc.user_id,
  uc.updated_at
from public.user_contests uc
where uc.is_active = true
order by uc.updated_at desc;

-- 2) Resumo do concurso ativo: vínculo Base Oficial + conteúdo publicado
with active as (
  select id
  from public.user_contests
  where is_active = true
  order by updated_at desc
  limit 1
),
subs as (
  select
    cs.id as contest_subtopic_id,
    cs.name as subtopic_name,
    cs.official_subtopic_id,
    ct.name as topic_name,
    csub.name as matter_name
  from public.contest_subtopics cs
  join public.contest_topics ct on ct.id = cs.contest_topic_id
  join public.contest_subjects csub on csub.id = ct.contest_subject_id
  join active a on a.id = csub.user_contest_id
)
select
  (select id from active) as user_contest_id,
  count(*) as subtopics_total,
  count(*) filter (where official_subtopic_id is not null) as linked_to_official,
  count(*) filter (where official_subtopic_id is null) as missing_official_link,
  count(*) filter (
    where official_subtopic_id is not null
      and exists (
        select 1
        from public.official_theories t
        where t.official_subtopic_id = subs.official_subtopic_id
          and t.status = 'published'
      )
  ) as with_published_theory
from subs;

-- 3) Top 30 subassuntos do concurso ativo (o que a Sessão precisa)
with active as (
  select id
  from public.user_contests
  where is_active = true
  order by updated_at desc
  limit 1
)
select
  csub.name as matter,
  ct.name as topic,
  cs.name as subtopic,
  cs.id as contest_subtopic_id,
  cs.official_subtopic_id,
  case
    when cs.official_subtopic_id is null then 'SEM VÍNCULO'
    when exists (
      select 1 from public.official_theories t
      where t.official_subtopic_id = cs.official_subtopic_id
        and t.status = 'published'
    ) then 'OK — tem teoria publicada'
    else 'VINCULADO — sem teoria published'
  end as study_session_status,
  (
    select count(*) from public.learning_objectives lo
    where lo.official_subtopic_id = cs.official_subtopic_id and lo.is_active
  ) as objectives,
  (
    select count(*) from public.official_examples e
    where e.official_subtopic_id = cs.official_subtopic_id and e.status = 'published'
  ) as examples,
  (
    select count(*) from public.official_tips tip
    where tip.official_subtopic_id = cs.official_subtopic_id and tip.status = 'published'
  ) as tips,
  (
    select count(*) from public.official_common_mistakes m
    where m.official_subtopic_id = cs.official_subtopic_id and m.status = 'published'
  ) as mistakes,
  (
    select count(*) from public.official_summaries s
    where s.official_subtopic_id = cs.official_subtopic_id and s.status = 'published'
  ) as summaries,
  (
    select count(*) from public.official_law_references lr
    where lr.official_subtopic_id = cs.official_subtopic_id and lr.status = 'published'
  ) as laws,
  (
    select count(*) from public.official_jurisprudence j
    where j.official_subtopic_id = cs.official_subtopic_id and j.status = 'published'
  ) as jurisprudence,
  (
    select count(*) from public.official_mindmaps mm
    where mm.official_subtopic_id = cs.official_subtopic_id and mm.status = 'published'
  ) as mindmaps,
  (
    select count(*) from public.official_videos v
    where v.official_subtopic_id = cs.official_subtopic_id and v.status = 'published'
  ) as videos
from public.contest_subtopics cs
join public.contest_topics ct on ct.id = cs.contest_topic_id
join public.contest_subjects csub on csub.id = ct.contest_subject_id
join active a on a.id = csub.user_contest_id
order by
  case
    when cs.official_subtopic_id is null then 2
    when exists (
      select 1 from public.official_theories t
      where t.official_subtopic_id = cs.official_subtopic_id
        and t.status = 'published'
    ) then 0
    else 1
  end,
  csub.name,
  ct.name,
  cs.name
limit 30;

-- 4) Conteúdo oficial publicado no projeto (independente do concurso)
select
  'theories' as kind,
  count(*) filter (where status = 'published') as published,
  count(*) filter (where status = 'draft') as draft
from public.official_theories
union all
select 'examples',
  count(*) filter (where status = 'published'),
  count(*) filter (where status = 'draft')
from public.official_examples
union all
select 'tips',
  count(*) filter (where status = 'published'),
  count(*) filter (where status = 'draft')
from public.official_tips
union all
select 'mistakes',
  count(*) filter (where status = 'published'),
  count(*) filter (where status = 'draft')
from public.official_common_mistakes
union all
select 'summaries',
  count(*) filter (where status = 'published'),
  count(*) filter (where status = 'draft')
from public.official_summaries
union all
select 'laws',
  count(*) filter (where status = 'published'),
  count(*) filter (where status = 'draft')
from public.official_law_references
union all
select 'jurisprudence',
  count(*) filter (where status = 'published'),
  count(*) filter (where status = 'draft')
from public.official_jurisprudence
union all
select 'videos',
  count(*) filter (where status = 'published'),
  count(*) filter (where status = 'draft')
from public.official_videos
union all
select 'mindmaps',
  count(*) filter (where status = 'published'),
  count(*) filter (where status = 'draft')
from public.official_mindmaps;

-- =============================================================================
-- Se a query 2/3 mostrar SEM VÍNCULO ou 0 teorias:
-- 1) Garanta sync do concurso a partir da Base Oficial
-- 2) Rode os seeds de conteúdo (service_role / SQL Editor admin):
--    supabase/seeds/seed_constitucional_content.sql
--    supabase/seeds/seed_administrativo_content.sql
--    supabase/seeds/seed_portugues_content.sql
-- =============================================================================
