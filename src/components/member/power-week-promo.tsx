"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useUser } from "@/hooks/session";
import {
  formatPowerWeekCountdown,
  formatPowerWeekEndDate,
  isPowerWeekActive,
  POWER_WEEK_NAME,
} from "@/lib/promo";
import { api } from "@/services";
import { DEMO_CHANGE_EVENT } from "@/services/demo/store";
import type { Season } from "@/types/domain";

const STORAGE_PREFIX = "ba_power_week_seen:";

export function clearPowerWeekSeenFlags() {
  if (typeof window === "undefined") return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.sessionStorage.length; i += 1) {
      const key = window.sessionStorage.key(i);
      if (key?.startsWith(STORAGE_PREFIX)) keys.push(key);
    }
    for (const key of keys) window.sessionStorage.removeItem(key);
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function PowerWeekMemberPromo() {
  const user = useUser();
  const pathname = usePathname();
  const router = useRouter();

  const [season, setSeason] = useState<Season | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const userId = user?.id ?? null;

  useEffect(() => {
    let cancelled = false;

    function fetchSeason() {
      api.getSeason().then(
        (current) => {
          if (cancelled) return;
          setSeason(current);

          if (!userId || !isPowerWeekActive(current)) return;
          const storageKey = `${STORAGE_PREFIX}${userId}:${current.powerWeekEndsAt ?? "open"}`;
          try {
            if (window.sessionStorage.getItem(storageKey)) return;
            window.sessionStorage.setItem(storageKey, "1");
          } catch {
            // If sessionStorage is unavailable, still show the modal once
          }
          setModalOpen(true);
        },
        () => {
          // Non-blocking: promo fails silently if season cannot be loaded
        },
      );
    }

    fetchSeason();
    window.addEventListener(DEMO_CHANGE_EVENT, fetchSeason);
    return () => {
      cancelled = true;
      window.removeEventListener(DEMO_CHANGE_EVENT, fetchSeason);
    };
  }, [userId]);

  const active = isPowerWeekActive(season, new Date(nowMs));
  const endsAt = season?.powerWeekEndsAt ?? null;

  // Keep countdown fresh every 30s
  useEffect(() => {
    if (!active || !endsAt) return;
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30_000);
    return () => window.clearInterval(interval);
  }, [active, endsAt]);

  if (!active) return null;

  const countdown = endsAt ? formatPowerWeekCountdown(endsAt, new Date(nowMs)) : null;
  const endDateLabel = formatPowerWeekEndDate(endsAt);
  const onWalletPage = pathname === "/wallet";

  function handleFundNow() {
    setModalOpen(false);
    if (!onWalletPage) {
      router.push("/wallet");
    }
  }

  return (
    <>
      {/* Persistent Member Banner */}
      <aside
        aria-label={`${POWER_WEEK_NAME} double points promotion`}
        className="border-b border-on-color/15 bg-gold px-5 py-3 text-on-color md:px-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-block bg-on-color px-2 py-0.5 font-display text-base uppercase tracking-wider text-gold">
              {POWER_WEEK_NAME} &middot; 2X
            </span>
            <p className="text-base font-semibold leading-snug md:text-lg">
              <strong>₦50 = 2 Points</strong> on every wallet funding through{" "}
              <span className="underline decoration-on-color/40 underline-offset-4">{endDateLabel}</span>.
            </p>
            {countdown ? (
              <span className="bg-on-color/10 px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-wider">
                {countdown}
              </span>
            ) : null}
          </div>

          {!onWalletPage ? (
            <Link
              href="/wallet"
              className="inline-flex items-center gap-1.5 bg-on-color px-3.5 py-1.5 text-sm font-bold text-gold transition hover:opacity-90"
            >
              Fund wallet &rarr;
            </Link>
          ) : (
            <span className="text-sm font-bold uppercase tracking-wider opacity-85">
              2x rate active below
            </span>
          )}
        </div>
      </aside>

      {/* Post-Login Welcome Pop-up Modal */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`${POWER_WEEK_NAME} is live.`}
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2 bg-gold p-5 text-on-color">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="bg-on-color px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-gold">
                Limited Event &middot; 2X Points
              </span>
              {countdown ? (
                <span className="font-mono text-xs font-bold uppercase tracking-wider">
                  {countdown}
                </span>
              ) : null}
            </div>
            <p className="font-display text-6xl uppercase leading-[0.88] tracking-[-0.02em] md:text-7xl">
              ₦50 = 2 Points
            </p>
            <p className="text-base font-medium leading-snug md:text-lg">
              Double points on every wallet funding all week long — ends on the final day,{" "}
              <strong>{endDateLabel}</strong>.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 bg-ground p-3 text-center">
            <div className="p-2">
              <p className="text-sm text-muted">₦500</p>
              <p className="font-display text-3xl leading-tight text-gold">20 PTS</p>
              <p className="text-xs text-muted line-through">10 pts</p>
            </div>
            <div className="border-x border-border p-2">
              <p className="text-sm text-muted">₦1,000</p>
              <p className="font-display text-3xl leading-tight text-gold">40 PTS</p>
              <p className="text-xs text-muted line-through">20 pts</p>
            </div>
            <div className="p-2">
              <p className="text-sm text-muted">₦5,000</p>
              <p className="font-display text-3xl leading-tight text-gold">200 PTS</p>
              <p className="text-xs text-muted line-through">100 pts</p>
            </div>
          </div>

          <p className="text-base leading-relaxed text-muted">
            Every transfer you make during {POWER_WEEK_NAME} locks in the <strong>2x rate</strong> automatically.
          </p>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button size="lg" full onClick={handleFundNow}>
              Fund wallet &amp; get 2x points
            </Button>
            <Button tone="ground" size="lg" full onClick={() => setModalOpen(false)}>
              Got it
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
