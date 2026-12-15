/**
 * Security rules for the live quiz, run against the Firestore emulator:
 *   npm run test:rules
 * Skipped by plain `npm test` (no emulator there).
 */
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { doc, getDoc, serverTimestamp, setDoc, Timestamp, updateDoc, writeBatch } from 'firebase/firestore'
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

const host = process.env.FIRESTORE_EMULATOR_HOST
const d = host ? describe : describe.skip

let env: RulesTestEnvironment
const anon = (uid: string) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore()
const teacher = (uid = 'teacher') => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'password' } }).firestore()

async function seed(state: Record<string, unknown>, game: Record<string, unknown> = {}) {
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore()
    await setDoc(doc(db, 'games/g1'), {
      hostUid: 'teacher',
      createdAt: Timestamp.now(),
      locked: false,
      game: { guests: true, approve: false, lateJoin: true },
      state: { phase: 'question', q: 0, anchor: Timestamp.now(), leftMs: 20000, usedMs: 0, ...state },
      ...game,
    })
    await setDoc(doc(db, 'games/g1/secret/key'), { keys: [{ correct: [1] }] })
    await setDoc(doc(db, 'games/g1/players/kid'), { uid: 'kid', nickname: 'Kid', studentId: '', custom: '', joinedAt: Timestamp.now(), approved: true, removed: false })
  })
}

async function stateNow() {
  let s: Record<string, unknown> = {}
  await env.withSecurityRulesDisabled(async (ctx) => {
    s = (await getDoc(doc(ctx.firestore(), 'games/g1'))).data()!.state
  })
  return s as { anchor: Timestamp; usedMs: number }
}

const answer = async (uid: string, q: number, over: Record<string, unknown> = {}) => {
  const s = await stateNow()
  return setDoc(doc(anon(uid), `games/g1/answers/${uid}_${q}`), {
    uid,
    q,
    value: 1,
    at: serverTimestamp(),
    anchor: s.anchor,
    usedMs: s.usedMs,
    ...over,
  })
}

