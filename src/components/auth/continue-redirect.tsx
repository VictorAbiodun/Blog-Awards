"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

import { LoadingBlock } from "@/components/ui/feedback";
import { useSession } from "@/hooks/session";
import { safeNext } from "@/lib/form";
import { needsTermsAcceptance } from "@/lib/terms";

/**
 * Where every sign-in lands, including Google. It sends the person on to the
 * page they wanted, or to the Terms gate when they have not accepted the
 * current version yet.
 */
export function ContinueRedirect() {
  const router = useRouter();
  const params = useSearchParams();
  const { session, refresh } = useSession();
  const target = safeNext(params.get("next"), "/dashboard");
  const rechecked = useRef(false);

  useEffect(() => {
    if (session.status === "loading") return;

    if (session.status === "signedOut") {
      // Give the context one fresh read before deciding nobody is signed in.
      if (!rechecked.current) {
        rechecked.current = true;
        refresh();
        return;
      }
      router.replace(`/login?next=${encodeURIComponent(target)}`);
      return;
    }
    if (session.status === "expired") {
      router.replace("/session-expired");
      return;
    }
    if (session.status === "unavailable") {
      router.replace("/account-unavailable");
      return;
    }
    if (needsTermsAcceptance(session.user)) {
      router.replace(`/accept-terms?next=${encodeURIComponent(target)}`);
      return;
    }
    router.replace(target);
  }, [session, target, refresh, router]);

  return <LoadingBlock label="Finishing your sign-in" />;
}
