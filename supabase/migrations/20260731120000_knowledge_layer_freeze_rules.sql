-- =============================================================================
-- Knowledge Layer — PR-KL-03 Aggregates & Freeze Rules
--
-- Enforce físico dos invariantes canônicos (KL-03.3):
--   - Version ready (e pós-ready) = conteúdo imutável / append-only
--   - ready nunca volta para draft/processing
--   - Chunk ownership fixo (sem reassociação)
--   - Chunks congelam com a Version
--   - current_version pertence ao Document e exige Version ready
--
-- Sem Search, embeddings, Publication Runtime ou APIs públicas.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1) Version — Freeze / append-only
-- -----------------------------------------------------------------------------

create or replace function kl_core.enforce_version_freeze()
returns trigger
language plpgsql
as $$
begin
  -- Identidade / estrutura nunca mudam
  if new.version_id is distinct from old.version_id then
    raise exception 'KL-INV:VERSION_STRUCTURAL_IMMUTABLE — version_id imutável'
      using errcode = 'integrity_constraint_violation';
  end if;

  if new.document_id is distinct from old.document_id then
    raise exception 'KL-INV:VERSION_STRUCTURAL_IMMUTABLE — document_id da Version imutável'
      using errcode = 'integrity_constraint_violation';
  end if;

  if new.version_number is distinct from old.version_number then
    raise exception 'KL-INV:VERSION_STRUCTURAL_IMMUTABLE — version_number imutável; use nova Version'
      using errcode = 'integrity_constraint_violation';
  end if;

  -- Após Freeze (ready|superseded|deprecated): conteúdo imutável
  if old.publication_state in ('ready', 'superseded', 'deprecated') then
    if new.content_hash is distinct from old.content_hash then
      raise exception 'KL-INV:VERSION_CONTENT_IMMUTABLE — content_hash imutável após Freeze'
        using errcode = 'integrity_constraint_violation';
    end if;
    if new.metadata is distinct from old.metadata then
      raise exception 'KL-INV:VERSION_CONTENT_IMMUTABLE — metadata imutável após Freeze'
        using errcode = 'integrity_constraint_violation';
    end if;
  end if;

  -- Transições de publication_state
  if new.publication_state is distinct from old.publication_state then
    if old.publication_state = 'draft' and new.publication_state <> 'processing' then
      raise exception 'KL-INV:VERSION_TRANSITION_FORBIDDEN — draft só vai para processing'
        using errcode = 'integrity_constraint_violation';
    end if;
    if old.publication_state = 'processing' and new.publication_state <> 'ready' then
      raise exception 'KL-INV:VERSION_TRANSITION_FORBIDDEN — processing só vai para ready (Freeze)'
        using errcode = 'integrity_constraint_violation';
    end if;
    if old.publication_state = 'ready'
       and new.publication_state not in ('superseded', 'deprecated') then
      raise exception 'KL-INV:VERSION_TRANSITION_FORBIDDEN — ready nunca volta para draft/processing'
        using errcode = 'integrity_constraint_violation';
    end if;
    if old.publication_state = 'superseded' and new.publication_state <> 'deprecated' then
      raise exception 'KL-INV:VERSION_TRANSITION_FORBIDDEN — superseded só vai para deprecated'
        using errcode = 'integrity_constraint_violation';
    end if;
    if old.publication_state = 'deprecated' then
      raise exception 'KL-INV:VERSION_TRANSITION_FORBIDDEN — deprecated é terminal'
        using errcode = 'integrity_constraint_violation';
    end if;
  end if;

  return new;
end;
$$;

comment on function kl_core.enforce_version_freeze() is
  'PR-KL-03 — Freeze Rules: Version append-only após ready; ready ↛ draft/processing.';

drop trigger if exists version_enforce_freeze on kl_core.version;
create trigger version_enforce_freeze
before update on kl_core.version
for each row execute function kl_core.enforce_version_freeze();

-- Proíbe DELETE físico de Version (soft/deprecate via publication_state)
create or replace function kl_core.forbid_version_hard_delete()
returns trigger
language plpgsql
as $$
begin
  raise exception 'KL-INV:SOFT_DELETE_ONLY — hard delete de Version proibido; use superseded/deprecated'
    using errcode = 'integrity_constraint_violation';
end;
$$;

drop trigger if exists version_forbid_hard_delete on kl_core.version;
create trigger version_forbid_hard_delete
before delete on kl_core.version
for each row execute function kl_core.forbid_version_hard_delete();

-- -----------------------------------------------------------------------------
-- 2) Chunk — ownership + freeze com a Version
-- -----------------------------------------------------------------------------

