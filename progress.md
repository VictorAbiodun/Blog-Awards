# Blog Award 2.0 — Production Readiness Audit & Progress Tracker

This document tracks the comprehensive production audit of **Blog Award 2.0** across all 20 essential production, UX, security, performance, and operational criteria.

---

## Summary Matrix

| # | Item | Status | Key Files & Components Added / Updated |
|---|---|:---:|---|
| 1 | **Loading Skeletons (Shimmer UI)** | ✅ Added | `src/components/ui/feedback.tsx` (`Skeleton`, `CardSkeleton`, `NomineeGridSkeleton`, `TableSkeleton`), `src/app/(public)/nominees/loading.tsx`, `src/app/(member)/dashboard/loading.tsx`, `src/app/(member)/wallet/loading.tsx`, `src/app/admin/loading.tsx` |
| 2 | **Empty States** | ✅ Added | `src/components/ui/feedback.tsx` (`EmptyState`), integrated in `src/components/artists/nominees-browser.tsx`, `wallet-view.tsx`, `funding-view.tsx` |
| 3 | **Error States** | ✅ Added | `src/app/error.tsx` (Global App Router error boundary), `src/components/ui/feedback.tsx` (`ErrorBlock`, `Notice`) |
| 4 | **Success Feedback** | ✅ Added | `src/components/ui/toast.tsx` (`ToastProvider`, `useToast`), integrated in root layout `src/app/layout.tsx` |
| 5 | **Micro-interactions** | ✅ Added | `src/components/ui/button.tsx` (`active:scale-[0.98]`, `transition-all duration-150`), visible gold focus ring `:focus-visible` |
| 6 | **Form Validation** | ✅ In Place | Zod schemas in `src/lib/validation.ts`, `Field`, `PasswordField` with inline error feedback & server-side validation |
| 7 | **Mobile Navigation & Layout** | ✅ Enhanced | `src/components/artists/nominees-browser.tsx` (swipeable horizontal category pill bar with `touch-pan-x`), `src/components/layout/app-header.tsx` (points balance display & touch-sized 44px mobile tabs), `src/components/layout/admin-shell.tsx` |
| 8 | **Responsive Typography** | ✅ In Place | `fit-heading`, `fit-greeting`, `text-[22vw] md:text-[min(10.4vw,9.4rem)]` responsive clamp typography |
| 9 | **Image Optimisation** | ✅ Enhanced | Lazy loading & async decoding in `nominee-view.tsx` and `artists-view.tsx`, remote image patterns configured in `next.config.ts` |
| 10 | **Page Transitions** | ✅ Added | Next.js App Router route loaders (`loading.tsx`), CSS smooth transitions & entry animations |
| 11 | **Accessibility (a11y)** | ✅ In Place & Enhanced | Skip-to-content in `layout.tsx`, `role="status"` and `role="alert"` announcements, keyboard tab stops, `:focus-visible` outline |
| 12 | **Confirmation Dialogs** | ✅ Added | `src/components/ui/confirm-dialog.tsx` (reusable accessible confirm modal), used across destructive actions (role change, account deletion) |
| 13 | **Optimistic UI Updates** | ✅ In Place / Documented | Immediate client state updates on selection, copy, and filter changes; backend confirmation for financial ledger actions |
| 14 | **Network & Offline Handling** | ✅ Added | `src/components/layout/offline-banner.tsx` (real-time `online`/`offline` navigator detection with automatic recovery badge) |
| 15 | **Proper Authentication States** | ✅ In Place | `src/hooks/session.tsx` (`signedOut`, `expired`, `unavailable`, `signedIn`), `RequireAuth` route protection with Next.js redirects |
| 16 | **Security and Permissions** | ✅ Enforced | `requireServerAdmin()` & `requireServerSuperAdmin()` in `src/lib/supabase/admin-auth.ts`, PostgreSQL RLS & atomic RPCs (`approve_funding_request`, `set_user_role`), security headers in `next.config.ts` |
| 17 | **SEO & Social Sharing Metadata** | ✅ Added | `src/app/robots.ts`, `src/app/sitemap.ts`, OpenGraph & Twitter tags in `src/app/layout.tsx`, dynamic `generateMetadata` in `src/app/(public)/nominees/[slug]/page.tsx` |
| 18 | **Performance Optimisation** | ✅ Enhanced | `src/hooks/use-debounce.ts` debouncing search inputs in `NomineesBrowser`, Turbopack caching, code splitting |
| 19 | **Browser Compatibility** | ✅ In Place | Tailwind v4 with standards-compliant CSS, fallback fonts, cross-browser touch scrolling |
| 20 | **Monitoring, Logging & Analytics** | ✅ Added | `src/lib/analytics.ts` (`trackEvent`, `trackError`), `/api/health` configuration & runtime health endpoint, PostgreSQL `audit_logs` |

