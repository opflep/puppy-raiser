# AI Coding Agent Handoff Guide — Puppy Raiser Companion

## 1. Mission & Context
You are taking over development of **Puppy Raiser Companion**, a mobile-first web app built to help volunteer puppy raisers in the **BC & Alberta Guide Dogs** program raise future Guide, Autism Service, and OSI-PTSD Service Dogs.

- **Current Source File**: `public/index.html` (single-file SPA; originally `puppy-raiser-companion.html` in Google Drive). See the **Progress Log** at the end of this file for what has changed since the original handoff.
- **Primary Users**: Co-raising household (two phones syncing live) starting with a Labrador puppy placed **December 18, 2026**, plus shareable with other volunteer puppy raisers (each household isolated with multi-dog support).
- **Core Goal**: Harden, modularize (optional/recommended), wire live Firebase credentials, and integrate the latest December 2026 Foundation Class materials.

---

## 2. What Is Already Built in `puppy-raiser-companion.html`
Inspect `puppy-raiser-companion.html` first to map exact variable names, DOM IDs, and Firebase SDK calls. Currently implemented modules:

1. **Dashboard & Multi-Dog Profile Manager**
   - Header dog switcher dropdown + `+` modal (add, edit, switch, archive multiple dogs).
   - Automatic age calculation (weeks/months), phase indicator, and progress bar toward 15–18 month Advanced Training intake.
   - 17 auto-calculated program & vaccination milestones anchored to DOB / placement date.
   - Quick **"Get Busy"** (potty) logger.
2. **Training Curriculum by Timeline**
   - 8 collapsible stages (Pre-Placement through 18+ months) with checkable tasks, practical notes, and official YouTube video links.
3. **Activity Schedule & Reminders**
   - Observer vs. Participant phase switcher.
   - Daily/weekly activity quota counters.
   - 7-point weekly health check with timestamped history log.
   - Structured play game picker.
   - 6 one-click `.ics` calendar file downloads for recurring reminders.
4. **Quick Reference Hub**
   - Searchable 24 Official Cues dictionary.
   - Approved vs. Prohibited safety rules (approved chews: Kong, Nylabone, Benebone; prohibited: balls, sticks, rawhide; playpen vertical-bar-only rule; dog sleeps on own bed on floor, never on furniture).
   - 8-state Canine Body Language decoder.
   - Cooperative Care nail-trim desensitization ladder.
   - Health Triage urgency reference.
   - Editable Emergency Contacts with one-tap `tel:` dialing.
5. **Official Video Library**
   - 116 official BC & Alberta Guide Dogs YouTube videos with category filters, search, and synced watched-status tracking.
6. **Sync, Households & Mobile PWA Shell**
   - Firebase Auth + Cloud Firestore sync wiring (`onSnapshot` real-time updates).
   - 6-character Household Join Code modal for pairing co-raiser devices.
   - JSON Export / Import manual backup.
   - Mobile-first layout with iOS/Android Home Screen meta tags, inline SVG icon, and thumb-friendly bottom navigation bar.

---

## 3. First Actions for the Next Agent (Audit Checklist)

Before adding features, inspect `puppy-raiser-companion.html` and verify:
1. **Firebase Config**: Locate where `firebaseConfig` is initialized (check for `__firebase_config` / runtime placeholder vs. static config) and make it easy to configure via a single config block or Vite `.env` variables.
2. **Auth Flow**: Verify whether Google Sign-In is wired alongside Anonymous Auth. If only Anonymous Auth is active, add **Google Sign-In** (with `linkWithPopup` / `linkWithRedirect`) so users never lose access if they clear Safari data or switch phones.
3. **Join Code Security**: Check how the 6-character Join Code resolves to a `householdId`.
   - **Anti-pattern to avoid**: Querying `households` where `joinCode == input` requires allowing unauthenticated/non-member reads on `households`, which leaks member lists and puppy data.
   - **Recommended pattern**: Maintain a separate `joinCodes/{CODE}` document containing ONLY `{ householdId, createdBy, expiresAt }` (or use a lightweight Cloud Function / Cloudflare Worker) and tighten `firestore.rules` accordingly.
