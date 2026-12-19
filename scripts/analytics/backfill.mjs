/**
 * One-time admin backfill for the student registry (analytics phase A,
 * docs/archive/analytics-and-leaderboards.md). Registers every learner already saved in a grown-up's
 * account (children/{id}) in students/{id}, links it to that account, and stores a summary of the
 * progress saved so far in analytics_backfill/{id}_account. Learners kept only on a device are
 * registered by the device itself the next time it opens the site.
 *
 * Uses the Firebase Admin SDK, which bypasses the security rules, so it runs only on the owner's
 * computer or in a private GitHub Actions job, never in the browser.
 *
 *   Dry run (reads only, prints what it would do):
 *     GOOGLE_APPLICATION_CREDENTIALS=/path/outside/the/repo/service-account.json node scripts/analytics/backfill.mjs
 *   Write:
 *     GOOGLE_APPLICATION_CREDENTIALS=... node scripts/analytics/backfill.mjs --write
 *   Against the emulator:
 *     FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 GCLOUD_PROJECT=demo-khelaghor node scripts/analytics/backfill.mjs --write
 *
 * The service-account key comes from Firebase console > Project settings > Service accounts.
 * Keep it outside the project folder and never commit it.
 */
import { applicationDefault, initializeApp } from 'firebase-admin/app'
import { FieldValue, getFirestore } from 'firebase-admin/firestore'
import { studentCode } from './studentCode.mjs'

const WRITE = process.argv.includes('--write')
const projectId = process.env.GCLOUD_PROJECT ?? 'kids-learning-academy-efd6e'
initializeApp(process.env.FIRESTORE_EMULATOR_HOST ? { projectId } : { credential: applicationDefault(), projectId })
const db = getFirestore()

/** The same summary the devices send (src/lib/analytics/registry.ts, toBackfill). */
function summary(g = {}) {
  const items = {}
  for (const [id, c] of Object.entries(g.cards ?? {})) items[id] = [c.seen ?? 0, c.lapses ?? 0]
  return {
    xp: g.xp ?? 0,
    streak: g.streak ?? null,
    lessons: g.lessons ?? {},
    log: g.log ?? [],
    items,
    play: g.play ?? {},
    stars: g.stars ?? {},
    completed: Object.keys(g.completed ?? {}).length,
    resetAt: g.resetAt ?? null,
  }
}

const children = await db.collection('children').get()
console.log(`Learners saved in accounts: ${children.size}`)
let created = 0
let linked = 0
let backfills = 0
let batch = db.batch()
let inBatch = 0
const commit = async (force = false) => {
  if (WRITE && inBatch && (force || inBatch >= 400)) {
    await batch.commit()
    batch = db.batch()
    inBatch = 0
  }
}

for (const c of children.docs) {
  const { ownerUid, memberUids = [], profile = {}, progress = {} } = c.data()
  const ref = db.doc(`students/${c.id}`)
  const existing = await ref.get()
  const at = Date.now()
  if (!existing.exists) {
    created++
    batch.set(ref, {
      code: studentCode(c.id),
      nickname: String(profile.name ?? '').slice(0, 40),
      avatar: profile.avatar ?? 'cat',
      color: profile.color ?? '#ff8a3d',
      classNo: profile.classNo ?? 1,
      age: profile.age ?? null,
      country: profile.country ?? 'BD',
      district: profile.district ?? null,
      createdAt: profile.createdAt ?? at,
      createdBy: { installId: null, accountUid: ownerUid ?? null, source: 'account backfill' },
      devices: [],
      history: [{ type: 'registered', at, by: 'admin backfill' }],
      deleted: false,
      accountUid: ownerUid ?? null,
      teacherCount: Math.max(0, memberUids.length - 1),
      updatedAt: FieldValue.serverTimestamp(),
    })
  } else {
    linked++
    batch.set(ref, { accountUid: ownerUid ?? null, teacherCount: Math.max(0, memberUids.length - 1) }, { merge: true })
  }
  inBatch++
  const bref = db.doc(`analytics_backfill/${c.id}_account`)
  if (!(await bref.get()).exists) {
    backfills++
    batch.set(bref, { childId: c.id, installId: `account:${ownerUid}`, at: FieldValue.serverTimestamp(), appVersion: 'admin backfill', progress: summary(progress) })
    inBatch++
  }
  await commit()
}
await commit(true)

// Live quiz games stay where they are; the daily job (phase C) reads them. Count them for the record.
const games = await db.collection('games').count().get()
console.log(`${WRITE ? 'Wrote' : 'Would write'}: ${created} new registry entries, ${linked} linked to their account, ${backfills} progress summaries.`)
console.log(`Live quiz games on record: ${games.data().count}`)
if (!WRITE) console.log('Dry run only. Add --write to save.')
