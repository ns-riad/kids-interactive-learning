/**
 * Everything that talks to Firebase. This file is loaded only when a grown-up signs in (or was
 * signed in before), so children using the site without an account never download it.
 *
 * Firestore layout (rules in firestore.rules):
 *   children/{childId}  { ownerUid, memberUids[], classCodes[], profile, progress, updatedAt }
 *   classes/{code}      { teacherUid, teacherName, name, createdAt }
 *   sessions/{id}       { teacherUid, at, minutes, childIds[], childNames[], lessonIds[], note }
 *   children/{childId}/drawings/{bookId_page}  { bookId, page, at, saved, png? (bytes), gone? }
 *   children/{childId}/storynotes/{bookId}     { bookId, at, saved, data? (JSON of the notes), gone? }
 *   customCards/{id}    { ownerUid, lessonId, word, meaning?, emoji?, lang, createdAt }
 *   cardLinks/{ownerUid_readerUid}  { ownerUid, readerUid, childId }
 */
import { initializeApp } from 'firebase/app'
import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from 'firebase/auth'
import {
  addDoc,
  Bytes,
  arrayRemove,
  arrayUnion,
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  initializeFirestore,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import type { CustomCard } from '../customCards'
import type { KidProgress, Profile } from '../progress/ProgressStore'
import { firebaseConfig } from './config'
import { mergeKid } from './merge'

const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
// Progress has optional fields; leave them out instead of failing on `undefined`.
const db = initializeFirestore(app, { ignoreUndefinedProperties: true })
// Local testing against the Firebase emulators (VITE_FIREBASE_EMULATOR=1 npm run dev).
if (import.meta.env.VITE_FIREBASE_EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
/** Shared with the live quiz (src/play), which uses the same sign-in and database. */
export { app as fbApp, auth as fbAuth, db as fbDb }

export type CloudUser = { uid: string; name: string; email: string }
const toUser = (u: User): CloudUser => ({ uid: u.uid, name: u.displayName ?? '', email: u.email ?? '' })

const userListeners = new Set<(u: CloudUser | null) => void>()
export function onUser(fn: (u: CloudUser | null) => void) {
  userListeners.add(fn)
  const off = onAuthStateChanged(auth, (u) => fn(u ? toUser(u) : null))
  return () => {
    userListeners.delete(fn)
    off()
  }
}
export const currentUid = () => auth.currentUser?.uid ?? null

// ---- signing in ----
export async function signInGoogle() {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  try {
    await signInWithPopup(auth, provider)
  } catch (e) {
    const code = (e as { code?: string }).code
    // Some phones and installed apps block pop-ups: go to Google and come back instead.
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      await signInWithRedirect(auth, provider)
    } else throw e
  }
}
export const signInEmail = (email: string, password: string) => signInWithEmailAndPassword(auth, email, password)
export async function signUpEmail(name: string, email: string, password: string) {
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  if (name) {
    await updateProfile(cred.user, { displayName: name })
    // The account was announced before it had a name: tell the app again.
    userListeners.forEach((fn) => fn(toUser(cred.user)))
  }
}
export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email)
export const signOut = () => fbSignOut(auth)

// ---- children ----
export type ChildDoc = {
  ownerUid: string
  memberUids: string[]
  classCodes: string[]
  profile: Profile
  progress: KidProgress
  updatedAt: number
}

function uid() {
  const u = auth.currentUser?.uid
  if (!u) throw new Error('Not signed in')
  return u
}

/** Every child this grown-up may see: their own and their linked students. */
export async function listChildren(): Promise<ChildDoc[]> {
  const snap = await getDocs(query(collection(db, 'children'), where('memberUids', 'array-contains', uid())))
  return snap.docs.map((d) => d.data() as ChildDoc)
}

/**
 * Saves a child, merged with whatever another device saved meanwhile. A new child becomes
 * this grown-up's own. Returns what was saved, so this device can take it too.
 */
