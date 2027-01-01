-- ============================================================================
-- Migration Sahla — 2027-01-01 (Alertes Telegram gratuites via pg_net + Vault)
-- Aucun secret n'est écrit dans ce fichier : le token et le chat_id sont lus
-- dynamiquement depuis Supabase Vault (`telegram_bot_token`, `telegram_chat_id`).
-- ============================================================================

create extension if not exists pg_net with schema extensions;

create or replace function public.send_telegram_alert(p_text text)
returns void
language plpgsql
security definer
set search_path = public, vault, extensions, net
as $$
declare
  v_token text;
  v_chat_id text;
begin
  select decrypted_secret into v_token
  from vault.decrypted_secrets
  where name = 'telegram_bot_token'
  limit 1;

  select decrypted_secret into v_chat_id
  from vault.decrypted_secrets
  where name = 'telegram_chat_id'
  limit 1;

  if v_token is null or v_token = '' or v_chat_id is null or v_chat_id = '' then
    return;
  end if;

  perform net.http_post(
    url := 'https://api.telegram.org/bot' || v_token || '/sendMessage',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := jsonb_build_object(
      'chat_id', v_chat_id,
      'text', p_text,
      'disable_web_page_preview', true
    )
  );
exception when others then
  -- Ne jamais bloquer une action utilisateur si Telegram est indisponible
  return;
end;
$$;

revoke all on function public.send_telegram_alert(text) from public;

-- 1. Nouvelle inscription
create or replace function public.tg_alert_new_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.send_telegram_alert(
    'Nouveau compte Sahla' || E'\n' ||
    'Nom : ' || coalesce(nullif(trim(new.full_name), ''), new.username) || E'\n' ||
    'Ville : ' || coalesce(nullif(trim(new.city), ''), '—') || E'\n' ||
    'Rayon : ' || coalesce(nullif(trim(new.gender_preference), ''), 'non précisé')
  );
  return new;
end;
$$;

revoke all on function public.tg_alert_new_profile() from public;

drop trigger if exists trg_alert_new_profile on public.profiles;
create trigger trg_alert_new_profile
  after insert on public.profiles
  for each row execute function public.tg_alert_new_profile();

-- 2. Nouvelle annonce (ou annonce corrigée renvoyée en vérification)
create or replace function public.tg_alert_listing_review()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_header text;
begin
  if tg_op = 'INSERT' and new.status = 'pending_review' then
    v_header := 'Nouvelle annonce à vérifier';
  elsif tg_op = 'UPDATE' and old.status is distinct from new.status and new.status = 'pending_review' then
    v_header := 'Annonce corrigée à revérifier';
  else
    return new;
  end if;

  perform public.send_telegram_alert(
    v_header || E'\n' ||
    'Pièce : ' || new.title || E'\n' ||
    'Prix : ' || round(new.price_mad)::text || ' MAD · Taille ' || new.size_label || E'\n' ||
    'Ville : ' || new.city || E'\n' ||
    'Modérer : https://nbng06.github.io/seconde-main-maroc/admin'
  );
  return new;
end;
$$;

revoke all on function public.tg_alert_listing_review() from public;

drop trigger if exists trg_alert_listing_insert_review on public.listings;
create trigger trg_alert_listing_insert_review
  after insert on public.listings
  for each row execute function public.tg_alert_listing_review();

drop trigger if exists trg_alert_listing_update_review on public.listings;
create trigger trg_alert_listing_update_review
  after update of status on public.listings
  for each row execute function public.tg_alert_listing_review();

-- 3. Demande de sourcing Europe
create or replace function public.tg_alert_sourcing_request()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.send_telegram_alert(
    'Nouvelle demande Sourcing' || E'\n' ||
    'Client : ' || new.full_name || ' · ' || new.city || E'\n' ||
    'Pièce : ' || left(new.piece_description, 280) || E'\n' ||
    'Taille / mesures : ' || new.size_label || E'\n' ||
    'Budget : ' || round(new.budget_mad)::text || ' MAD' || E'\n' ||
    'Admin : https://nbng06.github.io/seconde-main-maroc/admin'
  );
  return new;
end;
$$;

revoke all on function public.tg_alert_sourcing_request() from public;

drop trigger if exists trg_alert_sourcing_request on public.sourcing_requests;
create trigger trg_alert_sourcing_request
  after insert on public.sourcing_requests
  for each row execute function public.tg_alert_sourcing_request();

-- 4. Signalement d'annonce
create or replace function public.tg_alert_listing_report()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.send_telegram_alert(
    'Nouveau signalement' || E'\n' ||
    'Motif : ' || new.reason || E'\n' ||
    'Réf. annonce : ' || new.listing_ref || E'\n' ||
    'Détails : ' || coalesce(nullif(trim(new.details), ''), '—') || E'\n' ||
    'Admin : https://nbng06.github.io/seconde-main-maroc/admin'
  );
  return new;
end;
$$;

revoke all on function public.tg_alert_listing_report() from public;

drop trigger if exists trg_alert_listing_report on public.listing_reports;
create trigger trg_alert_listing_report
  after insert on public.listing_reports
  for each row execute function public.tg_alert_listing_report();

-- 5. Liste d'attente ville
create or replace function public.tg_alert_city_waitlist()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.send_telegram_alert(
    'Nouvelle ville (liste d’attente)' || E'\n' ||
    'Ville : ' || new.city || E'\n' ||
    'WhatsApp : ' || new.whatsapp_number
  );
  return new;
end;
$$;

revoke all on function public.tg_alert_city_waitlist() from public;

drop trigger if exists trg_alert_city_waitlist on public.city_waitlist;
create trigger trg_alert_city_waitlist
  after insert on public.city_waitlist
  for each row execute function public.tg_alert_city_waitlist();
