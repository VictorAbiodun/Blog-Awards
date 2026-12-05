"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { AwardsAnnouncement } from "@/components/legal/awards-announcement";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/field";
import { LoadingBlock, Notice } from "@/components/ui/feedback";
import { useSession } from "@/hooks/session";
import { errorMessage } from "@/lib/error-message";
import { safeNext } from "@/lib/form";
import { needsTermsAcceptance, TERMS_EFFECTIVE_DATE, TERMS_VERSION } from "@/lib/terms";
import { api } from "@/services";

/**
 * The one screen a signed-in person must pass before they can use the site
 * again after the Terms change. Acceptance is recorded on the server (version,
 * date and time), so it is evidence, not a local flag.
 */
export function AcceptTermsGate() {
  const router = useRouter();
  const params = useSearchParams();
  const { session, refresh, signOut } = useSession();
  const [accepted, setAccepted] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const requested = safeNext(params.get("next"), "/dashboard");
  const next = requested.startsWith("/accept-terms") ? "/dashboard" : requested;
  const acceptPath = `/accept-terms?next=${encodeURIComponent(next)}`;

  const signedIn = session.status === "signedIn";
  const alreadyAccepted = signedIn && !needsTermsAcceptance(session.user);

  // Straight after login the context can still hold the previous "signed out"
  // answer for a moment. Re-read it once before sending anyone back to login.
  const rechecked = useRef(false);

  useEffect(() => {
    if (session.status === "signedOut") {
      if (!rechecked.current) {
        rechecked.current = true;
        void refresh();
        return;
      }
      router.replace(`/login?next=${encodeURIComponent(acceptPath)}`);
    } else if (alreadyAccepted) {
      router.replace(next);
    }
  }, [session, alreadyAccepted, acceptPath, next, refresh, router]);

  if (!signedIn || alreadyAccepted) {
    return <LoadingBlock label="Checking your account" />;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!accepted) {
      setProblem("Please tick the box to confirm that you accept the Terms.");
      return;
    }
    setProblem(null);
    setBusy(true);
    try {
      await api.acceptTerms(TERMS_VERSION);
      // Wait for the context to see the acceptance, or the guard on the next
      // page would send the person straight back here.
      await refresh();
      router.replace(next);
    } catch (error) {
      setProblem(errorMessage(error));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <h1 className="font-display text-[44px] uppercase leading-[0.9] tracking-[-0.02em] md:text-[64px]">
          Before you continue
        </h1>
        <p className="text-lg leading-[1.45] text-muted">
          We have updated the Terms for the 2026 Season. Please read the announcement below and accept
          the Terms to carry on using your account.
        </p>
      </div>

      {problem ? <Notice>{problem}</Notice> : null}

      <div className="flex flex-col gap-3 border border-ink/15 p-4 md:p-5">
        <p className="text-lg font-bold uppercase tracking-[0.06em]">Important announcement</p>
        <AwardsAnnouncement />
      </div>

      <p className="text-lg">
        <Link href="/terms" target="_blank" className="font-semibold underline underline-offset-4">
          Read the full Terms and Conditions
        </Link>{" "}
        <span className="text-muted">(opens in a new tab)</span>
      </p>

      <Checkbox
        checked={accepted}
        onChange={(event) => setAccepted(event.target.checked)}
        label={
          <>
            I have read and accept the{" "}
            <Link href="/terms" target="_blank" className="underline underline-offset-2">
              Terms and Conditions
            </Link>{" "}
            (version {TERMS_EFFECTIVE_DATE}) and the{" "}
            <Link href="/privacy" target="_blank" className="underline underline-offset-2">
              Privacy policy
            </Link>
            .
          </>
        }
      />

      <Button type="submit" size="lg" full disabled={busy}>
        {busy ? "Recording your acceptance\u2026" : "Accept and continue"}
      </Button>

      <p className="text-lg text-muted">
        Do not agree?{" "}
        <button
          type="button"
          onClick={() => void signOut()}
          className="font-semibold text-ink underline underline-offset-4"
        >
          Log out
        </button>{" "}
        and come back any time.
      </p>
    </form>
  );
}
