# The Cosmic Daily — Complete Project Status & Pre-Launch Audit

**Audit Date:** 2026-12-31  
**Workspace:** `F:\Roshni\Astrology`  
**Audit Scope:** Read-only inspection of application source, routing, astrology engines, palm-reading pipeline, authentication, Supabase SQL migrations, location database, build artifacts, tests, and deployment configuration.  
**Overall Verdict:** **Ready after critical fixes** *(do **not** launch publicly until P0 blockers are resolved and live production Supabase/OAuth/mobile flows are manually verified).*

> **Secret-Safety Notice:** This audit intentionally excluded reading `.env.local` or printing any credentials/tokens. A static pattern scan across `src/`, `index.html`, and `vercel.json` found **zero hardcoded API secrets or service-role keys** (the only regex hit was the city name `Aizawl` in `worldCities.js:166`).

---

## 1. Complete Application Overview

**The Cosmic Daily** is a privacy-first, client-only **React 19 + Vite 6 + JavaScript** astrology and palmistry web application (deployed via **Vercel** with **Supabase** for authentication and optional cloud persistence).

- **Purpose & UX:** A calm, celestial, mobile-app-inspired workspace combining Sidereal Vedic astrology (Jyotish — primary system), Tropical Western astrology (separate optional system), on-device palmistry, tarot reflection, astronomical moon/cosmic calendars, and an offline Indian birthplace gazetteer.
- **Entry & Auth Model:** **Login-first.** `AuthGate` wraps `/` and every application route; unauthenticated visitors are redirected to `/auth`. Only `/auth`, `/auth/callback`, and `/reset-password` are publicly accessible.
- **Navigation Shell:** Fixed mobile bottom navigation (`BottomNav.jsx`: Home, Explore, Palm Reader, My Space, Vedic), compact top bar (`Header.jsx`), and compact footer (`Footer.jsx`).
- **Calculation Philosophy:** 100% browser-local deterministic calculations using `astronomy-engine` (MIT), `tz-lookup` (CC0-1.0), and `@mediapipe/tasks-vision` (Apache-2.0). Zero paid APIs, zero external geocoding APIs, and zero runtime transmission of birth details or palm images unless a signed-in user explicitly saves them to Supabase.
- **Backend / Database / Storage:** Supabase Auth (PKCE flow, Google OAuth + email/password), PostgreSQL (6 user tables under `auth.uid()` RLS), and a private `palm-images` Storage bucket (per-user folder prefix). No custom server/API layer exists yet.
- **External Runtime Dependencies:**
  - Google Fonts (`Cormorant Garamond`, `Plus Jakarta Sans`) in `index.html`.
  - MediaPipe WASM (`cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm`) and model (`storage.googleapis.com/.../hand_landmarker.task`) fetched dynamically when Palm Reader runs.
  - Supabase project endpoint (`VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY`).

---

## 2. What Has Been Completed

> *"Automated Tests"* reflects the latest verified Vitest run (`29/29` test files, `195/195` tests passing, `vite build` succeeding in `10.02s`). *"Manually Verified"* reflects confirmed human testing only—anything not directly verified on a live deployed browser/database is marked **Unverified**.

