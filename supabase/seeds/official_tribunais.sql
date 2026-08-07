-- =============================================================================
-- Seed: Catálogo Oficial — área Tribunais (todos os órgãos)
-- Dados via SQL seeds — nunca hardcoded no app.
-- =============================================================================

-- Bancas usadas em tribunais (idempotente)
insert into public.exam_boards (name, acronym)
values
  ('Centro Brasileiro de Pesquisa em Avaliação e Seleção e de Promoção de Eventos', 'CESPE'),
  ('Fundação Carlos Chagas', 'FCC'),
  ('Fundação Getulio Vargas', 'FGV'),
  ('Instituto Brasileiro de Formação e Capacitação', 'IBFC'),
  ('Vunesp', 'VUNESP'),
  ('Fundação Cesgranrio', 'CESGRANRIO'),
  ('Instituto AOCP', 'AOCP')
on conflict (acronym) do nothing;

-- Matérias oficiais comuns (templates judiciais)
insert into public.official_subjects (slug, name, area, icon_key)
values
  ('lingua-portuguesa', 'Língua Portuguesa', 'Básico', 'book-text'),
  ('raciocinio-logico', 'Raciocínio Lógico', 'Básico', 'brain'),
  ('informatica', 'Informática', 'Básico', 'monitor'),
  ('atualidades', 'Atualidades', 'Básico', 'newspaper'),
  ('direito-constitucional', 'Direito Constitucional', 'Jurídico', 'scale'),
  ('direito-administrativo', 'Direito Administrativo', 'Jurídico', 'building'),
  ('direito-civil', 'Direito Civil', 'Jurídico', 'file-text'),
  ('direito-processual-civil', 'Direito Processual Civil', 'Jurídico', 'gavel'),
  ('direito-penal', 'Direito Penal', 'Jurídico', 'shield'),
  ('direito-processual-penal', 'Direito Processual Penal', 'Jurídico', 'landmark'),
  ('direito-trabalho', 'Direito do Trabalho', 'Jurídico', 'briefcase'),
  ('direito-processual-trabalho', 'Direito Processual do Trabalho', 'Jurídico', 'briefcase'),
  ('direito-eleitoral', 'Direito Eleitoral', 'Jurídico', 'vote'),
  ('direito-tributario', 'Direito Tributário', 'Jurídico', 'calculator'),
  ('contabilidade-geral', 'Contabilidade Geral', 'Específico', 'calculator'),
  ('administracao-geral', 'Administração Geral', 'Específico', 'users'),
  ('economia', 'Economia', 'Específico', 'trending-up'),
  ('engenharia', 'Conhecimentos de Engenharia', 'Específico', 'wrench'),
  ('servico-social', 'Serviço Social', 'Específico', 'heart-handshake'),
  ('psicologia', 'Psicologia', 'Específico', 'brain'),
  ('medicina', 'Medicina', 'Específico', 'stethoscope'),
  ('enfermagem', 'Enfermagem', 'Específico', 'cross'),
  ('tecnologia-informacao', 'Tecnologia da Informação', 'Específico', 'cpu'),
  ('seguranca-institucional', 'Segurança Institucional', 'Específico', 'shield'),
  ('legislacao-especifica', 'Legislação Específica do Órgão', 'Institucional', 'scroll')
on conflict (slug) do nothing;

-- -----------------------------------------------------------------------------
-- Helper: cria concurso + cargos padrão + pesos de matérias
-- -----------------------------------------------------------------------------

create or replace function public.seed_tribunal_contest(
  p_slug text,
  p_name text,
  p_short_name text,
  p_organization text,
  p_acronym text,
  p_state_code char(2),
  p_board_acronym text,
  p_sort_order integer default 0,
  p_salary_min numeric default 4500,
  p_salary_max numeric default 14000
)
returns uuid
language plpgsql
as $$
declare
  v_contest_id uuid;
  v_board_id uuid;
  v_pos record;
  v_position_id uuid;
  v_subjects text[];
  v_subj text;
  v_subject_id uuid;
  v_sort integer;
  v_weight numeric;
  v_priority smallint;
  v_est integer;