4. **XSS & DOM Sanitization**: Audit any `innerHTML` usage rendering user-controlled strings (dog names, custom contacts, potty/health notes, imported JSON). Replace with `textContent` or a strict HTML-escape helper (`escapeHtml()`).
5. **PWA Completeness**: Link `public/manifest.json` in `<head>`, add PNG icons (`192x192`, `512x512`, `apple-touch-icon.png`), and add a minimal Service Worker (`sw.js`) for offline shell caching.

---

## 4. Prioritized Engineering Backlog

### P0 — Production Readiness (Before Dec 18, 2026)
- [ ] Inject real Firebase project config and test live 2-phone real-time sync. *(Config moved to `public/firebase-config.js`; 2-phone sync verified against the emulators. Needs the owner's real Firebase project.)*
- [x] Hardened `firestore.rules` + cross-tenant isolation tests (`tests/`, `npm run test:rules`). *(Deploying to a real project still needs the owner — `npm run deploy:rules`.)*
- [x] Audit & fix any `innerHTML` XSS vectors and validate imported `.json` schemas before writing to state/Firestore.
- [x] Add `public/manifest.json` link + PNG app icons + basic offline Service Worker.

### P1 — Feature & Content Integration
- [x] Integrate December 2026 Foundation Class updates from `docs/foundation-classes-update.md` *(new curriculum stage `sfc` + 4 missing videos v117–v120; class locations/contacts were already present)*:
  - 10 Foundation Classes (3 online Zoom + 7 consecutive in-person weekly), then bi-weekly classes + 1x/month supervisor check-in.
  - Foundation Class 1–3 schedule (Seppy & Alexa litters) + Class Prep Checklist (jacket, kibble treat pouch, leash, tug toy, waist-down camera setup).
  - Verify/add the 7 Foundation Class 1 training videos (`Treat Delivery`, `Emergency Lure`, `I Spy Body Handling`, `Be a Tree`, `Backtie Greetings`, `Follow Me`, `Sit`).
- [ ] Optional Refactor: Split the 123 KB single HTML file into a clean **Vite** project (`src/data/curriculum.js`, `src/data/videos.js`, `src/data/reference.js`, `src/firebase/client.js`, `src/state/store.js`, `src/ui/*`) while keeping `npm run build` outputting a static `dist/` folder for Firebase Hosting or Cloudflare Pages.
- [x] Add Google Sign-In button + account linking UI inside the Sync & Household modal.

### P2 — Nice-to-Have Enhancements
- [ ] Potty ("Get Busy") interval countdown timer (configurable 30–90 min alert after sleep, meals, or play).
- [ ] Weight & growth tracker chart for Labrador puppy milestones (2–18 months).
- [ ] Household activity feed showing which co-raiser logged the last potty break or feeding.
- [ ] Optional English / Vietnamese UI toggle for bilingual households.

---

## 5. Domain Rules (BC & Alberta Guide Dogs — Do Not Contradict)
- **Positive Reinforcement Only**: Marker word is `"Yes"` (mark -> eyes -> thighs -> open-hand treat delivery).
- **Potty Cue**: `"Get Busy"` (jacket OFF before relieving; take out every 30–90 min and after sleep/eat/play).
- **Home Safety ("YES Zone")**: Vertical-bar-only playpen (no horizontal rungs, wire grids, or chewable mesh); puppy sleeps on its own bed on the bedroom floor, never on human furniture.
- **Toys**: Approved chews only (Kong, Nylabone, Benebone, tug toy for structured play). No balls/fetch chasing, sticks, or rawhide.
- **Privacy**: Never commit personal Zoom passwords, volunteer classmate emails, driver's license URLs, or VSC tracking IDs into the repository.

---

## 6. Progress Log

### 2026-12-10 — P0 hardening pass (v1.1)
Audit findings in the original HTML, all fixed:
- **No household isolation.** Dogs were stored in one flat `artifacts/{appId}/public/data/dogs` collection; every client subscribed to all of it and filtered in JS, and the in-app rules let any signed-in user read/write everything. Joining downloaded every household to match the code. → Moved to `households/{id}/dogs/{dogId}`, `users/{uid}`, `joinCodes/{CODE}` (see `DATA_SCHEMA.md`), with rules that enforce membership.
- **Repo `firestore.rules` didn't match the code's paths** (would have denied everything). → Rewritten for the new layout; 13 emulator tests.
- **Join codes**: now a separate `joinCodes/{CODE}` doc, 7-day expiry, crypto-random, "New code" rotation. A non-member can only add their own UID and must name a live code for that household (checked in rules, no Cloud Function needed). Joining from a solo household deletes the abandoned one.
- **Session loss bug**: `signInAnonymously()` ran on every load, which replaces a signed-in Google user with a new guest. → Waits for `auth.authStateReady()` and only creates a guest if nobody is signed in.
- **Google sign-in** used `signInWithPopup`, abandoning the guest's data. → Guests now `linkWithPopup` (same UID, data kept), with redirect fallback for blocked popups and a prompt if that Google account already has data.
- **Import JSON** could write arbitrary IDs/fields (including overwriting other households' dogs). → Whitelisted rebuild with fresh IDs.
- **XSS**: unescaped synced values in the dog switcher (id/status), potty log text and health-check list. → Escaped. Inline handlers only interpolate static data.
- **No offline/local fallback** existed despite the docs. → Local mode (localStorage) when no Firebase config; Firestore persistent cache in cloud mode.
- Search boxes lost focus on every keystroke (full re-render). → Focus/caret preserved.
- PWA: manifest linked, PNG icons (192/512/maskable/apple-touch), `sw.js` offline shell.
- Canvas-only globals (`__app_id`, `__firebase_config`, `__initial_auth_token`) removed; config lives in `public/firebase-config.js`.

Verified: rules tests (13/13), two-browser end-to-end against Auth+Firestore emulators (join by code, live potty-log sync, session survives reload), local-mode smoke test incl. a hostile import.

**Still open / next up**
1. Owner creates the Firebase project, fills `public/firebase-config.js`, runs `npm run deploy:rules`, adds the hosting domain to Auth authorized domains, then tests on two real phones.
2. Tailwind is loaded from `cdn.tailwindcss.com` (not meant for production: slower, logs a warning). Fix as part of the Vite refactor, or with a one-off Tailwind CLI build.
3. P2 backlog unchanged. Remaining P1: optional Vite refactor.
4. Note: Foundation Class dates in the `sfc` stage are specific to the Seppy & Alexa litters.

### 2026-12-10 — Timeline focus, weekly plan, Reference merge (v1.2)
- **Timeline** opens on the puppy's current stage: a "You are here" card with an 8-segment stage strip, then all stages as a vertical timeline (current highlighted and auto-expanded; past stages show "Done" or "N to catch up"; future stages show "In N days" and date ranges). Stage windows come from `getStageWindows()`: Stage 1 until placement, Stage 2 the first week home, then age-in-weeks breakpoints 11/15/18/26/52.
- **Schedule** starts with "This week with {dog}": the age-week's daily and weekly activities, dated events that week (program milestones + Foundation Classes) and hold-off cautions, from `STAGE_ACTIVITY_PLAN`. "Add weekly reminders" downloads an .ics with one alarmed event per age-week for the next 12 weeks. All .ics text is now escaped and line-folded.
- **Videos** moved into Reference as a sub-tab; bottom nav is 4 tabs. The dashboard's "Videos Watched" card opens it.

### 2026-12-11 — Firebase live + merge-safe sync (v1.3)
- `public/firebase-config.js` now points at the `puppy-raiser` Firebase project (Anonymous + Google auth, Firestore with `firestore.rules` published by the owner). Verified on the live site with two browsers: join by code, sync both ways; test data deleted afterwards.
- Saves are now field-level with atomic `increment` / `arrayUnion`, so concurrent or offline edits from co-raisers merge (see "How writes work" in `DATA_SCHEMA.md`). Verified with one phone offline and one online editing the same counter, log and checklist.
