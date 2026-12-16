/**
 * Security rules for children's drawings, run against the Firestore emulator:
 *   npm run test:rules
 * Skipped by plain `npm test` (no emulator there).
 */
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { Bytes, collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc } from 'firebase/firestore'
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

const host = process.env.FIRESTORE_EMULATOR_HOST
const d = host ? describe : describe.skip

let env: RulesTestEnvironment
const as = (uid: string) => env.authenticatedContext(uid).firestore()
const png = Bytes.fromUint8Array(new Uint8Array([137, 80, 78, 71, 1, 2, 3]))
const drawing = (over: Record<string, unknown> = {}) => ({ bookId: 'c1-bangla', page: 9, at: 1700000000000, saved: serverTimestamp(), png, ...over })

d('drawing rules', { timeout: 20000 }, () => {
  beforeAll(async () => {
    const [h, p] = host!.split(':')
    env = await initializeTestEnvironment({ projectId: 'demo-khelaghor-drawings', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: h, port: Number(p) } })
  })
  afterAll(() => env.cleanup())
  beforeEach(async () => {
    await env.clearFirestore()
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'children/k1'), { ownerUid: 'parent', memberUids: ['parent', 'teacher'], classCodes: [], profile: { id: 'k1', name: 'Inaya' }, progress: {} })
    })
  })

  it('the parent and a linked teacher can save and read drawings', async () => {
    await assertSucceeds(setDoc(doc(as('parent'), 'children/k1/drawings/c1-bangla_9'), drawing()))
    await assertSucceeds(getDocs(collection(as('teacher'), 'children/k1/drawings')))
    await assertSucceeds(setDoc(doc(as('teacher'), 'children/k1/drawings/c1-bangla_9'), drawing({ at: 1700000000001 })))
  })

  it('a stranger can neither read nor write', async () => {
    await assertSucceeds(setDoc(doc(as('parent'), 'children/k1/drawings/c1-bangla_9'), drawing()))
    await assertFails(getDoc(doc(as('stranger'), 'children/k1/drawings/c1-bangla_9')))
    await assertFails(getDocs(collection(as('stranger'), 'children/k1/drawings')))
    await assertFails(setDoc(doc(as('stranger'), 'children/k1/drawings/c1-bangla_9'), drawing()))
    await assertFails(deleteDoc(doc(as('stranger'), 'children/k1/drawings/c1-bangla_9')))
  })

  it('a deletion marker is allowed, but not with a picture', async () => {
    const { png: _png, ...rest } = drawing()
    void _png
    await assertSucceeds(setDoc(doc(as('parent'), 'children/k1/drawings/c1-bangla_9'), { ...rest, gone: true }))
    await assertFails(setDoc(doc(as('parent'), 'children/k1/drawings/c1-bangla_9'), drawing({ gone: true })))
  })

  it('checks the shape of the document', async () => {
    const ref = doc(as('parent'), 'children/k1/drawings/c1-bangla_9')
    await assertFails(setDoc(ref, drawing({ page: 10 }))) // id must match book and page
    await assertFails(setDoc(ref, drawing({ saved: 5 }))) // must be the server's time
    await assertFails(setDoc(ref, drawing({ extra: 1 })))
    await assertFails(setDoc(ref, drawing({ png: Bytes.fromUint8Array(new Uint8Array(900001)) })))
  })

  it('no drawings for a child that does not exist', async () => {
    await assertFails(setDoc(doc(as('parent'), 'children/nobody/drawings/c1-bangla_9'), drawing()))
  })
})