export async function pushChild(profile: Profile, progress: KidProgress): Promise<ChildDoc> {
  const me = uid()
  const ref = doc(db, 'children', profile.id)
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref)
    const old = snap.exists() ? (snap.data() as ChildDoc) : null
    const next: ChildDoc = {
      ownerUid: old?.ownerUid ?? me,
      memberUids: old?.memberUids ?? [me],
      classCodes: old?.classCodes ?? [],
      profile,
      progress: old ? mergeKid(progress, old.progress) : progress,
      updatedAt: Date.now(),
    }
    tx.set(ref, next)
    return next
  })
}

/** The owner deletes the child everywhere (drawings first); a teacher only stops following them. */
export async function removeChild(id: string, ownerUid: string) {
  const ref = doc(db, 'children', id)
  if (ownerUid === uid()) {
    for (const sub of ['drawings', 'storynotes']) {
      const docs = (await getDocs(collection(ref, sub))).docs
      for (let i = 0; i < docs.length; i += 400) {
        const batch = writeBatch(db)
        docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref))
        await batch.commit()
      }
    }
    await deleteDoc(ref)
  } else await updateDoc(ref, { memberUids: arrayRemove(uid()) })
}

// ---- drawings ----
// One document per coloured page. `at` is when it was drawn (decides which copy is newer);
// `saved` is the server's time, so "what changed since my last look" never misses a device
// whose clock is wrong.
export type CloudDrawing = { bookId: string; page: number; at: number; saved: number; png: Uint8Array | null }

export async function drawingsSince(childId: string, since: number): Promise<CloudDrawing[]> {
  const snap = await getDocs(query(collection(db, 'children', childId, 'drawings'), where('saved', '>', Timestamp.fromMillis(since))))
  return snap.docs.map((d) => {
    const x = d.data() as { bookId: string; page: number; at: number; saved: Timestamp | null; png?: Bytes; gone?: boolean }
    return { bookId: x.bookId, page: x.page, at: x.at, saved: x.saved?.toMillis() ?? Date.now(), png: x.gone || !x.png ? null : x.png.toUint8Array() }
  })
}

/** Saves a drawing, or marks it deleted when png is null. */
export function putDrawing(childId: string, bookId: string, page: number, at: number, png: Uint8Array | null) {
  const ref = doc(db, 'children', childId, 'drawings', `${bookId}_${page}`)
  return setDoc(ref, { bookId, page, at, saved: serverTimestamp(), ...(png ? { png: Bytes.fromUint8Array(png) } : { gone: true }) })
}

// ---- story book notes ----
// One document per learner and book: their highlights, comments, drawings, bookmarks and reading place as JSON
// (src/lib/stories/notes.ts). `at` and `saved` work as for drawings.
export type CloudStoryNotes = { bookId: string; at: number; saved: number; data: string | null }

export async function storyNotesSince(childId: string, since: number): Promise<CloudStoryNotes[]> {
  const snap = await getDocs(query(collection(db, 'children', childId, 'storynotes'), where('saved', '>', Timestamp.fromMillis(since))))
  return snap.docs.map((d) => {
    const x = d.data() as { bookId: string; at: number; saved: Timestamp | null; data?: string; gone?: boolean }
    return { bookId: x.bookId, at: x.at, saved: x.saved?.toMillis() ?? Date.now(), data: x.gone || !x.data ? null : x.data }
  })
}

/** Saves a learner's notes for a book, or marks them deleted when data is null. */
export function putStoryNotes(childId: string, bookId: string, at: number, data: string | null) {
  const ref = doc(db, 'children', childId, 'storynotes', bookId)
  return setDoc(ref, { bookId, at, saved: serverTimestamp(), ...(data ? { data } : { gone: true }) })
}

// ---- classes ----
export type ClassDoc = { code: string; teacherUid: string; teacherName: string; name: string; createdAt: number }

// No 0/O or 1/I/L: easy to read aloud and type.
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const newCode = () => Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('')
export const normalizeCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '')

