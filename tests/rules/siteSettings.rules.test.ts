/**
 * Security rules for the site switches the owner sets in the admin portal (src/lib/site/features.ts), run against
 * the Firestore emulator:
 *   npm run test:rules
 */
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

const host = process.env.FIRESTORE_EMULATOR_HOST
const d = host ? describe : describe.skip

let env: RulesTestEnvironment
const grown = (uid: string) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'google.com' } }).firestore()
const nobody = () => env.unauthenticatedContext().firestore()

d('site switches rules', { timeout: 20000 }, () => {
  beforeAll(async () => {
    const [h, p] = host!.split(':')
    env = await initializeTestEnvironment({ projectId: 'demo-khelaghor-site', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: h, port: Number(p) } })
  })
  afterAll(() => env.cleanup())
  beforeEach(async () => {
    await env.clearFirestore()
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'admins/boss'), { note: 'site owner' })
    })
  })

  it('anyone reads the switches, even without signing in', async () => {
    await assertSucceeds(getDoc(doc(nobody(), 'site_settings/features')))
    await assertSucceeds(getDoc(doc(grown('mum'), 'site_settings/features')))
  })

  it('only an administrator sets a known switch to true or false', async () => {
    await assertSucceeds(setDoc(doc(grown('boss'), 'site_settings/features'), { science: true, updatedAt: serverTimestamp() }, { merge: true }))
    await assertSucceeds(setDoc(doc(grown('boss'), 'site_settings/features'), { science: false, updatedAt: serverTimestamp() }, { merge: true }))
    await assertFails(setDoc(doc(grown('mum'), 'site_settings/features'), { science: true }, { merge: true }))
    await assertFails(setDoc(doc(nobody(), 'site_settings/features'), { science: true }))
  })

  it('refuses unknown switches, other values and other documents, and nobody deletes', async () => {
    await assertFails(setDoc(doc(grown('boss'), 'site_settings/features'), { science: 'yes' }))
    await assertFails(setDoc(doc(grown('boss'), 'site_settings/features'), { science: true, chess: true }))
    await assertFails(setDoc(doc(grown('boss'), 'site_settings/other'), { science: true }))
    await assertSucceeds(setDoc(doc(grown('boss'), 'site_settings/features'), { science: true }))
    await assertFails(deleteDoc(doc(grown('boss'), 'site_settings/features')))
  })

  it('stores story PIN hashes on features and keeps plaintext story_pins admin-only', async () => {
    await assertSucceeds(
      setDoc(
        doc(grown('boss'), 'site_settings/features'),
        { storyPinHashes: ['abc123'], hidden: { 'stories.c5': true }, updatedAt: serverTimestamp() },
        { merge: true },
      ),
    )
    await assertFails(setDoc(doc(grown('boss'), 'site_settings/features'), { storyPinHashes: 'abc123' }))
    await assertSucceeds(
      setDoc(doc(grown('boss'), 'site_settings/story_pins'), {
        pins: [{ id: 'p1', pin: '1234', label: 'Family', hash: 'abc123', active: true, createdAt: 1 }],
        updatedAt: serverTimestamp(),
      }),
    )
    await assertSucceeds(getDoc(doc(grown('boss'), 'site_settings/story_pins')))
    await assertFails(getDoc(doc(grown('mum'), 'site_settings/story_pins')))
    await assertFails(getDoc(doc(nobody(), 'site_settings/story_pins')))
    await assertFails(setDoc(doc(grown('mum'), 'site_settings/story_pins'), { pins: [] }))
  })
})
