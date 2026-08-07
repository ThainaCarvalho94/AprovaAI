-- =============================================================================
-- MÃ³dulo ConteÃºdo Oficial
-- Teoria, exemplos, dicas, pegadinhas, leis, jurisprudÃªncia, vÃ­deos, mapas e
-- resumos por official_subtopic. Preparado para CMS (draft/published/archived)
-- e versionamento. Sem progresso de usuÃ¡rio nestas tabelas.
-- =============================================================================

do $$
begin
  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'official_content_status' and n.nspname = 'public'
  ) then
    create type public.official_content_status as enum (
      'draft',
      'published',
      'archived'
    );
  end if;
end $$;

comment on type public.official_content_status is
  'Ciclo de vida do conteÃºdo oficial no CMS: rascunho, publicado, arquivado.';

-- -----------------------------------------------------------------------------
-- Tabelas
-- -----------------------------------------------------------------------------

create table if not exists public.official_theories (
  id uuid primary key default gen_random_uuid(),
  official_subtopic_id uuid not null
    references public.official_subtopics (id) on delete cascade,
  title text not null,
  markdown_content text not null,
  estimated_reading_minutes integer
    check (estimated_reading_minutes is null or estimated_reading_minutes > 0),
  difficulty public.difficulty_level not null default 'medium',
  version integer not null default 1 check (version > 0),
  status public.official_content_status not null default 'draft',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint official_theories_subtopic_version_uq
    unique (official_subtopic_id, version)
);

comment on table public.official_theories is
  'Teoria oficial do subassunto (Markdown). Fonte principal de estudo; base para IA futura.';

drop trigger if exists official_theories_set_updated_at on public.official_theories;
create trigger official_theories_set_updated_at
before update on public.official_theories
for each row execute function public.set_updated_at();

create index if not exists official_theories_subtopic_status_idx
  on public.official_theories (official_subtopic_id, status, version desc);