| Feature / Area | Primary Files | Status | Auto Tests | Manually Verified | Known Limitations |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Auth & Session Flow** (Email/Password, Google OAuth PKCE, Reset, Logout, AuthGate) | `src/context/AuthContext.jsx`, `src/lib/supabase.js`, `src/components/AuthGate.jsx`, `src/pages/AuthPage.jsx`, `src/pages/AuthCallbackPage.jsx`, `src/pages/ResetPasswordPage.jsx`, `src/utils/authHelpers.js` | **Functional** | Yes (`Auth.test.jsx`, `authHelpers.test.js` — mocked) | Partially (live Google OAuth & login reported working earlier; latest commit not re-checked live) | Minimum password length is only `6` chars; no rate-limit UI beyond Supabase errors; no public landing/legal pages outside `AuthGate`. |
| **App Shell, Mobile-First Layout & Routing** | `src/App.jsx`, `src/data/siteRoutes.js`, `src/components/Header.jsx`, `src/components/BottomNav.jsx`, `src/components/Footer.jsx`, `src/pages/HomePage.jsx`, `src/pages/ExplorePage.jsx` | **Functional** | Yes (`App.test.jsx`) | Unverified on physical iOS/Android devices after latest edits | No React `ErrorBoundary`; several nav links route to `ComingSoonPage`. |
| **Vedic Astrology Engine (Jyotish — Primary)** | `src/vedic/` (`ayanamsa.js`, `grahaPositions.js`, `vedicConstants.js`, `nakshatras.js`, `rashiChart.js`, `navamsaChart.js`, `vimshottariDasha.js`, `gocharEngine.js`, `vedicInterpreter.js`, `vedicService.js`), `src/components/vedic/VedicChartSvg.jsx`, `src/pages/VedicChartPage.jsx` | **Functional** | Yes (`vedic.test.js`, 9 tests) | **Unverified** against live Jagannatha Hora / Swiss Ephemeris charts | Mean Lahiri omits nutation (`±~17"`); Mean Rahu/Ketu only; Julian `365.25` Dasha years; no D10/Shadbala/Ashtakavarga/Panchang; no cloud save table for Vedic Kundlis. |
| **Western Daily Horoscopes (Transit-Driven)** | `src/engine/transits/dailyTransitHoroscope.js`, `src/engine/interpretation/transitRules.js`, `src/services/dailyHoroscopeService.js`, `src/pages/HoroscopePage.jsx`, `src/pages/DailyHoroscopePage.jsx`, `src/components/ShareCardModal.jsx` | **Functional** | Yes (`dailyTransitHoroscope.test.js`, `dailyHoroscopeService.test.js`, `shareCardGenerator.test.js`) | Unverified visually on live mobile | No external provider dependency (FreeHoroscopeAPI removed); canvas share card unverified on iOS Safari. |
| **Western Birth Chart & Personalised Daily Reading** | `src/engine/`, `src/utils/birthChart.js`, `src/utils/natalChartReport.js`, `src/engine/transits/personalDailyReading.js`, `src/pages/BirthChartPage.jsx` | **Functional** | Yes (`engine.test.js`, `phase3Synthesis.test.js`, `birthChart.test.js`) | Unverified against external ephemeris reference for edge-case charts | Whole Sign default; pre-1970 TZDB warning shown; cloud `birth_profiles` does not store `state`/`district`/`taluka`. |
| **Western Compatibility (78 Pairings) & Synastry** | `src/utils/compatibility.js`, `src/data/compatibilityData.js`, `src/utils/synastry.js`, `src/pages/CompatibilityPage.jsx`, `src/pages/SynastryPage.jsx`, `src/components/synastry/` | **Functional** | Yes (`compatibility.test.js`, `synastry.test.js`, `SynastryPage.test.jsx`) | Unverified live | Deterministic Western rules only; no Vedic Gun Milan / Ashtakoota matching. |
| **Tarot Card of the Day & 78-Card Deck** | `src/data/tarotDeck.js`, `src/utils/tarotSelection.js`, `src/components/TarotCardView.jsx`, `src/components/TarotArtwork.jsx`, `src/pages/TarotPage.jsx` | **Functional** | Yes (`tarotSelection.test.js`, `App.test.jsx`) | Unverified live | Deterministic date-based daily draw; no journal linking yet. |
| **Moon Phase Calendar & Cosmic Calendar** | `src/utils/moonCalculations.js`, `src/utils/cosmicCalendar.js`, `src/pages/MoonCalendarPage.jsx`, `src/pages/CosmicCalendarPage.jsx` | **Functional** | Yes (`moonCalculations.test.js`, `cosmicCalendar.test.js`, `CosmicCalendarPage.test.jsx`) | Unverified live | Western tropical transits; no reminders/ICS export/Vedic Panchang. |
| **Live Palm Reading (On-Device)** | `src/pages/PalmReadingPage.jsx`, `src/components/palm/`, `src/services/handDetectionService.js`, `src/services/palmReadingService.js`, `src/utils/palm*.js`, `src/hooks/useCameraStream.js` | **Partially Complete** *(save bug on unknown hand — see §4 & §6)* | Yes (`palmOrientation.test.js`, `palmHandIdentity.test.js`, `palmAnalysis.test.js`, `palmEvaluation.test.js`, `PalmReadingPage.test.jsx`, `palmReadingService.test.js`, `useCameraStream.test.jsx`) | Partially (single real-photo handedness check earlier) | Classical ridge extractor is **experimental** (not a trained ML palm-line model); **no dorsal/back-of-hand detector**; CDN-hosted WASM/model; **P0 DB constraint mismatch when hand is `unknown`**. |
| **My Cosmic Space Dashboard & Persistence** | `src/pages/MyCosmicSpacePage.jsx`, `src/components/dashboard/`, `src/services/cosmicDataService.js`, `src/context/UserDataContext.jsx` | **Functional (with gaps)** | Yes (`MyCosmicSpacePage.test.jsx`, `cosmicDataService.test.js` — mocked) | **Unverified** against live Supabase DB/RLS | No self-service account deletion; no data export; Vedic Kundli summary not persisted separately. |
| **Expanded Birth-Location Database** | `scripts/build-location-index.mjs`, `public/data/locations/in/meta.json` + 481 shards, `src/data/worldCities.js`, `src/services/locationSearchService.js`, `src/components/LocationPicker.jsx` | **Functional (uncommitted)** | Yes (`worldCities.test.js`, `locationSearchService.test.js`) | **Unverified** in live browser/Vercel CDN | **Uncommitted in Git** (`15` dirty entries); `30.96 MB` raw static shards; sparse OSM locality coverage outside Ahmedabad; `birth_profiles` drops `state`/`district`/`taluka` on cloud save. |
| **Supabase Schema & Manual Setup SQL** | `supabase/migrations/20261229000100`–`000700`, `supabase/manual-setup.sql` | **Written, Unverified Live** | No live DB integration tests | **Unverified** in Supabase SQL Editor / Linter | Requires confirming live DB matches `manual-setup.sql` + migration `000700` + RLS/storage policies. |
| **About & Contact Pages** | `src/pages/AboutPage.jsx`, `src/pages/ContactPage.jsx` | **Partially Complete** | Minimal (render test in `App.test.jsx`) | Unverified live | `ContactPage` has **no real email/support channel/URL**; `AboutPage` does not yet credit GeoNames/OpenStreetMap. |
| **Coming Soon Placeholders** (`/journal`, `/learn`, `/learn/:slug`, `/year-ahead`) | `src/pages/ComingSoonPage.jsx`, `src/App.jsx` | **Not Implemented** | Render-only | N/A | Linked directly from main navigation and footer (`Academy`). |

