-- ============================================================================
-- Sahla — Migration : soumission de demandes de sourcing réservée aux membres
-- ============================================================================

revoke insert on public.sourcing_requests from anon;
grant insert on public.sourcing_requests to authenticated;

drop policy if exists "sourcing_requests_public_insert" on public.sourcing_requests;
drop policy if exists "sourcing_requests_auth_insert" on public.sourcing_requests;

create policy "sourcing_requests_auth_insert"
  on public.sourcing_requests
  for insert
  to authenticated
  with check (auth.uid() = requester_id);