create table if not exists public.official_examples (
  id uuid primary key default gen_random_uuid(),
  official_subtopic_id uuid not null
    references public.official_subtopics (id) on delete cascade,
  title text not null,
  markdown_content text not null,
  sort_order integer not null default 0,
  version integer not null default 1 check (version > 0),
  status public.official_content_status not null default 'draft',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.official_examples is
  'Exemplos oficiais do subassunto.';

drop trigger if exists official_examples_set_updated_at on public.official_examples;
create trigger official_examples_set_updated_at
before update on public.official_examples
for each row execute function public.set_updated_at();

create index if not exists official_examples_subtopic_status_idx
  on public.official_examples (official_subtopic_id, status, sort_order);

create table if not exists public.official_tips (
  id uuid primary key default gen_random_uuid(),
  official_subtopic_id uuid not null
    references public.official_subtopics (id) on delete cascade,
  title text not null,
  markdown_content text not null,
  sort_order integer not null default 0,
  version integer not null default 1 check (version > 0),
  status public.official_content_status not null default 'draft',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.official_tips is
  'Dicas oficiais de estudo / prova do subassunto.';

drop trigger if exists official_tips_set_updated_at on public.official_tips;
create trigger official_tips_set_updated_at
before update on public.official_tips
for each row execute function public.set_updated_at();

create index if not exists official_tips_subtopic_status_idx
  on public.official_tips (official_subtopic_id, status, sort_order);

create table if not exists public.official_common_mistakes (
  id uuid primary key default gen_random_uuid(),
  official_subtopic_id uuid not null
    references public.official_subtopics (id) on delete cascade,
  title text not null,
  markdown_content text not null,
  sort_order integer not null default 0,
  version integer not null default 1 check (version > 0),
  status public.official_content_status not null default 'draft',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.official_common_mistakes is
  'Pegadinhas e erros comuns cobrados em concurso.';

drop trigger if exists official_common_mistakes_set_updated_at
  on public.official_common_mistakes;
create trigger official_common_mistakes_set_updated_at
before update on public.official_common_mistakes
for each row execute function public.set_updated_at();

create index if not exists official_common_mistakes_subtopic_status_idx
  on public.official_common_mistakes (official_subtopic_id, status, sort_order);

create table if not exists public.official_law_references (
  id uuid primary key default gen_random_uuid(),
  official_subtopic_id uuid not null
    references public.official_subtopics (id) on delete cascade,
  law_name text not null,
  article text,
  markdown_content text not null,
  url text,
  sort_order integer not null default 0,
  version integer not null default 1 check (version > 0),
  status public.official_content_status not null default 'draft',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.official_law_references is
  'ReferÃªncias legais oficiais (lei + artigo + texto Markdown).';

drop trigger if exists official_law_references_set_updated_at
  on public.official_law_references;
create trigger official_law_references_set_updated_at
before update on public.official_law_references
for each row execute function public.set_updated_at();

create index if not exists official_law_references_subtopic_status_idx
  on public.official_law_references (official_subtopic_id, status, sort_order);

create table if not exists public.official_jurisprudence (
  id uuid primary key default gen_random_uuid(),
  official_subtopic_id uuid not null
    references public.official_subtopics (id) on delete cascade,
  court text not null,
  summary text not null,
  process_number text,
  url text,
  sort_order integer not null default 0,
  version integer not null default 1 check (version > 0),
  status public.official_content_status not null default 'draft',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.official_jurisprudence is
  'JurisprudÃªncia oficial vinculada ao subassunto.';

drop trigger if exists official_jurisprudence_set_updated_at
  on public.official_jurisprudence;
create trigger official_jurisprudence_set_updated_at
before update on public.official_jurisprudence
for each row execute function public.set_updated_at();

create index if not exists official_jurisprudence_subtopic_status_idx
  on public.official_jurisprudence (official_subtopic_id, status, sort_order);

create table if not exists public.official_videos (
  id uuid primary key default gen_random_uuid(),
  official_subtopic_id uuid not null
    references public.official_subtopics (id) on delete cascade,
  title text not null,
  provider text not null default 'other',
  url text not null,
  duration_minutes integer
    check (duration_minutes is null or duration_minutes > 0),
  sort_order integer not null default 0,
  version integer not null default 1 check (version > 0),
  status public.official_content_status not null default 'draft',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.official_videos is
  'VÃ­deos oficiais de apoio ao subassunto.';

drop trigger if exists official_videos_set_updated_at on public.official_videos;
create trigger official_videos_set_updated_at
before update on public.official_videos
for each row execute function public.set_updated_at();

create index if not exists official_videos_subtopic_status_idx
  on public.official_videos (official_subtopic_id, status, sort_order);

create table if not exists public.official_mindmaps (
  id uuid primary key default gen_random_uuid(),
  official_subtopic_id uuid not null
    references public.official_subtopics (id) on delete cascade,
  title text not null,
  image_url text not null,
  sort_order integer not null default 0,
  version integer not null default 1 check (version > 0),
  status public.official_content_status not null default 'draft',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.official_mindmaps is
  'Mapas mentais oficiais (URL da imagem).';

drop trigger if exists official_mindmaps_set_updated_at on public.official_mindmaps;
create trigger official_mindmaps_set_updated_at
before update on public.official_mindmaps
for each row execute function public.set_updated_at();

create index if not exists official_mindmaps_subtopic_status_idx
  on public.official_mindmaps (official_subtopic_id, status, sort_order);

create table if not exists public.official_summaries (
  id uuid primary key default gen_random_uuid(),
  official_subtopic_id uuid not null
    references public.official_subtopics (id) on delete cascade,
  markdown_content text not null,
  version integer not null default 1 check (version > 0),
  status public.official_content_status not null default 'draft',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint official_summaries_subtopic_version_uq
    unique (official_subtopic_id, version)
);

comment on table public.official_summaries is
  'Resumo oficial em Markdown do subassunto.';

drop trigger if exists official_summaries_set_updated_at on public.official_summaries;
create trigger official_summaries_set_updated_at
before update on public.official_summaries
for each row execute function public.set_updated_at();

create index if not exists official_summaries_subtopic_status_idx
  on public.official_summaries (official_subtopic_id, status, version desc);

-- -----------------------------------------------------------------------------
-- Helper: resolve subtopic por slug (para CMS/seeds)
-- -----------------------------------------------------------------------------

create or replace function public.resolve_official_subtopic_id(p_slug text)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select s.id
  from public.official_subtopics s
  where s.slug = nullif(trim(p_slug), '')
    and s.is_active
  limit 1;
$$;

comment on function public.resolve_official_subtopic_id(text) is
  'Retorna o id do subassunto oficial ativo pelo slug.';

-- Upsert idempotente de pacote de conteudo publicado (uso em seeds / CMS batch).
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
      insert into public.official_mindmaps (
        official_subtopic_id, title, image_url, sort_order, version, status
      ) values (
        v_subtopic_id,
        coalesce(nullif(trim(v_item->>'title'), ''), 'Mapa mental'),
        coalesce(v_item->>'image_url', ''),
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

-- -----------------------------------------------------------------------------
-- RLS - leitura publicada para autenticados; escrita admin; rascunhos admin
-- -----------------------------------------------------------------------------

alter table public.official_theories enable row level security;
alter table public.official_examples enable row level security;
alter table public.official_tips enable row level security;
alter table public.official_common_mistakes enable row level security;
alter table public.official_law_references enable row level security;
alter table public.official_jurisprudence enable row level security;
alter table public.official_videos enable row level security;
alter table public.official_mindmaps enable row level security;
alter table public.official_summaries enable row level security;

-- theories
drop policy if exists "official_theories_select_authenticated" on public.official_theories;
create policy "official_theories_select_authenticated"
  on public.official_theories for select to authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "official_theories_write_admin" on public.official_theories;
create policy "official_theories_write_admin"
  on public.official_theories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- examples
drop policy if exists "official_examples_select_authenticated" on public.official_examples;
create policy "official_examples_select_authenticated"
  on public.official_examples for select to authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "official_examples_write_admin" on public.official_examples;
create policy "official_examples_write_admin"
  on public.official_examples for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- tips
drop policy if exists "official_tips_select_authenticated" on public.official_tips;
create policy "official_tips_select_authenticated"
  on public.official_tips for select to authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "official_tips_write_admin" on public.official_tips;
create policy "official_tips_write_admin"
  on public.official_tips for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- common mistakes
drop policy if exists "official_common_mistakes_select_authenticated"
  on public.official_common_mistakes;
create policy "official_common_mistakes_select_authenticated"
  on public.official_common_mistakes for select to authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "official_common_mistakes_write_admin"
  on public.official_common_mistakes;
create policy "official_common_mistakes_write_admin"
  on public.official_common_mistakes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- law references
drop policy if exists "official_law_references_select_authenticated"
  on public.official_law_references;
create policy "official_law_references_select_authenticated"
  on public.official_law_references for select to authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "official_law_references_write_admin"
  on public.official_law_references;
create policy "official_law_references_write_admin"
  on public.official_law_references for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- jurisprudence
drop policy if exists "official_jurisprudence_select_authenticated"
  on public.official_jurisprudence;
create policy "official_jurisprudence_select_authenticated"
  on public.official_jurisprudence for select to authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "official_jurisprudence_write_admin"
  on public.official_jurisprudence;
create policy "official_jurisprudence_write_admin"
  on public.official_jurisprudence for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- videos
drop policy if exists "official_videos_select_authenticated" on public.official_videos;
create policy "official_videos_select_authenticated"
  on public.official_videos for select to authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "official_videos_write_admin" on public.official_videos;
create policy "official_videos_write_admin"
  on public.official_videos for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- mindmaps
drop policy if exists "official_mindmaps_select_authenticated" on public.official_mindmaps;
create policy "official_mindmaps_select_authenticated"
  on public.official_mindmaps for select to authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "official_mindmaps_write_admin" on public.official_mindmaps;
create policy "official_mindmaps_write_admin"
  on public.official_mindmaps for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- summaries
drop policy if exists "official_summaries_select_authenticated" on public.official_summaries;
create policy "official_summaries_select_authenticated"
  on public.official_summaries for select to authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "official_summaries_write_admin" on public.official_summaries;
create policy "official_summaries_write_admin"
  on public.official_summaries for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

revoke all on function public.resolve_official_subtopic_id(text) from public;
revoke all on function public.seed_official_subtopic_content(text, jsonb) from public;

grant execute on function public.resolve_official_subtopic_id(text) to authenticated;
grant execute on function public.seed_official_subtopic_content(text, jsonb) to service_role;