---

## 3. What Is Still Left to Build

### Essential Before / At Public Launch
1. **Legal & Compliance Pages:** `/privacy` (Privacy Policy covering birth data, palm photos, Supabase storage, cookies/localStorage, camera use) and `/terms` (Terms of Use + entertainment/non-medical disclaimers), linked from `AuthPage` and `Footer`.
2. **Real Support / Contact Channel:** Actual contact email, feedback link, or GitHub/support URL on `ContactPage.jsx`.
3. **Self-Service Account Deletion:** Trusted server-side endpoint (e.g., Supabase Edge Function calling `auth.admin.deleteUser` and purging `palm-images/<userId>/` storage objects) — currently blocked by client-only key design (`AccountSettingsSection.jsx`).
4. **React Error Boundary:** Graceful fallback UI so runtime render errors do not produce a blank white screen.
5. **Database Alignment for Expanded Locations & Unknown Hand:**
   - Update `palm_readings.selected_hand` constraint (or handle `'unknown'` explicitly in UI/service before saving).
   - Add optional `state`, `district`, `taluka`, `coord_quality` columns to `birth_profiles` (or preserve clean display metadata) so saved villages round-trip cleanly into `LocationPicker`.
6. **Public-Facing SEO & Crawlability Decision:** Because `/` redirects immediately to `/auth`, decide whether to keep a completely closed login wall (add `noindex` on `/auth`, minimal legal links public) or open selected static pages (`/about`, `/privacy`, `/terms`, `/learn`).
7. **HTTP Security Headers & Static SEO Assets:** Security headers in `vercel.json`, `public/og-image.png`, `public/robots.txt`, and `public/sitemap.xml` (if public pages exist).

### Optional / Future Enhancements (Post-Launch)
- **Vedic Phase 5+ Features:** Daily Panchang (Tithi, Nakshatra, Yoga, Karana, Vara, Rahu Kalam), Ashtakoota / Gun Milan compatibility, D10 Dashamsa & additional Vargas, Pratyantardasha, Ashtakavarga, Shadbala, Raja/Dhana Yogas, South/East Indian chart layouts, True Node (`Spashta Rahu`) option, and saved Vedic Kundli Supabase table.
- **Incomplete Roadmap Routes:** `/journal` (Cosmic Journal), `/learn` + 10 Academy articles, `/year-ahead` (annual transit forecast).
- **Palmistry ML Upgrade:** Trained, openly licensed palm-line segmentation model + dorsal/back-of-hand classifier + self-hosted MediaPipe WASM/model bundle.
- **Location Coverage Expansion:** OSM locality fetches for Bhavnagar, Junagadh, Gandhinagar, and major non-Gujarat metros; optional district-to-village browse shards for browsing villages without typing a name.
- **UX & Ops:** Account data export (JSON), email/calendar reminders (Cosmic Calendar ICS export), analytics/error monitoring (privacy-friendly, e.g., Sentry/Plausible), and bundle code-splitting (`React.lazy` per route).

---

## 4. What Needs Correction or Improvement

### Confirmed Bugs
1. **[P0] `palm_readings.selected_hand` CHECK Constraint Violation on Low-Confidence / Unknown Hand**
   - `PalmReadingPage.jsx:98` passes `allowLowConfidenceAnalysis: true`.
   - `palmPipeline.js:213` sets `confirmedHand = positionCheck.anatomicalHand || null`, which evaluates to **`'unknown'`** or **`null`** when MediaPipe returns `low_confidence` or `unknown_label`.
   - `supabase/manual-setup.sql` (and migration `20261229000600_create_palm_readings.sql`) enforces:
     ```sql
     selected_hand text not null check (selected_hand in ('left', 'right'))
     ```
   - **Impact:** Attempting to save a low-confidence palm reading fails in PostgreSQL with a `NOT NULL` / `CHECK` constraint error.
2. **[P0] Missing Real Contact Information on `/contact`**
   - `ContactPage.jsx:27` tells users to *"Share it via the project repository or maintainer contact linked with this app"*, yet provides **no email, form, or URL**.
3. **[P1] `gocharEngine.js:95` Returns `sadeSati.active: false` When Moon Rashi Is Uncertain**
   - When `timeUnknown: true` and the Moon crosses a Rashi boundary (`janmaRashi === null`), `evaluateSadeSati` is skipped and defaults to `{ active: false, phase: null, houseFromMoon: null }`.
   - **Impact:** Any consumer checking `sadeSati.active` could falsely indicate *"not in Sade Sati"* instead of *"indeterminate"*.
