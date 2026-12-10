# Data Schema & Persistence Contract

The app uses a **Household-first** schema so two or more co-raisers can collaborate on unlimited dog profiles in real time while isolating each household's data.

## 1. Cloud Firestore Collections

### `households/{householdId}`
Top-level tenant container.

```json
{
  "name": "Burnaby Puppy Household",
  "joinCode": "LAB26A",
  "ownerUid": "firebase_uid_1",
  "members": ["firebase_uid_1", "firebase_uid_2"],
  "activeDogId": "dog_001",
  "createdAt": "2026-12-10T22:00:00Z",
  "updatedAt": "2026-12-10T22:30:00Z"
}
```

### `joinCodes/{joinCode}` *(Recommended Security Enhancement)*
Lightweight lookup document so a second user can resolve a 6-character code without needing list/query access to the `households` collection.

```json
{
  "householdId": "hh_abc123",
  "createdBy": "firebase_uid_1",
  "createdAt": "2026-12-10T22:00:00Z",
  "expiresAt": "2026-12-17T22:00:00Z"
}
```

### `households/{householdId}/dogs/{dogId}`
Each dog profile is self-contained inside the household subcollection.

```json
{
  "profile": {
    "id": "dog_001",
    "name": "Puppy",
    "breed": "Labrador Retriever",
    "litter": "Seppy / Alexa",
    "dob": "2026-10-23",
    "placementDate": "2026-12-18",
    "phaseOverride": "auto",
    "archived": false
  },
  "curriculum": {
    "completedTaskIds": ["pre_1", "pre_2", "w1_1"]
  },
  "activity": {
    "dailyDate": "2026-12-18",
    "dailyQuotas": {
      "trainingSessions": 2,
      "socializationOutings": 1,
      "bodyHandling": 1
    },
    "weeklyKey": "2026-W51",
    "weeklyQuotas": {
      "foundationClass": 1,
      "healthCheck": 1
    }
  },
  "pottyLogs": [
    {
      "id": "log_1797619200",
      "timestamp": "2026-12-18T15:30:00Z",
      "type": "pee",
      "location": "outside",
      "note": "After nap, used Get Busy cue"
    }
  ],
  "healthChecks": [
    {
      "id": "hc_1797619200",
      "date": "2026-12-18",
      "eyes": true,
      "ears": true,
      "teethGums": true,
      "coatSkin": true,
      "pawsNails": true,
      "weightBody": true,
      "tailRear": true,
      "notes": "All clear"
    }
  ],
  "watchedVideos": ["wNLwI8txS_s", "Nr_bq0ZliHw"],
  "contacts": [
    {
      "role": "Puppy Raising Supervisor",
      "name": "John Ma",
      "phone": "236-558-7275",
      "email": "john.ma@bcandalbertaguidedogs.com"
    }
  ],
  "updatedAt": "2026-12-18T16:00:00Z"
}
```

## 2. Local Fallback (`localStorage`) & JSON Backup
- When offline or unauthenticated, state is mirrored in `localStorage` so the app opens instantly on mobile.
- **Export/Import JSON** serializes the full household + dogs object with a `schemaVersion` field (e.g., `schemaVersion: 1`).
- **Agent Note**: Always inspect the exact key names currently used in `puppy-raiser-companion.html` before modifying persistence, and write a non-destructive migration helper if renaming fields.
