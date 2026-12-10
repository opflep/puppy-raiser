# AI Coding Agent Handoff Guide — Puppy Raiser Companion

## 1. Mission & Context
You are taking over development of **Puppy Raiser Companion**, a mobile-first web app built to help volunteer puppy raisers in the **BC & Alberta Guide Dogs** program raise future Guide, Autism Service, and OSI-PTSD Service Dogs.

- **Current Source File**: `puppy-raiser-companion.html` (~123 KB single-file SPA stored alongside this zip in Google Drive).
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
- [ ] Inject real Firebase project config and test live 2-phone real-time sync.
- [ ] Deploy hardened `firestore.rules` and test cross-tenant isolation (User B cannot read User A's household without joining).
- [ ] Audit & fix any `innerHTML` XSS vectors and validate imported `.json` schemas before writing to state/Firestore.
- [ ] Add `public/manifest.json` link + PNG app icons + basic offline Service Worker.

### P1 — Feature & Content Integration
- [ ] Integrate December 2026 Foundation Class updates from `docs/foundation-classes-update.md`:
  - 10 Foundation Classes (3 online Zoom + 7 consecutive in-person weekly), then bi-weekly classes + 1x/month supervisor check-in.
  - Foundation Class 1–3 schedule (Seppy & Alexa litters) + Class Prep Checklist (jacket, kibble treat pouch, leash, tug toy, waist-down camera setup).
  - Verify/add the 7 Foundation Class 1 training videos (`Treat Delivery`, `Emergency Lure`, `I Spy Body Handling`, `Be a Tree`, `Backtie Greetings`, `Follow Me`, `Sit`).
- [ ] Optional Refactor: Split the 123 KB single HTML file into a clean **Vite** project (`src/data/curriculum.js`, `src/data/videos.js`, `src/data/reference.js`, `src/firebase/client.js`, `src/state/store.js`, `src/ui/*`) while keeping `npm run build` outputting a static `dist/` folder for Firebase Hosting or Cloudflare Pages.
- [ ] Add Google Sign-In button + account linking UI inside the Sync & Household modal.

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
