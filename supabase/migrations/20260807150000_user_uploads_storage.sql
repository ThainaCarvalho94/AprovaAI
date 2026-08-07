-- PR-DOC-03 — Supabase Storage Provisioning
-- Bucket privado user-uploads + policies (Owner Read/Write/Delete · Admin Access).
-- Sem upload de bytes nesta migration. Signed URLs são emitidas pela API Storage
-- (TTL curto); signed URL nunca é file_ref (DOC-01 §5.8).
-- Fora de knowledge_layer/**.

-- ---------------------------------------------------------------------------
-- Bucket: user-uploads (privado)
-- file_size_limit = 500 MiB (teto vídeo DOC-01 §6.2; Upload Service aplica
-- limites por classe em PR-DOC-04).
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'user-uploads',
  'user-uploads',
  false,
  524288000,
  null
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit;

-- ---------------------------------------------------------------------------
-- Path convention (objeto dentro do bucket):
--   {owner_id}/{yyyy}/{mm}/{upload_id}/{sha256}.{ext}
-- ACL: primeiro segmento do path = auth.uid() (owner).
-- ---------------------------------------------------------------------------

-- Owner Read
drop policy if exists "user_uploads_owner_read" on storage.objects;
create policy "user_uploads_owner_read"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'user-uploads'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Owner Write (insert)
drop policy if exists "user_uploads_owner_write" on storage.objects;
create policy "user_uploads_owner_write"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'user-uploads'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Owner Update (necessário para alguns fluxos de signed upload / metadata)
drop policy if exists "user_uploads_owner_update" on storage.objects;
create policy "user_uploads_owner_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'user-uploads'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'user-uploads'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Owner Delete
drop policy if exists "user_uploads_owner_delete" on storage.objects;
create policy "user_uploads_owner_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'user-uploads'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Admin Access (leitura/escrita/delete via public.is_admin())
drop policy if exists "user_uploads_admin_all" on storage.objects;
create policy "user_uploads_admin_all"
  on storage.objects
  for all
  to authenticated
  using (
    bucket_id = 'user-uploads'
    and public.is_admin()
  )
  with check (
    bucket_id = 'user-uploads'
    and public.is_admin()
  );

-- Nota: service_role bypassa RLS (Upload Service server-side).
-- Signed URLs: emitidas pela Storage API com TTL curto; policies acima
-- governam quem pode criar/consumir acesso ao objeto. Signed URL ≠ file_ref.