---

## Detailed Category Breakdown

### 1. Loading Skeletons (Shimmer UI)
- **Previous state**: Only simple text `LoadingBlock` (`{label}&hellip;`).
- **Implemented**:
  - `Skeleton`: Shimmer pulse box using Tailwind `animate-pulse` and `bg-elevated`.
  - `CardSkeleton`: Skeleton for nominee/artist cards with square photo stub, name line, category line, and button stub.
  - `NomineeGridSkeleton`: 8-card responsive grid skeleton for `/nominees`.
  - `TableSkeleton`: Tabular skeleton with header and customizable rows/columns for admin and member tables.
  - Next.js route loading files:
    - `src/app/(public)/nominees/loading.tsx`
    - `src/app/(member)/dashboard/loading.tsx`
    - `src/app/(member)/wallet/loading.tsx`
    - `src/app/admin/loading.tsx`

### 2. Empty States
- **Previous state**: Plain text strings (`No funding requests yet.`) with minimal visual hierarchy.
- **Implemented**:
  - `EmptyState` component (`src/components/ui/feedback.tsx`) featuring icon/glyph, uppercase display headline, descriptive subtext, and action buttons.
  - Integrated into `NomineesBrowser` when search or category filter yields no results, with a one-click "Clear search and filters" action.

### 3. Error States
- **Previous state**: Component-level `ErrorBlock`, but no top-level App Router error boundaries.
- **Implemented**:
  - Created `src/app/error.tsx` client error boundary with branded styling, error digest logging, "Try again" reset handler, and return home button.

### 4. Success Feedback
- **Previous state**: Only static `<Notice tone="info">` blocks.
- **Implemented**:
  - Created `ToastProvider` and `useToast()` hook (`src/components/ui/toast.tsx`) supporting `success`, `info`, and `error` toasts with 4-second auto-dismiss and accessibility announcements.
  - Mounted globally in `src/app/layout.tsx`.

### 5. Micro-interactions
- **Implemented**:
  - Tactile button press feedback: added `active:scale-[0.98] transition-all duration-150` to all `Button` and `LinkButton` elements (`src/components/ui/button.tsx`).
  - Focus indicators: 3px solid gold `:focus-visible` outlines defined in `globals.css`.

### 6. Form Validation
- **Status**: Implemented via Zod schemas in `src/lib/validation.ts`.
- Validates:
  - User registration & login credentials.
  - Profile display names.
  - Password updates (length, confirmation match).
  - Funding amounts (minimum ₦50, multiples of ₦50).
  - Admin artist, category, and season settings.

### 7. Mobile Navigation & Layout
- **Implemented enhancements**:
  - **Nominees category bar**: Converted from wrapping multi-line filter chips to a smooth horizontal swipeable pill bar (`flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none touch-pan-x`).
  - **Member mobile navigation**: Fixed header points balance display (`XX pts` instead of `₦XX`), and enlarged mobile bottom navigation tabs to touch-compliant 44px+ hit targets.
  - **Admin mobile layout**: Mobile hamburger drawer with touch links and quick-access password change in `src/components/layout/admin-shell.tsx`.

### 8. Responsive Typography
- **Status**: Fluid typography with Bebas Neue and EB Garamond using viewport units (`text-[22vw] md:text-[min(10.4vw,9.4rem)]`, `.fit-heading`, `.fit-greeting`) ensuring headlines scale across mobile and widescreen monitors without breaking.

