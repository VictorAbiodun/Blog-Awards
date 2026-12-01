"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/feedback";
import { errorMessage } from "@/lib/error-message";
import { api } from "@/services";

export function GoogleButton({ next }: { next?: string | null }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function start() {
    setProblem(null);
    setBusy(true);
    try {
      await api.loginWithGoogle({ next });
    } catch (error) {
      setProblem(errorMessage(error));
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {problem ? <Notice>{problem}</Notice> : null}
      <Button type="button" tone="elevated" size="lg" full disabled={busy} onClick={start}>
        {busy ? "Opening Google\u2026" : "Continue with Google"}
      </Button>
    </div>
  );
}

export function AuthDivider() {
  return (
    <p className="flex items-center gap-3 text-base font-semibold uppercase tracking-wide text-muted">
      <span className="h-px flex-1 bg-elevated" />
      or
      <span className="h-px flex-1 bg-elevated" />
    </p>
  );
}
