-- Blog Award 2.0 - migration 14: harden admin SECURITY DEFINER RPCs
--
-- Security fixes:
--   1. Revoke direct client execution (PUBLIC, anon, authenticated) on
--      set_user_role, approve_funding_request, and reject_funding_request.
--      These functions trust a caller-supplied admin/operator UUID and are
--      already invoked exclusively via Next.js server routes using service_role.
--   2. Prevent anon/authenticated callers from probing arbitrary user UUIDs
--      via is_admin(uuid) and is_super_admin(uuid), while preserving
--      parameterless is_admin() / is_super_admin() for RLS policies.

-- 1. Restrict privileged admin RPCs to service_role only
revoke execute on function public.set_user_role(uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.set_user_role(uuid, text, uuid) to service_role;

revoke execute on function public.approve_funding_request(uuid, integer, uuid) from public, anon, authenticated;
grant execute on function public.approve_funding_request(uuid, integer, uuid) to service_role;

revoke execute on function public.reject_funding_request(uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.reject_funding_request(uuid, text, uuid) to service_role;

-- 2. Prevent arbitrary UUID probing via is_admin(uuid) and is_super_admin(uuid)
create or replace function public.is_admin(p_user_id uuid default null)
returns boolean
language plpgsql
security definer
stable
set search_path = ''
as $$
declare
  check_id uuid;
  user_role text;
begin
  if p_user_id is not null
    and p_user_id is distinct from (select auth.uid())
    and coalesce(current_setting('request.jwt.claim.role', true), '') in ('anon', 'authenticated')
  then
    return false;
  end if;

  check_id := coalesce(p_user_id, (select auth.uid()));
  if check_id is null then
    return false;
  end if;

  select role into user_role
  from public.user_roles
  where user_id = check_id;

  return user_role in ('admin', 'super_admin');
end;
$$;

create or replace function public.is_super_admin(p_user_id uuid default null)
returns boolean
language plpgsql
security definer
stable
set search_path = ''
as $$
declare
  check_id uuid;
  user_role text;
begin
  if p_user_id is not null
    and p_user_id is distinct from (select auth.uid())
    and coalesce(current_setting('request.jwt.claim.role', true), '') in ('anon', 'authenticated')
  then
    return false;
  end if;

  check_id := coalesce(p_user_id, (select auth.uid()));
  if check_id is null then
    return false;
  end if;

  select role into user_role
  from public.user_roles
  where user_id = check_id;

  return user_role = 'super_admin';
end;
$$;
