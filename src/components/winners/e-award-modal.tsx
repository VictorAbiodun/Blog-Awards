"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Trophy3DViewer, type Trophy3DViewerHandle } from "@/components/winners/trophy-3d-viewer";
import { eAwardFilename } from "@/lib/e-award";
import type { Winner } from "@/types/domain";

interface EAwardModalProps {
  winner: Winner | null;
  seasonName?: string;
  onClose: () => void;
}

export function EAwardModal({ winner, seasonName, onClose }: EAwardModalProps) {
  const viewerRef = useRef<Trophy3DViewerHandle>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleDownload() {
    if (!winner || !viewerRef.current) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      const dataUrl = await viewerRef.current.captureStudioPoster();
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = eAwardFilename(winner.artistName, winner.categoryName);
      link.click();
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : "Could not export 3D E-Award PNG.");
    } finally {
      setDownloading(false);
    }
  }

  function handleCopyCaption() {
    if (!winner || !navigator?.clipboard?.writeText) return;
    const caption = `🏆 Congratulations to ${winner.artistName} — Official Winner of ${winner.categoryName} at Blog Award 2.0!`;
    void navigator.clipboard.writeText(caption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <Dialog
      open={winner !== null}
      onClose={() => {
        setDownloadError(null);
        onClose();
      }}
      title={winner ? `${winner.artistName} — 3D E-Award` : "Official 3D E-Award"}
    >
      {winner ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-semibold uppercase tracking-wider text-gold">
              {winner.categoryName}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className="border border-ink/20 bg-ground px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-ink transition hover:border-gold hover:text-gold"
              >
                {autoRotate ? "Pause spin" : "Auto-spin"}
              </button>
              <button
                type="button"
                onClick={() => viewerRef.current?.resetView()}
                className="border border-ink/20 bg-ground px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-ink transition hover:border-gold hover:text-gold"
              >
                Reset view
              </button>
            </div>
          </div>

          <Trophy3DViewer
            ref={viewerRef}
            artistName={winner.artistName}
            categoryName={winner.categoryName}
            seasonName={seasonName}
            autoRotate={autoRotate}
          />

          {downloadError ? <p className="text-sm text-orange">{downloadError}</p> : null}

          <p className="text-base text-muted">
            Spin the 3D trophy to your favorite angle, then download a high-resolution PNG (1080 &times; 1350) ready for Instagram, X, or WhatsApp.
          </p>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button size="lg" full disabled={downloading} onClick={handleDownload}>
              {downloading ? "Rendering PNG\u2026" : "Download 3D E-Award (PNG)"}
            </Button>
            <Button tone="ground" size="lg" full onClick={handleCopyCaption}>
              {copied ? "Caption copied!" : "Copy share text"}
            </Button>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}
