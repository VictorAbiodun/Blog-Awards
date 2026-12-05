import type { Metadata } from "next";

import { AwardsAnnouncement } from "@/components/legal/awards-announcement";
import { LegalPage } from "@/components/layout/legal-page";
import { TERMS_EFFECTIVE_DATE, TERMS_VERSION } from "@/lib/terms";

export const metadata: Metadata = { title: "Terms" };

const list = "flex list-disc flex-col gap-2 pl-6";

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms"
      intro="The agreement between you and Blog Award 2.0: how voting works, how Winners are chosen, and what a Winner receives."
      version={{ version: TERMS_VERSION, effective: TERMS_EFFECTIVE_DATE }}
      sections={[
        {
          id: "awards-announcement",
          heading: "Important announcement: how awards work this Season",
          body: <AwardsAnnouncement />,
        },
        {
          id: "who-we-are",
          heading: "Who we are and what these Terms cover",
          body: (
            <>
              <p>
                Blog Award 2.0 (“Blog Award”, “we”, “us”, “our”) is an independent awards platform
                for upcoming and independent artists, operated from Osun State, Nigeria. You can
                reach us through the contact page on this website.
              </p>
              <p>
                These Terms govern your use of this website, your account, your wallet, the Votes
                you cast, the results we publish, and the awards we give. By creating an account, by
                ticking the box that accepts these Terms, or by using the website, you agree to
                them. If you do not agree, please do not use the website.
              </p>
              <p>
                You agree to receive these Terms and any notice about them electronically. An
                electronic acceptance has the same effect as a signature.
              </p>
            </>
          ),
        },
        {
          id: "words",
          heading: "Words used in these Terms",
          body: (
            <ul className={list}>
              <li>
                <strong>Account</strong> means the free account you create to fund a wallet, vote,
                or take part in the Awards.
              </li>
              <li>
                <strong>Award</strong> means the recognition given to a Winner under section 8.
              </li>
              <li>
                <strong>Category</strong> means an award category in a Season, for example a
                category for a type of artist or release.
              </li>
              <li>
                <strong>Nominee</strong> means an artist that we have approved and published as a
                nominee in a Category.
              </li>
              <li>
                <strong>Season</strong> means a voting period we open and later close.
              </li>
              <li>
                <strong>Vote</strong> means a paid vote you cast for a Nominee in a Category through
                this website.
              </li>
              <li>
                <strong>Voting Credit</strong> means a prepaid credit in your Wallet that can be
                used only to cast Votes.
              </li>
              <li>
                <strong>Wallet</strong> means the record on your Account of the Voting Credits you
                have bought and spent.
              </li>
              <li>
                <strong>Winner</strong> means the Nominee we declare to have won a Category.
              </li>
            </ul>
          ),
        },
        {
          id: "your-account",
          heading: "Your account",
          body: (
            <>
              <p>
                You need an Account, with a confirmed email address, before you can fund a Wallet or
                vote. You must be old enough to enter into a binding contract under Nigerian law, or
                have a parent or guardian accept these Terms on your behalf.
              </p>
              <p>
                Keep one Account in your own name and keep your login details private. You are
                responsible for what happens on your Account. Tell us at once if you think someone
                else has used it.
              </p>
              <p>
                You must give us information that is accurate and keep it up to date. We may suspend
                an Account that contains false information or that breaches these Terms.
              </p>
            </>
          ),
        },
        {
          id: "voting-credits",
          heading: "Voting credits and payments",
          body: (
            <>
              <p>
                Voting Credits are prepaid credits for voting only. They are not a bank deposit,
                they earn no interest, and they are not covered by any deposit insurance scheme.
                Credits have no cash value outside this website.
              </p>
              <p>
                Credits cannot be transferred to another person, sold, or withdrawn as cash. They
                are added to your Wallet only after our payment provider confirms your payment to
                us.
              </p>
              <p>
                Every price is shown in Nigerian Naira (NGN) before you confirm a payment or a Vote.
                We may change the price of a Vote for future Votes; a price change never affects a
                Vote you have already cast.
              </p>
              <p>
                Payments are processed by a third-party payment provider. We never see or store your
                card details.
              </p>
            </>
          ),
        },
        {
          id: "voting-rules",
          heading: "Voting rules",
          body: (
            <>
              <p>
                A Vote is cast when you confirm it. Confirming a Vote debits your Wallet by the price
                shown and records the Vote once. Votes are final: they cannot be withdrawn, reversed
                or moved to another Nominee.
              </p>
              <p>
                You may vote only while voting is open for the Season, only for a published Nominee,
                and only in a Category that is open at that time.
              </p>
              <p>
                Every Vote is linked to a Wallet debit and recorded once. If an administrator ever
                corrects a Vote or a balance, the correction is documented and written to an audit
                log that cannot be edited or deleted.
              </p>
              <p>We may void a Vote that was not validly cast, as explained in section 9.</p>
            </>
          ),
        },
        {
          id: "winners",
          heading: "How Winners are determined",
          body: (
            <>
              <p>
                When voting closes, the Winner of a Category is the published Nominee with the
                highest number of confirmed Votes in that Category. Votes cast in one Category are
                never added to Votes cast in another.
              </p>
              <p>
                We check the count before we publish a result, and we may withhold a result while we
                investigate a suspected breach of these Terms.
              </p>
              <p>
                If two or more Nominees have the same number of confirmed Votes, we may declare a
                joint win, or decide between them using criteria we publish with the result. In
                every case we will act reasonably and in good faith.
              </p>
              <p>
                A result we publish is final, subject to section 9 and to any right you have under
                Nigerian consumer law.
              </p>
            </>
          ),
        },
        {
          id: "awards",
          heading: "Awards and recognition",
          body: (
            <>
              <p>
                <strong>8.1 No particular form of award is promised.</strong> Being a Winner entitles
                you to one Award. It does not entitle you to a particular form of Award, to a
                physical award, or to any particular value.
              </p>
              <p>
                <strong>8.2 How the form of Award is decided.</strong> The form of Award is decided
                by reference to the level of support and participation a Winner’s fans show during
                the Season, including:
              </p>
              <ul className={list}>
                <li>the number of confirmed Votes cast for that Winner in the Category won;</li>
                <li>verified engagement with that Winner’s nomination; and</li>
                <li>the number of Winners and Categories in the Season.</li>
              </ul>
              <p>
                Operational matters may also be taken into account, including where an Award would
                have to be delivered, the time available, and the cost of each form of Award.
              </p>
              <p>
                <strong>8.3 When we tell you.</strong> We will confirm the form of Award with each
                Winner when we publish the results, and in any event before we ask for delivery
                details.
              </p>
              <p>
                <strong>8.4 No cash alternative.</strong> An Award is personal to the Winner. It
                cannot be transferred, sold, exchanged for cash, or set off against any amount owed
                to us.
              </p>
              <p>
                <strong>8.5 Physical awards.</strong> Where the Award is physical, we will agree
                delivery or collection with the Winner. The Winner must give accurate delivery
                details within the period we ask for. Risk in the Award passes to the Winner on
                delivery. We are not responsible for a delay or loss caused by incorrect details, by
                an address we were not given, or by an event outside our reasonable control. If an
                Award cannot be delivered and is returned to us, we will keep it for collection for
                a reasonable period.
              </p>
              <p>
                <strong>8.6 Certificates.</strong> Certificates are issued digitally in the Winner’s
                name. A Winner may share a certificate, but may not alter it, or present it as
                issued by anyone other than us.
              </p>
              <p>
                <strong>8.7 Custom QR Code Awards.</strong> A Custom QR Code Award is a personalised
                QR code that opens the Winner’s digital award and certificate. A Winner may use the
                code and the page to promote the Award. We may update the page, and we may suspend it
                if it is misused or if the Awards stop operating. We will keep the page available for
                as long as we operate this website.
              </p>
              <p>
                <strong>8.8 Changes to the awards programme.</strong> We may change the forms of
                Award, their specifications, or their number where this is reasonably necessary for
                legal, operational, integrity or cost reasons. We will announce a material change on
                this website. Once we have confirmed a form of Award with a Winner, we will not change
                it, except where the change is required by law or by an event outside our reasonable
                control.
              </p>
              <p>
                <strong>8.9 What an Award does not include.</strong> An Award does not include
                anything not expressly described in this section, including travel, accommodation,
                performance fees, royalties or endorsement fees.
              </p>
            </>
          ),
        },
        {
          id: "integrity",
          heading: "Integrity, suspension and disqualification",
          body: (
            <>
              <p>You must not, and must not help anyone else to:</p>
              <ul className={list}>
                <li>create more than one Account to avoid a limit or a suspension;</li>
                <li>use a bot, script or automated process to cast Votes;</li>
                <li>vote using a payment that you then reverse or dispute;</li>
                <li>collude with others to manipulate a result; or</li>
                <li>impersonate another person, an artist, or us.</li>
              </ul>
              <p>
                If we reasonably believe that a Vote was not validly cast, that these Terms have been
                breached, or that a result has been manipulated, we may void Votes, withhold a
                result, disqualify a Nominee, or suspend an Account. We will record the reason for
                what we do.
              </p>
              <p>
                Voiding a Vote does not by itself entitle you to a refund. Section 10 applies to
                refunds.
              </p>
            </>
          ),
        },
        {
          id: "refunds",
          heading: "Refunds, reversals and chargebacks",
          body: (
            <>
              <p>
                Payments for Voting Credits are final, except where a refund is required by Nigerian
                law, or where we cancel a Season before the affected Votes are cast.
              </p>
              <p>
                If a payment is reversed by your bank or payment provider, we may suspend the Account
                and void the Votes that the reversed payment funded.
              </p>
              <p>
                Nothing in these Terms removes a right you have under the Federal Competition and
                Consumer Protection Act 2018 or any other law that cannot be excluded.
              </p>
            </>
          ),
        },
        {
          id: "responsibility",
          heading: "Our responsibility to you",
          body: (
            <>
              <p>
                We provide this website with reasonable skill and care. We do not promise that it
                will always be available, or that it will be free of faults. Where we become aware of
                a fault, we will try to correct it within a reasonable time.
              </p>
              <p>
                We are not responsible for indirect or consequential loss, or for loss of profit,
                loss of reputation, or loss of opportunity.
              </p>
              <p>
                Our total liability arising out of or in connection with these Terms is limited to
                the total amount you paid us for Voting Credits in the six months before the event
                giving rise to the claim.
              </p>
              <p>
                Nothing in these Terms excludes or limits our liability for fraud, for death or
                personal injury caused by our negligence, or for any liability that cannot lawfully
                be excluded.
              </p>
            </>
          ),
        },
        {
          id: "changes",
          heading: "Changes to these Terms",
          body: (
            <>
              <p>
                We may update these Terms. The version and the effective date are shown at the top of
                this page.
              </p>
              <p>
                Where a change materially affects your rights, we will ask you to accept the new
                version before you continue using your Account. If you do not accept it, you may stop
                using the website and close your Account under section 13.
              </p>
            </>
          ),
        },
        {
          id: "ending",
          heading: "Ending your account",
          body: (
            <>
              <p>
                You may close your Account at any time from your settings. Closing it does not
                entitle you to a refund of Voting Credits except as provided in section 10.
              </p>
              <p>
                We may suspend or close an Account if you breach these Terms, if the law requires it,
                or if it is necessary to protect the Awards, a Nominee, or another person using the
                website.
              </p>
            </>
          ),
        },
        {
          id: "law",
          heading: "Governing law and disputes",
          body: (
            <>
              <p>
                These Terms are governed by the laws of the Federal Republic of Nigeria. The courts
                of Osun State, Nigeria, have jurisdiction over any dispute arising out of or in
                connection with them.
              </p>
              <p>
                Before starting proceedings, please write to us through the contact page and allow us
                30 days to try to resolve the matter. This does not affect any right you have to
                bring a claim sooner where a law allows it.
              </p>
            </>
          ),
        },
        {
          id: "general",
          heading: "General",
          body: (
            <ul className={list}>
              <li>
                If any part of these Terms is found to be invalid or unenforceable, the rest stays in
                force.
              </li>
              <li>
                If we do not enforce a right immediately, that is not a waiver of it.
              </li>
              <li>
                These Terms, together with the Privacy policy, are the whole agreement between you
                and us about this website.
              </li>
              <li>No other person has any right under these Terms.</li>
              <li>
                We may transfer our rights and obligations under these Terms. You may not, without
                our written consent.
              </li>
              <li>
                Notices to you may be given on this website or by email to the address on your
                Account. Notices to us must be in writing.
              </li>
              <li>These Terms are written in English, and the English version prevails.</li>
            </ul>
          ),
        },
        {
          id: "contact-acceptance",
          heading: "Contact and acceptance",
          body: (
            <>
              <p>
                Questions about these Terms, a Vote, a result or an Award? Use the contact page. For
                a formal notice, please write, and keep a copy.
              </p>
              <p>
                When you tick the box and continue, we record the version of these Terms you
                accepted, together with the date and the time, on your Account. That record is
                evidence of what you agreed to.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
