/**
 * Security rules for the student registry and the one-time backfill, run against the Firestore emulator:
 *   npm run test:rules
 * Skipped by plain `npm test` (no emulator there).
 */
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { arrayUnion, collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore'
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

const host = process.env.FIRESTORE_EMULATOR_HOST
const d = host ? describe : describe.skip

let env: RulesTestEnvironment
const anon = (uid: string) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore()
const grown = (uid: string) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'google.com' } }).firestore()

const fields = { code: 'KG-7Q4M-2X', nickname: 'Inaya', avatar: 'cat', color: '#ff8a3d', classNo: 1, age: 5, country: 'BD', district: 'Dhaka' }
const student = (installId: string, over: Record<string, unknown> = {}) => ({
  ...fields,
  createdAt: 1765900000000,
  createdBy: { installId, device: 'phone', os: 'iOS', lang: 'bn', appVersion: '2026-12-16', screen: '402x874' },
  devices: [installId],
  history: [{ type: 'created', at: 1765900000000, by: installId, device: 'phone' }],
  deleted: false,
  updatedAt: serverTimestamp(),
  ...over,
})

d('student registry rules', { timeout: 20000 }, () => {
  beforeAll(async () => {
    const [h, p] = host!.split(':')
    env = await initializeTestEnvironment({ projectId: 'demo-khelaghor-students', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: h, port: Number(p) } })
  })
  afterAll(() => env.cleanup())
  beforeEach(async () => {
    await env.clearFirestore()
    await env.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore()
      await setDoc(doc(db, 'admins/boss'), { note: 'site owner' })
      await setDoc(doc(db, 'students/k1'), { ...student('dev1'), updatedAt: new Date() })
    })
  })

  it('a device registers a new learner with no account', async () => {
    await assertSucceeds(setDoc(doc(anon('dev2'), 'students/k2'), student('dev2')))
  })

  it('a learner with only a nickname is fine (no age or district)', async () => {
    await assertSucceeds(setDoc(doc(anon('dev2'), 'students/k3'), student('dev2', { age: null, district: null })))
  })

  it('a learner may carry a small photo; anything else in that field is refused', async () => {
    await assertSucceeds(setDoc(doc(anon('dev2'), 'students/k5'), student('dev2', { photo: 'data:image/webp;base64,UklGRiQAAABXRUJQ' })))
    await assertSucceeds(setDoc(doc(anon('dev2'), 'students/k6'), student('dev2', { photo: null })))
    await assertFails(setDoc(doc(anon('dev2'), 'students/k7'), student('dev2', { photo: 'https://example.com/a.png' })))
    await assertFails(setDoc(doc(anon('dev2'), 'students/k7'), student('dev2', { photo: 'data:image/webp;base64,' + 'A'.repeat(60000) })))
  })

  it('nobody registers in another device’s name or with a bad shape', async () => {
    await assertFails(setDoc(doc(anon('dev2'), 'students/k4'), student('dev1')))
    await assertFails(setDoc(doc(anon('dev2'), 'students/k4'), student('dev2', { devices: ['dev2', 'dev9'] })))
    await assertFails(setDoc(doc(anon('dev2'), 'students/k4'), student('dev2', { age: 40 })))
    await assertFails(setDoc(doc(anon('dev2'), 'students/k4'), student('dev2', { nickname: 'x'.repeat(41) })))
    await assertFails(setDoc(doc(anon('dev2'), 'students/k4'), student('dev2', { accountUid: 'someone' })))
    await assertFails(setDoc(doc(anon('dev2'), 'students/k4'), student('dev2', { updatedAt: 5 })))
  })

  it('a device holding the learner renames it and adds history', async () => {
    const db = anon('dev1')
    await assertSucceeds(
      updateDoc(doc(db, 'students/k1'), {
        nickname: 'Inu',
        devices: arrayUnion('dev1'),
        history: arrayUnion({ type: 'renamed', at: 2, from: 'Inaya', to: 'Inu', by: 'dev1' }),
        updatedAt: serverTimestamp(),
      }),
    )
  })

  it('leaderboards: a grown-up asks to hide from the device; only the admin decides (adminHidden)', async () => {
    await assertSucceeds(updateDoc(doc(anon('dev1'), 'students/k1'), { hidden: true, devices: arrayUnion('dev1'), updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(anon('dev1'), 'students/k1'), { hidden: 'yes', devices: arrayUnion('dev1'), updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(anon('dev1'), 'students/k1'), { adminHidden: false, devices: arrayUnion('dev1'), updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(grown('parent'), 'students/k1'), { adminHidden: true }))
    await assertSucceeds(updateDoc(doc(grown('boss'), 'students/k1'), { adminHidden: true }))
    await assertSucceeds(updateDoc(doc(grown('boss'), 'students/k1'), { adminHidden: false }))
    await assertFails(updateDoc(doc(grown('boss'), 'students/k1'), { nickname: 'x' }))
  })

  it('a deletion request: only the admin marks a learner deleted, with the photo gone and the history kept', async () => {
    const ev = { type: 'deleted', at: 9, by: 'admin', device: 'admin' }
    await assertFails(updateDoc(doc(grown('parent'), 'students/k1'), { deleted: true, photo: null, history: arrayUnion(ev), updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(grown('boss'), 'students/k1'), { deleted: true, photo: null, history: [], updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(grown('boss'), 'students/k1'), { deleted: true, nickname: 'x', history: arrayUnion(ev), updatedAt: serverTimestamp() }))
    await assertSucceeds(updateDoc(doc(grown('boss'), 'students/k1'), { deleted: true, photo: null, history: arrayUnion(ev), updatedAt: serverTimestamp() }))
  })

  it('leaderboards: any device reads a board, nobody writes one', async () => {
    await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), 'leaderboards/week_all'), { period: 'week', boards: {} }))
    await assertSucceeds(getDoc(doc(anon('dev9'), 'leaderboards/week_all')))
    await assertFails(getDocs(collection(anon('dev9'), 'leaderboards')))
    await assertFails(setDoc(doc(anon('dev9'), 'leaderboards/week_all'), { period: 'week', boards: {} }))
    await assertFails(setDoc(doc(grown('boss'), 'leaderboards/week_all'), { period: 'week', boards: {} }))
  })

  it('ratings: only the admin reads question difficulty, nobody writes it', async () => {
    await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), 'analytics_ratings/items'), { items: {} }))
    await assertSucceeds(getDoc(doc(grown('boss'), 'analytics_ratings/items')))
    await assertFails(getDoc(doc(anon('dev9'), 'analytics_ratings/items')))
    await assertFails(setDoc(doc(grown('boss'), 'analytics_ratings/items'), { items: {} }))
  })

  it('a second device joins by adding itself', async () => {
    await assertSucceeds(updateDoc(doc(anon('dev3'), 'students/k1'), { devices: arrayUnion('dev3'), history: arrayUnion({ type: 'seenOnDevice', at: 3, by: 'dev3' }), updatedAt: serverTimestamp() }))
  })

  it('history and devices never shrink; created fields and admin fields never change', async () => {
    const db = anon('dev1')
    await assertFails(updateDoc(doc(db, 'students/k1'), { history: [], updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(db, 'students/k1'), { devices: [], updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(db, 'students/k1'), { createdAt: 1, updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(db, 'students/k1'), { createdBy: { installId: 'dev1' }, updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(db, 'students/k1'), { accountUid: 'x', updatedAt: serverTimestamp() }))
  })

  it('a device must name itself in devices to update', async () => {
    await assertFails(updateDoc(doc(anon('dev4'), 'students/k1'), { nickname: 'Hacked', updatedAt: serverTimestamp() }))
  })

  it('reads: one learner by id for anyone signed in; the full list and deleting only for an admin', async () => {
    await assertSucceeds(getDoc(doc(anon('dev5'), 'students/k1')))
    await assertFails(getDocs(collection(anon('dev1'), 'students')))
    await assertFails(getDocs(collection(grown('parent'), 'students')))
    await assertSucceeds(getDocs(collection(grown('boss'), 'students')))
    await assertFails(deleteDoc(doc(anon('dev1'), 'students/k1')))
    await assertSucceeds(deleteDoc(doc(grown('boss'), 'students/k1')))
  })

  it('a grown-up checks whether they are an admin, but cannot make themselves one', async () => {
    await assertSucceeds(getDoc(doc(grown('boss'), 'admins/boss')))
    await assertSucceeds(getDoc(doc(grown('parent'), 'admins/parent')))
    await assertFails(getDoc(doc(grown('parent'), 'admins/boss')))
    await assertFails(setDoc(doc(grown('parent'), 'admins/parent'), { note: 'me' }))
  })

  it('backfill: written once by its own device, read back by it and the admin', async () => {
    const db = anon('dev1')
    const ref = doc(db, 'analytics_backfill/k1_dev1')
    await assertSucceeds(getDoc(ref))
    await assertSucceeds(setDoc(ref, { childId: 'k1', installId: 'dev1', at: serverTimestamp(), appVersion: '2026-12-16', progress: { xp: 40 } }))
    await assertSucceeds(getDoc(ref))
    await assertFails(setDoc(ref, { childId: 'k1', installId: 'dev1', at: serverTimestamp(), appVersion: '2026-12-16', progress: { xp: 9999 } }))
    await assertFails(getDoc(doc(anon('dev2'), 'analytics_backfill/k1_dev1')))
    await assertSucceeds(getDoc(doc(grown('boss'), 'analytics_backfill/k1_dev1')))
    await assertFails(setDoc(doc(anon('dev2'), 'analytics_backfill/k1_dev1'), { childId: 'k1', installId: 'dev2', at: serverTimestamp(), appVersion: 'x', progress: {} }))
    await assertFails(getDocs(collection(anon('dev1'), 'analytics_backfill')))
    // Only the admin removes it (a deletion request), never the device that wrote it.
    await assertFails(deleteDoc(ref))
    await assertSucceeds(getDocs(query(collection(grown('boss'), 'analytics_backfill'), where('childId', '==', 'k1'))))
    await assertSucceeds(deleteDoc(doc(grown('boss'), 'analytics_backfill/k1_dev1')))
  })
})
