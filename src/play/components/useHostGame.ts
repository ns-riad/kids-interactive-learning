/** Live data for the host console and the big screen: the game, players, answers, key and server clock. */
import { useEffect, useRef, useState } from 'react'
import type { Answer, KeyEntry, Player } from '../engine/types'
import { getKeys, hostWatchBoard, hostWatchGame, measureHostOffset, watchAnswers, watchPlayers, type Board, type GameDoc } from '../firebase/api'

export function useHostGame(id: string) {
  const [game, setGame] = useState<GameDoc | null | undefined>(undefined)
  const [players, setPlayers] = useState<Player[]>([])
  const [answers, setAnswers] = useState<Answer[]>([])
  const [board, setBoard] = useState<Board | null>(null)
  const [keys, setKeys] = useState<KeyEntry[] | null>(null)
  const [error, setError] = useState('')
  const offset = useRef(0)

  useEffect(() => {
    const offs = [
      hostWatchGame(id, setGame, (e) => setError(e.message)),
      watchPlayers(id, setPlayers),
      watchAnswers(id, setAnswers),
      hostWatchBoard(id, setBoard),
    ]
    getKeys(id).then(setKeys, (e) => setError(String(e?.message ?? e)))
    measureHostOffset(id).then(
      (o) => (offset.current = o),
      () => {},
    )
    return () => offs.forEach((f) => f())
  }, [id])

  const serverNow = () => Date.now() + offset.current
  const active = players.filter((p) => p.approved && !p.removed)
  const q = game?.state.q ?? 0
  const answeredNow = answers.filter((a) => a.q === q && active.some((p) => p.uid === a.uid)).length
  return { game, players, active, answers, board, keys, error, serverNow, answeredNow }
}
