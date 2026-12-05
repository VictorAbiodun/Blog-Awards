/**
 * The 2026 awards announcement, written once so the Terms page and the
 * acceptance screen can never drift apart. Plain component: it renders on the
 * server (Terms page) and in the browser (acceptance gate) without hooks.
 */
export const AWARD_FORMS = [
  {
    name: "Physical Glass Award",
    description: "An engraved glass award, presented to the Winner.",
  },
  {
    name: "Official Blog Award Winner’s Certificate",
    description:
      "An official certificate recording the Winner’s name, the Category won, and the Season.",
  },
  {
    name: "Custom QR Code Award",
    description:
      "A digital award and certificate, opened through a QR code personalised for the Winner.",
  },
] as const;

export function AwardsAnnouncement() {
  return (
    <div className="flex flex-col gap-4">
      <p>
        Voting for the 2026 Season is open, and we are grateful for the support the Awards have
        received so far. To keep Blog Award running from one Season to the next, the way Winners are
        recognised is changing.
      </p>
      <p>
        In earlier Seasons the physical awards were funded and delivered by the organisers. From the
        2026 Season, the form of award a Winner receives will depend on the level of support and
        participation that Winner’s fans show during the Season.
      </p>
      <p>Every Winner will receive an award. There are three forms:</p>
      <ol className="flex flex-col gap-3">
        {AWARD_FORMS.map((award, index) => (
          <li key={award.name} className="flex gap-3 bg-elevated p-4">
            <span aria-hidden="true" className="font-display text-[26px] leading-none">
              {index + 1}
            </span>
            <span>
              <span className="block font-semibold">{award.name}</span>
              <span className="mt-1 block text-lg leading-[1.4] text-muted">
                {award.description}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <p>
        No one is promised a particular form of award, and no form can be exchanged for cash. The
        rules that decide which form a Winner receives are set out in these Terms.
      </p>
      <p className="font-display text-[22px] uppercase leading-[1.1] tracking-[-0.01em] md:text-[26px]">
        Your support. Their recognition.
      </p>
    </div>
  );
}
