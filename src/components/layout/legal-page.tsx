import Link from "next/link";
import type { ReactNode } from "react";

export interface LegalSection {
  id?: string;
  heading: string;
  body: ReactNode;
}

export interface LegalVersion {
  /** The version the reader is looking at, e.g. "2026-12-04". */
  version: string;
  /** When that version took effect, in words. */
  effective: string;
}

function slug(heading: string) {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * A policy page. Policies that are still drafts pass `decisions` and get a
 * visible draft notice; finished policies pass `version` instead, so readers
 * can see exactly which wording they are agreeing to.
 */
export function LegalPage({
  title,
  intro,
  decisions = [],
  version,
  sections,
}: {
  title: string;
  intro: string;
  decisions?: string[];
  version?: LegalVersion;
  sections: LegalSection[];
}) {
  const anchors = sections.map((section) => ({
    id: section.id ?? slug(section.heading),
    heading: section.heading,
  }));

  return (
    <main id="main" className="px-5 pb-24 pt-6 md:px-6 md:pb-32 md:pt-10">
      <h1 className="font-display text-[24vw] uppercase leading-[0.88] tracking-[-0.02em] md:text-[min(13.9vw,13rem)]">{title}</h1>
      <p className="mt-4 max-w-[720px] text-xl leading-[1.45]">{intro}</p>

      {version ? (
        <p className="mt-4 max-w-[720px] text-lg text-muted">
          Version {version.version}. Effective {version.effective}.
        </p>
      ) : null}

      {decisions.length > 0 ? (
        <aside aria-label="Draft notice" className="mt-8 max-w-[720px] bg-grey p-5 text-on-color md:p-7">
          <p className="text-xl font-bold">Draft policy</p>
          <p className="mt-1 text-lg leading-[1.4]">
            This is a plain-language draft, not legal advice. Have a qualified lawyer review and complete it before real money is taken. Decisions still open:
          </p>
          <ul className="mt-3 list-disc pl-6 text-lg leading-[1.4]">
            {decisions.map((decision) => (
              <li key={decision}>{decision}</li>
            ))}
          </ul>
        </aside>
      ) : null}

      {sections.length > 5 ? (
        <nav aria-label="Contents" className="mt-10 max-w-[720px] border-t border-ink/15 pt-5">
          <p className="text-lg font-bold uppercase tracking-[0.06em]">Contents</p>
          <ol className="mt-3 flex flex-col gap-2 text-lg">
            {anchors.map((anchor, index) => (
              <li key={anchor.id}>
                <a href={`#${anchor.id}`} className="underline underline-offset-4">
                  {index + 1}. {anchor.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}

      <div className="mt-12 flex max-w-[720px] flex-col gap-10 md:mt-16">
        {anchors.map((anchor, index) => (
          <section key={anchor.id} id={anchor.id} className="scroll-mt-6">
            <h2 className="text-[28px] font-bold leading-[1.15] md:text-[32px]">
              {index + 1}. {anchor.heading}
            </h2>
            <div className="mt-3 flex flex-col gap-3 text-xl leading-[1.5]">{sections[index].body}</div>
          </section>
        ))}
      </div>

      <p className="mt-14 text-lg">
        Questions?{" "}
        <Link href="/contact" className="font-semibold underline underline-offset-4">
          Contact us
        </Link>
        .
      </p>
    </main>
  );
}