4. **[P1] `birth_profiles` Cloud Schema Drops `state`, `district`, `taluka`, and `coordQuality`**
   - `cosmicDataService.js` maps only `city`, `country`, `latitude`, `longitude`, `timezone`, `custom_coords`.
   - **Impact:** Coordinates stay accurate, but reloading a saved village (e.g., `Ranavav`) or duplicate city (`Aurangabad`) loses district/state/taluka context in `LocationPicker`.
5. **[P1] Orphaned Palm Photograph Risk on Storage Delete Failure**
   - `palmReadingService.js:229–245` deletes the `palm_readings` DB row first, then calls `storage.remove([imageStoragePath])`. If storage removal fails, the row is gone and the private photo remains orphaned (only returning a warning string).
6. **[P1] Stale `index.html` Metadata & Missing Assets**
   - `index.html` describes only Western daily horoscopes (no Vedic Kundli / Palm Reader), has no `og:image`, and `public/robots.txt`, `public/sitemap.xml`, and `public/og-image.png` do not exist.
7. **[P2] `AboutPage.jsx` Omits GeoNames & OpenStreetMap Credits**
   - Attribution appears in `LocationPicker.jsx`, but `AboutPage.jsx` lists only `astronomy-engine`, `tz-lookup`, and `@mediapipe/tasks-vision`.

### Potential Risks & Architectural Gaps
- **No React `ErrorBoundary`:** Verified zero occurrences of `componentDidCatch` / `ErrorBoundary` across `src/`.
- **No HTTP Security Headers in `vercel.json`:** Missing `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` (especially `camera=(self)`), and `X-Frame-Options` / `frame-ancestors`.
- **No Palm-Side (Palmar vs. Dorsal) Validation:** Back-of-hand photographs still yield 21 MediaPipe landmarks and trigger ridge tracing.
- **Minimum Password Length of 6 Characters** (`src/utils/authHelpers.js:3`): Below current best practice (`>= 8–10` characters).
- **Unknown Birth Time Ingress Edge Case (`rashiChart.js:124–143`):** Checks `00:00`, `12:00`, and `23:59` for Moon crossings only—does not flag Sun/Mercury/Venus sign ingresses on the same day.
- **Live MediaPipe CDN Dependency:** If `cdn.jsdelivr.net` or `storage.googleapis.com` is blocked/slow, Palm Reader fails to initialize.
- **Footer Links to Unfinished Page:** `Footer.jsx` links directly to `/learn` (a Coming Soon placeholder).
- **Uncommitted Working Tree & Poor Commit Hygiene:** `15` uncommitted paths (the entire expanded location database), and prior commit `b6a60d2` is labelled `"idk"`.
- **Accessibility Gaps:** Not yet audited with axe/Lighthouse or screen readers (e.g., VoiceOver/TalkBack) on SVG charts, `LocationPicker` arrow-key navigation (currently click/Tab buttons, no ArrowUp/ArrowDown listbox navigation), and color-contrast ratios on muted lavender/gold text.

---

## 5. Astrology Accuracy Audit Status

> Passing Vitest unit tests confirms **internal consistency and regression safety**, **not** independent astronomical or traditional-authority accuracy.

### Vedic Astrology (Sidereal / Jyotish — Primary System)

| Component | Methodology | Verified Independently? | Internally Tested? | Status / Caveat |
| :--- | :--- | :--- | :--- | :--- |
| **Ayanamsa** (`ayanamsa.js`) | Lahiri / Chitrapaksha: `23°51'25.53"` at J2000.0 + IAU 1976 / Lieske precession polynomial | Partially (spot-checked `2026-01-01` vs Swiss Ephemeris `SIDM_LAHIRI`: `~24°13'13"` vs `~24°13'19"`, Δ ≈ `6"`) | Yes | Omits short-term nutation (`±~17"` over 18.6 yrs). Cusp births `<1'` from boundaries are sensitive. |
| **Planetary Positions** (`grahaPositions.js`) | `astronomy-engine` (VSOP87/ELP-based) minus Lahiri ayanamsa; Mean Rahu/Ketu (Meeus Ch. 47) | **No** (no full-chart comparison against Swiss Ephemeris / Jagannatha Hora / JPL Horizons) | Yes (offset parity with Western) | Uses Mean Node (`±1.5°` vs True Node) and hardcoded `-0.05295°/day` velocity for nodes. |
| **Lagna & Whole-Sign Bhavas** (`rashiChart.js`) | GAST + true obliquity trig from `houses.js` minus Lahiri ayanamsa | **No** | Yes (timezone parity & distinct cities) | High-latitude safeguard warns at `|lat| > 66.5°`. |
| **Nakshatras & Padas** (`nakshatras.js`) | Exact `13°20'` / `3°20'` segments from `0°` Mesha | **No** (boundary math checked internally) | Yes | Sensitive to the `~6–17"` nutation offset right at Nakshatra cusps. |
| **D1 Rashi & D9 Navamsa** (`navamsaChart.js`) | Classical Parashari (`Fire→Mesha`, `Earth→Makara`, `Air→Tula`, `Water→Karka`); Vargottama detection | **No** (formula matches standard Parashari text) | Yes | Omits D9 Lagna & D9 Moon when birth time is unknown. |
| **Vimshottari Dasha** (`vimshottariDasha.js`) | 120-yr cycle, `365.25` Julian days/yr, balance from Moon Nakshatra | **No** (not cross-checked against Jagannatha Hora dates) | Yes | `365.25` vs `365.2422` solar / `360` Savana causes minor-to-moderate date drift across decades. |
| **Gochar & Sade Sati** (`gocharEngine.js`) | `12:00 IST` sidereal snapshot, houses from Janma Rashi & Lagna, Parashari special Drishti | **No** | Yes | **Bug:** `sadeSati.active` returns `false` instead of `null`/`indeterminate` when Moon Rashi is unknown. |
| **Interpretation Logic** (`vedicInterpreter.js`) | Rule-composed text separating `fact` vs `meaning` | N/A (editorial) | Minimal | Traditional reflective content; requires human Jyotish review for tone and accuracy. |

