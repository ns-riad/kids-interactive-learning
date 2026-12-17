/**
 * Saves activity sessions (activity.ts) to Firestore as analytics_sessions/{sessionId}, with the
 * live quiz's anonymous sign-in as the install id. Loaded only when there is something to send.
 * A session is written whole each time (it is small), so sending twice is harmless.
 */
import { doc, setDoc, Timestamp, writeBatch } from 'firebase/firestore'
import { guestUid, playApp } from '../../play/firebase/playApp'
import type { Session } from './activity'
import type { DeviceInfo } from './registry'

const DAY = 86_400_000

export async function sendSessions(sessions: Session[], device: DeviceInfo, keepDays: number) {
  if (!sessions.length) return
  const uid = await guestUid()
  const { db } = playApp()
  const toDoc = (s: Session) => {
    const { id: _id, ...rest } = s
    void _id
    return { ...rest, v: 1, installId: uid, ...device, expireAt: Timestamp.fromMillis(s.startedAt + keepDays * DAY) }
  }
  if (sessions.length === 1) {
    await setDoc(doc(db, 'analytics_sessions', sessions[0].id), toDoc(sessions[0]))
    return
  }
  // Several sessions from earlier visits: one batch (each document still counts as one write).
  const batch = writeBatch(db)
  for (const s of sessions) batch.set(doc(db, 'analytics_sessions', s.id), toDoc(s))
  await batch.commit()
}
