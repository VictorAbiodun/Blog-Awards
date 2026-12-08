-- Blog Award 2.0 - migration: Power Week double-points funding promo
--
-- Adds admin-controlled Power Week promotion fields to public.seasons:
--   * power_week_enabled (boolean, default true)
--   * power_week_ends_at (timestamptz, default Dec 15 2026 23:59:59 WAT)
--
-- During Power Week, funding_requests snapshot conversion_rate = 25 (₦50 = 2 points)
-- while keeping requested_amount_naira >= 50 and multiples of ₦50.
-- approve_funding_request already uses floor(p_actual_amount_naira / conversion_rate),
-- so any funding request created during Power Week is credited at the 2x rate atomically.

alter table public.seasons
  add column if not exists power_week_enabled boolean not null default true,
  add column if not exists power_week_ends_at timestamptz default '2026-12-15T23:59:59+01:00'::timestamptz;

update public.seasons
set
  power_week_enabled = true,
  power_week_ends_at = coalesce(power_week_ends_at, '2026-12-15T23:59:59+01:00'::timestamptz)
where is_current = true;
