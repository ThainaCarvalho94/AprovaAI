-- =============================================================================
-- Mapas Mentais interativos: type, content, node_links, topic-level maps
-- Preserva image_url e linhas existentes (backfill type = image).
-- =============================================================================

alter table public.official_mindmaps
  add column if not exists type text not null default 'image';

alter table public.official_mindmaps
  drop constraint if exists official_mindmaps_type_check;

alter table public.official_mindmaps
  add constraint official_mindmaps_type_check
  check (type in ('mermaid', 'image', 'pdf', 'svg', 'ai_pending'));

alter table public.official_mindmaps
  add column if not exists content text;

alter table public.official_mindmaps
  add column if not exists node_links jsonb not null default '{}'::jsonb;

alter table public.official_mindmaps
  add column if not exists official_topic_id uuid
    references public.official_topics (id) on delete cascade;

alter table public.official_mindmaps
  alter column official_subtopic_id drop not null;

alter table public.official_mindmaps
  alter column image_url drop not null;

update public.official_mindmaps
set
  type = coalesce(nullif(trim(type), ''), 'image'),
  content = coalesce(content, image_url)
where content is null;

alter table public.official_mindmaps
  drop constraint if exists official_mindmaps_scope_check;

alter table public.official_mindmaps
  add constraint official_mindmaps_scope_check
  check (
    official_subtopic_id is not null
    or official_topic_id is not null
  );

alter table public.official_mindmaps
  drop constraint if exists official_mindmaps_payload_check;

alter table public.official_mindmaps
  add constraint official_mindmaps_payload_check
  check (
    (type = 'image' and image_url is not null)
    or (type in ('mermaid', 'svg', 'pdf') and content is not null)
    or (type = 'ai_pending')
  );

create index if not exists official_mindmaps_topic_status_idx
  on public.official_mindmaps (official_topic_id, status, sort_order)
  where official_topic_id is not null;

comment on table public.official_mindmaps is
  'Mapas mentais oficiais: mermaid | image | pdf | svg | ai_pending. Navegação por node_links.';

comment on column public.official_mindmaps.type is
  'Formato do mapa: mermaid (principal), image (fallback), pdf, svg, ai_pending.';

comment on column public.official_mindmaps.content is
  'Payload tipado: código Mermaid, markup SVG ou URL de PDF.';

comment on column public.official_mindmaps.node_links is
  'Mapa Mermaid nodeId → official_subtopic_id UUID.';

comment on column public.official_mindmaps.official_topic_id is
  'Quando preenchido, o mapa navega o Assunto (tópico oficial).';

-- -----------------------------------------------------------------------------
-- Seed helper: aceita type / content / node_links (restante idêntico)
-- -----------------------------------------------------------------------------

