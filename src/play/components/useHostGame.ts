/** Live data for the host console and the big screen: the game, players, answers, key and server clock. */
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Answer, KeyEntry, Player } from '../engine/types'
import {
  getKeys,
  hostWatchBoard,
  hostWatchGame,
  loadAnswers,
  measureHostOffset,
  watchAnswers,
  watchAnswersOf,
  watchMarks,
  watchPlayers,
  withMarks,
  type Board,
  type GameDoc,
  type Marks,
} from '../firebase/api'

export function useHostGame(id: string) {
  const [game, setGame] = useState<GameDoc | null | undefined>(undefined)
  const [players, setPlayers] = useState<Player[]>([])
  const [answers, setAnswers] = useState<Answer[]>([])
  const [board, setBoard] = useState<Board | null>(null)
  const [baseKeys, setKeys] = useState<KeyEntry[] | null>(null)
  // The teacher's marks for long answers, followed live so marking during a game counts at once.
  const [marks, setMarks] = useState<Marks>({})
  const [error, setError] = useState('')
  const offset = useRef(0)

  useEffect(() => {
    const offs = [hostWatchGame(id, setGame, (e) => setError(e.message)), watchPlayers(id, setPlayers), hostWatchBoard(id, setBoard), watchMarks(id, setMarks)]
    getKeys(id).then(setKeys, (e) => setError(String(e?.message ?? e)))
    measureHostOffset(id).then(
      (o) => (offset.current = o),
      () => {},
    )
    return () => offs.forEach((f) => f())
  }, [id])

  // Answers. Homework: every answer, live. A live game: earlier questions read once, then only the open question's
  // answers live (answers can only be sent to the open question, so the earlier ones no longer change).
  const mode = game?.mode
  const openQ = game?.state.q
  const byQ = useRef(new Map<number, Answer[]>())
  useEffect(() => {
    if (mode !== 'homework') return
    return watchAnswers(id, setAnswers)
  }, [id, mode])
  const live = mode === 'live'
  const publish = () => setAnswers([...byQ.current.entries()].sort((a, b) => a[0] - b[0]).flatMap(([, list]) => list))
  useEffect(() => {
    if (!live) return
    let alive = true
    loadAnswers(id).then(
      (all) => {
        if (!alive) return
        // The open question's own listener may already have filled its list: keep that one.
        const listened = new Set(byQ.current.keys())
        for (const a of all) if (!listened.has(a.q)) byQ.current.set(a.q, [...(byQ.current.get(a.q) ?? []), a])
        publish()
      },
      (e) => alive && setError(String(e?.message ?? e)),
    )
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, live])
  useEffect(() => {
    if (!live || openQ === undefined) return
    return watchAnswersOf(id, openQ, (list) => {
      byQ.current.set(openQ, list)
      publish()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, live, openQ])

  const keys = useMemo(() => (baseKeys ? withMarks(baseKeys, marks) : null), [baseKeys, marks])
  const serverNow = () => Date.now() + offset.current
  const active = players.filter((p) => p.approved && !p.removed)
  const q = game?.state.q ?? 0
  const answeredNow = answers.filter((a) => a.q === q && active.some((p) => p.uid === a.uid)).length
  return { game, players, active, answers, board, keys, error, serverNow, answeredNow }
}
