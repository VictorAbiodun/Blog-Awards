import type { Metadata } from "next";
import { Suspense } from "react";

import { ContinueAuth } from "@/components/auth/continue-auth";
import { AuthSplit } from "@/components/layout/auth-split";

export const metadata: Metadata = { title: "Signing you in" };

export default function ContinuePage() {
  return (
    <AuthSplit
      tone="mint"
      headline={"ONE\nMOMENT."}
      sentence="Finishing sign-in and taking you to your account."
      title="Signing you in"
    >
      <Suspense fallback={<p className="text-xl text-muted animate-pulse">Signing you in&hellip;</p>}>
        <ContinueAuth />
      </Suspense>
    </AuthSplit>
  );
}