d('live quiz rules', () => {
  beforeAll(async () => {
    const [h, p] = host!.split(':')
    env = await initializeTestEnvironment({
      projectId: 'demo-khelaghor',
      firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: h, port: Number(p) },
    })
  })
  afterAll(() => env?.cleanup())
  beforeEach(() => env.clearFirestore())

  it('lets an approved player answer the open question once', async () => {
    await seed({})
    await assertSucceeds(answer('kid', 0))
    await assertFails(answer('kid', 0, { value: 0 })) // second try = update: refused
  })

  it('accepts answers after a pause, when the time left has a fraction of a millisecond', async () => {
    await seed({ leftMs: 15234.567, usedMs: 4765.433 })
    await assertSucceeds(answer('kid', 0))
  })

  it('refuses answers after the deadline', async () => {
    await seed({ anchor: Timestamp.fromMillis(Date.now() - 60_000), leftMs: 10_000 })
    await assertFails(answer('kid', 0))
  })

  it('accepts late answers when the question has no time limit', async () => {
    await seed({ anchor: Timestamp.fromMillis(Date.now() - 60_000), leftMs: null })
    await assertSucceeds(answer('kid', 0))
  })

  it('refuses answers to another question, when not open, or with a made-up time', async () => {
    await seed({})
    await assertFails(answer('kid', 1))
    await assertFails(answer('kid', 0, { at: Timestamp.fromMillis(Date.now() - 5000) }))
    await assertFails(answer('kid', 0, { usedMs: 99999 }))
    await seed({ phase: 'locked' })
    await assertFails(answer('kid', 0))
  })

  it('refuses answers from someone who has not joined, or was removed', async () => {
    await seed({})
    await assertFails(answer('stranger', 0))
    await env.withSecurityRulesDisabled((ctx) => updateDoc(doc(ctx.firestore(), 'games/g1/players/kid'), { removed: true }))
    await assertFails(answer('kid', 0))
  })

  it('refuses answers sent under another player’s name', async () => {
    await seed({})
    const s = await stateNow()
    await assertFails(setDoc(doc(anon('kid'), 'games/g1/answers/other_0'), { uid: 'other', q: 0, value: 1, at: serverTimestamp(), anchor: s.anchor, usedMs: 0 }))
  })

  it('keeps the answer key from players and lets the host read it', async () => {
    await seed({})
    await assertFails(getDoc(doc(anon('kid'), 'games/g1/secret/key')))
    await assertSucceeds(getDoc(doc(teacher(), 'games/g1/secret/key')))
  })

  it('lets a host create the game, its PIN and its answer key in one batch', async () => {
    const db = teacher()
    const batch = writeBatch(db)
    batch.set(doc(db, 'pins/482913'), { gameId: 'g2', hostUid: 'teacher', active: true, createdAt: Date.now() })
    batch.set(doc(db, 'games/g2'), { hostUid: 'teacher', locked: false, state: { phase: 'lobby', q: 0 } })
    batch.set(doc(db, 'games/g2/secret/key'), { keys: [] })
    await assertSucceeds(batch.commit())
    // Nobody else can plant an answer key in a game that is not theirs.
    await assertFails(setDoc(doc(teacher('other'), 'games/g2/secret/key'), { keys: [] }))
    await assertFails(setDoc(doc(anon('kid'), 'games/g3/secret/key'), { keys: [] }))
  })

  it('lets only the host change the game', async () => {
    await seed({})
    await assertFails(updateDoc(doc(anon('kid'), 'games/g1'), { 'state.phase': 'ended' }))
    await assertFails(updateDoc(doc(teacher('other-teacher'), 'games/g1'), { 'state.phase': 'ended' }))
    await assertSucceeds(updateDoc(doc(teacher(), 'games/g1'), { 'state.phase': 'ended' }))
  })

  it('lets guests join an open lobby with a clean record, and not a locked one', async () => {
    await seed({ phase: 'lobby' })
    const join = (uid: string, over: Record<string, unknown> = {}) =>
      setDoc(doc(anon(uid), `games/g1/players/${uid}`), { uid, nickname: 'Happy Fox 12', studentId: '', custom: '', joinedAt: serverTimestamp(), approved: true, removed: false, ...over })
    await assertSucceeds(join('new1'))
    await assertFails(join('new2', { approved: true, removed: true }))
    await assertFails(join('new3', { nickname: 'x' }))
    await assertFails(setDoc(doc(anon('new4'), 'games/g1/players/someone-else'), { uid: 'someone-else', nickname: 'Hi there', studentId: '', custom: '', joinedAt: serverTimestamp(), approved: true, removed: false }))
    await seed({ phase: 'lobby' }, { locked: true })
    await assertFails(join('new5'))
  })

  it('makes players wait for approval when the host asks for it', async () => {
    await seed({ phase: 'lobby' }, { game: { guests: true, approve: true, lateJoin: true } })
    const join = (approved: boolean) =>
      setDoc(doc(anon('w'), 'games/g1/players/w'), { uid: 'w', nickname: 'Waiting', studentId: '', custom: '', joinedAt: serverTimestamp(), approved, removed: false })
    await assertFails(join(true))
    await assertSucceeds(join(false))
    await assertFails(updateDoc(doc(anon('w'), 'games/g1/players/w'), { approved: true }))
    await assertSucceeds(updateDoc(doc(teacher(), 'games/g1/players/w'), { approved: true }))
  })

  it('refuses guests when the game is for signed-in players only', async () => {
    await seed({ phase: 'lobby' }, { game: { guests: false, approve: false, lateJoin: true } })
    await assertFails(
      setDoc(doc(anon('g'), 'games/g1/players/g'), { uid: 'g', nickname: 'Guest', studentId: '', custom: '', joinedAt: serverTimestamp(), approved: true, removed: false }),
    )
  })

  it('lets guests look up a PIN but not take one', async () => {
    await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), 'pins/123456'), { gameId: 'g1', hostUid: 'teacher', active: true, createdAt: 1 }))
    await assertSucceeds(getDoc(doc(anon('kid'), 'pins/123456')))
    await assertFails(setDoc(doc(anon('kid'), 'pins/654321'), { gameId: 'x', hostUid: 'kid', active: true, createdAt: 1 }))
    await assertFails(setDoc(doc(teacher('t2'), 'pins/123456'), { gameId: 'x', hostUid: 't2', active: true, createdAt: 1 }))
    await assertSucceeds(setDoc(doc(teacher('t2'), 'pins/654321'), { gameId: 'x', hostUid: 't2', active: true, createdAt: 1 }))
  })

  it('keeps a teacher’s quizzes private', async () => {
    await assertSucceeds(setDoc(doc(teacher(), 'quizzes/q1'), { id: 'q1', ownerUid: 'teacher', title: 'T' }))
    await assertFails(getDoc(doc(teacher('t2'), 'quizzes/q1')))
    await assertFails(getDoc(doc(anon('kid'), 'quizzes/q1')))
  })

  it('checks the test itself', () => expect(host).toBeTruthy())
})