begin
  select id into v_board_id from public.exam_boards where acronym = p_board_acronym;

  insert into public.official_contests (
    slug, name, short_name, organization, organization_acronym,
    category, area, state_code, exam_board_id, education_level,
    status, salary_min, salary_max, last_edict_year, sort_order, is_published
  )
  values (
    p_slug, p_name, p_short_name, p_organization, p_acronym,
    'tribunais', 'Tribunais', p_state_code, v_board_id, 'superior',
    'previsto', p_salary_min, p_salary_max, 2024, p_sort_order, true
  )
  on conflict (slug) do update
  set
    name = excluded.name,
    short_name = excluded.short_name,
    organization = excluded.organization,
    organization_acronym = excluded.organization_acronym,
    state_code = excluded.state_code,
    exam_board_id = excluded.exam_board_id,
    salary_min = excluded.salary_min,
    salary_max = excluded.salary_max,
    sort_order = excluded.sort_order,
    updated_at = timezone('utc', now())
  returning id into v_contest_id;

  -- Cargos padrão judiciais
  for v_pos in
    select * from (values
      ('tecnico-judiciario', 'Técnico Judiciário', 'medio'::public.education_level, 5200::numeric, 10),
      ('analista-judiciario', 'Analista Judiciário', 'superior'::public.education_level, 9800::numeric, 20),
      ('oficial-de-justica', 'Oficial de Justiça', 'superior'::public.education_level, 9800::numeric, 30),
      ('analista-administrativo', 'Analista Administrativo', 'superior'::public.education_level, 9500::numeric, 40),
      ('tecnico-administrativo', 'Técnico Administrativo', 'medio'::public.education_level, 5000::numeric, 50),
      ('contador', 'Contador', 'superior'::public.education_level, 9800::numeric, 60),
      ('engenheiro', 'Engenheiro', 'superior'::public.education_level, 9800::numeric, 70),
      ('assistente-social', 'Assistente Social', 'superior'::public.education_level, 9800::numeric, 80),
      ('psicologo', 'Psicólogo', 'superior'::public.education_level, 9800::numeric, 90),
      ('medico', 'Médico', 'superior'::public.education_level, 12000::numeric, 100),
      ('enfermagem', 'Enfermagem', 'superior'::public.education_level, 7000::numeric, 110),
      ('ti', 'TI', 'superior'::public.education_level, 9800::numeric, 120),
      ('seguranca-institucional', 'Segurança Institucional', 'medio'::public.education_level, 5500::numeric, 130)
    ) as t(slug, name, education, salary, sort_order)
  loop
    insert into public.official_positions (
      official_contest_id, slug, name, education_level, salary, area, sort_order, is_active
    )
    values (
      v_contest_id, v_pos.slug, v_pos.name, v_pos.education, v_pos.salary,
      'Tribunais', v_pos.sort_order, true
    )
    on conflict (official_contest_id, slug) do update
    set
      name = excluded.name,
      education_level = excluded.education_level,
      salary = excluded.salary,
      sort_order = excluded.sort_order,
      updated_at = timezone('utc', now())
    returning id into v_position_id;

    -- Matérias por cargo
    v_subjects := case v_pos.slug
      when 'tecnico-judiciario' then array[
        'lingua-portuguesa','raciocinio-logico','informatica',
        'direito-constitucional','direito-administrativo','legislacao-especifica'
      ]
      when 'analista-judiciario' then array[
        'lingua-portuguesa','raciocinio-logico',
        'direito-constitucional','direito-administrativo','direito-civil',
        'direito-processual-civil','direito-penal','direito-processual-penal',
        'legislacao-especifica'
      ]
      when 'oficial-de-justica' then array[
        'lingua-portuguesa','raciocinio-logico',
        'direito-constitucional','direito-administrativo','direito-civil',
        'direito-processual-civil','direito-penal','legislacao-especifica'
      ]
      when 'analista-administrativo' then array[
        'lingua-portuguesa','raciocinio-logico','informatica',
        'direito-constitucional','direito-administrativo','administracao-geral',
        'legislacao-especifica'
      ]
      when 'tecnico-administrativo' then array[
        'lingua-portuguesa','raciocinio-logico','informatica',
        'direito-constitucional','direito-administrativo','administracao-geral'
      ]
      when 'contador' then array[
        'lingua-portuguesa','raciocinio-logico','contabilidade-geral',
        'direito-constitucional','direito-administrativo','direito-tributario'
      ]
      when 'engenheiro' then array[
        'lingua-portuguesa','raciocinio-logico','engenharia',
        'direito-constitucional','direito-administrativo'
      ]
      when 'assistente-social' then array[
        'lingua-portuguesa','servico-social',
        'direito-constitucional','direito-administrativo'
      ]
      when 'psicologo' then array[
        'lingua-portuguesa','psicologia',
        'direito-constitucional','direito-administrativo'
      ]
      when 'medico' then array[
        'lingua-portuguesa','medicina',
        'direito-constitucional','direito-administrativo'
      ]
      when 'enfermagem' then array[
        'lingua-portuguesa','enfermagem',
        'direito-constitucional','direito-administrativo'
      ]
      when 'ti' then array[
        'lingua-portuguesa','raciocinio-logico','tecnologia-informacao',
        'direito-constitucional','direito-administrativo'
      ]
      when 'seguranca-institucional' then array[
        'lingua-portuguesa','raciocinio-logico','seguranca-institucional',
        'direito-constitucional','direito-administrativo'
      ]
      else array['lingua-portuguesa','direito-constitucional','direito-administrativo']
    end;

    -- Ajustes por ramo (trabalho / eleitoral / contas)
    if p_acronym like 'TRT%' then
      v_subjects := array_append(v_subjects, 'direito-trabalho');
      v_subjects := array_append(v_subjects, 'direito-processual-trabalho');
    elsif p_acronym like 'TRE%' or p_acronym = 'TSE' then
      v_subjects := array_append(v_subjects, 'direito-eleitoral');
    elsif p_acronym like 'TC%' then
      v_subjects := array_append(v_subjects, 'contabilidade-geral');
      v_subjects := array_append(v_subjects, 'direito-tributario');
    end if;

    v_sort := 0;
    foreach v_subj in array v_subjects loop
      v_sort := v_sort + 10;
      select id into v_subject_id from public.official_subjects where slug = v_subj;
      if v_subject_id is null then
        continue;
      end if;

      v_weight := case
        when v_subj in ('direito-constitucional', 'direito-administrativo', 'lingua-portuguesa') then 2.0
        when v_subj like 'direito-%' or v_subj = 'legislacao-especifica' then 1.5
        else 1.0
      end;
      v_priority := case
        when v_subj in ('direito-constitucional', 'direito-administrativo', 'lingua-portuguesa') then 5
        when v_subj like 'direito-%' then 4
        else 3
      end;
      v_est := case
        when v_subj = 'lingua-portuguesa' then 10
        when v_subj like 'direito-%' then 8
        else 5
      end;

      insert into public.official_subject_weights (
        official_position_id, official_subject_id, weight, priority,
        estimated_questions, area, education_level, sort_order
      )
      values (
        v_position_id, v_subject_id, v_weight, v_priority,
        v_est, 'Tribunais', v_pos.education, v_sort
      )
      on conflict (official_position_id, official_subject_id) do update
      set
        weight = excluded.weight,
        priority = excluded.priority,
        estimated_questions = excluded.estimated_questions,
        sort_order = excluded.sort_order;
    end loop;
  end loop;

  return v_contest_id;
