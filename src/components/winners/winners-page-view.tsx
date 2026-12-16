"use client";

import Link from "next/link";
import { useCallback, useState } from "react";

import { Button, LinkButton } from "@/components/ui/button";
import { ErrorBlock, LoadingBlock } from "@/components/ui/feedback";
import { EAwardModal } from "@/components/winners/e-award-modal";
import { useAsync } from "@/hooks/use-async";
import { initials } from "@/lib/format";
import { api } from "@/services";
import type { Winner } from "@/types/domain";

export function WinnersPageView() {
  const load = useCallback(async () => {
    const [winners, season] = await Promise.all([api.listWinners(), api.getSeason()]);
    return { winners, season };
  }, []);

  const { state, reload } = useAsync(load);
  const [selectedWinner, setSelectedWinner] = useState<Winner | null>(null);

  if (state.status === "loading") return <LoadingBlock label="Loading official winners" />;
  if (state.status === "error") return <ErrorBlock error={state.error} onRetry={reload} />;

  const { winners, season } = state.data;

  return (
    <div className="pb-20 md:pb-28">
      {/* Hero Masthead */}
      <section className="px-5 pb-10 pt-8 md:px-6 md:pb-16 md:pt-14">
        <span className="inline-block bg-gold px-3 py-1 font-display text-lg uppercase tracking-wider text-on-color">
          {season.name} &middot; Official Winners
        </span>
        <h1 className="mt-4 font-display text-[18vw] uppercase leading-[0.88] tracking-[-0.02em] md:text-[min(12.5vw,11.5rem)]">
          THE WINNERS.
        </h1>
        <p className="mt-4 max-w-[680px] text-xl leading-[1.45] text-muted md:text-2xl">
          {winners.length > 0
            ? "Celebrating the official winners across every category. Select any winner to view and download their official Blog Award 2.0 E-Award."
            : "Official winners will be revealed right here as soon as results are published."}
        </p>
      </section>

      {winners.length === 0 ? (
        <section className="px-5 md:px-6">
          <div className="flex flex-col items-start gap-5 bg-elevated p-6 md:p-10">
            <p className="font-display text-4xl uppercase leading-none text-gold md:text-5xl">
              Announcement Coming Soon
            </p>
            <p className="max-w-[540px] text-xl text-muted">
              Voting is wrapping up and the official winners and E-Awards will be unveiled here shortly.
            </p>
            <div className="flex flex-wrap gap-3">
              <LinkButton href="/nominees" size="md">
                View nominees
              </LinkButton>
              <LinkButton href="/leaderboard" tone="ground" size="md">
                View leaderboard
              </LinkButton>
            </div>
          </div>
        </section>
      ) : (
        <section aria-label="Published winners by category" className="px-5 md:px-6">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {winners.map((winner) => (
              <li
                key={winner.categoryId}
                className="flex flex-col justify-between gap-6 border border-gold/30 bg-elevated p-5 md:p-7"
              >
                <div className="flex flex-col gap-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="bg-gold px-2.5 py-0.5 font-display text-base uppercase tracking-wider text-on-color">
                      Official Winner
                    </span>
                    <span className="text-sm font-semibold uppercase tracking-wider text-gold">
                      {season.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    {winner.artistImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={winner.artistImageUrl}
                        alt={winner.artistName}
                        className="size-20 shrink-0 rounded-full border-2 border-gold object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex size-20 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-ground font-display text-4xl leading-none text-gold"
                      >
                        {initials(winner.artistName)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="text-base font-semibold uppercase tracking-wider text-gold">
                        {winner.categoryName}
                      </p>
                      <h2 className="mt-0.5 font-display text-4xl uppercase leading-[0.95] text-ink md:text-5xl">
                        {winner.artistName}
                      </h2>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-t border-ink/10 pt-4">
                  <Button size="md" full onClick={() => setSelectedWinner(winner)}>
                    View &amp; Download E-Award
                  </Button>
                  {winner.artistSlug ? (
                    <Link
                      href={`/nominees/${winner.artistSlug}`}
                      className="py-1.5 text-center text-base font-medium text-muted underline-offset-4 hover:text-ink hover:underline"
                    >
                      View artist profile &rarr;
                    </Link>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <EAwardModal
        winner={selectedWinner}
        seasonName={season.name}
        onClose={() => setSelectedWinner(null)}
      />
    </div>
  );
}
