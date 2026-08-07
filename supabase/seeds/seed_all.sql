-- =============================================================================
-- Catálogo Oficial de Conteúdo — executa todos os seeds
--
-- Uso (psql):
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/seeds/seed_all.sql
--
-- Ou, a partir desta pasta:
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f seed_all.sql
--
-- Pré-requisito: migrations aplicadas (inclui official_topics / official_subtopics).
-- Idempotente: pode reexecutar sem duplicar registros (upsert por slug).
-- =============================================================================

\echo '=== Catálogo Oficial de Conteúdo ==='
\echo '→ Helpers'
\ir seed_helpers.sql

\echo '→ Língua Portuguesa'
\ir seed_portugues.sql

\echo '→ Direito Constitucional'
\ir seed_constitucional.sql

\echo '→ Direito Administrativo'
\ir seed_administrativo.sql

\echo '→ Raciocínio Lógico'
\ir seed_rlm.sql

\echo '→ Informática'
\ir seed_informatica.sql

\echo '→ Administração Geral'
\ir seed_administracao.sql

\echo '→ Ética no Serviço Público'
\ir seed_etica.sql

\echo '→ Redação'
\ir seed_redacao.sql

\echo '→ Atualidades'
\ir seed_atualidades.sql

\echo '→ Conteúdo Oficial (teoria/exemplos) — Português'
\ir seed_portugues_content.sql

\echo '→ Conteúdo Oficial (teoria/exemplos) — Constitucional'
\ir seed_constitucional_content.sql

\echo '→ Conteúdo Oficial (teoria/exemplos) — Administrativo'
\ir seed_administrativo_content.sql

\echo '→ Vinculando matérias oficiais às áreas e ao catálogo legado (subjects)'
update public.official_subjects os
set official_area_id = oa.id
from public.official_areas oa
where os.official_area_id is null
  and nullif(trim(os.area), '') is not null
  and (
    oa.slug = public.slugify(os.area)
    or lower(oa.name) = lower(trim(os.area))
  );

update public.official_subjects os
set catalog_subject_id = s.id
from public.subjects s
where os.catalog_subject_id is null
  and s.slug = os.slug;

\echo '=== Catálogo Oficial de Conteúdo concluído ==='
