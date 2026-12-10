# Puppy Raiser Companion

A mobile-first Progressive Web App (PWA) for volunteer puppy raisers in the **BC & Alberta Guide Dogs** program. Designed to run as a zero-build static web app (or be refactored into a modular Vite/TypeScript project) with **Firebase Authentication** and **Cloud Firestore** for real-time multi-device sync across co-raisers.

## Package Structure

Download `puppy-raiser-companion.html` from the same Google Drive folder and place it at `public/index.html` (or run `./scripts/setup.sh /path/to/puppy-raiser-companion.html`).

```text
.
├── AGENT_HANDOFF.md                  # Master briefing & prioritized backlog for AI coding agents
├── DATA_SCHEMA.md                    # Firestore & localStorage schemas + JSON backup contract
├── README.md                         # Project overview, setup, and deployment instructions
├── firestore.rules                   # Production Cloud Firestore Security Rules
├── firebase.json                     # Firebase Hosting + Firestore deployment config
├── .firebaserc.example               # Template for Firebase CLI project alias
├── .gitignore
├── public/
│   ├── manifest.json                 # Standalone PWA Web App Manifest (iOS & Android)
│   └── index.html                    # <-- Place puppy-raiser-companion.html here
├── docs/
│   └── foundation-classes-update.md  # Dec 2026 Foundation Class schedule & 7 FC1 videos to integrate
└── scripts/
    └── setup.sh                      # Places source HTML into public/index.html & runs local server
```

## Quick Start (Local Preview)

1. Copy `puppy-raiser-companion.html` into `public/index.html`.
2. Serve locally over HTTP (required for PWA manifest & Firebase Auth):
   ```bash
   npx serve public
   # or
   python3 -m http.server 8080 --directory public
   ```
3. Open `http://localhost:8080`.

## Firebase Setup & Deployment

1. Create a Firebase project on the free **Spark** plan at https://console.firebase.google.com.
2. Enable **Authentication** -> Sign-in methods: **Google** (recommended for cross-device persistence) and optionally **Anonymous** for instant guest start.
3. Enable **Cloud Firestore** in Production Mode.
4. Copy your web app `firebaseConfig` object into `public/index.html` (or refactor into `.env` with Vite).
5. Copy `.firebaserc.example` to `.firebaserc` and replace `YOUR_FIREBASE_PROJECT_ID`.
6. Deploy Firestore rules and static hosting:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase deploy --only firestore:rules,hosting
   ```

### Alternative Free Static Hosts
- **Cloudflare Pages**: Connect Git repo or drag-and-drop `public/` folder.
- **GitHub Pages**: Publish `public/` via GitHub Actions or `docs/` branch.
- **Netlify Drop**: Drag and drop `public/` directly.

## Installing on Mobile (PWA Mode)
- **iOS (Safari)**: Open hosted HTTPS URL -> **Share** -> **Add to Home Screen**.
- **Android (Chrome)**: Open hosted HTTPS URL -> **Menu (⋮)** -> **Install App** / **Add to Home Screen**.