### 9. Image Optimisation
- **Implemented**:
  - **Supabase Storage bucket**: Created `nominees` public storage bucket and RLS policies (`supabase/migrations/20261030210000_create_nominees_storage_bucket.sql`).
  - **Smart client-side canvas compressor**: Added `src/lib/image-compressor.ts` which automatically resizes any image up to 10MB down to 1000px and converts to lightweight, crisp WebP (<120KB) in milliseconds before upload.
  - **Server-side media upload API**: Added `POST /api/admin/media/upload` using Supabase storage admin client with 1-year CDN cache headers and public URL generation.
  - **Admin artist management**: Integrated automatic compression and Supabase Storage upload in `src/components/admin/artists-view.tsx` with live upload indicators and photo removal.
  - **Nominees gallery grid**: Updated `src/components/artists/nominees-browser.tsx` to render the nominee's profile photo on their card with fallback to initials badge.
  - Added lazy loading (`loading="lazy"` / `loading="eager"`), asynchronous decoding (`decoding="async"`), and AVIF/WebP automatic negotiation in `next.config.ts`.

### 10. Page Transitions
- **Implemented**:
  - Next.js App Router route loaders (`loading.tsx`) trigger instant visual skeleton feedback during client-side route transitions.

### 11. Accessibility (a11y)
- **Status**:
  - Skip-to-main-content skip link (`#main`) in `src/app/layout.tsx`.
  - ARIA attributes: `role="alert"`, `role="status"`, `aria-live="polite"`, `aria-pressed` on filter chips, `aria-current="page"` on navigation links.
  - Keyboard accessible modals with dialog backdrop.

### 12. Confirmation Dialogs
- **Implemented**:
  - Created generic, accessible `ConfirmDialog` component in `src/components/ui/confirm-dialog.tsx`.
  - Used in Super Admin role assignment (`AdminUsersView`), account deletion (`SettingsView`), and vote submission confirmation (`VotePanel`).

### 13. Optimistic UI Updates
- **Status**:
  - Filter chips, search inputs, active choice tiles update instantaneously.
  - Financial operations (wallet top-ups, debiting, vote tallying) maintain strict server authority and append-only database transactions to ensure zero discrepancies.

### 14. Network & Offline Handling
- **Implemented**:
  - Created `OfflineBanner` in `src/components/layout/offline-banner.tsx`.
  - Automatically listens to `window` `online` and `offline` events and presents an assertive offline notice, followed by a reassuring recovery badge when connection returns.

### 15. Proper Authentication States
- **Status**:
  - Managed by `SessionProvider` in `src/hooks/session.tsx`.
  - Distinct states: `signedOut`, `expired`, `unavailable`, and `signedIn`.
  - Route guard `RequireAuth` (`src/components/layout/require-auth.tsx`) prevents unauthorized page flashes and redirects unauthenticated users to `/login?next=...`.

### 16. Security and Permissions
- **Enforced invariants**:
  - Server-side role validation in API endpoints via `requireServerAdmin()` and `requireServerSuperAdmin()`.
  - All critical financial mutations run inside PostgreSQL `SECURITY DEFINER` RPCs (`approve_funding_request`, `set_user_role`, `cast_votes`).
  - Added strict HTTP security response headers in `next.config.ts`:
    - `X-Frame-Options: DENY`
    - `X-Content-Type-Options: nosniff`
    - `Referrer-Policy: strict-origin-when-cross-origin`
    - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - Safety guard `src/lib/config/safety.ts` strictly forbids demo mode and test keys in production builds.

### 17. SEO and Social Sharing Metadata
- **Implemented**:
  - `src/app/robots.ts`: Generates production `robots.txt` disallowing private admin and account paths while permitting public indexing.
  - `src/app/sitemap.ts`: Generates dynamic `sitemap.xml` including all core static routes and dynamically queried nominee pages.
  - `src/app/layout.tsx`: OpenGraph and Twitter Cards metadata.
  - `src/app/(public)/nominees/[slug]/page.tsx`: Dynamic `generateMetadata` fetching nominee name, bio, and artist image for rich social unfurls.

### 18. Performance Optimisation
- **Implemented**:
  - Created `useDebounce` hook (`src/hooks/use-debounce.ts`) and applied it to `NomineesBrowser` search input (250ms debounce) to prevent expensive filtering recalculations on every keystroke.
  - Turbopack compilation and cache components enabled in `next.config.ts`.

