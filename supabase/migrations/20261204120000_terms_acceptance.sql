-- Blog Award 2.0 - migration 18: recorded acceptance of the Terms
--
-- Why this exists: the Terms now say that the form of award a Winner receives
-- depends on the support their fans show. People must be shown that and accept
-- it before they can carry on using an account. A checkbox that only lives in
-- the browser is not evidence, so the server records which version was accepted
-- and when.
--
-- Security notes:
--   * profiles.terms_version and terms_accepted_at are NOT in the column-level
--     update grant, so a fan cannot write them directly through the API.
--   * Acceptance goes through public.accept_terms(), which takes the person
--     from auth.uid(), stamps now() itself, and writes an audit entry. A client
--     can choose which version it is accepting, but cannot choose the time or
--     another person's account.
--   * The audit log stays append-only, as migration 5 requires.

alter table public.profiles
  add column if not exists terms_version text
    constraint profiles_terms_version_length
    check (terms_version is null or char_length(terms_version) between 1 and 40),
  add column if not exists terms_accepted_at timestamptz;

comment on column public.profiles.terms_version is
  'The Terms and Conditions version this person accepted, or null if they have not accepted any yet.';
comment on column public.profiles.terms_accepted_at is
  'When the person accepted terms_version. Stamped by the server, never by the client.';

-- Accounts created from now on carry the acceptance made at registration,
-- because register() writes terms_version into the auth user's metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  accepted_version text := nullif(btrim(new.raw_user_meta_data ->> 'terms_version'), '');
begin
  insert into public.profiles (id, display_name, terms_version, terms_accepted_at)
  values (
    new.id,
    left(
      coalesce(
        nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''),
        nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
        nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
        'Fan'
      ),
      60
    ),
    case when accepted_version is null then null else left(accepted_version, 40) end,
    case when accepted_version is null then null else now() end
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- Record acceptance for the signed-in person. The version is the only thing the
-- caller supplies; the identity and the timestamp come from the server.
create or replace function public.accept_terms(p_version text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  clean_version text := nullif(btrim(p_version), '');
  previous_version text;
begin
  if caller is null then
    raise exception 'You must be signed in to accept the Terms.'
      using errcode = '28000';
  end if;

  if clean_version is null or char_length(clean_version) > 40 then
    raise exception 'That Terms version is not valid.'
      using errcode = '22023';
  end if;

  select p.terms_version
    into previous_version
    from public.profiles p
   where p.id = caller
     and p.account_status = 'active'
     for update;

  if not found then
    raise exception 'This account cannot accept the Terms.'
      using errcode = '42501';
  end if;

  update public.profiles
     set terms_version = clean_version,
         terms_accepted_at = now()
   where id = caller;

  -- One audit entry per version change, not one per click.
  if previous_version is distinct from clean_version then
    insert into public.audit_logs (user_id, action, entity_type, entity_id, details)
    values (
      caller,
      'accept_terms',
      'profile',
      caller::text,
      jsonb_build_object('version', clean_version)
    );
  end if;
end;
$$;

comment on function public.accept_terms(text) is
  'Records that the signed-in person accepted a Terms version. The server stamps the time and writes an audit entry.';

revoke all on function public.accept_terms(text) from public, anon;
grant execute on function public.accept_terms(text) to authenticated;
