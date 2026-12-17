/**
 * Sends the student registry queue (registry.ts) to Firestore. Loaded only when there is something
 * to send. Uses the live quiz's anonymous sign-in (src/play/firebase/playApp.ts): one anonymous id
 * per browser, the "install id", so no grown-up account is needed and a grown-up's sign-in is never
 * touched.
 *
 *   students/{childId}                   registry entry (rules in firestore.rules)
 *   analytics_backfill/{childId}_{uid}   one-time summary of progress saved before the registry
 */
import { arrayUnion, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { guestUid, playApp } from '../../play/firebase/playApp'
import type { DeviceInfo, HistoryEvent, Op } from './registry'
import { studentCode } from './studentCode'

const MAX_HISTORY = 200

export async function sendOps(ops: Op[], device: DeviceInfo) {
  const uid = await guestUid()
  const { db } = playApp()
  // One write per learner, with all of their queued events.
  const byChild = new Map<string, Op[]>()
  for (const op of ops) byChild.set(op.childId, [...(byChild.get(op.childId) ?? []), op])

  for (const [childId, list] of byChild) {
    const last = list[list.length - 1]
    const events: (HistoryEvent & { by: string; device: string })[] = list.flatMap((o) => o.events.map((e) => ({ ...e, by: uid, device: device.device })))
    const ref = doc(db, 'students', childId)
    const snap = await getDoc(ref)
    const isDeleted = events.some((e) => e.type === 'deleted')
    // A deleted learner keeps the nickname and history for the site statistics, but not the photo.
    const fields = { code: studentCode(childId), ...last.fields, ...(isDeleted ? { photo: null } : {}) }

    if (!snap.exists()) {
      // A learner deleted before it ever reached the registry is still recorded, marked deleted.
      await setDoc(ref, {
        ...fields,
        createdAt: list.find((o) => o.createdAt)?.createdAt ?? Date.now(),
        createdBy: { installId: uid, ...device },
        devices: [uid],
        history: events.slice(-MAX_HISTORY),
        deleted: isDeleted,
        updatedAt: serverTimestamp(),
      })
    } else {
      const room = Math.max(0, MAX_HISTORY - ((snap.data().history as unknown[] | undefined)?.length ?? 0))
      // A full history keeps only the most telling events.
      const keep = room >= events.length ? events : events.filter((e) => e.type !== 'edited' && e.type !== 'seenOnDevice').slice(-room)
      await updateDoc(ref, {
        ...fields,
        devices: arrayUnion(uid),
        ...(keep.length ? { history: arrayUnion(...keep) } : {}),
        ...(isDeleted ? { deleted: true } : {}),
        updatedAt: serverTimestamp(),
      })
    }

    const backfill = list.find((o) => o.backfill)?.backfill
    if (backfill) {
      const bref = doc(db, 'analytics_backfill', `${childId}_${uid}`)
      if (!(await getDoc(bref)).exists()) await setDoc(bref, { childId, installId: uid, at: serverTimestamp(), appVersion: device.appVersion, progress: backfill })
    }
  }
}
