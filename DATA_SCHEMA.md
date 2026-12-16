# Data Schema & Persistence Contract

This describes what `public/index.html` actually reads and writes (v1.1). `firestore.rules` enforces the same layout — change both together, and add a non-destructive migration if you rename fields.

## 1. Cloud Firestore

```text
users/{uid}                              private pointer for one signed-in user
households/{householdId}                 one co-raising household (members only)
households/{householdId}/dogs/{dogId}    one puppy profile (members only)
joinCodes/{CODE}                         6-char code -> household lookup (get-by-code only)
```

### `users/{uid}`
```json
{ "householdId": "hh_3f9c1a7b2d4e6f80", "activeDogId": "dog_1a2b3c4d" }
```

### `households/{householdId}`
```json
{
  "id": "hh_3f9c1a7b2d4e6f80",
  "name": "My Puppy Household",
  "ownerUid": "uid_1",
  "members": ["uid_1", "uid_2"],
  "memberEmails": ["raiser@example.com", "Guest"],
  "joinCode": "LAB26A",
  "joinCodeExpiresAt": "<Timestamp, 7 days after issue>",
  "joinedWithCode": "LAB26A",
  "createdAt": "2026-12-10T22:00:00.000Z",
  "updatedAt": "2026-12-10T22:30:00.000Z",
  "contacts": {
    "supervisorName": "", "supervisorPhone": "", "supervisorEmail": "",
    "officeAddress": "", "officePhone": "", "tollFree": "",
    "director": "", "directorPhone": "", "eastVanClass": "", "ladnerClass": "",
    "primaryVet": "", "primaryVetPhone": "", "emergencyVet": "", "emergencyVetPhone": "",
    "poisonControl": ""
  }
}
```
Rules: only members can read it; members can edit anything except `id` and `ownerUid`; max 6 members; only the owner can delete. A non-member can only append their own UID (plus `memberEmails`, `joinedWithCode`, `updatedAt`) and only when `joinedWithCode` names a live join code for this household.

### `joinCodes/{CODE}`
```json
{ "householdId": "hh_...", "createdBy": "uid_1", "createdAt": "<Timestamp>", "expiresAt": "<Timestamp>" }
```
Anyone signed in may `get` one by its exact code; listing is denied. Only members of the household can create, rotate or delete its codes, and `expiresAt` may be at most 8 days out. The app issues codes valid for 7 days and has a **New code** button.

### `households/{householdId}/dogs/{dogId}`
```json
{
  "id": "dog_1a2b3c4d",
  "householdId": "hh_...",
  "createdAt": "2026-12-10T22:00:00.000Z",
  "profile": {
    "name": "Puppy #1", "breed": "Labrador Retriever", "sex": "TBD",
    "dob": "2026-10-23", "placementDate": "2026-12-18", "placementAgeWeeks": 8,
    "programTrack": "Guide Dog | Autism Support Dog | OSI-PTSD Service Dog",
    "status": "active | graduated | archived"
  },
  "curriculumProgress": { "s1-1": true, "fc1-3": false },
  "quotas": {
    "daily":   { "walks": 0, "training": 0, "play": 0 },
    "weekly":  { "outings": 0, "offleash": 0, "alone": 0, "mall": 0 },
    "monthly": { "obedience": 0, "pdm": 0, "transit": 0, "downtown": 0, "unique": 0 },
    "pottyLogs": [ { "id": "p_1a2b3c4d", "time": "2026-12-18T15:30:00.000Z", "type": "Pee | Poop | Both", "surface": "Grass | Concrete | Gravel | Turf" } ]
  },
  "healthChecks": [ { "id": "h_1a2b3c4d", "date": "2026-12-18T16:00:00.000Z", "checkedCount": 7 } ],
  "activityLogs": [ { "id": "a_1a2b3c4d", "act": "training", "time": "2026-12-28T21:00:00.000Z" } ],
  "watchedVideos": { "v12": true },
  "notes": ""
}
```
`id` and `householdId` must match the document path (enforced by rules).

**How writes work (co-raiser safe):** every save updates only the field it changes, using dotted paths (e.g. `curriculumProgress.s2-1`, `quotas.daily.walks`, `profile.name`, `contacts.primaryVet`). Counters use `increment()`, and `pottyLogs` / `healthChecks` / `activityLogs` entries are appended with `arrayUnion()` (each has a unique `id`), so edits from two phones, including offline ones, merge instead of overwriting. Logs are stored unordered and sorted newest-first in the client; once a log grows past 1.5× its cap (100 potty logs, 40 health checks, 400 activity logs) the client rewrites it with the newest entries. Never write a whole `quotas`, `profile` or `contacts` object back from client state.

## 2. Local mode (`localStorage`)

When no Firebase config is present, the whole state is kept under the key `puppyRaiser.local.v1`:

```json
{ "schemaVersion": 1, "household": { "...": "as above, no members" }, "dogs": [ "...dog objects..." ], "activeDogId": "dog_..." }
```

In cloud mode, Firestore's own persistent offline cache (IndexedDB) is used instead.

## 3. JSON backup

**Export** writes `{ "schemaVersion": 1, "household": {...}, "dogs": [...], "exportedAt": "..." }`.

**Import** reads `dogs` only (max 20). Each dog is rebuilt field-by-field from the shape above: unknown fields are dropped, strings are length-capped, dates/enums are validated, and every imported dog gets a **new ID** in the current household. An import never overwrites an existing profile.

**Activity logs and reminders:** `activityLogs[].act` is a key of `ACTIVITY_DEFS` in `index.html`; which activities show depends on the puppy's stage (`STAGE_LOG_ACTIVITIES`). Logging an activity also bumps its Schedule-tab counter (`quota`), and Undo removes the entry with `arrayRemove()` and decrements it. Reminder settings are per device in localStorage (`puppyRaiser.reminders.v1`), not synced.
