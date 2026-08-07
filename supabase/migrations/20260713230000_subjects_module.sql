-- =============================================================================
-- Módulo de Matérias: seed do catálogo + RPCs para o usuário gerenciar
-- user_subjects (criar/editar) respeitando RLS do catálogo compartilhado.
-- =============================================================================

create or replace function public.slugify(value text)
returns text
language sql
immutable
as $$
  select nullif(
    trim(both '-' from regexp_replace(
      translate(
        lower(trim(coalesce(value, ''))),
        'áàâãäéèêëíìîïóòôõöúùûüçñÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ',
        'aaaaaeeeeiiiiooooouuuucnaaaaaeeeeiiiiooooouuuucn'
      ),
      '[^a-z0-9]+',
      '-',
      'g'
    )),
    ''
  );
$$;

comment on function public.slugify(text) is
  'Gera slug URL-safe a partir de texto (inclui normalização básica de acentos).';

-- Adiciona matéria aos estudos do usuário (find-or-create no catálogo).
create or replace function public.create_user_subject(
  p_name text,
  p_icon_key text default 'book-text',
  p_tint_key text default 'chart-1'
)
returns public.user_subjects
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_name text := nullif(trim(p_name), '');
  v_slug text;
  v_base_slug text;
  v_subject_id uuid;
  v_row public.user_subjects;
  v_suffix integer := 0;
begin
  if v_user_id is null then
    raise exception 'Usuário não autenticado.';
  end if;

  if v_name is null then
    raise exception 'Informe o nome da matéria.';
  end if;

  select s.id
  into v_subject_id
  from public.subjects s
  where lower(s.name) = lower(v_name)
  limit 1;

  if v_subject_id is null then
    v_base_slug := coalesce(public.slugify(v_name), 'materia');
    v_slug := v_base_slug;

    loop
      begin
        insert into public.subjects (name, slug, icon_key, tint_key)
        values (
          v_name,
          v_slug,
          coalesce(nullif(trim(p_icon_key), ''), 'book-text'),
          coalesce(nullif(trim(p_tint_key), ''), 'chart-1')
        )
        returning id into v_subject_id;
        exit;
      exception
        when unique_violation then
          select s.id
          into v_subject_id
          from public.subjects s
          where lower(s.name) = lower(v_name)
          limit 1;

          if v_subject_id is not null then
            exit;
          end if;

          v_suffix := v_suffix + 1;
          v_slug := v_base_slug || '-' || v_suffix::text;

          if v_suffix > 50 then
            raise;
          end if;
      end;
    end loop;
  end if;

  insert into public.user_subjects (user_id, subject_id)
  values (v_user_id, v_subject_id)
  on conflict (user_id, subject_id) do update
    set updated_at = timezone('utc', now())
  returning * into v_row;

  return v_row;
end;
$$;

comment on function public.create_user_subject(text, text, text) is
  'Cria ou reutiliza uma matéria no catálogo e adiciona ao usuário autenticado.';

-- Edita nome (catálogo) e/ou metadados de progresso do vínculo do usuário.
create or replace function public.update_user_subject(
  p_user_subject_id uuid,
  p_name text default null,
  p_is_favorite boolean default null,
  p_topics_done integer default null,
  p_progress_percent numeric default null
)
returns public.user_subjects
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_row public.user_subjects;
  v_name text := nullif(trim(p_name), '');
  v_slug text;
  v_other_users integer;
