"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { api } from "@/services";
import { DEMO_CHANGE_EVENT } from "@/services/demo/store";
import type { Season, Winner } from "@/types/domain";

const STORAGE_KEY = "ba_winners_announced_seen_v1";

export function WinnersAnnouncement() {
  const pathname = usePathname();
  const router = useRouter();

  const [winners, setWinners] = useState<Winner[]>([]);
  const [season, setSeason] = useState<Season | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const onWinnersPage = pathname === "/winners";

  useEffect(() => {
    let cancelled = false;

    function load() {
      Promise.all([api.listWinners(), api.getSeason()]).then(
        ([list, currentSeason]) => {
          if (cancelled) return;
          setWinners(list);
          setSeason(currentSeason);

          if (list.length === 0 || onWinnersPage) return;
          const key = `${STORAGE_KEY}:${currentSeason.id}:${list.length}`;
          try {
            if (window.sessionStorage.getItem(key)) return;
            window.sessionStorage.setItem(key, "1");
          } catch {
            // Ignore storage restrictions
          }
          setModalOpen(true);
        },
        () => undefined,
      );
    }

    load();
    window.addEventListener(DEMO_CHANGE_EVENT, load);
    return () => {
      cancelled = true;
      window.removeEventListener(DEMO_CHANGE_EVENT, load);
    };
  }, [onWinnersPage]);

  if (winners.length === 0) return null;

  const seasonLabel = season?.name ?? "2026 Awards";

  function handleViewWinners() {
    setModalOpen(false);
    if (!onWinnersPage) {
      router.push("/winners");
    }
  }

  return (
    <>
      {/* Celebratory Persistent Banner */}
      {!onWinnersPage ? (
        <aside
          aria-label="Official winners announced"
          className="border-b border-on-color/15 bg-gold px-5 py-3 text-on-color md:px-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-block bg-on-color px-2.5 py-0.5 font-display text-base uppercase tracking-wider text-gold">
                {seasonLabel} &middot; Official Winners
              </span>
              <p className="text-base font-semibold leading-snug md:text-lg">
                The winners are officially out — view every category winner and download their official E-Awards.
              </p>
            </div>
            <Link
              href="/winners"
              className="inline-flex items-center gap-1.5 bg-on-color px-4 py-1.5 text-sm font-bold text-gold transition hover:opacity-90"
            >
              View winners &rarr;
            </Link>
          </div>
        </aside>
      ) : null}

      {/* Celebratory Pop-Up Modal */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="The winners are here."
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2 bg-gold p-5 text-on-color">
            <span className="w-fit bg-on-color px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-gold">
              {seasonLabel} &middot; Official Announcement
            </span>
            <p className="font-display text-6xl uppercase leading-[0.88] tracking-[-0.02em] md:text-7xl">
              Official Winners Announced
            </p>
            <p className="text-base font-medium leading-snug md:text-lg">
              Celebrating the winners across {winners.length}{" "}
              {winners.length === 1 ? "category" : "categories"} — complete with official downloadable E-Awards.
            </p>
          </div>

          <ul className="flex max-h-[210px] flex-col divide-y divide-border overflow-y-auto bg-ground px-4 py-2">
            {winners.slice(0, 6).map((w) => (
              <li key={w.categoryId} className="flex items-baseline justify-between gap-3 py-2.5">
                <span className="text-sm uppercase tracking-wider text-gold">{w.categoryName}</span>
                <span className="font-display text-2xl uppercase leading-none text-ink">
                  {w.artistName}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button size="lg" full onClick={handleViewWinners}>
              View Winners &amp; E-Awards
            </Button>
            <Button tone="ground" size="lg" full onClick={() => setModalOpen(false)}>
              Close
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
