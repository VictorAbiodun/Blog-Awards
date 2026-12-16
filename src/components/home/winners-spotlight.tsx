"use client";

import { useEffect, useState } from "react";

import { Button, LinkButton } from "@/components/ui/button";
import { EAwardModal } from "@/components/winners/e-award-modal";
import { initials } from "@/lib/format";
import { api } from "@/services";
import { DEMO_CHANGE_EVENT } from "@/services/demo/store";
import type { Season, Winner } from "@/types/domain";

export function WinnersSpotlight() {
  const [winners, setWinners] = useState<Winner[]>([]);
  const [season, setSeason] = useState<Season | null>(null);
  const [selectedWinner, setSelectedWinner] = useState<Winner | null>(null);

  useEffect(() => {
    let cancelled = false;
    function load() {
      Promise.all([api.listWinners(), api.getSeason()]).then(
        ([list, currentSeason]) => {
          if (cancelled) return;
          setWinners(list);
          setSeason(currentSeason);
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
  }, []);

  if (winners.length === 0) return null;

  return (
    <section
      aria-labelledby="home-winners-title"
      className="border-y border-gold/30 bg-surface px-5 py-14 md:px-6 md:py-20"
    >
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-block bg-gold px-3 py-0.5 font-display text-base uppercase tracking-wider text-on-color">
            {season?.name ?? "2026 Awards"} &middot; Official Results
          </span>
          <h2
            id="home-winners-title"
            className="mt-3 font-display text-[14vw] uppercase leading-[0.88] tracking-[-0.02em] md:text-[min(8.5vw,7.5rem)]"
          >
            MEET THE WINNERS.
          </h2>
        </div>
        <LinkButton href="/winners" size="md">
          All winners &amp; E-Awards &rarr;
        </LinkButton>
      </div>

      <ul className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {winners.map((winner) => (
          <li
            key={winner.categoryId}
            className="flex flex-col justify-between gap-5 border border-gold/25 bg-ground p-5"
          >
            <div className="flex items-center gap-4">
              {winner.artistImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={winner.artistImageUrl}
                  alt={winner.artistName}
                  className="size-16 shrink-0 rounded-full border-2 border-gold object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-elevated font-display text-3xl leading-none text-gold"
                >
                  {initials(winner.artistName)}
                </span>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold uppercase tracking-wider text-gold">
                  {winner.categoryName}
                </p>
                <p className="font-display text-3xl uppercase leading-[0.95] text-ink md:text-4xl">
                  {winner.artistName}
                </p>
              </div>
            </div>

            <Button size="sm" full onClick={() => setSelectedWinner(winner)}>
              View &amp; Download E-Award
            </Button>
          </li>
        ))}
      </ul>

      <EAwardModal
        winner={selectedWinner}
        seasonName={season?.name}
        onClose={() => setSelectedWinner(null)}
      />
    </section>
  );
}
