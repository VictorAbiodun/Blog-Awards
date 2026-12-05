import type { Metadata } from "next";
import { Suspense } from "react";

import { ContinueRedirect } from "@/components/auth/continue-redirect";

export const metadata: Metadata = { title: "Signing in" };

export default function ContinuePage() {
  return (
    <main id="main">
      <Suspense fallback={null}>
        <ContinueRedirect />
      </Suspense>
    </main>
  );
}
