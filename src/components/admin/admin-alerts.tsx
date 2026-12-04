"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { api } from "@/services";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function playLoudAlertSound(ctx: AudioContext | null) {
  if (!ctx) return;
  try {
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const notes = [880, 1174.66, 1318.51, 1760]; // A5 -> D6 -> E6 -> A6 loud chime
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.001, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.9, now + i * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.36);
    });
  } catch {
    // Ignore audio errors if blocked by browser
  }
}

export function AdminAlerts() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIosInstallable, setIsIosInstallable] = useState(false);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | "unsupported">("default");
  const [dismissed, setDismissed] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastPendingCountRef = useRef<number | null>(null);
  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);

  const unlockAudio = useCallback(() => {
    if (typeof window === "undefined") return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === "suspended") {
      void audioCtxRef.current.resume();
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Register service worker for PWA install + iOS/Android notifications
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          swRegRef.current = reg;
        })
        .catch(() => {});
    }

    // Check notification support & permission. Defer the state write so the
    // effect does not trigger a cascading render before hydration finishes.
    const permission: NotificationPermission | "unsupported" =
      "Notification" in window ? Notification.permission : "unsupported";
    queueMicrotask(() => setNotifPermission(permission));

    // Detect iOS Safari not yet added to Home Screen
    const ua = window.navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);
    if (isIos && !isStandalone) {
      queueMicrotask(() => setIsIosInstallable(true));
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  // Poll for new pending payment notifications every 15 seconds
  useEffect(() => {
    let active = true;

    async function checkPendingPayments() {
      try {
        const overview = await api.getAdminFundingOverview();
        if (!active) return;

        const current = overview.pendingCount;
        const previous = lastPendingCountRef.current;
        lastPendingCountRef.current = current;

        if (previous !== null && current > previous) {
          const added = current - previous;
          playLoudAlertSound(audioCtxRef.current);

          const title = "New Payment Notification";
          const body = `${added} new payment${added > 1 ? "s" : ""} waiting for verification (${current} pending).`;

          if ("Notification" in window && Notification.permission === "granted") {
            if (swRegRef.current?.showNotification) {
              void swRegRef.current.showNotification(title, {
                body,
                icon: "/icon.svg",
                tag: "pending-funding",
              });
            } else {
              new Notification(title, { body, icon: "/icon.svg", tag: "pending-funding" });
            }
          }
        }
      } catch {
        // Ignore transient polling errors
      }
    }

    void checkPendingPayments();
    const timer = window.setInterval(checkPendingPayments, 15_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  async function handleInstall() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstallPrompt(null);
    }
  }

  async function handleEnableNotifications() {
    unlockAudio();
    if ("Notification" in window) {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
      if (result === "granted") {
        playLoudAlertSound(audioCtxRef.current);
      }
    }
  }

  const showInstall = Boolean(installPrompt) || isIosInstallable;
  const showNotifPrompt = notifPermission === "default";

  if (dismissed || (!showInstall && !showNotifPrompt)) {
    return null;
  }

  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-gold/40 bg-elevated px-4 py-3 text-sm md:text-base">
      <div className="flex flex-col gap-0.5">
        <p className="font-bold text-ink">Admin App &amp; Payment Alerts</p>
        {isIosInstallable ? (
          <p className="text-muted">
            On iPhone: tap <span className="font-semibold text-ink">Share</span> &rarr;{" "}
            <span className="font-semibold text-ink">Add to Home Screen</span> to install and receive payment alerts.
          </p>
        ) : (
          <p className="text-muted">
            Install the admin app and enable notifications to hear a loud alert whenever a user submits a payment.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {installPrompt ? (
          <Button type="button" size="sm" onClick={handleInstall}>
            Install App
          </Button>
        ) : null}
        {showNotifPrompt ? (
          <Button type="button" size="sm" tone="elevated" onClick={handleEnableNotifications}>
            Enable Sound &amp; Alerts
          </Button>
        ) : null}
        <button
          type="button"
          onClick={() => {
            unlockAudio();
            setDismissed(true);
          }}
          className="px-2 py-1 text-xs font-semibold text-muted hover:text-ink"
          aria-label="Dismiss"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
