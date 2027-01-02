-- ============================================================================
-- Migration Sahla — 2027-01-02
-- 1. Stockage propre du prénom (`first_name` / `full_name`) à l'inscription.
-- 2. Alerte Telegram "Nouveau compte" enrichie avec Prénom + E-mail réel.
-- 3. Signalements (`public.listing_reports`) réservés aux comptes connectés
--    avec `reporter_id = auth.uid()` imposé côté PostgreSQL (RLS).
-- ============================================================================

-- 1. Trigger `handle_new_user` : priorité à `first_name` / `full_name`
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_username text;
  raw_first text;
  raw_full text;
  safe_name text;
  raw_gender text;
  safe_gender text;
begin
  base_username := lower(regexp_replace(split_part(coalesce(new.email, 'membre'), '@', 1), '[^a-z0-9_]', '_', 'g'));
  if char_length(base_username) < 3 then
    base_username := 'membre_' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;
  base_username := base_username || '_' || substr(replace(new.id::text, '-', ''), 1, 6);

  raw_first := nullif(trim(coalesce(new.raw_user_meta_data ->> 'first_name', '')), '');
  raw_full := nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), '');
  safe_name := coalesce(raw_full, raw_first, split_part(coalesce(new.email, 'Membre'), '@', 1));

  raw_gender := lower(trim(coalesce(new.raw_user_meta_data ->> 'gender_preference', '')));
  if raw_gender in ('femme', 'homme') then
    safe_gender := raw_gender;
  else
    safe_gender := null;
  end if;

  insert into public.profiles (id, username, full_name, city, gender_preference)
  values (
    new.id,
    base_username,
    safe_name,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'city'), ''), 'Casablanca'),
    safe_gender
  )
  on conflict (id) do update set
    full_name = coalesce(nullif(trim(excluded.full_name), ''), public.profiles.full_name),
    gender_preference = coalesce(public.profiles.gender_preference, excluded.gender_preference);
  return new;
end;
$$;

-- 2. Alerte Telegram "Nouveau compte" : affiche le vrai prénom/nom + e-mail
create or replace function public.tg_alert_new_profile()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_email text;
begin
  select email into v_email
  from auth.users
  where id = new.id
  limit 1;

  perform public.send_telegram_alert(
    'Nouveau compte Sahla' || E'\n' ||
    'Prénom / Nom : ' || coalesce(nullif(trim(new.full_name), ''), new.username) || E'\n' ||
    'E-mail : ' || coalesce(nullif(trim(v_email), ''), '—') || E'\n' ||
    'Ville : ' || coalesce(nullif(trim(new.city), ''), '—') || E'\n' ||
    'Rayon : ' || coalesce(nullif(trim(new.gender_preference), ''), 'non précisé')
  );
  return new;
end;
$$;

revoke all on function public.tg_alert_new_profile() from public;

-- 3. Signalements réservés strictement aux utilisateurs connectés
revoke insert on public.listing_reports from anon;
grant insert on public.listing_reports to authenticated;

drop policy if exists "listing_reports_public_insert" on public.listing_reports;
drop policy if exists "listing_reports_auth_insert" on public.listing_reports;
create policy "listing_reports_auth_insert"
  on public.listing_reports for insert
  to authenticated
  with check (auth.uid() = reporter_id);