create or replace function kl_core.version_is_frozen(p_version_id uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from kl_core.version v
    where v.version_id = p_version_id
      and v.publication_state in ('ready', 'superseded', 'deprecated')
  );
$$;

create or replace function kl_core.enforce_chunk_ownership_insert()
returns trigger
language plpgsql
as $$
begin
  if kl_core.version_is_frozen(new.version_id) then
    raise exception 'KL-INV:CHUNK_VERSION_FROZEN — não criar Chunk em Version frozen'
      using errcode = 'integrity_constraint_violation';
  end if;
  return new;
end;
$$;

create or replace function kl_core.enforce_chunk_ownership_update()
returns trigger
language plpgsql
as $$
begin
  if new.chunk_id is distinct from old.chunk_id then
    raise exception 'KL-INV:CHUNK_OWNERSHIP — chunk_id imutável'
      using errcode = 'integrity_constraint_violation';
  end if;

  if new.version_id is distinct from old.version_id then
    raise exception 'KL-INV:CHUNK_REASSIGNMENT — Chunk não pode mudar de Version'
      using errcode = 'integrity_constraint_violation';
  end if;

  if kl_core.version_is_frozen(old.version_id) then
    if new.content is distinct from old.content
       or new.position is distinct from old.position
       or new.metadata is distinct from old.metadata then
      raise exception 'KL-INV:CHUNK_VERSION_FROZEN — Chunk imutável após Freeze da Version'
        using errcode = 'integrity_constraint_violation';
    end if;
  end if;

  return new;
end;
$$;

create or replace function kl_core.enforce_chunk_ownership_delete()
returns trigger
language plpgsql
as $$
begin
  if kl_core.version_is_frozen(old.version_id) then
    raise exception 'KL-INV:CHUNK_VERSION_FROZEN — DELETE de Chunk proibido após Freeze'
      using errcode = 'integrity_constraint_violation';
  end if;
  return old;
end;
$$;

drop trigger if exists chunk_enforce_ownership_insert on kl_core.chunk;
create trigger chunk_enforce_ownership_insert
before insert on kl_core.chunk
for each row execute function kl_core.enforce_chunk_ownership_insert();

drop trigger if exists chunk_enforce_ownership_update on kl_core.chunk;
create trigger chunk_enforce_ownership_update
before update on kl_core.chunk
for each row execute function kl_core.enforce_chunk_ownership_update();

drop trigger if exists chunk_enforce_ownership_delete on kl_core.chunk;
create trigger chunk_enforce_ownership_delete
before delete on kl_core.chunk
for each row execute function kl_core.enforce_chunk_ownership_delete();

-- -----------------------------------------------------------------------------
-- 3) Document — current_version única + Version ready do mesmo Document
-- -----------------------------------------------------------------------------

create or replace function kl_core.enforce_document_current_version()
returns trigger
language plpgsql
as $$
declare
  v_document_id uuid;
  v_state text;
begin
  if new.current_version_id is null then
    return new;
  end if;

  select v.document_id, v.publication_state
    into v_document_id, v_state
  from kl_core.version v
  where v.version_id = new.current_version_id;

  if v_document_id is null then
    raise exception 'KL-INV:DOCUMENT_CURRENT_WRONG_DOCUMENT — current_version inexistente'
      using errcode = 'foreign_key_violation';
  end if;

  if v_document_id is distinct from new.document_id then
    raise exception 'KL-INV:DOCUMENT_CURRENT_WRONG_DOCUMENT — current_version de outro Document'
      using errcode = 'integrity_constraint_violation';
  end if;

  if v_state is distinct from 'ready' then
    raise exception 'KL-INV:VERSION_NOT_READY — somente Version ready pode ser current'
      using errcode = 'integrity_constraint_violation';
  end if;

  return new;
end;
$$;

comment on function kl_core.enforce_document_current_version() is
  'PR-KL-03 — exatamente uma current_version; cutover só para Version ready do Document.';

drop trigger if exists document_enforce_current_version on kl_core.document;
create trigger document_enforce_current_version
before insert or update of current_version_id on kl_core.document
for each row execute function kl_core.enforce_document_current_version();

-- Soft delete: proíbe DELETE físico de Document
create or replace function kl_core.forbid_document_hard_delete()
returns trigger
language plpgsql
as $$
begin
  raise exception 'KL-INV:SOFT_DELETE_ONLY — hard delete de Document proibido; use deleted_at / publication_state=deleted'
    using errcode = 'integrity_constraint_violation';
end;
$$;

drop trigger if exists document_forbid_hard_delete on kl_core.document;
create trigger document_forbid_hard_delete
before delete on kl_core.document
for each row execute function kl_core.forbid_document_hard_delete();
