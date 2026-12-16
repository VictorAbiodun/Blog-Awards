import type { Metadata } from "next";

import { WinnersPageView } from "@/components/winners/winners-page-view";

export const metadata: Metadata = {
  title: "Official Winners & E-Awards",
  description: "Celebrating the official winners of Blog Award 2.0 across every category, with downloadable official E-Awards.",
};

export default function WinnersPage() {
  return (
    <main id="main">
      <WinnersPageView />
    </main>
  );
}
