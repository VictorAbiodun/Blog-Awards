import { describe, expect, it } from "vitest";

import { needsTermsAcceptance, TERMS_VERSION } from "./terms";

describe("terms version gate", () => {
  it("asks a new account to accept", () => {
    expect(needsTermsAcceptance({ termsAcceptedVersion: null })).toBe(true);
  });

  it("asks an account that accepted an older version to accept again", () => {
    expect(needsTermsAcceptance({ termsAcceptedVersion: "2026-01-01" })).toBe(true);
  });

  it("lets an account that accepted the live version through", () => {
    expect(needsTermsAcceptance({ termsAcceptedVersion: TERMS_VERSION })).toBe(false);
  });
});
