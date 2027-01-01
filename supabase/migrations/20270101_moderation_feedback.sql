-- ============================================================================
-- Migration Sahla — 2027-01-01 (Modération avec motif + notifications vendeur)
-- NOTE : `alter type public.listing_status add value if not exists 'changes_requested';`
-- doit être exécuté dans sa propre transaction avant ce bloc.
-- ============================================================================

-- 1. Colonnes de retour modération sur `public.listings`
alter table public.listings
  add column if not exists moderation_reason text,
  add column if not exists moderation_note text,
  add column if not exists reviewed_at timestamptz;

-- 2. Mise à jour de la protection anti-auto-validation
create or replace function public.prevent_seller_self_approval()
returns trigger
language plpgsql
as $$
begin
  if current_user = 'anon' then
    if new.status is distinct from old.status
       or new.moderation_reason is distinct from old.moderation_reason
       or new.moderation_note is distinct from old.moderation_note
       or new.reviewed_at is distinct from old.reviewed_at then
      raise exception 'Modification non autorisée.';
    end if;
  elsif current_user = 'authenticated' and not coalesce(public.is_admin(), false) then
    if new.moderation_reason is distinct from old.moderation_reason
       or new.moderation_note is distinct from old.moderation_note
       or new.reviewed_at is distinct from old.reviewed_at then
      raise exception 'Seul un administrateur peut modifier le retour de modération.';
    end if;

    if new.status is distinct from old.status then
      -- Bloquer toute auto-publication ou réactivation directe
      if old.status in ('draft', 'pending_review', 'changes_requested', 'archived')
         and new.status in ('active', 'reserved', 'sold') then
        raise exception 'Seul un administrateur peut publier ou réactiver cette annonce.';
      end if;
      -- Bloquer la remise en vérification d'une annonce refusée/archivée définitivement
      if old.status = 'archived' and new.status = 'pending_review' then
        raise exception 'Une annonce refusée ne peut pas être renvoyée en vérification.';
      end if;
    end if;
  end if;
  return new;
end;
$$;

-- 3. Table `public.notifications` (centre de notifications vendeur in-app)
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (type in ('listing_approved', 'listing_changes_requested', 'listing_rejected')),
  title text not null,
  body text not null,
  listing_id uuid references public.listings (id) on delete cascade,
  is_read boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_notifications_user_created
  on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

drop policy if exists "notifications_read_own" on public.notifications;
create policy "notifications_read_own"
  on public.notifications for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own"
  on public.notifications for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, update on public.notifications to authenticated;

-- 4. Trigger de notification automatique lors d'une décision admin
create or replace function public.notify_seller_on_moderation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_detail text;
begin
  if new.status is not distinct from old.status then
    return new;
  end if;

  if old.status in ('pending_review', 'changes_requested', 'archived') and new.status = 'active' then
    insert into public.notifications (user_id, type, title, body, listing_id)
    values (
      new.seller_id,
      'listing_approved',
      'Annonce en ligne',
      'Votre annonce « ' || new.title || ' » a été validée et est maintenant visible dans le catalogue.',
      new.id
    );
  elsif new.status = 'changes_requested' then
    v_detail := coalesce(nullif(trim(new.moderation_reason), ''), 'Des ajustements sont nécessaires avant la mise en ligne.');
    if new.moderation_note is not null and trim(new.moderation_note) <> '' then
      v_detail := v_detail || ' — ' || trim(new.moderation_note);
    end if;
    insert into public.notifications (user_id, type, title, body, listing_id)
    values (
      new.seller_id,
      'listing_changes_requested',
      'Correction demandée',
      '« ' || new.title || ' » : ' || v_detail,
      new.id
    );
  elsif new.status = 'archived' and old.status in ('pending_review', 'changes_requested', 'active') then
    v_detail := coalesce(nullif(trim(new.moderation_reason), ''), 'Les éléments fournis ne permettent pas de confirmer la conformité de cette pièce.');
    if new.moderation_note is not null and trim(new.moderation_note) <> '' then
      v_detail := v_detail || ' — ' || trim(new.moderation_note);
    end if;
    insert into public.notifications (user_id, type, title, body, listing_id)
    values (
      new.seller_id,
      'listing_rejected',
      'Annonce non publiée',
      '« ' || new.title || ' » : ' || v_detail,
      new.id
    );
  end if;

  return new;
end;
$$;

revoke all on function public.notify_seller_on_moderation() from public;

drop trigger if exists trg_listings_notify_moderation on public.listings;
create trigger trg_listings_notify_moderation
  after update of status on public.listings
  for each row execute function public.notify_seller_on_moderation();
