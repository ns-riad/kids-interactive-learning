/**
 * Security rules for children's story book notes, run against the Firestore emulator:
 *   npm run test:rules
 * Skipped by plain `npm test` (no emulator there).
 */
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc } from 'firebase/firestore'
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

const host = process.env.FIRESTORE_EMULATOR_HOST
const d = host ? describe : describe.skip

let env: RulesTestEnvironment
const as = (uid: string) => env.authenticatedContext(uid).firestore()
const PATH = 'children/k1/storynotes/folk-boka-kumir'
const notes = (over: Record<string, unknown> = {}) => ({ bookId: 'folk-boka-kumir', at: 1700000000000, saved: serverTimestamp(), data: '{"pages":{}}', ...over })

d('story notes rules', { timeout: 20000 }, () => {
  beforeAll(async () => {
    const [h, p] = host!.split(':')
    env = await initializeTestEnvironment({ projectId: 'demo-khelaghor-storynotes', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: h, port: Number(p) } })
  })
  afterAll(() => env.cleanup())
  beforeEach(async () => {
    await env.clearFirestore()
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'children/k1'), { ownerUid: 'parent', memberUids: ['parent', 'teacher'], classCodes: [], profile: { id: 'k1', name: 'Inaya' }, progress: {} })
    })
  })

  it('the parent and a linked teacher can save and read notes', async () => {
    await assertSucceeds(setDoc(doc(as('parent'), PATH), notes()))
    await assertSucceeds(getDocs(collection(as('teacher'), 'children/k1/storynotes')))
    await assertSucceeds(setDoc(doc(as('teacher'), PATH), notes({ at: 1700000000001 })))
  })

  it('a stranger can neither read nor write', async () => {
    await assertSucceeds(setDoc(doc(as('parent'), PATH), notes()))
    await assertFails(getDoc(doc(as('stranger'), PATH)))
    await assertFails(getDocs(collection(as('stranger'), 'children/k1/storynotes')))
    await assertFails(setDoc(doc(as('stranger'), PATH), notes()))
    await assertFails(deleteDoc(doc(as('stranger'), PATH)))
  })

  it('a deletion marker is allowed, but not with data', async () => {
    const { data: _data, ...rest } = notes()
    void _data
    await assertSucceeds(setDoc(doc(as('parent'), PATH), { ...rest, gone: true }))
    await assertFails(setDoc(doc(as('parent'), PATH), notes({ gone: true })))
  })

  it('checks the shape of the document', async () => {
    const ref = doc(as('parent'), PATH)
    await assertFails(setDoc(ref, notes({ bookId: 'other-book' }))) // id must match the book
    await assertFails(setDoc(ref, notes({ saved: 5 }))) // must be the server's time
    await assertFails(setDoc(ref, notes({ extra: 1 })))
    await assertFails(setDoc(ref, notes({ data: 'x'.repeat(900001) })))
  })

  it('no notes for a child that does not exist', async () => {
    await assertFails(setDoc(doc(as('parent'), 'children/nobody/storynotes/folk-boka-kumir'), notes()))
  })
})
