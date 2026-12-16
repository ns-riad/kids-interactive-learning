/**
 * Security rules for teacher word cards, run against the Firestore emulator:
 *   npm run test:rules
 * Skipped by plain `npm test` (no emulator there).
 */
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore'
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

const host = process.env.FIRESTORE_EMULATOR_HOST
const d = host ? describe : describe.skip

let env: RulesTestEnvironment
const as = (uid: string) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'password' } }).firestore()
const anon = (uid: string) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore()
const card = (over: Record<string, unknown> = {}) => ({ ownerUid: 'teacher', lessonId: 'c1-bangla:19', word: 'কলা', meaning: 'banana', emoji: '🍌', lang: 'bn', createdAt: 1700000000000, ...over })
const cardsOf = (db: ReturnType<typeof as>, owner: string) => getDocs(query(collection(db, 'customCards'), where('ownerUid', '==', owner)))

d('word card rules', { timeout: 20000 }, () => {
  beforeAll(async () => {
    const [h, p] = host!.split(':')
    env = await initializeTestEnvironment({ projectId: 'demo-khelaghor-cards', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: h, port: Number(p) } })
  })
  afterAll(() => env.cleanup())
  beforeEach(async () => {
    await env.clearFirestore()
    await env.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore()
      // k1 is the parent's child, in the teacher's class. k2 belongs to another family.
      await setDoc(doc(db, 'children/k1'), { ownerUid: 'parent', memberUids: ['parent', 'teacher'], classCodes: ['ABCDEF'], profile: { id: 'k1', name: 'Inaya' }, progress: {} })
      await setDoc(doc(db, 'children/k2'), { ownerUid: 'other', memberUids: ['other'], classCodes: [], profile: { id: 'k2', name: 'Rafi' }, progress: {} })
      await setDoc(doc(db, 'customCards/c1'), card())
    })
  })

  it('the maker adds, changes, reads and deletes their own cards', async () => {
    const db = as('teacher')
    await assertSucceeds(setDoc(doc(db, 'customCards/c2'), card({ word: 'বই', emoji: '📖' })))
    await assertSucceeds(updateDoc(doc(db, 'customCards/c2'), { word: 'খাতা' }))
    await assertSucceeds(cardsOf(db, 'teacher'))
    await assertSucceeds(deleteDoc(doc(db, 'customCards/c2')))
  })

  it('a card without meaning or picture is fine', async () => {
    const { meaning: _m, emoji: _e, ...plain } = card()
    void _m
    void _e
    await assertSucceeds(setDoc(doc(as('teacher'), 'customCards/c3'), plain))
  })

  it('nobody writes a card in another grown-up’s name or changes theirs', async () => {
    await assertFails(setDoc(doc(as('parent'), 'customCards/c4'), card()))
    await assertFails(updateDoc(doc(as('parent'), 'customCards/c1'), { word: 'x' }))
    await assertFails(updateDoc(doc(as('parent'), 'customCards/c1'), { ownerUid: 'parent' }))
    await assertFails(deleteDoc(doc(as('parent'), 'customCards/c1')))
  })

  it('checks the shape of a card', async () => {
    const db = as('teacher')
    await assertFails(setDoc(doc(db, 'customCards/x'), card({ word: '' })))
    await assertFails(setDoc(doc(db, 'customCards/x'), card({ word: 'a'.repeat(41) })))
    await assertFails(setDoc(doc(db, 'customCards/x'), card({ meaning: 'a'.repeat(81) })))
    await assertFails(setDoc(doc(db, 'customCards/x'), card({ emoji: 'a'.repeat(17) })))
    await assertFails(setDoc(doc(db, 'customCards/x'), card({ lang: 'fr' })))
    await assertFails(setDoc(doc(db, 'customCards/x'), card({ lessonId: 'not a lesson' })))
    await assertFails(setDoc(doc(db, 'customCards/x'), card({ createdAt: 'today' })))
    await assertFails(setDoc(doc(db, 'customCards/x'), card({ childName: 'Inaya' })))
  })

  it('a guest who joined a live quiz (anonymous) cannot use cards', async () => {
    await assertFails(setDoc(doc(anon('guest'), 'customCards/x'), card({ ownerUid: 'guest' })))
    await assertFails(cardsOf(anon('guest'), 'teacher'))
  })

  it('a parent whose child is in the class reads the teacher’s cards after linking', async () => {
    const db = as('parent')
    await assertFails(cardsOf(db, 'teacher')) // no link yet
    await assertSucceeds(setDoc(doc(db, 'cardLinks/teacher_parent'), { ownerUid: 'teacher', readerUid: 'parent', childId: 'k1' }))
    await assertSucceeds(cardsOf(db, 'teacher'))
    await assertSucceeds(getDoc(doc(db, 'customCards/c1')))
    // ...and the teacher reads the parent's cards the same way.
    await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), 'customCards/p1'), card({ ownerUid: 'parent' })))
    await assertSucceeds(setDoc(doc(as('teacher'), 'cardLinks/parent_teacher'), { ownerUid: 'parent', readerUid: 'teacher', childId: 'k1' }))
    await assertSucceeds(cardsOf(as('teacher'), 'parent'))
  })

  it('a link needs a child shared by both grown-ups', async () => {
    await assertFails(setDoc(doc(as('other'), 'cardLinks/teacher_other'), { ownerUid: 'teacher', readerUid: 'other', childId: 'k2' }))
    await assertFails(setDoc(doc(as('other'), 'cardLinks/teacher_other'), { ownerUid: 'teacher', readerUid: 'other', childId: 'k1' }))
    await assertFails(setDoc(doc(as('other'), 'cardLinks/teacher_parent'), { ownerUid: 'teacher', readerUid: 'parent', childId: 'k1' }))
    await assertFails(setDoc(doc(as('parent'), 'cardLinks/x'), { ownerUid: 'teacher', readerUid: 'parent', childId: 'k1' }))
    await assertFails(setDoc(doc(as('parent'), 'cardLinks/teacher_parent'), { ownerUid: 'teacher', readerUid: 'parent', childId: 'nobody' }))
    await assertFails(cardsOf(as('other'), 'teacher'))
    await assertFails(getDoc(doc(as('other'), 'customCards/c1')))
  })

  it('leaving the class stops reading, even with the old link', async () => {
    const db = as('parent')
    await assertSucceeds(setDoc(doc(db, 'cardLinks/teacher_parent'), { ownerUid: 'teacher', readerUid: 'parent', childId: 'k1' }))
    await assertSucceeds(cardsOf(db, 'teacher'))
    await env.withSecurityRulesDisabled((ctx) => updateDoc(doc(ctx.firestore(), 'children/k1'), { memberUids: ['parent'], classCodes: [] }))
    await assertFails(cardsOf(db, 'teacher'))
  })

  it('a reader cannot query without naming the maker', async () => {
    await assertSucceeds(setDoc(doc(as('parent'), 'cardLinks/teacher_parent'), { ownerUid: 'teacher', readerUid: 'parent', childId: 'k1' }))
    await assertFails(getDocs(collection(as('parent'), 'customCards')))
  })

  it('links are private to the reader', async () => {
    await assertSucceeds(setDoc(doc(as('parent'), 'cardLinks/teacher_parent'), { ownerUid: 'teacher', readerUid: 'parent', childId: 'k1' }))
    await assertSucceeds(getDoc(doc(as('parent'), 'cardLinks/teacher_parent')))
    await assertFails(getDoc(doc(as('teacher'), 'cardLinks/teacher_parent')))
    await assertFails(deleteDoc(doc(as('teacher'), 'cardLinks/teacher_parent')))
    await assertSucceeds(deleteDoc(doc(as('parent'), 'cardLinks/teacher_parent')))
  })
})
