/**
 * The one bridge between the live quiz and the site's learner profiles (Phase 7). A grown-up may allow a learner's
 * live games to be saved to their progress (`Profile.saveLive`); the player then chooses, each time they join on
 * that device, whether this game counts. The link stays on the device: the game only ever sees the nickname, and
 * the result reaches grown-ups and teachers through the learner's own synced progress.
 *
 * A standalone live quiz site would replace this file with one that finds no learner.
 */
import { useEffect, useRef } from 'react'
import { useProgress, useStore } from '../lib/progress/ProgressContext'
import type { LiveResult, Profile } from '../lib/progress/ProgressStore'
import { addGame, emptyCollection, type Collection } from './engine/collection'
import { maxPoints } from './engine/score'
import { SCORED } from './engine/types'
import type { Board, BoardEntry, GameDoc } from './firebase/api'

const LINK_KEY = 'khelaghor.play.learner'
const LINK_MAX = 30

type Links = Record<string, { kid: string; at: number }>

function readLinks(): Links {
  try {
    const raw = JSON.parse(localStorage.getItem(LINK_KEY) ?? '{}') as unknown
    return raw && typeof raw === 'object' ? (raw as Links) : {}
  } catch {
    return {}
  }
}

/** Remember (or forget, with null) which learner this device's player in a game counts for. */
export function linkGame(gameId: string, kidId: string | null) {
  const links = readLinks()
  delete links[gameId]
  if (kidId) links[gameId] = { kid: kidId, at: Date.now() }
  // Newest first; on a tie the one written later. Stored oldest first, so the order added in is kept.
  const kept = Object.entries(links)
    .reverse()
    .sort((a, b) => b[1].at - a[1].at)
    .slice(0, LINK_MAX)
  try {
    localStorage.setItem(LINK_KEY, JSON.stringify(Object.fromEntries(kept.reverse())))
  } catch {
    /* storage blocked: the game is simply not saved */
  }
}

export const linkedKid = (gameId: string): string | null => readLinks()[gameId]?.kid ?? null

/** The learner chosen on this device, when a grown-up allows saving their live games. */
export function useLinkableLearner(): Profile | null {
  const data = useProgress()
  const p = data.profiles.find((x) => x.id === data.activeId)
  return p?.saveLive ? p : null
}

/** Questions that carry marks: the base of the percent right. */
export const markedCount = (game: GameDoc) => game.questions.filter((q) => SCORED[q.type] && maxPoints(q) > 0).length

export function liveResultOf(game: GameDoc, mine: BoardEntry, board: Board, at = Date.now()): LiveResult {
  return {
    id: game.id,
    at,
    title: game.title.slice(0, 80),
    mode: game.mode === 'homework' ? 'homework' : 'live',
    score: mine.score,
    rank: mine.rank,
    players: board.players,
    marked: markedCount(game),
    right: mine.right ?? 0,
    answered: mine.done ?? 0,
    badges: (mine.badges ?? []).map((b) => ({ id: b.id, tier: b.tier, n: b.n })),
  }
}

/** A learner's collection, rebuilt from the games saved to their progress. */
export function learnerCollection(live: LiveResult[] | undefined): Collection {
  let c = emptyCollection()
  for (const g of live ?? [])
    c = addGame(c, {
      gameId: g.id,
      at: g.at,
      title: g.title,
      score: g.score,
      rank: g.rank,
      players: g.players,
      right: g.right,
      answered: g.answered,
      badges: g.badges as Collection['recent'][number]['badges'],
    })
  return c
}

/**
 * Saves the final result to the linked learner once the board is final. `onSaved` gets the learner's collection
 * before and after, for the mission news.
 */
export function useSaveToLearner(game: GameDoc | null | undefined, mine: BoardEntry | undefined, board: Board | null, onSaved?: (before: Collection, after: Collection) => void) {
  const store = useStore()
  const done = useRef(false)
  const ready = !!game && game.state.phase === 'ended' && !!board?.final && !!mine
  useEffect(() => {
    if (!ready || done.current || !game || !mine || !board) return
    done.current = true
    const kid = linkedKid(game.id)
    const k = kid ? store.get().kids[kid] : undefined
    if (!kid || !k) return
    const r = liveResultOf(game, mine, board)
    const before = learnerCollection(k.live)
    if (store.addLiveResult(kid, r)) onSaved?.(before, learnerCollection([...(k.live ?? []), r]))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])
}
