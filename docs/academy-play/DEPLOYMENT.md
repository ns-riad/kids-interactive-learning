# Live quiz: deployment

The site itself deploys as before (GitHub Pages). The live quiz needs three one-time steps in Firebase and Google
Cloud. All are free.

## 1. Turn on anonymous sign-in (required)

Players join without an account through Firebase anonymous auth.

1. Open the [Firebase console](https://console.firebase.google.com/), project `kids-learning-academy-efd6e`.
2. Build > Authentication > Sign-in method > Add new provider > **Anonymous** > Enable > Save.

Without this, joining a game shows "Cannot connect".

## 2. Deploy the Firestore rules (required)

From the project folder:

```sh
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules --project kids-learning-academy-efd6e
```

The live quiz rules are added to the existing ones; nothing else changes. Re-run this whenever `firestore.rules` changes.

Phase 9 added rules for the public library (`public_quizzes`, `quiz_reports`): deploy them before using "Share
publicly". The administrator is whoever has a document in `admins/{uid}` (already used by the statistics
dashboard). The daily statistics job now also counts the games of each day; it needs no new setting.

## 3. Google Sheets export (optional)

Without this, everything else works; the Sheets button shows an error from Google instead.

1. Open [Google Cloud console](https://console.cloud.google.com/) and pick the same project.
2. APIs & Services > Library > **Google Sheets API** > Enable.
3. APIs & Services > OAuth consent screen > Data access (Scopes) > Add
   `https://www.googleapis.com/auth/drive.file` > Save.
4. While the consent screen is in "Testing", add the Google accounts that will export as test users, or publish the
   app. `drive.file` is a non-sensitive scope, so publishing needs no Google review.

## Testing locally with the emulators

Needs Java (11 works with firebase-tools 13).

```sh
# terminal 1: auth and Firestore emulators
npx -y firebase-tools@13.35.1 emulators:start --only auth,firestore --project kids-learning-academy-efd6e
# terminal 2: the site, connected to the emulators
VITE_FIREBASE_EMULATOR=1 npx vite --port 5288 --strictPort
# terminal 3
npm run test:e2e      # the whole classroom workflow in Chrome
npm run test:rules    # rules tests (starts its own emulator; stop terminal 1 first)
PLAYERS=100 npm run test:load   # a host and 100 simulated phones
npm run test:a11y     # accessibility audit of 30 screens
```

`npm test` runs the unit tests and skips the rules tests.

## Optional hardening (Phase 10)

No rules change came with Phase 10. Two free options, not turned on:

- **App Check** (Firebase console > App Check, with a reCAPTCHA Enterprise or v3 site key): refuses requests that do
  not come from the site, so a script cannot fill a lobby with anonymous accounts. Turn it on for Firestore only
  after the site sends tokens, or every phone is refused.
- **Time-to-live clean-up**: a Firestore TTL policy on a date field of `games` deletes old games and, with them,
  their players and answers once the subcollections are covered too.
