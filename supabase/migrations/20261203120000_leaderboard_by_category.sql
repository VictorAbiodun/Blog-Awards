-- Blog Award 2.0 - migration 17: public leaderboard grouped by category
--
-- The public leaderboard used to read artists.votes, a single running total
-- across every category. An artist nominated in more than one category
-- therefore appeared once, under whichever category happened to be first, with
-- all of their votes added together.
--
-- The per-category tallies already exist on public.votes (category_id). This
-- read-only function returns one row per (category, published artist) for a
-- season, using only the confirmed votes cast in that category.
--
-- Security notes:
--   * SECURITY DEFINER lets anonymous visitors read the aggregate without
--     weakening the RLS policy on public.votes (which stays: own votes or
--     admin only).
--   * Nothing personal is returned: only category names, published artist
--     names/slugs and vote totals.
--   * search_path is empty and every object is schema-qualified.

create or replace function public.get_category_leaderboard(p_season_id uuid default null)
returns table (
  category_id uuid,
  category_name text,
  category_display_order integer,
  artist_id uuid,
  artist_slug text,
  artist_name text,
  votes bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  with target_season as (
    select coalesce(
      p_season_id,
      (
        select s.id
        from public.seasons s
        where s.is_current = true
        order by s.created_at desc
        limit 1
      )
    ) as id
  ),
  tallies as (
    select
      v.artist_id,
      v.category_id,
      sum(v.votes)::bigint as total_votes
    from public.votes v
    cross join target_season ts
    where v.status = 'confirmed'
      and v.season_id = ts.id
    group by v.artist_id, v.category_id
  )
  select
    c.id,
    c.name,
    c.display_order,
    a.id,
    a.slug,
    a.name,
    coalesce(t.total_votes, 0)
  from target_season ts
  join public.categories c on c.season_id = ts.id
  join public.artist_categories ac on ac.category_id = c.id
  join public.artists a on a.id = ac.artist_id and a.status = 'published'
  left join tallies t on t.artist_id = a.id and t.category_id = c.id
  order by
    c.display_order asc,
    c.name asc,
    coalesce(t.total_votes, 0) desc,
    a.name asc;
$$;

comment on function public.get_category_leaderboard(uuid) is
  'Public leaderboard: confirmed votes per published artist per category for a season (defaults to the current season).';

revoke all on function public.get_category_leaderboard(uuid) from public;
grant execute on function public.get_category_leaderboard(uuid) to anon, authenticated, service_role;
