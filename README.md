# Puppy Raiser Companion

A mobile-first Progressive Web App (PWA) for volunteer puppy raisers in the **BC & Alberta Guide Dogs** program: timeline curriculum, potty ("Get Busy") logger, activity quotas, health checks, quick reference, and the official video library.

It is a zero-build static site (`public/`). It runs in two modes:

| Mode | When | Data |
| --- | --- | --- |
| **Local** | `public/firebase-config.js` is empty (the default) | Saved in the browser's `localStorage` on that device only. No sign-in, no co-raiser sync. Use **Export JSON Backup** regularly. |
| **Cloud** | `firebase-config.js` holds a Firebase web config | Firebase Auth (guest, upgradable to Google) + Cloud Firestore with real-time sync between co-raisers' phones via a 6-character join code. Works offline and syncs when back online. |

## Layout

```text
public/
  index.html            # The app (single-file SPA)
  firebase-config.js    # Firebase web config — empty = local mode
  manifest.json, sw.js  # PWA manifest + offline service worker
  icons/                # App icons (PNG + SVG)
firestore.rules         # Security rules (must match the paths in index.html)
firebase.json           # Hosting, rules and emulator config
tests/                  # Security-rules tests (run against the Firestore emulator)
docs/                   # Program content updates to integrate
AGENT_HANDOFF.md        # Briefing, backlog and progress log for coding agents
DATA_SCHEMA.md          # Firestore / localStorage / backup schemas
```

## Run locally

```bash
npm run serve
```

Then open http://localhost:8090 (the app runs in local mode).

## Turn on cloud sync (Firebase)

1. Create a project at https://console.firebase.google.com (free **Spark** plan is enough).
2. **Authentication → Sign-in method**: enable **Anonymous** and **Google**.
3. **Authentication → Settings → Authorized domains**: add the domain you host on (e.g. `<user>.github.io`).
4. **Firestore Database**: create it in **production mode**.
5. **Project settings → Your apps → Web app**: copy the config into `public/firebase-config.js`. These values are identifiers, not secrets; data access is enforced by `firestore.rules`.
6. Deploy the security rules (required — the app will be denied without them):
   ```bash
   npm install
   npx firebase login
   cp .firebaserc.example .firebaserc   # then put your project ID in it
   npm run deploy:rules
   ```

Google sign-in from an installed iPhone home-screen app works most reliably when the app is served from Firebase Hosting (`npm run deploy`) with `authDomain` set to that hosting domain. On other hosts it falls back to a redirect sign-in.

## Hosting

- **GitHub Pages**: `.github/workflows/pages.yml` publishes `public/` on every push to `main` (enable Pages → Source: GitHub Actions).
- **Firebase Hosting**: `npm run deploy` (rules + hosting).
- Any static host works (Cloudflare Pages, Netlify): publish the `public/` folder.

When you change files in `public/`, bump `CACHE_VERSION` in `public/sw.js` so installed apps pick up the update.

## Tests

The security rules are tested against the Firestore emulator (needs Java 21+):

```bash
npm install
npm run test:rules
```

The tests cover household isolation (outsiders can't read or write another household), the join-code flow (valid, unknown, expired and foreign codes), and that a joiner can only add themselves. They also run in GitHub Actions.

To try the app itself against local emulators, run `npm run emulators`, put any non-empty `apiKey` and `projectId: "demo-puppy-raiser"` in `firebase-config.js`, and open http://localhost:8090/?emulator=1.

## Installing on a phone

- **iPhone (Safari)**: open the HTTPS URL → **Share** → **Add to Home Screen**.
- **Android (Chrome)**: open the HTTPS URL → **⋮** → **Install app**.
