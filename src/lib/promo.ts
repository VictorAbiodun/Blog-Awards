import type { Season } from "@/types/domain";

export const POWER_WEEK_NAME = "Power Week";
export const POWER_WEEK_MULTIPLIER = 2;
/** Default end of Power Week: final day December 15, 2026 at 23:59:59 WAT (UTC+1). */
export const DEFAULT_POWER_WEEK_ENDS_AT = "2026-12-15T23:59:59+01:00";

export type PowerWeekSeason = Pick<Season, "powerWeekEnabled" | "powerWeekEndsAt">;

/**
 * Returns true when Power Week is toggled on and has not yet passed its end timestamp.
 */
export function isPowerWeekActive(
  season: Partial<PowerWeekSeason> | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!season?.powerWeekEnabled) return false;
  if (!season.powerWeekEndsAt) return true;
  const endsMs = new Date(season.powerWeekEndsAt).getTime();
  if (!Number.isFinite(endsMs)) return true;
  return endsMs > now.getTime();
}

/**
 * Effective Naira-per-point conversion rate.
 * Normally ₦50 = 1 point (rate = 50). During Power Week, ₦50 = 2 points (rate = 25).
 */
export function effectiveNairaPerPoint(baseNairaPerPoint: number, powerWeekActive: boolean): number {
  const base = Number.isFinite(baseNairaPerPoint) && baseNairaPerPoint > 0 ? baseNairaPerPoint : 50;
  return powerWeekActive ? Math.max(1, Math.floor(base / POWER_WEEK_MULTIPLIER)) : base;
}

/**
 * Calculates funding points for a Naira amount using integer math.
 */
export function calculateFundingPoints(amountNaira: number, conversionRate: number): number {
  if (!Number.isFinite(amountNaira) || amountNaira <= 0) return 0;
  const rate = Number.isFinite(conversionRate) && conversionRate > 0 ? conversionRate : 50;
  return Math.floor(amountNaira / rate);
}

/**
 * Formats a human-friendly countdown string (e.g. "7d 8h 42m left") or null if expired/no end date.
 */
export function formatPowerWeekCountdown(endsAt: string | null | undefined, now: Date = new Date()): string | null {
  if (!endsAt) return null;
  const diffMs = new Date(endsAt).getTime() - now.getTime();
  if (!Number.isFinite(diffMs) || diffMs <= 0) return null;

  const totalMinutes = Math.floor(diffMs / 60_000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return `${days}d ${hours}h ${minutes}m left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${Math.max(1, minutes)}m left`;
}

export function formatPowerWeekEndDate(endsAt: string | null | undefined): string {
  if (!endsAt) return "December 15";
  const date = new Date(endsAt);
  if (Number.isNaN(date.getTime())) return "December 15";
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "long",
  }).format(date);
}