### 19. Browser Compatibility
- **Status**:
  - Tailwind CSS v3/v4 standard utilities with vendor-prefixed properties.
  - Standard JavaScript supported across modern Chrome, Safari, Firefox, Edge, iOS Safari, and Android browsers.

### 20. Monitoring, Logging & Analytics
- **Implemented**:
  - Created `src/lib/analytics.ts` providing structured logging stubs (`trackEvent`, `trackError`) ready for Sentry/PostHog integration.
  - Safe runtime `/api/health` configuration checking endpoint.
  - Immutable database `audit_logs` tracking every administrative action.

---

## 21. Additional Migration & Production Fixes (Post-Audit)

### Points Currency Model Normalisation & ₦0.04 Fix
- **Problem**: When users held points (e.g. 4 points), `dashboard-view.tsx` and `vote-panel.tsx` called `formatNaira(balance)` which divided the integer by 100 (`4 / 100 = 0.04`), displaying `₦0.04` and incorrectly treating 1 vote as costing 5,000 kobo (₦50.00).
- **Resolution**:
  - Added `balancePoints` property to `DashboardData` in `src/types/domain.ts`, `backendApi.getDashboard()`, and `demoApi.getDashboard()`.
  - Updated `src/components/member/dashboard-view.tsx` to display available points with `{pluralise(balance, "Point")}`, `+4 pts` in transaction logs, and `{votes} points` in voting activity.
  - Updated `src/components/artists/vote-panel.tsx` to compute vote costs directly in points (1 vote = 1 point), displaying available points and cost in points rather than cash.
  - Updated `src/components/artists/receipt-view.tsx` to show "Rate: 1 Point per vote", "Points deducted", and "Points balance after".
  - Updated `src/components/artists/nominee-view.tsx` BallotStub to display "1 Point (₦50)".
  - Updated Vitest unit tests in `src/components/artists/vote-panel.test.tsx` (all 81 unit tests passing).

---

## 22. Leaderboard per Category (2026-12-03)

### Problem
The public leaderboard read `artists.votes`, a single running total across every category, and labelled each row with only the artist's **first** category. A nominee in several categories appeared once, under one category, with every category's votes added together — "all the points shoved into one".

### Fix
- **Migration `supabase/migrations/20261203120000_leaderboard_by_category.sql`**: adds `public.get_category_leaderboard(p_season_id uuid default null)`. It returns one row per (category, published artist) for the current season, summing only that category's confirmed votes. It is `security definer` with an empty `search_path`, exposes no personal data, and keeps the `votes` RLS policy intact. Granted to `anon`, `authenticated`, `service_role`.
- **`backend-api.getLeaderboard()`** calls the RPC and maps `categoryId`, `categoryName`, `votes`. If migration 17 has not been applied yet, it falls back to the old artist-total query (with a console warning) so a code deploy cannot take the page down.
- **`LeaderboardRow`** now carries `categoryId`; the same artist can legitimately appear more than once (once per category).
- **`/leaderboard`** groups rows into a section per category, ordered by the season's category order, each ranked by its own tally.
- **Home leaderboard** stays a top-8 preview, now sorted by the largest single-category tally; rows still show which category each tally belongs to. The hero card picks the actual highest tally rather than the first row.
- **Demo mode**: `DemoArtist.votesByCategory` keeps a tally per category; `castVotes`, `getLeaderboard`, `leaderFor`, `listAdminWinners` and `publishWinner` now use the category tally. Existing saved demo states without the map fall back to attributing their old total to the first category.
- Added a regression test: an artist nominated in two categories gets two separate leaderboard rows with the correct points.

### Verification
`npm run check` passes (83 tests). `npm run build` compiles and generates all 59 pages.

### Deployment note (important)
**Migration 17 was applied to production on 2026-12-04** (project `hartwhgwlkjfxbtrwydb`, PostgreSQL 17.11) by connecting over the pooler and running only `20261203120000_leaderboard_by_category.sql` inside a transaction. Verified afterwards: function exists, `anon` has execute, it is callable through PostgREST with the publishable key (55 rows, 9 categories), and it returns the correct per-category split.