end;
$$;

-- =============================================================================
-- Tribunais Superiores
-- =============================================================================
select public.seed_tribunal_contest('stf', 'Supremo Tribunal Federal', 'STF', 'Supremo Tribunal Federal', 'STF', 'DF', 'CESPE', 10, 8000, 18000);
select public.seed_tribunal_contest('stj', 'Superior Tribunal de Justiça', 'STJ', 'Superior Tribunal de Justiça', 'STJ', 'DF', 'CESPE', 20, 7500, 17000);
select public.seed_tribunal_contest('stm', 'Superior Tribunal Militar', 'STM', 'Superior Tribunal Militar', 'STM', 'DF', 'CESPE', 30, 7000, 16000);
select public.seed_tribunal_contest('tst', 'Tribunal Superior do Trabalho', 'TST', 'Tribunal Superior do Trabalho', 'TST', 'DF', 'CESPE', 40, 7500, 17000);
select public.seed_tribunal_contest('tse', 'Tribunal Superior Eleitoral', 'TSE', 'Tribunal Superior Eleitoral', 'TSE', 'DF', 'CESPE', 50, 7500, 17000);

-- =============================================================================
-- Tribunais Regionais Federais (TRF1–TRF6)
-- =============================================================================
select public.seed_tribunal_contest('trf1', 'Tribunal Regional Federal da 1ª Região', 'TRF1', 'Tribunal Regional Federal da 1ª Região', 'TRF1', null, 'CESPE', 100);
select public.seed_tribunal_contest('trf2', 'Tribunal Regional Federal da 2ª Região', 'TRF2', 'Tribunal Regional Federal da 2ª Região', 'TRF2', 'RJ', 'FGV', 110);
select public.seed_tribunal_contest('trf3', 'Tribunal Regional Federal da 3ª Região', 'TRF3', 'Tribunal Regional Federal da 3ª Região', 'TRF3', 'SP', 'FCC', 120);
select public.seed_tribunal_contest('trf4', 'Tribunal Regional Federal da 4ª Região', 'TRF4', 'Tribunal Regional Federal da 4ª Região', 'TRF4', 'RS', 'FCC', 130);
select public.seed_tribunal_contest('trf5', 'Tribunal Regional Federal da 5ª Região', 'TRF5', 'Tribunal Regional Federal da 5ª Região', 'TRF5', 'PE', 'CESPE', 140);
select public.seed_tribunal_contest('trf6', 'Tribunal Regional Federal da 6ª Região', 'TRF6', 'Tribunal Regional Federal da 6ª Região', 'TRF6', 'MG', 'FGV', 150);