### Western Astrology (Tropical — Separate Optional System)

| Component | Methodology | Verified Independently? | Internally Tested? | Status / Caveat |
| :--- | :--- | :--- | :--- | :--- |
| **Planetary Positions & Angles** (`src/engine/`) | `astronomy-engine` VSOP87/ELP geocentric apparent tropical of date + Whole Sign Houses | Partially (engine sanity checks; no full multi-epoch JPL Horizons/Swiss Ephemeris table yet) | Yes (`engine.test.js`, `birthChart.test.js`) | Polar warning `>66.5°`. Mean North Node only. |
| **Daily Transits & Personal Synthesis** | Deterministic `12:00 IST` sky snapshot + applying/separating orbs | **No** | Yes (`dailyTransitHoroscope.test.js`, `phase3Synthesis.test.js`) | Internal consistency verified; editorial review recommended before public launch. |
| **Timezone & DST** (`timezoneUtils.js`) | Browser `Intl.DateTimeFormat` IANA TZDB + offline `tz-lookup` | Partially (Indiana/Arizona/IST/BST/DST tested) | Yes (`worldCities.test.js`) | Pre-1970 historical TZDB rules vary by browser/OS; warning surfaced. |

**Separation Check:** Vedic (`src/vedic/`) and Western (`src/engine/`) remain strictly separated in calculation rules, terminology, routes (`/vedic` vs `/birth-chart`), and UI labels. Only low-level mathematical astronomy primitives (`ephemeris.js`, `houses.js`, `angles.js`) are shared.

---

## 6. Palmistry Audit

- **Camera & Upload:** Uses `getUserMedia` only after explicit user action, supports front/back camera switching, validates MIME type (`JPEG/PNG/WebP`) and size (`<= 10 MB`), releases tracks and disposes MediaPipe on unmount (`PalmReadingPage.jsx:48–54`).
- **Image Quality Gating:** Rejects severely dark (`meanLuminance < 45`), overexposed (`> 235`), or severely blurry (`laplacianVariance < 18`) images; downgrades line confidence for soft/low-contrast images.
- **Palm-Side Validation:** **Missing.** No classifier distinguishes palm-side vs. back-of-hand (dorsal).
- **Hand Detection & Orientation:** Verified against `@mediapipe/tasks-vision@1.5.0` `vision.d.ts` contract — unmirrored pixel buffers preserve MediaPipe's label; mirrored pixel buffers invert it. Reads JPEG EXIF Orientation (`1–8`) and uses `createImageBitmap({ imageOrientation: 'from-image' })`. Tracks `numHands: 2` to reject multi-hand frames.
- **Dominant-Hand Confirmation:** Simplified single question (*"Is this your dominant hand?"*: Yes / No / Not sure) operating strictly on immutable `baseAnalysis` so image-derived features never change based on the user's answer.
- **Palm-Line Extraction:** Pure-JS experimental multi-scale Hessian ridge filter + dynamic programming (`experimental-multiscale-hessian-dp-v2`, `256×256` bilinear ROI). **Not** a trained ML segmentation model; susceptible to lighting, shadows, skin wrinkles, rings, and low-resolution uploads.
- **Feature Visibility & Interpretation:** Separates `observation`, `traditionalInterpretation`, and `confidence`; marks missing lines `not_detected` instead of inventing meanings. Disclaimers appear in `PalmReportView.jsx:170,438`.
- **Storage, Deletion & Privacy:** Separate unchecked-by-default consents (`saveReadingConsent` and `savePhotoConsent`). Photos upload to **private** `palm-images` bucket under `<auth.uid()>/<uuid>.<ext>` and render via 5-minute signed URLs (`createPrivatePalmImageUrl`).
- **Critical Defects:**
  1. **P0:** Saving a reading when `detectedHand` is `'unknown'`/`null` violates PostgreSQL `CHECK (selected_hand IN ('left', 'right'))`!
  2. **P1:** Delete runs DB-first then Storage; failures can leave orphaned private photos.
  3. **P1:** Uploaded mirrored selfie photos depend on the user checking the mirrored toggle (no automatic detection).
  4. **P2:** MediaPipe WASM/model are loaded from external CDNs without a self-hosted fallback.

---

## 7. Authentication, Database & Security