Real production examples showing why the old read was wrong:
- `TheNewCatfr` has 211 stored as `artists.votes`; the true split is 113 Breakthrough Artist, 98 Best Male, 0 in Artist of the Year.
- `Voleskey` has 187 stored; the true split is 179 Best Cover Artist, 7 Best Male, 1 Artist of the Year.

The *code* was deployed on 2026-12-04 (commit `785e0b8`, merged with the Next.js upgrade in `56c54a3`) and the live site is confirmed to be serving the new build: the `/leaderboard` client chunk contains `get_category_leaderboard`.

Do not run `supabase db push` blindly if other migrations are unapplied; review first.

### Winner selection (fixed 2026-12-04)
- **`src/app/api/admin/winners/route.ts`** now ranks nominees by the tally for the category being published, using `get_category_leaderboard(p_season_id => current season)`, not `artists.votes`. The returned/audited vote count is the category tally.
- **`backend-api.listWinners()`** and the admin winners `GET` route now attach each winner's category tally to the displayed votes, falling back to the all-category total only when migration 17 is absent.
- Already-published winners are **not** recalculated retroactively. Checked on 2026-12-04: the production `winners` table is **empty**, so there is nothing to re-publish. If a category is published later, it uses the new category tally.

### Known follow-ups (not changed here, production-sensitive)
- **Nominee cards and the nominee page** still show `artists.votes` (the all-category total) for artists in more than one category.
- The 2 lint warnings in `src/components/auth/register-form.tsx` (unused `isDemoMode`, `ApiError`) are pre-existing and left untouched.

---

## 23. Next.js security upgrade (2026-12-04)

- Upgraded Next.js **16.4.3 → 16.5.0** (plus `eslint-config-next`) on branch `chore/next-16.5.0-security` in a separate worktree, because the installed version was covered by a published security advisory.
- Set `experimental.agentUpgrade: "security"` in `next.config.ts`; no other config changed.
- Verified in the worktree: `next --version` = 16.5.0, `npm run check` passes (82 tests at that branch point), `npm run build` succeeds.
- **Merged into `main` on 2026-12-04** (merge commit `56c54a3`), then re-verified after `npm install`: `next --version` = 16.5.0, `npm run check` passes (83 tests), `npm run build` succeeds. Pushed to `origin/main` and deployed by Vercel.
- The recurring build-time `SecurityFatalError` about the Next.js upgrade advisory **no longer appears** on 16.5.0; the build now succeeds on the first run.




---

## 24. Terms, the 2026 awards announcement, and acceptance before entry (2026-12-04)

### Why
The awards announcement changes what a Winner receives: the form now depends on the support their fans show. That is a change to the bargain, so people must be shown it and accept it before they use an account, and the acceptance must be provable rather than a browser flag.

### The document (`/terms`)
- Rewritten as a full agreement at **version `2026-12-04`, effective 4 December 2026** (`src/lib/terms.ts`). It is drafted in the register a Nigerian commercial lawyer would use: numbered sections, defined words, operative clauses, and no promise of a particular award.
- Opens with **"Important announcement: how awards work this Season"**, rendered from `src/components/legal/awards-announcement.tsx` so the Terms page and the acceptance screen can never drift apart. It keeps the owner's points: previous Seasons were funded and delivered by the organisers; from 2026 the form depends on fan support; three forms (physical glass award, official Winner's certificate, custom QR code award); every Winner gets something.
- Section 8 is the operative award clause: 8.1 no particular form is promised; 8.2 the form is decided by confirmed Votes, verified engagement, the number of Winners, and operational matters; 8.3 when the Winner is told; 8.4 no cash alternative; 8.5 physical award delivery and risk; 8.6 certificates; 8.7 QR awards; 8.8 changes to the programme; 8.9 what an award does not include.
- Other sections cover accounts and eligibility, voting credits and payments, voting rules, how Winners are determined (including ties), integrity and disqualification, refunds and chargebacks, liability (with rights under the FCCPA 2018 preserved), changes, closure, Nigerian law with Osun State courts, and general clauses.
- `LegalPage` now takes an optional `version` and shows "Version … Effective …", and renders a contents list on long documents. Draft policies (Privacy) keep their draft notice.
- The Terms draft notice was removed because this is now presented as the binding agreement. **A Nigerian-qualified lawyer should still review it before it is relied on in a dispute.**
- Privacy now says the Terms version and acceptance date are collected.

