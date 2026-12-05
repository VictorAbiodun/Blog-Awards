/**
 * The Terms and Conditions that everyone must accept before they use an account.
 *
 * `TERMS_VERSION` is the single source of truth. Bump it whenever the published
 * wording changes in a way that matters: every signed-in person is then asked
 * once to accept the new version before they can carry on. The version is
 * recorded on their profile (and in the audit log) so there is evidence of what
 * they agreed to and when.
 */
export const TERMS_VERSION = "2026-12-04";

/** Shown next to the version so people can see when the wording took effect. */
export const TERMS_EFFECTIVE_DATE = "4 December 2026";

/** True when this person has not yet accepted the version that is live now. */
export function needsTermsAcceptance(user: { termsAcceptedVersion: string | null }): boolean {
  return user.termsAcceptedVersion !== TERMS_VERSION;
}