export async function createClass(name: string): Promise<ClassDoc> {
  const me = auth.currentUser!
  for (let i = 0; i < 5; i++) {
    const code = newCode()
    const ref = doc(db, 'classes', code)
    const made = await runTransaction(db, async (tx) => {
      if ((await tx.get(ref)).exists()) return null
      const c: ClassDoc = { code, teacherUid: me.uid, teacherName: me.displayName ?? '', name, createdAt: Date.now() }
      tx.set(ref, c)
      return c
    })
    if (made) return made
  }
  throw new Error('Could not make a class code, please try again')
}

export async function myClasses(): Promise<ClassDoc[]> {
  const snap = await getDocs(query(collection(db, 'classes'), where('teacherUid', '==', uid())))
  return snap.docs.map((d) => d.data() as ClassDoc).sort((a, b) => a.createdAt - b.createdAt)
}

export async function findClass(code: string): Promise<ClassDoc | null> {
  const snap = await getDoc(doc(db, 'classes', normalizeCode(code)))
  return snap.exists() ? (snap.data() as ClassDoc) : null
}

export const deleteClass = (code: string) => deleteDoc(doc(db, 'classes', code))

/** The child's grown-up links the child to a teacher's class. */
export async function joinClass(childId: string, c: ClassDoc) {
  await updateDoc(doc(db, 'children', childId), { memberUids: arrayUnion(c.teacherUid), classCodes: arrayUnion(c.code) })
}

export async function leaveClass(childId: string, c: { code: string; teacherUid: string }) {
  await updateDoc(doc(db, 'children', childId), { memberUids: arrayRemove(c.teacherUid), classCodes: arrayRemove(c.code) })
}

// ---- teaching log ----
export type Session = {
  id: string
  teacherUid: string
  at: number
  minutes: number
  childIds: string[]
  childNames: string[]
  lessonIds: string[]
  note: string
}

export async function logSession(s: Omit<Session, 'id' | 'teacherUid'>) {
  await addDoc(collection(db, 'sessions'), { ...s, teacherUid: uid() })
}

export async function mySessions(): Promise<Session[]> {
  const snap = await getDocs(query(collection(db, 'sessions'), where('teacherUid', '==', uid())))
  return snap.docs.map((d) => ({ ...(d.data() as Omit<Session, 'id'>), id: d.id })).sort((a, b) => b.at - a.at)
}

export const deleteSession = (id: string) => deleteDoc(doc(db, 'sessions', id))

// ---- teacher word cards ----
// customCards/{id}: a word card a grown-up added to a lesson. cardLinks/{ownerUid_readerUid}
// says which shared child lets a grown-up read another grown-up's cards; the rules check that
// the child still links both of them.
export type CardInput = { lessonId: string; word: string; meaning?: string; emoji?: string; lang: 'bn' | 'en' }

const toCard = (id: string, x: Omit<CustomCard, 'id'>): CustomCard => ({ ...x, id })

export async function cardsOf(ownerUid: string): Promise<CustomCard[]> {
  const snap = await getDocs(query(collection(db, 'customCards'), where('ownerUid', '==', ownerUid)))
  return snap.docs.map((d) => toCard(d.id, d.data() as Omit<CustomCard, 'id'>))
}

/** Adds a card (no id) or changes one of this grown-up's cards. */
export async function saveCard(input: CardInput, id?: string, createdAt?: number): Promise<CustomCard> {
  const me = uid()
  const data: Omit<CustomCard, 'id'> = {
    ownerUid: me,
    lessonId: input.lessonId,
    word: input.word,
    lang: input.lang,
    createdAt: createdAt ?? Date.now(),
    ...(input.meaning ? { meaning: input.meaning } : {}),
    ...(input.emoji ? { emoji: input.emoji } : {}),
  }
  const ref = id ? doc(db, 'customCards', id) : doc(collection(db, 'customCards'))
  await setDoc(ref, data)
  return toCard(ref.id, data)
}

export const deleteCard = (id: string) => deleteDoc(doc(db, 'customCards', id))

/** Lets this grown-up read `ownerUid`'s cards, through a child linked to both. */
export const linkCards = (ownerUid: string, childId: string) => setDoc(doc(db, 'cardLinks', `${ownerUid}_${uid()}`), { ownerUid, readerUid: uid(), childId })