create or replace function public.seed_official_subtopic_content(
  p_subtopic_slug text,
  p_payload jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_subtopic_id uuid;
  v_item jsonb;
  v_sort integer;
  v_code text;
  v_obj_id uuid;
  v_map_type text;
  v_image_url text;
  v_content text;
begin
  v_subtopic_id := public.resolve_official_subtopic_id(p_subtopic_slug);
  if v_subtopic_id is null then
    raise exception 'Subassunto oficial nao encontrado: %', p_subtopic_slug;
  end if;

  if p_payload ? 'theory' and jsonb_typeof(p_payload->'theory') = 'object' then
    insert into public.official_theories (
      official_subtopic_id, title, markdown_content,
      estimated_reading_minutes, difficulty, version, status
    )
    values (
      v_subtopic_id,
      coalesce(nullif(trim(p_payload->'theory'->>'title'), ''), 'Teoria'),
      coalesce(p_payload->'theory'->>'markdown_content', ''),
      nullif(p_payload->'theory'->>'estimated_reading_minutes', '')::integer,
      coalesce(
        nullif(p_payload->'theory'->>'difficulty', '')::public.difficulty_level,
        'medium'
      ),
      coalesce(nullif(p_payload->'theory'->>'version', '')::integer, 1),
      'published'
    )
    on conflict (official_subtopic_id, version) do update
      set
        title = excluded.title,
        markdown_content = excluded.markdown_content,
        estimated_reading_minutes = excluded.estimated_reading_minutes,
        difficulty = excluded.difficulty,
        status = 'published',
        updated_at = timezone('utc', now());
  end if;

  if p_payload ? 'summary' and jsonb_typeof(p_payload->'summary') = 'object' then
    insert into public.official_summaries (
      official_subtopic_id, markdown_content, version, status
    )
    values (
      v_subtopic_id,
      coalesce(p_payload->'summary'->>'markdown_content', ''),
      coalesce(nullif(p_payload->'summary'->>'version', '')::integer, 1),
      'published'
    )
    on conflict (official_subtopic_id, version) do update
      set
        markdown_content = excluded.markdown_content,
        status = 'published',
        updated_at = timezone('utc', now());
  end if;

  if jsonb_typeof(p_payload->'examples') = 'array' then
    delete from public.official_examples
    where official_subtopic_id = v_subtopic_id and status = 'published';
    v_sort := 0;
    for v_item in select * from jsonb_array_elements(p_payload->'examples') loop
      v_sort := v_sort + 1;
      insert into public.official_examples (
        official_subtopic_id, title, markdown_content, sort_order, version, status
      ) values (
        v_subtopic_id,
        coalesce(nullif(trim(v_item->>'title'), ''), 'Exemplo'),
        coalesce(v_item->>'markdown_content', ''),
        coalesce(nullif(v_item->>'sort_order', '')::integer, v_sort),
        coalesce(nullif(v_item->>'version', '')::integer, 1),
        'published'
      );
    end loop;
  end if;

  if jsonb_typeof(p_payload->'tips') = 'array' then
    delete from public.official_tips
    where official_subtopic_id = v_subtopic_id and status = 'published';
    v_sort := 0;
    for v_item in select * from jsonb_array_elements(p_payload->'tips') loop
      v_sort := v_sort + 1;
      insert into public.official_tips (
        official_subtopic_id, title, markdown_content, sort_order, version, status
      ) values (
        v_subtopic_id,
        coalesce(nullif(trim(v_item->>'title'), ''), 'Dica'),
        coalesce(v_item->>'markdown_content', ''),
        coalesce(nullif(v_item->>'sort_order', '')::integer, v_sort),
        coalesce(nullif(v_item->>'version', '')::integer, 1),
        'published'
      );
    end loop;
  end if;

  if jsonb_typeof(p_payload->'mistakes') = 'array' then
    delete from public.official_common_mistakes
    where official_subtopic_id = v_subtopic_id and status = 'published';
    v_sort := 0;
    for v_item in select * from jsonb_array_elements(p_payload->'mistakes') loop
      v_sort := v_sort + 1;
      insert into public.official_common_mistakes (
        official_subtopic_id, title, markdown_content, sort_order, version, status
      ) values (
        v_subtopic_id,
        coalesce(nullif(trim(v_item->>'title'), ''), 'Pegadinha'),
        coalesce(v_item->>'markdown_content', ''),
        coalesce(nullif(v_item->>'sort_order', '')::integer, v_sort),
        coalesce(nullif(v_item->>'version', '')::integer, 1),
        'published'
      );
    end loop;
  end if;

  if jsonb_typeof(p_payload->'laws') = 'array' then
    delete from public.official_law_references
    where official_subtopic_id = v_subtopic_id and status = 'published';
    v_sort := 0;
    for v_item in select * from jsonb_array_elements(p_payload->'laws') loop
      v_sort := v_sort + 1;
      insert into public.official_law_references (
        official_subtopic_id, law_name, article, markdown_content, url,
        sort_order, version, status
      ) values (
        v_subtopic_id,
        coalesce(nullif(trim(v_item->>'law_name'), ''), 'Norma'),
        nullif(trim(v_item->>'article'), ''),
        coalesce(v_item->>'markdown_content', ''),
        nullif(trim(v_item->>'url'), ''),
        coalesce(nullif(v_item->>'sort_order', '')::integer, v_sort),
        coalesce(nullif(v_item->>'version', '')::integer, 1),
        'published'
      );
    end loop;
  end if;

  if jsonb_typeof(p_payload->'jurisprudence') = 'array' then
    delete from public.official_jurisprudence
    where official_subtopic_id = v_subtopic_id and status = 'published';
    v_sort := 0;
    for v_item in select * from jsonb_array_elements(p_payload->'jurisprudence') loop
      v_sort := v_sort + 1;
      insert into public.official_jurisprudence (
        official_subtopic_id, court, summary, process_number, url,
        sort_order, version, status
      ) values (
        v_subtopic_id,
        coalesce(nullif(trim(v_item->>'court'), ''), 'STF'),
        coalesce(v_item->>'summary', ''),
        nullif(trim(v_item->>'process_number'), ''),
        nullif(trim(v_item->>'url'), ''),
        coalesce(nullif(v_item->>'sort_order', '')::integer, v_sort),
        coalesce(nullif(v_item->>'version', '')::integer, 1),
        'published'
      );
    end loop;
  end if;

  if jsonb_typeof(p_payload->'videos') = 'array' then
    delete from public.official_videos
    where official_subtopic_id = v_subtopic_id and status = 'published';
    v_sort := 0;
    for v_item in select * from jsonb_array_elements(p_payload->'videos') loop
      v_sort := v_sort + 1;
      insert into public.official_videos (
        official_subtopic_id, title, provider, url, duration_minutes,
        sort_order, version, status
      ) values (
        v_subtopic_id,
        coalesce(nullif(trim(v_item->>'title'), ''), 'Video'),
        coalesce(nullif(trim(v_item->>'provider'), ''), 'other'),
        coalesce(v_item->>'url', ''),
        nullif(v_item->>'duration_minutes', '')::integer,
        coalesce(nullif(v_item->>'sort_order', '')::integer, v_sort),
        coalesce(nullif(v_item->>'version', '')::integer, 1),
        'published'
      );
    end loop;
  end if;

  if jsonb_typeof(p_payload->'mindmaps') = 'array' then
    delete from public.official_mindmaps
    where official_subtopic_id = v_subtopic_id and status = 'published';
    v_sort := 0;
    for v_item in select * from jsonb_array_elements(p_payload->'mindmaps') loop
      v_sort := v_sort + 1;
      v_map_type := coalesce(nullif(trim(v_item->>'type'), ''), 'image');
      v_image_url := nullif(trim(v_item->>'image_url'), '');
      v_content := coalesce(
        nullif(v_item->>'content', ''),
        case when v_map_type = 'image' then v_image_url else null end
      );
      insert into public.official_mindmaps (
        official_subtopic_id,
        official_topic_id,
        title,
        type,
        image_url,
        content,
        node_links,
        sort_order,
        version,
        status
      ) values (
        v_subtopic_id,
        null,
        coalesce(nullif(trim(v_item->>'title'), ''), 'Mapa mental'),
        v_map_type,
        v_image_url,
        v_content,
        coalesce(v_item->'node_links', '{}'::jsonb),
        coalesce(nullif(v_item->>'sort_order', '')::integer, v_sort),
        coalesce(nullif(v_item->>'version', '')::integer, 1),
        'published'
      );
    end loop;
  end if;

  if jsonb_typeof(p_payload->'objectives') = 'array' then
    v_sort := 0;
    for v_item in select * from jsonb_array_elements(p_payload->'objectives') loop
      v_sort := v_sort + 1;
      v_code := nullif(trim(v_item->>'code'), '');
      v_obj_id := null;

      if v_code is not null then
        select lo.id into v_obj_id
        from public.learning_objectives lo
        where lo.official_subtopic_id = v_subtopic_id
          and lo.code = v_code
        limit 1;
      end if;

      if v_obj_id is null then
        select lo.id into v_obj_id
        from public.learning_objectives lo
        where lo.official_subtopic_id = v_subtopic_id
          and lower(lo.title) = lower(coalesce(nullif(trim(v_item->>'title'), ''), 'Objetivo'))
        limit 1;
      end if;

      if v_obj_id is not null then
        update public.learning_objectives
        set
          code = coalesce(v_code, code),
          title = coalesce(nullif(trim(v_item->>'title'), ''), title),
          description = coalesce(nullif(trim(v_item->>'description'), ''), description),
          bloom_level = coalesce(nullif(v_item->>'bloom_level', '')::integer, bloom_level),
          sort_order = coalesce(nullif(v_item->>'sort_order', '')::integer, sort_order),
          is_active = true
        where id = v_obj_id;
      else
        insert into public.learning_objectives (
          official_subtopic_id, code, title, description, bloom_level, sort_order, is_active
        ) values (
          v_subtopic_id,
          v_code,
          coalesce(nullif(trim(v_item->>'title'), ''), 'Objetivo'),
          nullif(trim(v_item->>'description'), ''),
          nullif(v_item->>'bloom_level', '')::integer,
          coalesce(nullif(v_item->>'sort_order', '')::integer, v_sort),
          true
        );
      end if;
    end loop;
  end if;

  return v_subtopic_id;
end;
$$;