-- =============================================================================
-- Tribunais Regionais do Trabalho (TRT1–TRT24)
-- =============================================================================
do $$
declare
  i integer;
  v_states text[] := array[
    'RJ','SP','MG','RS','BA','PE','CE','PA','PR','DF',
    'AM','SC','PB','MT','SP','MA','ES','GO','AL','SE',
    'RN','PI','RO','AC'
  ];
  -- TRT sedes aproximadas por número (1..24)
begin
  for i in 1..24 loop
    perform public.seed_tribunal_contest(
      'trt' || i,
      'Tribunal Regional do Trabalho da ' || i || 'ª Região',
      'TRT' || i,
      'Tribunal Regional do Trabalho da ' || i || 'ª Região',
      'TRT' || i,
      v_states[i]::char(2),
      case when i in (2, 15) then 'FCC' when i in (1, 3) then 'FGV' else 'CESPE' end,
      200 + i
    );
  end loop;
end $$;

-- =============================================================================
-- Tribunais Regionais Eleitorais (todos os estados + DF)
-- =============================================================================
do $$
declare
  r record;
begin
  for r in
    select * from (values
      ('AC','Acre'),('AL','Alagoas'),('AP','Amapá'),('AM','Amazonas'),
      ('BA','Bahia'),('CE','Ceará'),('DF','Distrito Federal'),('ES','Espírito Santo'),
      ('GO','Goiás'),('MA','Maranhão'),('MT','Mato Grosso'),('MS','Mato Grosso do Sul'),
      ('MG','Minas Gerais'),('PA','Pará'),('PB','Paraíba'),('PR','Paraná'),
      ('PE','Pernambuco'),('PI','Piauí'),('RJ','Rio de Janeiro'),('RN','Rio Grande do Norte'),
      ('RS','Rio Grande do Sul'),('RO','Rondônia'),('RR','Roraima'),('SC','Santa Catarina'),
      ('SP','São Paulo'),('SE','Sergipe'),('TO','Tocantins')
    ) as t(code, name)
  loop
    perform public.seed_tribunal_contest(
      'tre-' || lower(r.code),
      'Tribunal Regional Eleitoral — ' || r.name,
      'TRE-' || r.code,
      'Tribunal Regional Eleitoral do ' || r.name,
      'TRE-' || r.code,
      r.code::char(2),
      case when r.code in ('SP') then 'VUNESP' when r.code in ('RJ','MG') then 'FGV' else 'CESPE' end,
      300
    );
  end loop;
end $$;

-- =============================================================================
-- Tribunais de Justiça (todos os estados + DF)
-- =============================================================================
do $$
declare
  r record;
