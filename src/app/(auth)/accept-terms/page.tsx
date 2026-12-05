import type { Metadata } from "next";
import { Suspense } from "react";

import { AcceptTermsGate } from "@/components/auth/accept-terms-gate";
import { LoadingBlock } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Accept the Terms" };

/**
 * A long document to read, so this page uses the wide, single-column legal
 * layout rather than the split account layout used by login and register.
 */
export default function AcceptTermsPage() {
  return (
    <main id="main" className="px-5 pb-24 pt-8 md:px-6 md:pb-32 md:pt-12">
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-6">
        <Suspense fallback={<LoadingBlock label="Checking your account" />}>
          <AcceptTermsGate />
        </Suspense>
      </div>
    </main>
  );
}
