-- ============================================================================
-- Seconde Main Maroc — Configuration Supabase Storage (`listings-photos`)
-- Stocke les 3 photos preuves obligatoires par annonce (format WebP <= 1200px)
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'listings-photos',
  'listings-photos',
  true,
  2097152, -- 2 Mo max par photo après compression client WebP
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Suppression préalable pour idempotence
drop policy if exists "listings_photos_public_read" on storage.objects;
drop policy if exists "listings_photos_auth_upload" on storage.objects;
drop policy if exists "listings_photos_owner_update" on storage.objects;
drop policy if exists "listings_photos_owner_delete" on storage.objects;

-- Lecture publique des photos d'annonces
create policy "listings_photos_public_read"
  on storage.objects for select
  using (bucket_id = 'listings-photos');

-- Upload réservé aux utilisateurs authentifiés dans leur propre dossier (<user_id>/...)
create policy "listings_photos_auth_upload"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'listings-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Modification réservée au propriétaire du fichier
create policy "listings_photos_owner_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'listings-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Suppression réservée au propriétaire du fichier
create policy "listings_photos_owner_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'listings-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
