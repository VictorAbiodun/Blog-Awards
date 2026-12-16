"use client";

import Link from "next/link";
import { useCallback, useState } from "react";

import { AdminPage } from "@/components/layout/admin-shell";
import { Button } from "@/components/ui/button";
import { ErrorBlock, LoadingBlock, Notice } from "@/components/ui/feedback";
import { EAwardModal } from "@/components/winners/e-award-modal";
import { useAsync } from "@/hooks/use-async";
import { errorMessage } from "@/lib/error-message";
import { formatDate, formatNumber } from "@/lib/format";
import { api } from "@/services";
import type { ReportKind, Winner } from "@/types/domain";

const reports: Array<{ kind: ReportKind; label: string }> = [
  { kind: "payments", label: "Payments report (CSV)" },
  { kind: "votes", label: "Votes report (CSV)" },
  { kind: "audit", label: "Audit log (CSV)" },
];

export function AdminWinnersView() {
  const load = useCallback(async () => {
    const [winners, season] = await Promise.all([api.listAdminWinners(), api.getAdminSeason()]);
    return { winners, season: season.season };
  }, []);
  const { state, reload, refresh } = useAsync(load);
  const [message, setMessage] = useState<{ tone: "info" | "error"; text: string } | null>(null);
  const [publishingAll, setPublishingAll] = useState(false);
  const [selectedAward, setSelectedAward] = useState<Winner | null>(null);

  async function download(kind: ReportKind) {
    try {
      const csv = await api.exportReport(kind);
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `blog-award-${kind}-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      setMessage({ tone: "info", text: `${kind} report downloaded.` });
    } catch (error) {
      setMessage({ tone: "error", text: errorMessage(error) });
    }
  }

  async function publish(categoryId: string) {
    try {
      const winner = await api.publishWinner(categoryId);
      setMessage({ tone: "info", text: `Published: ${winner.artistName} for ${winner.categoryName}.` });
      refresh();
    } catch (error) {
      setMessage({ tone: "error", text: errorMessage(error) });
    }
  }

  async function publishAll(unpublished: Winner[]) {
    if (unpublished.length === 0) return;
    setPublishingAll(true);
    setMessage(null);
    let publishedCount = 0;
    const errors: string[] = [];

    for (const item of unpublished) {
      try {
        await api.publishWinner(item.categoryId);
        publishedCount += 1;
      } catch (error) {
        errors.push(`${item.categoryName}: ${errorMessage(error)}`);
      }
    }

    setPublishingAll(false);
    if (errors.length > 0) {
      setMessage({
        tone: "error",
        text: `Published ${publishedCount} winners. Some failed: ${errors.join(" · ")}`,
      });
    } else {
      setMessage({
        tone: "info",
        text: `Published all ${publishedCount} category winners! They are now live on /winners with downloadable E-Awards.`,
      });
    }
    refresh();
  }

  return (
    <AdminPage title="Winners">
      {state.status === "loading" ? <LoadingBlock label="Loading winners" /> : null}
      {state.status === "error" ? <ErrorBlock error={state.error} onRetry={reload} /> : null}
      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}
      {state.status === "ready" ? (
        (() => {
          const locked = state.data.season.votingStatus === "open";
          const unpublished = state.data.winners.filter(
            (w) => !w.publishedAt && w.artistName !== "No nominees yet" && w.artistName !== "No artists yet",
          );
          const publishedCount = state.data.winners.filter((w) => Boolean(w.publishedAt)).length;

          return (
            <>
              {locked ? (
                <div className="flex flex-col justify-between gap-4 bg-grey p-5 text-xl font-medium leading-[1.35] text-on-color md:flex-row md:items-center md:px-6">
                  <p>
                    Winners can be published only after voting closes. Voting is open now, so publishing is locked.
                  </p>
                  <Link
                    href="/admin/season"
                    className="w-fit shrink-0 bg-on-color px-4 py-2 text-base font-bold text-ink transition hover:opacity-90"
                  >
                    Go to Season &amp; Rules &rarr;
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col justify-between gap-4 bg-gold p-5 text-on-color md:flex-row md:items-center md:px-6">
                  <div>
                    <p className="font-display text-3xl uppercase leading-none md:text-4xl">
                      {unpublished.length > 0
                        ? "Ready to announce winners"
                        : "All category winners published"}
                    </p>
                    <p className="mt-1 text-base font-medium md:text-lg">
                      {publishedCount} of {state.data.winners.length} categories published. Preview or download any winner&apos;s official E-Award below.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {unpublished.length > 0 ? (
                      <Button
                        tone="black"
                        size="md"
                        disabled={publishingAll}
                        onClick={() => publishAll(unpublished)}
                      >
                        {publishingAll ? "Publishing all\u2026" : `Publish all (${unpublished.length})`}
                      </Button>
                    ) : null}
                    {publishedCount > 0 ? (
                      <Link
                        href="/winners"
                        className="inline-flex items-center bg-on-color/15 px-4 py-2.5 text-base font-bold text-on-color transition hover:bg-on-color/25"
                      >
                        View public /winners &rarr;
                      </Link>
                    ) : null}
                  </div>
                </div>
              )}

              <div className="grid gap-8 md:grid-cols-[1fr_400px] md:items-start md:gap-6">
                <section aria-labelledby="w-title" className="flex flex-col gap-5">
                  <h2 id="w-title" className="text-[30px] font-bold leading-[1.1]">
                    Winners by category &amp; E-Awards
                  </h2>
                  <ul className="flex flex-col gap-4">
                    {state.data.winners.map((winner) => {
                      const hasNominee =
                        winner.artistName !== "No nominees yet" && winner.artistName !== "No artists yet";
                      return (
                        <li
                          key={winner.categoryId}
                          className="flex flex-col justify-between gap-4 border border-border bg-elevated p-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <p className="text-base font-semibold uppercase tracking-wider text-gold">
                              {winner.categoryName}
                            </p>
                            <p className="text-2xl font-bold leading-[1.2] text-ink">
                              {winner.artistName}
                            </p>
                            <p className="text-base text-muted">
                              {formatNumber(winner.votes)} votes
                              {winner.publishedAt ? (
                                <span className="ml-2 font-semibold text-mint">
                                  &middot; Published {formatDate(winner.publishedAt)}
                                </span>
                              ) : null}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {hasNominee ? (
                              <Button
                                tone="ground"
                                size="sm"
                                onClick={() => setSelectedAward(winner)}
                              >
                                E-Award
                              </Button>
                            ) : null}

                            {winner.publishedAt ? null : locked ? (
                              <span className="bg-ground px-3 py-2 text-sm font-semibold text-muted">
                                Locked until voting closes
                              </span>
                            ) : hasNominee ? (
                              <Button size="sm" onClick={() => publish(winner.categoryId)}>
                                Publish winner
                              </Button>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>

                <section aria-labelledby="r-title" className="flex flex-col gap-4 bg-elevated p-5 md:p-7">
                  <h2 id="r-title" className="text-[30px] font-bold leading-[1.1]">
                    Export reports
                  </h2>
                  {reports.map((report) => (
                    <div key={report.kind} className="flex items-center justify-between gap-3">
                      <span className="text-xl font-medium">{report.label}</span>
                      <Button size="sm" onClick={() => download(report.kind)} aria-label={`Export ${report.label}`}>
                        Export
                      </Button>
                    </div>
                  ))}
                  <p className="text-base leading-[1.4] text-muted">
                    Only permitted reports are available. Exports never include passwords, secret keys or card data.
                  </p>
                </section>
              </div>

              <EAwardModal
                winner={selectedAward}
                seasonName={state.data.season.name}
                onClose={() => setSelectedAward(null)}
              />
            </>
          );
        })()
      ) : null}
    </AdminPage>
  );
}