- **Supabase Client (`src/lib/supabase.js`):** Uses `flowType: 'pkce'`, `autoRefreshToken: true`, `persistSession: true`, `detectSessionInUrl: false` (explicitly handled once in `AuthCallbackPage.jsx` / `ResetPasswordPage.jsx` to prevent StrictMode duplicate exchanges). Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are used; **zero** service-role keys in frontend code.
- **Open-Redirect Protection (`authHelpers.js:11–26`):** `sanitizeNextPath` rejects protocol-relative (`//`) and external URLs as well as `/auth` and `/reset-password` loops.
- **Database Schema (`supabase/manual-setup.sql` + `migrations/`):**
  - 6 tables: `profiles`, `birth_profiles`, `saved_horoscopes`, `tarot_history`, `compatibility_reports`, `palm_readings`.
  - Every table enables **RLS**, revokes `anon`, grants CRUD to `authenticated`, and enforces `auth.uid() = id` / `auth.uid() = user_id`.
  - `set_updated_at()` and `handle_new_user()` use explicit `set search_path = public`; direct `EXECUTE` on `handle_new_user()` is revoked from `public`, `anon`, and `authenticated`.
  - `palm-images` bucket is `public = false`, `10 MB` cap, `image/jpeg|png|webp` only, scoped by `(storage.foldername(name))[1] = auth.uid()::text`, with `position('..' in name) = 0` path-traversal guard.
  - Migration `20261229000700` updates `saved_horoscopes.source` default from legacy `FreeHoroscopeAPI` to `'The Cosmic Daily'` (already reflected in `manual-setup.sql`).
