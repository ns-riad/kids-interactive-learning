/**
 * Security rules for the live leaderboard (docs/plans/learning-rating.md), run against the Firestore emulator:
 *   npm run test:rules
 */
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore'
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

const host = process.env.FIRESTORE_EMULATOR_HOST
const d = host ? describe : describe.skip

let env: RulesTestEnvironment
const anon = (uid: string) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore()
const grown = (uid: string) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'google.com' } }).firestore()

const student = (over: Record<string, unknown> = {}) => ({
  code: 'KG-7Q4M-2X',
  nickname: 'Inaya',
  avatar: 'cat',
  color: '#ff8a3d',
  classNo: 1,
  country: 'BD',
  district: 'Dhaka',
  createdAt: 1765900000000,
  createdBy: { installId: 'dev1' },
  devices: ['dev1'],
  history: [],
  deleted: false,
  updatedAt: new Date(),
  ...over,
})
const branch = { r: 1600, rd: 90, vol: 0.06, n: 40, at: 1765990000000 }
const entry = (over: Record<string, unknown> = {}) => ({
  k: 'KG-7Q4M-2X',
  n: 'Inaya',
  a: 'cat',
  c: '#ff8a3d',
  cl: 1,
  co: 'BD',
  di: 'Dhaka',
  rating: 820,
  tb: 1100,
  cz: 540,
  ts: 620,
  cs: 120,
  cons: 45,
  stars: 140,
  xp: 2300,
  medals: 9,
  quizzes: 31,
  streak: 3,
  levels: 22,
  d0: 790,
  dd: '2026-12-19',
  m: { t: branch, c: { ...branch, n: 10 }, et: 0.3, ec: 0.2, days: ['2026-12-19'], sd: '2026-12-19', sc: 3 },
  v: 1,
  updatedAt: serverTimestamp(),
  ...over,
})

d('live leaderboard rules', { timeout: 20000 }, () => {
  beforeAll(async () => {
    const [h, p] = host!.split(':')
    env = await initializeTestEnvironment({ projectId: 'demo-khelaghor-live', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: h, port: Number(p) } })
  })
  afterAll(() => env.cleanup())
  beforeEach(async () => {
    await env.clearFirestore()
    await env.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore()
      await setDoc(doc(db, 'admins/boss'), { note: 'site owner' })
      await setDoc(doc(db, 'students/k1'), student())
      await setDoc(doc(db, 'students/k2'), student({ code: 'KG-AAAA-BB', nickname: 'Rafi', adminHidden: true }))
      await setDoc(doc(db, 'students/k3'), student({ code: 'KG-CCCC-DD', nickname: 'Mim', deleted: true }))
      await setDoc(doc(db, 'live_ratings/old'), { ...entry(), updatedAt: new Date(Date.now() - 60_000) })
      await setDoc(doc(db, 'students/old'), student())
      await setDoc(doc(db, 'rating_checks/state'), { learners: { k1: { b: { at: 1, tn: 1 }, f: { at: 1 } } }, flagged: 1 })
    })
  })

  it('a device holding the learner puts them on the board', async () => {
    await assertSucceeds(setDoc(doc(anon('dev1'), 'live_ratings/k1'), entry()))
  })

  it('another device cannot write a learner it does not hold, nor can a learner with no registry entry be written', async () => {
    await assertFails(setDoc(doc(anon('dev9'), 'live_ratings/k1'), entry()))
    await assertFails(setDoc(doc(anon('dev1'), 'live_ratings/nobody'), entry()))
  })

  it('nickname, class and code must match the registry', async () => {
    await assertFails(setDoc(doc(anon('dev1'), 'live_ratings/k1'), entry({ n: 'Someone else' })))
    await assertFails(setDoc(doc(anon('dev1'), 'live_ratings/k1'), entry({ cl: 5 })))
    await assertFails(setDoc(doc(anon('dev1'), 'live_ratings/k1'), entry({ k: 'KG-ZZZZ-ZZ' })))
  })

  it('a learner the owner hid, or a deleted learner, cannot be written', async () => {
    await assertFails(setDoc(doc(anon('dev1'), 'live_ratings/k2'), entry({ k: 'KG-AAAA-BB', n: 'Rafi' })))
    await assertFails(setDoc(doc(anon('dev1'), 'live_ratings/k3'), entry({ k: 'KG-CCCC-DD', n: 'Mim' })))
  })

  it('numbers are bounded and the shape is fixed', async () => {
    await assertFails(setDoc(doc(anon('dev1'), 'live_ratings/k1'), entry({ rating: 99999 })))
    await assertFails(setDoc(doc(anon('dev1'), 'live_ratings/k1'), entry({ rating: -5 })))
    await assertFails(setDoc(doc(anon('dev1'), 'live_ratings/k1'), entry({ rating: 10.5 })))
    await assertFails(setDoc(doc(anon('dev1'), 'live_ratings/k1'), entry({ photo: 'data:image/webp;base64,AAAA' })))
    await assertFails(setDoc(doc(anon('dev1'), 'live_ratings/k1'), entry({ updatedAt: new Date() })))
    // Science lab points (Class 3 to 5): optional, a whole number in bounds.
    await assertFails(setDoc(doc(anon('dev1'), 'live_ratings/k1'), entry({ sp: 99999 })))
    await assertFails(setDoc(doc(anon('dev1'), 'live_ratings/k1'), entry({ sp: 'lots' })))
    await assertSucceeds(setDoc(doc(anon('dev1'), 'live_ratings/k1'), entry({ sp: 420 })))
  })

  it('sends are at least 10 seconds apart', async () => {
    await assertSucceeds(setDoc(doc(anon('dev1'), 'live_ratings/old'), entry({ rating: 830 })))
    await assertFails(setDoc(doc(anon('dev1'), 'live_ratings/old'), entry({ rating: 840 })))
  })

  it('any device reads the board, sorted and filtered by class', async () => {
    const db = anon('dev5')
    await assertSucceeds(getDoc(doc(db, 'live_ratings/old')))
    await assertSucceeds(getDocs(query(collection(db, 'live_ratings'), where('cl', '==', 1), orderBy('rating', 'desc'), limit(50))))
  })

  it('only the owner or a holding device removes an entry', async () => {
    await assertFails(deleteDoc(doc(anon('dev9'), 'live_ratings/old')))
    await assertSucceeds(deleteDoc(doc(grown('boss'), 'live_ratings/old')))
  })

  it('difficulties are readable, never writable by devices', async () => {
    await assertSucceeds(getDoc(doc(anon('dev5'), 'rating_public/items')))
    await assertFails(setDoc(doc(anon('dev5'), 'rating_public/items'), { items: {} }))
  })

  it('only the owner reads the fair-play check and marks an entry as fine', async () => {
    await assertFails(getDoc(doc(anon('dev1'), 'rating_checks/state')))
    await assertFails(getDoc(doc(grown('parent'), 'rating_checks/state')))
    await assertFails(updateDoc(doc(anon('dev1'), 'rating_checks/state'), { 'learners.k1.reset': true }))
    await assertSucceeds(getDoc(doc(grown('boss'), 'rating_checks/state')))
    await assertSucceeds(updateDoc(doc(grown('boss'), 'rating_checks/state'), { 'learners.k1.reset': true }))
    await assertFails(updateDoc(doc(grown('boss'), 'rating_checks/state'), { flagged: 0 }))
  })
})
