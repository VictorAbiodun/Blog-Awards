"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { LoadingBlock } from "@/components/ui/feedback";
import { useSession } from "@/hooks/session";
import { safeNext } from "@/lib/form";

export function ContinueAuth() {
  const { session } = useSession();
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    if (session.status === "loading") return;
    if (session.status === "unavailable") {
      router.replace("/account-unavailable");
      return;
    }
    if (session.status === "expired") {
      router.replace("/session-expired");
      return;
    }
    if (session.status === "signedIn") {
      const fallback =
        session.user.role === "admin" || session.user.role === "super_admin" ? "/admin" : "/dashboard";
      router.replace(safeNext(params.get("next"), fallback));
      return;
    }
    router.replace("/login?error=" + encodeURIComponent("Google sign-in did not finish. Try again."));
  }, [params, router, session]);

  return <LoadingBlock label="Finishing sign-in" />;
}