begin
  if v_user_id is null then
    raise exception 'Usuário não autenticado.';
  end if;

  select *
  into v_row
  from public.user_subjects us
  where us.id = p_user_subject_id
    and us.user_id = v_user_id
  for update;

  if not found then
    raise exception 'Matéria não encontrada.';
  end if;

  if v_name is not null then
    select count(*)::integer
    into v_other_users
    from public.user_subjects us
    where us.subject_id = v_row.subject_id
      and us.user_id <> v_user_id;

    if v_other_users = 0 then
      v_slug := coalesce(public.slugify(v_name), 'materia-' || substr(gen_random_uuid()::text, 1, 8));

      -- Se o nome já existir em outro registro, apenas religa o vínculo.
      if exists (
        select 1
        from public.subjects s
        where lower(s.name) = lower(v_name)
          and s.id <> v_row.subject_id
      ) then
        select s.id
        into v_row.subject_id
        from public.subjects s
        where lower(s.name) = lower(v_name)
        limit 1;

        update public.user_subjects us
        set subject_id = v_row.subject_id
        where us.id = p_user_subject_id
          and us.user_id = v_user_id;
      else
        update public.subjects s
        set
          name = v_name,
          slug = case
            when s.slug = public.slugify(v_name) or not exists (
              select 1 from public.subjects x where x.slug = v_slug and x.id <> s.id
            ) then v_slug
            else v_slug || '-' || substr(s.id::text, 1, 8)
          end
        where s.id = v_row.subject_id;
      end if;
    else
      -- Catálogo compartilhado: cria/reusa matéria com o novo nome e religa o vínculo.
      select s.id
      into v_row.subject_id
      from public.subjects s
      where lower(s.name) = lower(v_name)
      limit 1;

      if v_row.subject_id is null then
        insert into public.subjects (name, slug, icon_key, tint_key)
        select
          v_name,
          coalesce(public.slugify(v_name), 'materia-' || substr(gen_random_uuid()::text, 1, 8)),
          s.icon_key,
          s.tint_key
        from public.subjects s
        where s.id = (
          select subject_id from public.user_subjects where id = p_user_subject_id
        )
        returning id into v_row.subject_id;
      end if;

      update public.user_subjects us
      set subject_id = v_row.subject_id
      where us.id = p_user_subject_id
        and us.user_id = v_user_id;
    end if;
  end if;

  update public.user_subjects us
  set
    is_favorite = coalesce(p_is_favorite, us.is_favorite),
    topics_done = coalesce(p_topics_done, us.topics_done),
    progress_percent = coalesce(p_progress_percent, us.progress_percent)
  where us.id = p_user_subject_id
    and us.user_id = v_user_id
  returning * into v_row;

  return v_row;
end;
$$;

comment on function public.update_user_subject(uuid, text, boolean, integer, numeric) is
  'Atualiza nome e/ou progresso da matéria do usuário autenticado.';

revoke all on function public.slugify(text) from public;
revoke all on function public.create_user_subject(text, text, text) from public;
revoke all on function public.update_user_subject(uuid, text, boolean, integer, numeric) from public;

grant execute on function public.slugify(text) to authenticated;
grant execute on function public.create_user_subject(text, text, text) to authenticated;
grant execute on function public.update_user_subject(uuid, text, boolean, integer, numeric) to authenticated;

-- Catálogo inicial alinhado ao mock visual da tela de Matérias.
insert into public.subjects (name, slug, icon_key, tint_key, sort_order)
values
  ('Direito Constitucional', 'direito-constitucional', 'scale', 'chart-1', 10),
  ('Direito Administrativo', 'direito-administrativo', 'landmark', 'chart-2', 20),
  ('Português', 'portugues', 'book-text', 'chart-3', 30),
  ('Raciocínio Lógico', 'raciocinio-logico', 'brain', 'chart-4', 40),
  ('Matemática', 'matematica', 'calculator', 'chart-5', 50),
  ('Atualidades', 'atualidades', 'globe', 'chart-2', 60)
on conflict (slug) do nothing;

-- Tópicos de exemplo para alimentar a barra de progresso.
insert into public.topics (subject_id, name, slug, sort_order)
select s.id, t.name, t.slug, t.sort_order
from public.subjects s
join (
  values
    ('direito-constitucional', 'Princípios fundamentais', 'principios-fundamentais', 1),
    ('direito-constitucional', 'Direitos e garantias', 'direitos-e-garantias', 2),
    ('direito-constitucional', 'Organização do Estado', 'organizacao-do-estado', 3),
    ('direito-constitucional', 'Controle de constitucionalidade', 'controle-de-constitucionalidade', 4),
    ('direito-administrativo', 'Atos administrativos', 'atos-administrativos', 1),
    ('direito-administrativo', 'Licitações', 'licitacoes', 2),
    ('direito-administrativo', 'Servidores públicos', 'servidores-publicos', 3),
    ('portugues', 'Interpretação de texto', 'interpretacao-de-texto', 1),
    ('portugues', 'Gramática', 'gramatica', 2),
    ('portugues', 'Redação oficial', 'redacao-oficial', 3),
    ('raciocinio-logico', 'Proposições', 'proposicoes', 1),
    ('raciocinio-logico', 'Diagramas lógicos', 'diagramas-logicos', 2),
    ('matematica', 'Porcentagem', 'porcentagem', 1),
    ('matematica', 'Regra de três', 'regra-de-tres', 2),
    ('atualidades', 'Conjuntura nacional', 'conjuntura-nacional', 1),
    ('atualidades', 'Conjuntura internacional', 'conjuntura-internacional', 2)
) as t(subject_slug, name, slug, sort_order)
  on s.slug = t.subject_slug
on conflict (subject_id, slug) do nothing;