- **Items Requiring Verification / Fixes Before Launch:**
  - **Unverified Live:** Whether `supabase/manual-setup.sql` (and `000700` if earlier migrations ran) has actually been executed on the production Supabase project, plus Supabase Database Linter warnings and actual RLS cross-user isolation tests!
  - **P0 Missing Legal Basis:** Privacy Policy & Terms of Use must be published before accepting public user emails, birth records, and palm photos (note: India DPDP Act 2023 / GDPR considerations apply).
  - **P0 Missing Account Deletion Endpoint:** Users cannot permanently delete their account and auth record self-service.
  - **P1 Weak Password Policy:** Client checks `>= 6` characters; recommend raising to `>= 8` (matching Supabase production password policy + leaked-password check if available).
  - **P1 Missing Security Headers:** `vercel.json` lacks CSP, `Permissions-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, and `frame-ancestors`.
  - **P1 `palm_readings` Constraint Mismatch** (`selected_hand`).

---

## 8. Performance & Reliability

- **Production Bundle (`dist/assets/`):**
  - `index-BdMNDhmB.js`: **`1,209.26 kB`** raw (`373.98 kB` gzip) — triggers Vite's `>500 kB` chunk warning because **all routes, tarot deck (78 cards), compatibility data, synastry, Vedic engine, and Western engine are eagerly bundled into one JS chunk**.
  - `vision_bundle-DFIaFnVy.js`: `168.23 kB` raw (`51.42 kB` gzip) — lazy-loaded on Palm Reader.
  - `index-B_0euTb5.css`: `130.10 kB` raw (`22.31 kB` gzip).
  - Total non-shard `dist/` size: **`1.80 MB`**.
- **Location Database (`public/data/locations/in/`):**
  - `481` prefix shards totaling **`30.60 MB` raw** (`10.18 MB` gzip) + `meta.json` (`366 KB` raw / `136 KB` gzip).
  - **Runtime impact is low** (lazy-loaded 1–2 shards per query, cached in memory; non-India searches load 0 shards), **except** on very slow mobile connections searching the largest shard (`pur.json`, `1.2 MB` raw).
  - **Deployment impact:** Confirm Vercel deployment upload/file-count limits stay comfortable (`481` static JSON files are well within Vercel limits, though Git repo size will grow noticeably if committed directly).
- **Initial Load & Auth Loading:** `AuthGate` prevents protected flash; renders spinner until `getSession()` resolves. Slow networks delay first screen proportionally.
- **Palm Processing:** Runs on the **main UI thread** (`palmLineExtractor.js` 256×256 Hessian + DP + `assessImageQuality`); on older budget Android phones, expect brief UI stalls during analysis (moving to a Web Worker is a clean P2 win).
- **Chart Generation:** Synchronous and fast (~milliseconds) in JS.
- **Reliability Gaps:**
  - Zero React `ErrorBoundary` components.
  - Offline / interrupted network handling: Astrology/Tarot/Moon/Western/Vedic work locally once loaded, **but** AuthGate, Supabase saves, Google Fonts, MediaPipe CDN, and uncached location shards require connectivity (fallback error messages exist for shards and MediaPipe, though no global offline banner).
  - Automated tests produce harmless Node 26 `localStorage` and jsdom `window.scrollTo` / `canvas.getContext` stderr noise.

---

## 9. Complete Pre-Launch Checklist

- [ ] **Git & Release Hygiene:** Review and commit the 15 uncommitted location-database files with clean messages; tag release candidate.
- [ ] **Production Environment Variables (Vercel):** Confirm `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are set for Production/Preview (no `service_role` keys).
- [ ] **Supabase Production Database:** Confirm `manual-setup.sql` (plus `000700` if applicable, and updated `palm_readings.selected_hand` migration) is executed cleanly with zero Linter errors.
- [ ] **Supabase Auth & OAuth Configuration:** Verify Google OAuth client ID/secret, Site URL, and exact Redirect URLs (`https://the-cosmic-daily.vercel.app/auth/callback`, `https://the-cosmic-daily.vercel.app/reset-password`, plus custom domain if any).
- [ ] **Email Templates & SMTP:** Configure custom SMTP / sender domain in Supabase Auth (default Supabase email limits are strictly throttled for public launches!).
- [ ] **RLS & Storage Verification:** Manually test with **two real accounts** that User A cannot read/update/delete User B's rows or signed `palm-images` URLs.
- [ ] **Security Headers (`vercel.json`):** Add CSP (allowing self, Supabase, Google Fonts, jsDelivr/storage.googleapis for MediaPipe + `wasm-unsafe-eval`), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy: camera=(self)`, and `frame-ancestors 'none'`.
- [ ] **Legal Pages:** Publish `/privacy` and `/terms`, link from `/auth` and `Footer`.
- [ ] **Contact Page:** Add a real support email or feedback channel.
- [ ] **Account Deletion:** Deploy Supabase Edge Function for permanent self-service account + storage deletion.
- [ ] **Domain & HTTPS:** Confirm custom domain / Vercel TLS, HSTS, and `www` → apex redirect.
- [ ] **Live End-to-End Feature QA:** Test Google login, email signup + verification, forgot/reset password, logout + browser back button, Vedic Kundli (incl. Porbandar/Ranavav/village & unknown time), Western Birth Chart, Synastry, Compatibility, Tarot, Moon/Cosmic Calendar, Share Card download, and Palm Reader (live front/rear camera + upload + save + signed URL preview + delete).
- [ ] **Mobile & Browser Compatibility:** Test on real iOS Safari, Android Chrome, desktop Chrome/Firefox/Edge (incl. camera permissions, bottom nav safe-area insets, and `100dvh`).
- [ ] **Error Pages & Boundaries:** Add React `ErrorBoundary`; verify `/404` page and auth error states.
- [ ] **Disclaimers & Attribution:** Verify astrology/palmistry disclaimers (done on Vedic/Palm/Footer) and add GeoNames/OpenStreetMap credits to `AboutPage`.
- [ ] **SEO & Social Previews:** Update `index.html` meta description, add `public/og-image.png`, `public/robots.txt`, and decide `noindex` vs public pages strategy.
- [ ] **Monitoring & Backups:** Confirm Supabase automated backup tier, add privacy-respecting error tracking (optional), and verify Vercel build logs.
- [x] **Automated Unit/Integration Tests:** `29/29` test files, `195/195` tests passing.
- [x] **Production Vite Build:** Succeeds (`10.02s`).
- [x] **No Hardcoded Secrets in Repo:** Verified via static scan.
- [x] **External Paid Horoscope Provider Removed:** Zero runtime `FreeHoroscopeAPI` calls.

---

## 10. Final Prioritised Roadmap

### P0 — Must Fix Before Launch (Launch Blockers)
1. **Fix `palm_readings.selected_hand` constraint mismatch** — Update schema migration (allow `'unknown'` / nullable) and `palmReadingService.js` + `PalmHistorySection.jsx` display. *Blocker: Yes (saving uncertain readings fails).*
2. **Add Privacy Policy (`/privacy`) & Terms of Use (`/terms`)** — Required before collecting emails, birth details, and palm photos publicly; link from `AuthPage` and `Footer`. *Blocker: Yes (legal/compliance).*
3. **Add real support contact on `/contact`** — Working email or public issue/feedback URL. *Blocker: Yes.*
4. **Add HTTP security headers in `vercel.json`** — CSP (with MediaPipe/Supabase/Fonts allowlist), `Permissions-Policy: camera=(self)`, `Referrer-Policy`, `X-Content-Type-Options`, `frame-ancestors`. *Blocker: Yes.*
5. **Execute & verify live Supabase setup** — Confirm migrations, RLS isolation with 2 accounts, private `palm-images` bucket, Google OAuth redirect URLs, custom SMTP, and production Vercel env vars. *Blocker: Yes.*
6. **Commit/clean working tree & run live E2E QA on real devices** — Especially iOS Safari & Android Chrome camera, auth, and `LocationPicker`. *Blocker: Yes.*

### P1 — Should Complete Before Launch (or Early Beta)
1. **Self-service account deletion** via Supabase Edge Function (removes auth user + cascaded rows + `palm-images/<userId>/` files).
2. **React `ErrorBoundary`** wrapping routes + chunk-load fallback.
3. **Fix `gocharEngine.js` `sadeSati.active`** returning `false` when `janmaRashi` is `null` (change to `null`/indeterminate and update UI wording).
4. **Extend `birth_profiles` schema** to preserve `state`, `district`, `taluka`, and `coord_quality` for clean `LocationPicker` round-tripping.
5. **Improve `palmReadingService.js` delete consistency** (clean error/retry path for orphaned storage objects).
6. **Independent ephemeris cross-verification** — Spot-check 10–15 historical/modern birth charts against Swiss Ephemeris / Jagannatha Hora (Vedic D1, D9, Lahiri, Vimshottari Dasha, Gochar) and JPL Horizons (Western).
7. **Update `index.html` SEO/OG tags, add `og-image.png` & `robots.txt`**, add GeoNames/OSM credits to `AboutPage.jsx`, and raise minimum password length to `8+`.
8. **Handle Coming Soon nav links honestly** (remove `/learn` from Footer or label clearly as coming soon until published).

### P2 — Shortly After Launch
1. **Route-level code splitting (`React.lazy`)** to cut the `1.21 MB` main JS bundle well under `500 kB`.
2. **Move `palmLineExtractor.js` to a Web Worker** to avoid main-thread stalls on budget phones.
3. **Keyboard ArrowUp/ArrowDown navigation** & full axe/screen-reader accessibility audit on `LocationPicker` and SVG charts.
4. **Self-host MediaPipe WASM/model** or add graceful retry/offline messaging.
5. **Add `ErrorBoundary`/monitoring** (privacy-safe crash reporting) and test `LocationPicker` shard latency on 3G throttling.
6. **Flag inner-planet sign ingresses** when `timeUnknown: true` in `rashiChart.js`.
7. **Palm dorsal (back-of-hand) rejection heuristic** and clear user prompt to re-scan palm side.

### P3 — Future Enhancements
1. **Vedic Phase 5+:** Daily Panchang, Ashtakoota (Gun Milan), additional Vargas (D10, D7), Pratyantardasha, Ashtakavarga, Shadbala, Yoga detection, True Node toggle, South/East Indian charts, saved Vedic Kundlis in Supabase.
2. **Implement `/journal`, `/learn` (10 articles), and `/year-ahead`.**
3. **Trained, openly licensed ML palm-line segmentation model.**
4. **Expand OSM locality coverage** beyond Ahmedabad/Gujarat to additional Indian metros + optional district-to-village browse.
5. **Data export (JSON), Cosmic Calendar ICS export, and optional reminders.**

---

## 11. Final Project Status Summary

1. **Genuinely Complete:** Auth architecture (PKCE/Google/Email/Reset), app shell & mobile bottom nav, core Vedic calculation engine (D1, D9, Nakshatra, Vimshottari Dasha, Gochar), Western calculation & transit engines (horoscopes, natal chart, synastry, compatibility), Tarot (78 cards), Moon & Cosmic calendars, and the offline 556,847-place Indian birthplace gazetteer + 350 global cities.
2. **Partially Complete:** Palm Reading (works locally with real handedness & quality gates, but experimental line detector, no dorsal check, and save constraint bug on unknown hand), My Cosmic Space (no self-service account deletion, `birth_profiles` drops district/taluka), About & Contact pages (missing legal links, OSM/GeoNames credit on About, and real contact method).
3. **Unimplemented:** Privacy Policy, Terms of Use, account deletion Edge Function, React `ErrorBoundary`, security headers, `og-image.png`/`robots.txt`, `/journal`, `/learn` (10 lessons), `/year-ahead`, and Vedic Phase 5+ (Panchang, Gun Milan, saved Vedic cloud table).
4. **Needs Correction:** `palm_readings.selected_hand` CHECK constraint mismatch (**P0**), `sadeSati.active: false` on uncertain Moon Rashi (**P1**), empty `/contact` instructions (**P0**), stale `index.html` metadata (**P1**), password min-length `6` (**P1**), orphaned palm photo risk on failed storage delete (**P1**), uncommitted Git state (`15` items).
5. **Unverified:** Live production Supabase schema execution, Database Linter output, cross-user RLS & storage isolation, Google OAuth + SMTP deliverability on production domain, real iOS/Android camera & layout QA, and independent cross-verification of Vedic/Western birth charts against Swiss Ephemeris / Jagannatha Hora.
6. **Critical Launch Blockers:** (1) `palm_readings.selected_hand` bug, (2) missing Privacy Policy & Terms of Use, (3) missing real support contact, (4) missing `vercel.json` security headers, (5) unverified live Supabase DB/RLS/OAuth/SMTP setup, and (6) uncommitted changes + lack of live multi-device QA.
7. **Recommended Order of Work:**
   1. Fix `palm_readings` constraint + add `sadeSati` indeterminate fix + `ErrorBoundary`.
   2. Add `/privacy`, `/terms`, real `/contact` email, `AboutPage` credits, `index.html` SEO/OG tags, and `vercel.json` security headers.
   3. Cleanly commit release branch and run Supabase SQL/RLS/OAuth/SMTP checks + real-device mobile QA.
   4. Complete independent Vedic/Western ephemeris spot-checks + add account deletion Edge Function.
   5. Begin post-launch P2 optimization (`React.lazy`, Web Worker) and Vedic Phase 5+ features.
8. **Overall Launch-Readiness Assessment:** **Ready after critical fixes.** The engineering foundation, privacy-first design, separation of Vedic/Western systems, and automated test coverage (`29/29`, `195/195`) are strong—but the app should **not** be opened to the public until the P0 blockers above are fixed and live production Supabase, OAuth, security headers, and real-device flows are manually verified.