begin
  for r in
    select * from (values
      ('AC','Acre'),('AL','Alagoas'),('AP','Amapá'),('AM','Amazonas'),
      ('BA','Bahia'),('CE','Ceará'),('DF','Distrito Federal'),('ES','Espírito Santo'),
      ('GO','Goiás'),('MA','Maranhão'),('MT','Mato Grosso'),('MS','Mato Grosso do Sul'),
      ('MG','Minas Gerais'),('PA','Pará'),('PB','Paraíba'),('PR','Paraná'),
      ('PE','Pernambuco'),('PI','Piauí'),('RJ','Rio de Janeiro'),('RN','Rio Grande do Norte'),
      ('RS','Rio Grande do Sul'),('RO','Rondônia'),('RR','Roraima'),('SC','Santa Catarina'),
      ('SP','São Paulo'),('SE','Sergipe'),('TO','Tocantins')
    ) as t(code, name)
  loop
    perform public.seed_tribunal_contest(
      case when r.code = 'DF' then 'tjdft' else 'tj' || lower(r.code) end,
      case when r.code = 'DF' then 'Tribunal de Justiça do Distrito Federal e dos Territórios'
           else 'Tribunal de Justiça — ' || r.name end,
      case when r.code = 'DF' then 'TJDFT' else 'TJ' || r.code end,
      case when r.code = 'DF' then 'Tribunal de Justiça do Distrito Federal e dos Territórios'
           else 'Tribunal de Justiça do Estado de ' || r.name end,
      case when r.code = 'DF' then 'TJDFT' else 'TJ' || r.code end,
      r.code::char(2),
      case
        when r.code = 'SP' then 'VUNESP'
        when r.code in ('RJ', 'MG', 'RS') then 'FGV'
        when r.code in ('PR', 'SC', 'BA') then 'FCC'
        else 'CESPE'
      end,
      400
    );
  end loop;
end $$;

-- =============================================================================
-- Tribunais de Contas — TCU + TCEs + TCMs
-- =============================================================================
select public.seed_tribunal_contest('tcu', 'Tribunal de Contas da União', 'TCU', 'Tribunal de Contas da União', 'TCU', 'DF', 'CESPE', 500, 9000, 20000);

do $$
declare
  r record;
begin
  for r in
    select * from (values
      ('AC','Acre'),('AL','Alagoas'),('AP','Amapá'),('AM','Amazonas'),
      ('BA','Bahia'),('CE','Ceará'),('DF','Distrito Federal'),('ES','Espírito Santo'),
      ('GO','Goiás'),('MA','Maranhão'),('MT','Mato Grosso'),('MS','Mato Grosso do Sul'),
      ('MG','Minas Gerais'),('PA','Pará'),('PB','Paraíba'),('PR','Paraná'),
      ('PE','Pernambuco'),('PI','Piauí'),('RJ','Rio de Janeiro'),('RN','Rio Grande do Norte'),
      ('RS','Rio Grande do Sul'),('RO','Rondônia'),('RR','Roraima'),('SC','Santa Catarina'),
      ('SP','São Paulo'),('SE','Sergipe'),('TO','Tocantins')
    ) as t(code, name)
  loop
    perform public.seed_tribunal_contest(
      case when r.code = 'DF' then 'tc-df' else 'tce-' || lower(r.code) end,
      case when r.code = 'DF' then 'Tribunal de Contas do Distrito Federal'
           else 'Tribunal de Contas do Estado — ' || r.name end,
      case when r.code = 'DF' then 'TCDF' else 'TCE-' || r.code end,
      case when r.code = 'DF' then 'Tribunal de Contas do Distrito Federal'
           else 'Tribunal de Contas do Estado de ' || r.name end,
      case when r.code = 'DF' then 'TCDF' else 'TCE-' || r.code end,
      r.code::char(2),
      case when r.code = 'SP' then 'FCC' else 'CESPE' end,
      600
    );
  end loop;
end $$;

-- TCMs existentes (municípios com TCM próprio)
do $$
declare
  r record;
begin
  for r in
    select * from (values
      ('tcm-sp', 'Tribunal de Contas do Município de São Paulo', 'TCM-SP', 'São Paulo', 'SP'),
      ('tcm-rj', 'Tribunal de Contas do Município do Rio de Janeiro', 'TCM-RJ', 'Rio de Janeiro', 'RJ'),
      ('tcm-ba', 'Tribunal de Contas dos Municípios do Estado da Bahia', 'TCM-BA', 'Bahia', 'BA'),
      ('tcm-go', 'Tribunal de Contas dos Municípios do Estado de Goiás', 'TCM-GO', 'Goiás', 'GO'),
      ('tcm-pa', 'Tribunal de Contas dos Municípios do Estado do Pará', 'TCM-PA', 'Pará', 'PA')
    ) as t(slug, name, acronym, org_suffix, state)
  loop
    perform public.seed_tribunal_contest(
      r.slug, r.name, r.acronym, r.name, r.acronym, r.state::char(2), 'CESPE', 700
    );
  end loop;
end $$;
