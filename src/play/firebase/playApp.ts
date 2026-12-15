/**
 * The guest side of the live quiz: a separate Firebase app instance with anonymous sign-in, so a
 * player needs no account and never touches a grown-up's sign-in or a child's synced progress.
 * The anonymous id is kept by the browser, so a reload puts the player back in the same game.
 */
import { getApps, initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, signInAnonymously, type Auth } from 'firebase/auth'
import { connectFirestoreEmulator, initializeFirestore, type Firestore } from 'firebase/firestore'
import { firebaseConfig } from '../../lib/cloud/config'

let cached: { auth: Auth; db: Firestore } | null = null

export function playApp() {
  if (cached) return cached
  const app = getApps().find((a) => a.name === 'play') ?? initializeApp(firebaseConfig, 'play')
  const auth = getAuth(app)
  const db = initializeFirestore(app, { ignoreUndefinedProperties: true })
  if (import.meta.env.VITE_FIREBASE_EMULATOR) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectFirestoreEmulator(db, '127.0.0.1', 8080)
  }
  cached = { auth, db }
  return cached
}

/** Signs the guest in (once) and gives their id. */
export async function guestUid(): Promise<string> {
  const { auth } = playApp()
  await auth.authStateReady()
  if (auth.currentUser) return auth.currentUser.uid
  const cred = await signInAnonymously(auth)
  return cred.user.uid
}
