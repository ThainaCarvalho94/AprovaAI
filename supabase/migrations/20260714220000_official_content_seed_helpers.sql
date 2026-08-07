-- =============================================================================
-- Helpers do Catálogo Oficial de Conteúdo
-- Instalados via migration; conteúdo em supabase/seeds/seed_*.sql (+ seed_all.sql).
-- Idempotente. Upsert Área → Matéria → Assunto → Subassunto.
-- =============================================================================

create or replace function public.ensure_official_area(
  p_slug text,
  p_name text,
  p_sort_order integer default 0,
  p_icon_key text default 'folder',
  p_description text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  insert into public.official_areas (slug, name, sort_order, icon_key, description)
  values (p_slug, p_name, p_sort_order, p_icon_key, p_description)
  on conflict (slug) do update
    set
      name = excluded.name,
      sort_order = excluded.sort_order,
      icon_key = coalesce(excluded.icon_key, official_areas.icon_key),
      description = coalesce(excluded.description, official_areas.description),
      is_active = true
  returning id into v_id;

  return v_id;
end;
$$;

comment on function public.ensure_official_area(text, text, integer, text, text) is
  'Garante área oficial (upsert por slug) e retorna o id.';

create or replace function public.ensure_official_subject(
  p_slug text,
  p_name text,
  p_area_slug text,
  p_area_name text,
  p_icon_key text default 'book-text',
  p_sort_order integer default 0,
  p_description text default null,
  p_area_sort integer default 10,
  p_area_icon text default 'book-open'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_area_id uuid;
  v_id uuid;
  v_catalog_id uuid;
begin
  v_area_id := public.ensure_official_area(
    p_area_slug, p_area_name, p_area_sort, p_area_icon
  );

  select s.id into v_catalog_id
  from public.subjects s
  where s.slug = p_slug
  limit 1;

  insert into public.official_subjects (
    slug, name, area, official_area_id, icon_key, description,
    sort_order, catalog_subject_id, is_active, metadata
  )
  values (
    p_slug,
    p_name,
    p_area_name,
    v_area_id,
    p_icon_key,
    p_description,
    p_sort_order,
    v_catalog_id,
    true,
    jsonb_build_object(
      'bancas', jsonb_build_array(
        'CESGRANRIO', 'CEBRASPE', 'FGV', 'FCC',
        'VUNESP', 'AOCP', 'IBFC', 'CONSULPLAN'
      ),
      'catalog', 'official-content'
    )
  )
  on conflict (slug) do update
    set
      name = excluded.name,
      area = excluded.area,
      official_area_id = excluded.official_area_id,
      icon_key = coalesce(excluded.icon_key, official_subjects.icon_key),
      description = coalesce(excluded.description, official_subjects.description),
      sort_order = excluded.sort_order,
      catalog_subject_id = coalesce(
        excluded.catalog_subject_id,
        official_subjects.catalog_subject_id
      ),
      is_active = true,
      metadata = official_subjects.metadata || excluded.metadata
  returning id into v_id;

  return v_id;
end;
$$;

comment on function public.ensure_official_subject(text, text, text, text, text, integer, text, integer, text) is
  'Garante matéria oficial na Base Oficial (upsert por slug) e retorna o id.';

-- p_tree: [
--   {
--     "slug": "...", "name": "...", "sort_order": 10,
--     "description": null,
--     "subtopics": [
--       {"slug":"...","name":"...","sort_order":1,"difficulty":"medium","estimated_minutes":40}
--     ]
--   }
-- ]
create or replace function public.seed_official_subject_tree(
  p_subject_slug text,
  p_tree jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_subject_id uuid;
  v_topic jsonb;
  v_sub jsonb;
  v_topic_id uuid;
  v_diff public.difficulty_level;
begin
  select id into v_subject_id
  from public.official_subjects
  where slug = p_subject_slug;

  if v_subject_id is null then
    raise exception 'Matéria oficial "%" não encontrada. Chame ensure_official_subject antes.', p_subject_slug;
  end if;

  for v_topic in
    select value from jsonb_array_elements(coalesce(p_tree, '[]'::jsonb))
  loop
    insert into public.official_topics (
      official_subject_id, slug, name, description, sort_order, is_active, metadata
    )
    values (
      v_subject_id,
      v_topic->>'slug',
      v_topic->>'name',
      nullif(v_topic->>'description', ''),
      coalesce((v_topic->>'sort_order')::integer, 0),
      true,
      coalesce(v_topic->'metadata', '{}'::jsonb)
    )
    on conflict (official_subject_id, slug) do update
      set
        name = excluded.name,
        description = coalesce(excluded.description, official_topics.description),
        sort_order = excluded.sort_order,
        is_active = true,
        metadata = official_topics.metadata || excluded.metadata
    returning id into v_topic_id;

    for v_sub in
      select value
      from jsonb_array_elements(coalesce(v_topic->'subtopics', '[]'::jsonb))
    loop
      v_diff := coalesce(
        nullif(v_sub->>'difficulty', '')::public.difficulty_level,
        'medium'::public.difficulty_level
      );

      insert into public.official_subtopics (
        official_topic_id, slug, name, description, sort_order,
        difficulty, estimated_minutes, is_active, metadata
      )
      values (
        v_topic_id,
        v_sub->>'slug',
        v_sub->>'name',
        nullif(v_sub->>'description', ''),
        coalesce((v_sub->>'sort_order')::integer, 0),
        v_diff,
        nullif(v_sub->>'estimated_minutes', '')::integer,
        true,
        coalesce(v_sub->'metadata', '{}'::jsonb)
      )
      on conflict (official_topic_id, slug) do update
        set
          name = excluded.name,
          description = coalesce(excluded.description, official_subtopics.description),
          sort_order = excluded.sort_order,
          difficulty = excluded.difficulty,
          estimated_minutes = coalesce(
            excluded.estimated_minutes,
            official_subtopics.estimated_minutes
          ),
          is_active = true,
          metadata = official_subtopics.metadata || excluded.metadata;
    end loop;
  end loop;
end;
$$;

comment on function public.seed_official_subject_tree(text, jsonb) is
  'Insere/atualiza árvore Assunto → Subassunto de uma matéria oficial (idempotente).';

revoke all on function public.ensure_official_area(text, text, integer, text, text) from public;
revoke all on function public.ensure_official_subject(text, text, text, text, text, integer, text, integer, text) from public;
revoke all on function public.seed_official_subject_tree(text, jsonb) from public;

grant execute on function public.ensure_official_area(text, text, integer, text, text) to service_role;
grant execute on function public.ensure_official_subject(text, text, text, text, text, integer, text, integer, text) to service_role;
grant execute on function public.seed_official_subject_tree(text, jsonb) to service_role;
