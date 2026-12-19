/**
 * Security rules for the public library and quiz reports, run against the Firestore emulator:
 *   npm run test:rules
 */
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore'
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

const host = process.env.FIRESTORE_EMULATOR_HOST
const d = host ? describe : describe.skip

let env: RulesTestEnvironment
const anon = (uid: string) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore()
const grown = (uid: string) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'password' } }).firestore()

const item = (over: Record<string, unknown> = {}) => ({
  authorUid: 'author',
  authorName: 'A. Teacher',
  title: 'Logic gates',
  description: 'Ten questions on AND, OR and NOT',
  lang: 'en',
  subject: 'Digital logic',
  level: 'University',
  count: 10,
  types: ['quiz'],
  flags: [],
  status: 'pending',
  note: '',
  submittedAt: 1,
  reviewedAt: 0,
  quiz: { id: 'q1', title: 'Logic gates', questions: [] },
  ...over,
})

async function seed(id: string, data: Record<string, unknown>) {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'public_quizzes', id), data)
  })
}

d('public library rules', () => {
  beforeAll(async () => {
    const [h, p] = host!.split(':')
    env = await initializeTestEnvironment({ projectId: 'demo-khelaghor-public', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: h, port: Number(p) } })
  })
  afterAll(async () => {
    await env.cleanup()
  })
  beforeEach(async () => {
    await env.clearFirestore()
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'admins/boss'), { note: 'site owner' })
    })
  })

  it('lets an author send a quiz for review, only as pending and only as themselves', async () => {
    await assertSucceeds(setDoc(doc(grown('author'), 'public_quizzes/q1'), item()))
    await assertFails(setDoc(doc(grown('author'), 'public_quizzes/q2'), item({ status: 'approved' })))
    await assertFails(setDoc(doc(grown('author'), 'public_quizzes/q3'), item({ authorUid: 'someone' })))
    await assertFails(setDoc(doc(grown('author'), 'public_quizzes/q4'), item({ note: 'self review' })))
    await assertFails(setDoc(doc(grown('author'), 'public_quizzes/q5'), item({ extra: 1 })))
    await assertFails(setDoc(doc(anon('author'), 'public_quizzes/q6'), item()))
  })

  it('shows approved quizzes to grown-ups, pending ones to the author and the administrator only', async () => {
    await seed('ok', item({ status: 'approved' }))
    await seed('wait', item())
    await assertSucceeds(getDoc(doc(grown('other'), 'public_quizzes/ok')))
    await assertFails(getDoc(doc(anon('kid'), 'public_quizzes/ok')))
    await assertFails(getDoc(doc(grown('other'), 'public_quizzes/wait')))
    await assertSucceeds(getDoc(doc(grown('author'), 'public_quizzes/wait')))
    await assertSucceeds(getDoc(doc(grown('boss'), 'public_quizzes/wait')))
    await assertSucceeds(getDocs(query(collection(grown('other'), 'public_quizzes'), where('status', '==', 'approved'))))
    await assertFails(getDocs(query(collection(grown('other'), 'public_quizzes'), where('status', '==', 'pending'))))
    await assertSucceeds(getDocs(query(collection(grown('author'), 'public_quizzes'), where('authorUid', '==', 'author'))))
    await assertSucceeds(getDocs(query(collection(grown('boss'), 'public_quizzes'), where('status', '==', 'pending'))))
  })

  it('lets the administrator change only the status, note and review time', async () => {
    await seed('q1', item())
    await assertSucceeds(updateDoc(doc(grown('boss'), 'public_quizzes/q1'), { status: 'rejected', note: 'Two answers are wrong', reviewedAt: 5 }))
    await assertFails(updateDoc(doc(grown('boss'), 'public_quizzes/q1'), { title: 'Changed' }))
    await assertFails(updateDoc(doc(grown('boss'), 'public_quizzes/q1'), { status: 'featured' }))
    await assertFails(updateDoc(doc(grown('other'), 'public_quizzes/q1'), { status: 'approved', note: '', reviewedAt: 5 }))
    // The author can neither approve nor keep the note; sending again asks for a new review.
    await assertFails(updateDoc(doc(grown('author'), 'public_quizzes/q1'), { status: 'approved' }))
    await assertSucceeds(setDoc(doc(grown('author'), 'public_quizzes/q1'), item({ submittedAt: 9 })))
  })

  it('keeps a quiz that was taken down from being sent again, but lets the author delete it', async () => {
    await seed('q1', item({ status: 'removed', note: 'Copied', reviewedAt: 3 }))
    await assertFails(setDoc(doc(grown('author'), 'public_quizzes/q1'), item()))
    await assertFails(deleteDoc(doc(grown('other'), 'public_quizzes/q1')))
    await assertSucceeds(deleteDoc(doc(grown('author'), 'public_quizzes/q1')))
    await seed('q2', item())
    await assertSucceeds(deleteDoc(doc(grown('boss'), 'public_quizzes/q2')))
  })

  it('takes one report per grown-up for an approved quiz, read only by the administrator', async () => {
    await seed('ok', item({ status: 'approved' }))
    await seed('wait', item())
    const report = (quizId: string, over: Record<string, unknown> = {}) => ({ quizId, reporterUid: 'other', reason: 'wrong', note: 'Q3 answer', at: 1, ...over })
    await assertSucceeds(setDoc(doc(grown('other'), 'quiz_reports/ok_other'), report('ok')))
    await assertFails(setDoc(doc(grown('other'), 'quiz_reports/ok_other'), report('ok', { reason: 'spam' })))
    await assertFails(setDoc(doc(grown('other'), 'quiz_reports/wait_other'), report('wait')))
    await assertFails(setDoc(doc(grown('other'), 'quiz_reports/ok_x'), report('ok')))
    await assertFails(setDoc(doc(grown('third'), 'quiz_reports/ok_third'), report('ok', { reporterUid: 'third', reason: 'boring' })))
    await assertFails(setDoc(doc(anon('kid'), 'quiz_reports/ok_kid'), report('ok', { reporterUid: 'kid' })))
    await assertFails(getDoc(doc(grown('other'), 'quiz_reports/ok_other')))
    await assertSucceeds(getDocs(collection(grown('boss'), 'quiz_reports')))
    await assertSucceeds(deleteDoc(doc(grown('boss'), 'quiz_reports/ok_other')))
  })
})
