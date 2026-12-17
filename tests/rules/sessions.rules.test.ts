/**
 * Security rules for activity sessions (analytics phase B), run against the Firestore emulator:
 *   npm run test:rules
 * Skipped by plain `npm test` (no emulator there).
 */
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, Timestamp } from 'firebase/firestore'
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

const host = process.env.FIRESTORE_EMULATOR_HOST
const d = host ? describe : describe.skip

let env: RulesTestEnvironment
const anon = (uid: string) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore()
const grown = (uid: string) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'google.com' } }).firestore()
const DAY = 86_400_000
const t0 = Date.now()

const session = (installId: string, over: Record<string, unknown> = {}) => ({
  v: 1,
  installId,
  childId: 'k1',
  classNo: 1,
  country: 'BD',
  startedAt: t0,
  lastAt: t0 + 60_000,
  expireAt: Timestamp.fromMillis(t0 + 90 * DAY),
  pages: { '/': 2, '/book/c1-bangla/:n': 1 },
  lessons: { 'c1-bangla:19': { opened: 1, done: 1 } },
  quizzes: [{ lessonId: 'c1-bangla:19', asked: 8, firstTry: 7, xp: 75, ms: 120000 }],
  items: { q1: [1, 0] },
  wrong: { q2: { '3': 1 } },
  games: { chess: { started: { '0': 1 }, cleared: { '0': 2 }, ms: 40000 } },
  preschool: {},
  live: [],
  feed: [{ at: t0, type: 'quizDone', ref: 'c1-bangla:19', v: 88 }],
  answers: 8,
  right: 7,
  device: 'phone',
  os: 'Android',
  lang: 'bn',
  appVersion: '2026-12-16',
  screen: '412x915',
  ...over,
})

d('activity session rules', { timeout: 20000 }, () => {
  beforeAll(async () => {
    const [h, p] = host!.split(':')
    env = await initializeTestEnvironment({ projectId: 'demo-khelaghor-sessions', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: h, port: Number(p) } })
  })
  afterAll(() => env.cleanup())
  beforeEach(async () => {
    await env.clearFirestore()
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'admins/boss'), { note: 'site owner' })
    })
  })

  it('a device saves its session, then saves it again with more in it', async () => {
    const db = anon('dev1')
    await assertSucceeds(setDoc(doc(db, 'analytics_sessions/sabc123'), session('dev1')))
    await assertSucceeds(setDoc(doc(db, 'analytics_sessions/sabc123'), session('dev1', { lastAt: t0 + 300_000, answers: 12, right: 10 })))
    await assertSucceeds(getDoc(doc(db, 'analytics_sessions/sabc123')))
  })

  it('a visit before a learner is picked is fine', async () => {
    await assertSucceeds(
      setDoc(
        doc(anon('dev1'), 'analytics_sessions/sdef456'),
        session('dev1', { childId: null, classNo: null, country: null, lessons: {}, quizzes: [], items: {}, wrong: {}, games: {}, feed: [], answers: 0, right: 0 }),
      ),
    )
  })

  it('no session in another device’s name, and no taking over or rewriting the start of one', async () => {
    await assertFails(setDoc(doc(anon('dev2'), 'analytics_sessions/sabc123'), session('dev1')))
    await assertSucceeds(setDoc(doc(anon('dev1'), 'analytics_sessions/sabc123'), session('dev1')))
    await assertFails(setDoc(doc(anon('dev2'), 'analytics_sessions/sabc123'), session('dev2')))
    await assertFails(setDoc(doc(anon('dev1'), 'analytics_sessions/sabc123'), session('dev1', { startedAt: t0 - 1000 })))
  })

  it('checks the shape and the caps', async () => {
    const db = anon('dev1')
    const big = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`q${i}`, [1, 0]]))
    await assertFails(setDoc(doc(db, 'analytics_sessions/s1aaaaa'), session('dev1', { items: big(301) })))
    await assertFails(setDoc(doc(db, 'analytics_sessions/s1aaaab'), session('dev1', { right: 9 })))
    await assertFails(setDoc(doc(db, 'analytics_sessions/s1aaaac'), session('dev1', { expireAt: Timestamp.fromMillis(t0 + 400 * DAY) })))
    await assertFails(setDoc(doc(db, 'analytics_sessions/s1aaaad'), session('dev1', { lastAt: t0 - 1 })))
    await assertFails(setDoc(doc(db, 'analytics_sessions/s1aaaae'), session('dev1', { ip: '1.2.3.4' })))
    await assertFails(setDoc(doc(db, 'analytics_sessions/BAD'), session('dev1')))
  })

  it('reading others, listing and deleting: admin only', async () => {
    await assertSucceeds(setDoc(doc(anon('dev1'), 'analytics_sessions/sabc123'), session('dev1')))
    await assertFails(getDoc(doc(anon('dev2'), 'analytics_sessions/sabc123')))
    await assertFails(getDocs(collection(anon('dev1'), 'analytics_sessions')))
    await assertFails(deleteDoc(doc(anon('dev1'), 'analytics_sessions/sabc123')))
    await assertSucceeds(getDocs(collection(grown('boss'), 'analytics_sessions')))
    await assertSucceeds(deleteDoc(doc(grown('boss'), 'analytics_sessions/sabc123')))
  })

  it('daily summaries: only an admin reads them, nobody writes them from a browser', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'analytics_daily/2026-12-16'), { sessions: 3 })
      await setDoc(doc(ctx.firestore(), 'analytics_totals/items'), { items: {} })
    })
    for (const path of ['analytics_daily/2026-12-16', 'analytics_totals/items']) {
      await assertSucceeds(getDoc(doc(grown('boss'), path)))
      await assertFails(getDoc(doc(grown('parent'), path)))
      await assertFails(getDoc(doc(anon('dev1'), path)))
      await assertFails(setDoc(doc(grown('boss'), path), { sessions: 999 }))
    }
    await assertSucceeds(getDocs(collection(grown('boss'), 'analytics_daily')))
    await assertFails(getDocs(collection(grown('parent'), 'analytics_daily')))
  })
})