### The gate
- `/accept-terms` (`src/components/auth/accept-terms-gate.tsx`) shows the announcement, links the full Terms, and requires a tick plus "Accept and continue". It also offers "Log out" so nobody is trapped.
- Where the gate is enforced: after `login()` in `login-form.tsx`; in `/continue`, which is now a real page (it was an empty folder before, so Google sign-in used to 404); in `RequireAuth`, which covers every member and admin page; and in the vote panel on a nominee page, which shows “One thing first.” with a link to the gate, so voting cannot happen from a public page before acceptance.
- Registration still has its own tick; `register({ …, termsVersion })` sends the version in the auth metadata so acceptance at sign-up is recorded server-side.
- `User` gained `termsAcceptedVersion`; `backend-api` reads it from `profiles` in `getSession`, `login` and `updateProfile`. Demo mode mirrors it, and seeded demo accounts start unaccepted so the gate can be seen.

### Database (migration 18, applied to production 2026-12-04)
`supabase/migrations/20261204120000_terms_acceptance.sql`:
- `profiles.terms_version text` and `profiles.terms_accepted_at timestamptz`. Neither is in the column-level update grant, so a fan cannot write them directly.
- `handle_new_user()` now copies `terms_version` from the sign-up metadata and stamps `now()`.
- `accept_terms(p_version text)` is `security definer` with an empty `search_path`. It takes the person from `auth.uid()`, stamps the time itself, updates the profile, and writes an `accept_terms` entry to the append-only audit log (one entry per version change, not per click).
- Grants: execute to `authenticated` and `service_role` only. Supabase's default privileges had also granted `anon`; that was revoked explicitly after the first apply.

Verified in production by running the migration in a transaction, then: an anonymous call is refused; a simulated signed-in fan acceptance sets the version, the server timestamp and one audit row; a simulated sign-up writes the accepted version onto the new profile; both simulations were rolled back, so no real account was changed.

### Two bugs found while clicking through it (both fixed)
- **Session bounce after login.** `refresh()` only bumped a counter, so the next page could render while the context still held the previous "signed out" answer and the guard sent the person back to `/login`. `refresh()` now returns a promise that resolves after the session is re-read, `login-form` awaits it before navigating, and overlapping reads are sequenced (a slow answer started before login can no longer overwrite a newer one).
- **`/accept-terms` was unreadable at tablet widths.** It used `AuthSplit`, whose right column is `md:w-1/2` with `md:px-28`: at 768–900px that left a 160–180px form, so the announcement became one word per line. The gate is now a normal single column (`max-w-[720px]`, like the legal pages), and `AuthSplit` uses `md:px-12 lg:px-20 xl:px-28`, so login, register and the account pages are usable on tablets too. Checked at an 800px viewport: form 720px wide, no horizontal overflow.

### Walkthrough (demo mode, `localhost:3100`)
Login as `ada@example.com` → `/accept-terms?next=/dashboard`; submitting without the tick shows "Please tick the box…"; ticking and accepting lands on `/dashboard`, and `ada` is stored with `termsAcceptedVersion: 2026-12-04`. Direct navigation to `/wallet` goes to `/accept-terms?next=/wallet`, and so does the OAuth landing point `/continue?next=/wallet` (that route used to 404). After accepting, both open the page asked for. Registering a new account stores the accepted version and lands on `/login`; logging in as that account skips the gate.

### Verification
`npm run check` passes (89 tests, 9 files, 2 pre-existing lint warnings). `npm run build` succeeds and lists `/accept-terms` and `/continue`.

### Open questions / follow-ups
- Confirm the operator details to publish: legal/business name, postal address, and a support email. The document currently says "operated from Osun State, Nigeria" and sends people to `/contact`.
- Decide whether the next version bump should also force re-acceptance for admins (it currently does, like everyone else).
- `cast_votes` does not itself check acceptance. The gate is enforced in the interface and the record is server-side, but a determined signed-in user could call the RPC directly. Add an acceptance check inside the vote RPC if that matters.
- Acceptance writes one audit row per version change, not one per click. If an auditor wants every click, that is a one-line change in `accept_terms`.
