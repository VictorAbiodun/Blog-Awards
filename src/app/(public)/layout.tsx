import { Suspense } from "react";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { WinnersAnnouncement } from "@/components/winners/winners-announcement";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <Suspense fallback={null}>
        <WinnersAnnouncement />
      </Suspense>
      {children}
      <SiteFooter />
    </>
  );
}
