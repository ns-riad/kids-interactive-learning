/**
 * Security rules for the live quiz, run against the Firestore emulator:
 *   npm run test:rules
 * Skipped by plain `npm test` (no emulator there).
 */
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { arrayRemove, arrayUnion, collection, deleteDoc, deleteField, doc, getDoc, getDocs, query, serverTimestamp, setDoc, Timestamp, updateDoc, where, writeBatch } from 'firebase/firestore'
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

  it('accepts answers of the newer question types and refuses oversized ones', async () => {
    for (const ok of [
      ['sun', 'east', ''],
      [0, 1, 0, 1, 1, 0, 0, 1],
      [33.5, 60.1],
    ]) {
      await env.clearFirestore()
      await seed({})
      await assertSucceeds(answer('kid', 0, { value: ok })) // blanks, sorting 8 items, a pin
    }
    await env.clearFirestore()
    await seed({})
    await assertFails(answer('kid', 0, { value: [0, 1, 0, 1, 1, 0, 0, 1, 0] })) // too many items
    await assertFails(answer('kid', 0, { value: ['x'.repeat(41)] })) // a blank too long
    await assertFails(answer('kid', 0, { value: [{ a: 1 }] })) // objects in the list
    await assertFails(answer('kid', 0, { value: [1, 'ok', true] })) // other kinds of value
    await assertSucceeds(answer('kid', 0, { value: [1, 'ok'] }))
  })

  it('accepts a long answer only for a long-answer question, up to 500 letters', async () => {
    await seed({}, { questions: [{ type: 'open' }, { type: 'type' }] })
    await assertFails(answer('kid', 0, { value: 'x'.repeat(501) }))
    await assertSucceeds(answer('kid', 0, { value: 'x'.repeat(500) }))
    await env.clearFirestore()
    await seed({ q: 1 }, { questions: [{ type: 'open' }, { type: 'type' }] })
    await assertFails(answer('kid', 1, { value: 'x'.repeat(61) })) // a short-answer question keeps the short limit
    await assertSucceeds(answer('kid', 1, { value: 'x'.repeat(60) }))
  })

  it('keeps the teacher’s marks for long answers from players', async () => {
    await seed({})
    await assertSucceeds(setDoc(doc(teacher(), 'games/g1/secret/marks'), { m: { 0: { kid: 1 } } }))
    await assertFails(getDoc(doc(anon('kid'), 'games/g1/secret/marks')))
    await assertFails(setDoc(doc(anon('kid'), 'games/g1/secret/marks'), { m: { 0: { kid: 1 } } }))
    await assertFails(setDoc(doc(teacher('other'), 'games/g1/secret/marks'), { m: {} }))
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
    await assertFails(
      setDoc(doc(anon('new4'), 'games/g1/players/someone-else'), { uid: 'someone-else', nickname: 'Hi there', studentId: '', custom: '', joinedAt: serverTimestamp(), approved: true, removed: false }),
    )
    await seed({ phase: 'lobby' }, { locked: true })
    await assertFails(join('new5'))
  })

  it('lets players join with a picture of the right shape only', async () => {
    await seed({ phase: 'lobby' })
    const join = (uid: string, avatar: unknown) =>
      setDoc(doc(anon(uid), `games/g1/players/${uid}`), { uid, nickname: 'Happy Fox 12', studentId: '', custom: '', joinedAt: serverTimestamp(), approved: true, removed: false, avatar })
    await assertSucceeds(join('a1', 'rocket.3.2'))
    await assertFails(join('a2', 'rocket.9.2'))
    await assertFails(join('a3', '<img src=x>'))
    await assertFails(join('a4', 12))
    await assertFails(updateDoc(doc(anon('a1'), 'games/g1/players/a1'), { avatar: 'cat.1.5' })) // not after joining
  })

  it('lets players pick a team, change it only in the lobby, and the host move anyone', async () => {
    await seed({ phase: 'lobby' }, { game: { guests: true, approve: false, lateJoin: true, teams: 3 } })
    const join = (uid: string, team: unknown) =>
      setDoc(doc(anon(uid), `games/g1/players/${uid}`), { uid, nickname: 'Happy Fox 12', studentId: '', custom: '', joinedAt: serverTimestamp(), approved: true, removed: false, team })
    await assertSucceeds(join('t1', 2))
    await assertFails(join('t2', 3)) // only teams 0 to 2
    await assertFails(join('t3', 'red'))
    await assertSucceeds(updateDoc(doc(anon('t1'), 'games/g1/players/t1'), { team: 0 }))
    await assertFails(updateDoc(doc(anon('t1'), 'games/g1/players/t1'), { team: 5 }))
    await assertFails(updateDoc(doc(anon('t1'), 'games/g1/players/t1'), { team: 1, approved: true, nickname: 'Other name' }))
    await assertFails(updateDoc(doc(anon('kid'), 'games/g1/players/t1'), { team: 1 })) // someone else's team
    await assertSucceeds(updateDoc(doc(teacher(), 'games/g1/players/t1'), { team: 1 }))
    await env.withSecurityRulesDisabled((ctx) => updateDoc(doc(ctx.firestore(), 'games/g1'), { 'state.phase': 'question' }))
    await assertFails(updateDoc(doc(anon('t1'), 'games/g1/players/t1'), { team: 2 })) // the game has started
    await assertSucceeds(updateDoc(doc(teacher(), 'games/g1/players/t1'), { team: 2 }))
  })

  it('keeps a series to its owner, with a sensible size', async () => {
    const s = { ownerUid: 'teacher', title: 'DLD lab quizzes', gameIds: ['g1'], bonusOutOf: 5, createdAt: 1, updatedAt: 1 }
    await assertSucceeds(setDoc(doc(teacher(), 'series/s1'), s))
    await assertSucceeds(getDoc(doc(teacher(), 'series/s1')))
    await assertFails(getDoc(doc(teacher('other'), 'series/s1')))
    await assertFails(getDoc(doc(anon('kid'), 'series/s1')))
    await assertFails(setDoc(doc(teacher('other'), 'series/s2'), s)) // made in someone else's name
    await assertFails(setDoc(doc(anon('teacher'), 'series/s3'), s)) // guests cannot make one
    await assertFails(setDoc(doc(teacher(), 'series/s4'), { ...s, gameIds: Array.from({ length: 61 }, (_, i) => `g${i}`) }))
    await assertFails(setDoc(doc(teacher(), 'series/s5'), { ...s, extra: true }))
    await assertSucceeds(updateDoc(doc(teacher(), 'series/s1'), { bonusOutOf: 10, gameIds: ['g1', 'g2'], bestOf: 1 }))
    await assertFails(updateDoc(doc(teacher(), 'series/s1'), { bestOf: 61 }))
    await assertFails(updateDoc(doc(teacher(), 'series/s1'), { bestOf: 1.5 }))
    await assertFails(updateDoc(doc(teacher(), 'series/s1'), { ownerUid: 'other' }))
    await assertFails(updateDoc(doc(teacher('other'), 'series/s1'), { title: 'Mine now' }))
  })

  it('refuses a team when the game has no teams', async () => {
    await seed({ phase: 'lobby' })
    await assertFails(
      setDoc(doc(anon('n1'), 'games/g1/players/n1'), { uid: 'n1', nickname: 'Happy Fox 12', studentId: '', custom: '', joinedAt: serverTimestamp(), approved: true, removed: false, team: 0 }),
    )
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
    await assertFails(setDoc(doc(anon('g'), 'games/g1/players/g'), { uid: 'g', nickname: 'Guest', studentId: '', custom: '', joinedAt: serverTimestamp(), approved: true, removed: false }))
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

  describe('homework', () => {
    const hw = (over: Record<string, unknown> = {}) =>
      seed({ phase: 'lobby', anchor: null, leftMs: null }, { mode: 'homework', closesAt: Timestamp.fromMillis(Date.now() + 3_600_000), questions: [{ time: 20 }, { time: null }], ...over })
    const start = (uid: string, q: number, over: Record<string, unknown> = {}) => setDoc(doc(anon(uid), `games/g1/starts/${uid}_${q}`), { uid, q, at: serverTimestamp(), ...over })
    const startAt = async (q: number) => {
      let at: Timestamp | null = null
      await env.withSecurityRulesDisabled(async (ctx) => {
        at = (await getDoc(doc(ctx.firestore(), `games/g1/starts/kid_${q}`))).data()?.at ?? null
      })
      return at!
    }
    const hwAnswer = async (q: number, over: Record<string, unknown> = {}) =>
      setDoc(doc(anon('kid'), `games/g1/answers/kid_${q}`), { uid: 'kid', q, value: 1, at: serverTimestamp(), anchor: await startAt(q), usedMs: 0, ...over })

    it('lets a player open each question once and answer it in time, at their own pace', async () => {
      await hw()
      await assertSucceeds(start('kid', 1))
      await assertFails(start('kid', 1)) // the start cannot be moved
      await assertSucceeds(hwAnswer(1))
      await assertFails(hwAnswer(1, { value: 0 })) // once only
      await assertSucceeds(start('kid', 0))
      await assertSucceeds(hwAnswer(0))
    })

    it('refuses an answer without a start, with a made-up start, or after the time limit', async () => {
      await hw()
      await assertFails(setDoc(doc(anon('kid'), 'games/g1/answers/kid_0'), { uid: 'kid', q: 0, value: 1, at: serverTimestamp(), anchor: Timestamp.now(), usedMs: 0 }))
      await assertSucceeds(start('kid', 0))
      await assertFails(hwAnswer(0, { anchor: Timestamp.fromMillis(Date.now() + 60_000) }))
      await assertFails(hwAnswer(0, { usedMs: 5 }))
      await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), 'games/g1/starts/kid_0'), { uid: 'kid', q: 0, at: Timestamp.fromMillis(Date.now() - 60_000) }))
      await assertFails(hwAnswer(0)) // 20 s limit, opened a minute ago
    })

    it('refuses starts that are forged, for missing questions, or after the homework closed', async () => {
      await hw()
      await assertFails(start('kid', 0, { at: Timestamp.fromMillis(Date.now() - 60_000) }))
      await assertFails(start('kid', 5))
      await assertFails(setDoc(doc(anon('kid'), 'games/g1/starts/other_0'), { uid: 'other', q: 0, at: serverTimestamp() }))
      await assertFails(start('stranger', 0))
      await env.clearFirestore()
      await hw({ closesAt: Timestamp.fromMillis(Date.now() - 1000) })
      await assertFails(start('kid', 0))
    })

    it('refuses answers after the homework closed, and keeps live answers to live games', async () => {
      await hw()
      await assertSucceeds(start('kid', 0))
      await env.withSecurityRulesDisabled((ctx) => updateDoc(doc(ctx.firestore(), 'games/g1'), { closesAt: Timestamp.fromMillis(Date.now() - 1000) }))
      await assertFails(hwAnswer(0))
      await env.clearFirestore()
      await seed({}) // a live game: no starts
      await assertFails(start('kid', 0))
    })

    it('lets players join while it is open, even days later, and not after', async () => {
      await hw({ createdAt: Timestamp.fromMillis(Date.now() - 3 * 86_400_000) })
      await assertSucceeds(
        setDoc(doc(anon('late'), 'games/g1/players/late'), { uid: 'late', nickname: 'Late', studentId: '', custom: '', joinedAt: serverTimestamp(), approved: true, removed: false }),
      )
      await env.clearFirestore()
      await hw({ closesAt: Timestamp.fromMillis(Date.now() - 1000) })
      await assertFails(setDoc(doc(anon('late'), 'games/g1/players/late'), { uid: 'late', nickname: 'Late', studentId: '', custom: '', joinedAt: serverTimestamp(), approved: true, removed: false }))
    })

    it('lets a host set homework open for at most about a week', async () => {
      const base = { hostUid: 'teacher', mode: 'homework', state: { phase: 'lobby' } }
      await assertSucceeds(setDoc(doc(teacher(), 'games/h1'), { ...base, closesAt: Timestamp.fromMillis(Date.now() + 7 * 86_400_000) }))
      await assertFails(setDoc(doc(teacher(), 'games/h2'), { ...base, closesAt: Timestamp.fromMillis(Date.now() + 30 * 86_400_000) }))
      await assertFails(setDoc(doc(teacher(), 'games/h3'), { ...base }))
    })
  })

  describe('team libraries', () => {
    const CODE = 'ABCD2345'
    const lib = (db: ReturnType<typeof teacher>) => doc(db, 'libraries', CODE)
    const item = (db: ReturnType<typeof teacher>, id = 'q1') => doc(db, 'libraries', CODE, 'quizzes', id)
    const makeLib = (db = teacher('owner')) => setDoc(lib(db), { ownerUid: 'owner', ownerName: 'Dr Owner', name: 'Logic lab', memberUids: ['owner'], memberNames: { owner: 'Dr Owner' }, createdAt: 1 })
    const share = (uid: string, id = 'q1', over: Record<string, unknown> = {}) =>
      setDoc(item(teacher(uid), id), { authorUid: uid, authorName: uid, title: 'Gates', count: 3, sharedAt: 2, quiz: { id, title: 'Gates', questions: [] }, ...over })
    const join = (uid: string) => updateDoc(lib(teacher(uid)), { memberUids: arrayUnion(uid), [`memberNames.${uid}`]: uid })

    it('lets a grown-up make a library with a proper code, only as its owner and only member', async () => {
      await assertSucceeds(makeLib())
      await assertFails(setDoc(doc(teacher('owner'), 'libraries', 'abc'), { ownerUid: 'owner', ownerName: '', name: 'x', memberUids: ['owner'], memberNames: {}, createdAt: 1 }))
      await assertFails(setDoc(doc(teacher('x'), 'libraries', 'WXYZ2345'), { ownerUid: 'x', ownerName: '', name: 'x', memberUids: ['x', 'y'], memberNames: {}, createdAt: 1 }))
      await assertFails(setDoc(doc(teacher('x'), 'libraries', 'WXYZ2346'), { ownerUid: 'someone', ownerName: '', name: 'x', memberUids: ['x'], memberNames: {}, createdAt: 1 }))
      await assertFails(setDoc(doc(anon('kid'), 'libraries', 'WXYZ2347'), { ownerUid: 'kid', ownerName: '', name: 'x', memberUids: ['kid'], memberNames: {}, createdAt: 1 }))
    })

    it('lets a colleague who knows the code join, adding only themselves', async () => {
      await makeLib()
      await assertSucceeds(getDoc(lib(teacher('colleague'))))
      await assertFails(getDoc(lib(anon('kid'))))
      await assertFails(updateDoc(lib(teacher('colleague')), { memberUids: arrayUnion('colleague', 'friend') }))
      await assertFails(updateDoc(lib(teacher('colleague')), { name: 'Mine now' }))
      await assertFails(updateDoc(lib(teacher('colleague')), { memberUids: arrayUnion('colleague'), [`memberNames.colleague`]: 'C', [`memberNames.owner`]: 'Hacked' }))
      await assertSucceeds(join('colleague'))
      await assertSucceeds(getDocs(query(collection(teacher('colleague'), 'libraries'), where('memberUids', 'array-contains', 'colleague'))))
      await assertFails(getDocs(query(collection(teacher('stranger'), 'libraries'), where('memberUids', 'array-contains', 'colleague'))))
      // Leaving takes only yourself out; the owner cannot leave, but renames and removes members.
      await assertFails(updateDoc(lib(teacher('colleague')), { memberUids: arrayRemove('owner') }))
      await assertSucceeds(updateDoc(lib(teacher('colleague')), { memberUids: arrayRemove('colleague'), [`memberNames.colleague`]: deleteField() }))
      await assertSucceeds(join('colleague'))
      await assertSucceeds(updateDoc(lib(teacher('owner')), { name: 'Digital logic lab' }))
      await assertFails(updateDoc(lib(teacher('owner')), { memberUids: arrayUnion('friend') }))
      await assertFails(updateDoc(lib(teacher('owner')), { memberUids: arrayRemove('owner') }))
      await assertSucceeds(updateDoc(lib(teacher('owner')), { memberUids: arrayRemove('colleague'), [`memberNames.colleague`]: deleteField() }))
      await assertFails(deleteDoc(lib(teacher('colleague'))))
      await assertSucceeds(deleteDoc(lib(teacher('owner'))))
    })

    it('lets members share and read quizzes; each changes only their own, the owner may take any down', async () => {
      await makeLib()
      await join('colleague')
      await assertSucceeds(share('colleague'))
      await assertFails(share('stranger', 'q2'))
      await assertSucceeds(getDoc(item(teacher('owner'))))
      await assertFails(getDoc(item(teacher('stranger'))))
      await assertFails(getDoc(item(anon('kid'))))
      await assertFails(share('owner', 'q1'))
      await assertFails(share('colleague', 'q3', { authorUid: 'owner' }))
      await assertFails(share('colleague', 'q4', { extra: true }))
      await assertSucceeds(share('colleague', 'q1', { title: 'Gates v2' }))
      await assertSucceeds(share('owner', 'q5'))
      await assertFails(deleteDoc(item(teacher('colleague'), 'q5')))
      await assertSucceeds(deleteDoc(item(teacher('owner'), 'q1')))
    })
  })

  describe('security review (Phase 10)', () => {
    it('keeps players from changing their own record: no self-approval, no rename, no coming back after removal', async () => {
      await seed({ phase: 'lobby' }, { game: { guests: true, approve: true, lateJoin: true } })
      await env.withSecurityRulesDisabled((ctx) => updateDoc(doc(ctx.firestore(), 'games/g1/players/kid'), { approved: false }))
      await assertFails(updateDoc(doc(anon('kid'), 'games/g1/players/kid'), { approved: true }))
      await assertFails(updateDoc(doc(anon('kid'), 'games/g1/players/kid'), { nickname: 'New name' }))
      await assertFails(deleteDoc(doc(anon('kid'), 'games/g1/players/kid')))
      await env.withSecurityRulesDisabled((ctx) => updateDoc(doc(ctx.firestore(), 'games/g1/players/kid'), { approved: true, removed: true }))
      await assertFails(updateDoc(doc(anon('kid'), 'games/g1/players/kid'), { removed: false }))
      // Joining again under the same id is an update of the record, so it is refused too.
      await assertFails(setDoc(doc(anon('kid'), 'games/g1/players/kid'), { uid: 'kid', nickname: 'Kid', studentId: '', custom: '', joinedAt: serverTimestamp(), approved: false, removed: false }))
    })

    it('keeps other players, their answers and the full answer list from a player; the board is for everyone in the game', async () => {
      await seed({})
      await env.withSecurityRulesDisabled(async (ctx) => {
        await setDoc(doc(ctx.firestore(), 'games/g1/players/other'), { uid: 'other', nickname: 'Other', studentId: 'S12', custom: '', joinedAt: Timestamp.now(), approved: true, removed: false })
        await setDoc(doc(ctx.firestore(), 'games/g1/answers/other_0'), { uid: 'other', q: 0, value: 1 })
        await setDoc(doc(ctx.firestore(), 'games/g1/board/live'), { q: 0, players: 2, top: [], all: {} })
      })
      await assertFails(getDoc(doc(anon('kid'), 'games/g1/players/other')))
      await assertFails(getDocs(collection(anon('kid'), 'games/g1/players')))
      await assertFails(getDoc(doc(anon('kid'), 'games/g1/answers/other_0')))
      await assertFails(getDocs(collection(anon('kid'), 'games/g1/answers')))
      await assertSucceeds(getDoc(doc(anon('kid'), 'games/g1/board/live')))
      await assertFails(setDoc(doc(anon('kid'), 'games/g1/board/live'), { q: 0, players: 1, top: [], all: {} }))
      await assertFails(setDoc(doc(teacher('other-teacher'), 'games/g1/board/live'), { q: 0, players: 1, top: [], all: {} }))
    })

    it('keeps sent answers fixed: a player can neither change nor delete one', async () => {
      await seed({})
      await assertSucceeds(answer('kid', 0))
      await assertFails(updateDoc(doc(anon('kid'), 'games/g1/answers/kid_0'), { value: 0 }))
      await assertFails(deleteDoc(doc(anon('kid'), 'games/g1/answers/kid_0')))
      await assertSucceeds(deleteDoc(doc(teacher(), 'games/g1/answers/kid_0')))
    })

    it('keeps the game summary to its host', async () => {
      await seed({ phase: 'ended' })
      await assertSucceeds(setDoc(doc(teacher(), 'games/g1/secret/summary'), { v: 1, players: 1 }))
      await assertSucceeds(getDoc(doc(teacher(), 'games/g1/secret/summary')))
      await assertFails(getDoc(doc(anon('kid'), 'games/g1/secret/summary')))
      await assertFails(getDoc(doc(teacher('other-teacher'), 'games/g1/secret/summary')))
      await assertFails(setDoc(doc(teacher('other-teacher'), 'games/g1/secret/summary'), { v: 1, players: 99 }))
      await assertFails(updateDoc(doc(anon('kid'), 'games/g1/secret/summary'), { players: 99 }))
    })

    it('refuses joining an ended game, or a live game more than a day old', async () => {
      const join = (uid: string) =>
        setDoc(doc(anon(uid), `games/g1/players/${uid}`), { uid, nickname: 'Late Fox', studentId: '', custom: '', joinedAt: serverTimestamp(), approved: true, removed: false })
      await seed({ phase: 'ended' })
      await assertFails(join('late1'))
      await seed({ phase: 'lobby' }, { createdAt: Timestamp.fromMillis(Date.now() - 2 * 86_400_000) })
      await assertFails(join('late2'))
      await seed({ phase: 'lobby' })
      await assertSucceeds(join('late3'))
    })

    it('keeps guests from hosting, and teachers from seeing each other’s games', async () => {
      await seed({})
      await assertFails(setDoc(doc(anon('kid'), 'games/g9'), { hostUid: 'kid', locked: false, state: { phase: 'lobby', q: 0 } }))
      await assertFails(setDoc(doc(anon('kid'), 'quizzes/q9'), { id: 'q9', ownerUid: 'kid', title: 'T' }))
      await assertFails(getDocs(query(collection(teacher('other-teacher'), 'games'), where('hostUid', '==', 'teacher'))))
      await assertSucceeds(getDocs(query(collection(teacher(), 'games'), where('hostUid', '==', 'teacher'))))
      await assertFails(updateDoc(doc(teacher(), 'games/g1'), { hostUid: 'someone-else' }))
      await assertFails(deleteDoc(doc(teacher('other-teacher'), 'games/g1')))
    })

    it('lets a PIN no longer in use go to a new game, and keeps an active one', async () => {
      await env.withSecurityRulesDisabled(async (ctx) => {
        await setDoc(doc(ctx.firestore(), 'pins/222222'), { gameId: 'old', hostUid: 'teacher', active: false, createdAt: 1 })
        await setDoc(doc(ctx.firestore(), 'pins/333333'), { gameId: 'g1', hostUid: 'teacher', active: true, createdAt: 1 })
      })
      await assertSucceeds(setDoc(doc(teacher('t2'), 'pins/222222'), { gameId: 'new', hostUid: 't2', active: true, createdAt: 2 }))
      await assertFails(updateDoc(doc(teacher('t2'), 'pins/333333'), { active: false }))
      await assertFails(setDoc(doc(teacher('t2'), 'pins/012345'), { gameId: 'x', hostUid: 't2', active: true, createdAt: 2 }))
    })
  })

  it('checks the test itself', () => expect(host).toBeTruthy())
})
