/**
 * Reads the leaderboards the daily job writes (scripts/analytics/boards.mjs). Loaded only when the
 * Leaderboards page opens, with the live quiz's anonymous sign-in (no account needed). A view costs two
 * reads: the board for the period and place, and the learner's own scores.
 */
import { doc, getDoc } from 'firebase/firestore'
import { guestUid, playApp } from '../../play/firebase/playApp'

import type { BoardDoc, Mine } from './boardMath'

const cache = new Map<string, Promise<unknown>>()
function read<T>(path: string): Promise<T | null> {
  if (!cache.has(path))
    cache.set(
      path,
      (async () => {
        await guestUid()
        const s = await getDoc(doc(playApp().db, path))
        return s.exists() ? (s.data() as T) : null
      })().catch((e) => {
        cache.delete(path)
        throw e
      }),
    )
  return cache.get(path) as Promise<T | null>
}

export const loadBoard = (period: string, scope: string) => read<BoardDoc>(`leaderboards/${period}_${scope}`)
export const loadMine = (childId: string) => read<Mine>(`students/${childId}`)
