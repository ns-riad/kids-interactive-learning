import { motion } from 'framer-motion'
import { Volume2 } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useCelebrate } from '../../components/Celebrate'
import { Page } from '../../components/Page'
import { useT } from '../../i18n/useT'
import { useProgress, useStore } from '../../lib/progress/ProgressContext'
import { activeKid } from '../../lib/progress/ProgressStore'
import { activity } from '../../lib/analytics/activity'
import { rating } from '../../lib/rating/live'
import { speak, stopSpeaking } from '../../lib/speech'
import { useAutoVoice } from '../../lib/autoVoice'
import { LevelFinish, StarRow } from '../components/LevelFinish'
import { ChessGame } from '../games/ChessGame'
import { TangramGame } from '../games/TangramGame'
import { MentalGame } from '../games/MentalGame'
import { SudokuGame } from '../games/SudokuGame'
import { SymmetryGame } from '../games/SymmetryGame'
import type { GameProps } from '../games/types'
import '../fit.css'
import { instructions } from '../instructions'
import { gameById, isOpen, levelStars, stageOf, starKey, type GameId } from '../ladder'

const BOARDS: Record<GameId, (p: GameProps) => ReactNode> = {
  symmetry: SymmetryGame,
  sudoku: SudokuGame,
  mental: MentalGame,
  chess: ChessGame,
  tangram: TangramGame,
}

export function PlayLevel() {
  const params = useParams()
  const g = gameById(params.game)
  const level = Number(params.level)
  const data = useProgress()
  const kid = activeKid(data)
  const store = useStore()
  const celebrate = useCelebrate()
  const nav = useNavigate()
  const { L, N, pick, lang } = useT()
  const [round, setRound] = useState(0)
  const [result, setResult] = useState<null | { stars: number; best: number; detail: string }>(null)
  const gameId = g?.id
  useEffect(() => {
    if (gameId && Number.isInteger(level)) activity.levelStarted(gameId, level)
  }, [gameId, level, round])
  // The level's hint is read out when the level opens (always for Pre-School and Class 1, else the parental switch).
  const autoHint = useAutoVoice('hints', data.profiles.find((p) => p.id === data.activeId)?.classNo)
  useEffect(() => {
    if (!autoHint || !gameId || !Number.isInteger(level) || level < 0 || level >= (g?.levels ?? 0)) return
    const bn = lang === 'bn'
    void speak(instructions(gameId, level, (b, e) => (bn ? b : e)), lang)
    return () => stopSpeaking()
  }, [gameId, level, lang, g?.levels, autoHint])

  if (!g || !Number.isInteger(level) || level < 0 || level >= g.levels) return <Navigate to="/explore" replace />
  if (!isOpen(kid, g, level, data.profiles.find((p) => p.id === data.activeId)?.classNo ?? 0, data.settings.openAllGameLevels)) return <Navigate to={`/explore/${g.id}`} replace />

  const stage = stageOf(g, level)
  const best = levelStars(kid, g.id, level)
  const hint = instructions(g.id, level, L)
  const Board = BOARDS[g.id]

  const finish = (stars: number, detail: string) => {
    activity.levelFinished(g.id, level, stars)
    rating.level(g.id, level, stars)
    const before = levelStars(activeKid(store.get()), g.id, level)
    if (stars > before) {
      // The first new star celebrates (sound, confetti, sticker check); the rest are added quietly.
      celebrate(starKey(g.id, level))
      if (stars - before > 1) store.addStar(starKey(g.id, level), stars - before - 1)
    }
    setResult({ stars, best: before, detail })
  }

  const go = (lv: number) => {
    setResult(null)
    // The same level: a new puzzle here. Another level: the route makes a fresh page.
    if (lv === level) setRound((r) => r + 1)
    else nav(`/explore/${g.id}/${lv}`)
  }

  return (
    <Page title={pick(g.title)} backTo={`/explore/${g.id}`} className="sm:pb-10">
      <div className="play-fit">
        <div className="mt-1 flex flex-wrap items-center gap-2 sm:mt-2">
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="rounded-full px-4 py-1 text-lg font-extrabold text-white shadow sm:py-1.5 sm:text-xl"
            style={{ background: stage.color }}
          >
            {L(`ধাপ ${N(level + 1)}`, `Level ${level + 1}`)}
          </motion.span>
          <span className="rounded-full bg-white px-3 py-1 font-bold shadow sm:py-1.5">{pick(stage.title)}</span>
          {best > 0 && (
            <span className="flex items-center gap-1 rounded-full bg-white px-3 py-1 shadow sm:py-1.5">
              {L('সেরা', 'Best')} <StarRow stars={best} size={18} />
            </span>
          )}
        </div>
        <p className="play-hint mt-2 flex items-center gap-2 text-base leading-snug sm:mt-3 sm:text-xl">
          <button
            onClick={() => void speak(hint, lang)}
            className="lift flex size-9 shrink-0 items-center justify-center rounded-full bg-sky text-white shadow sm:size-10"
            aria-label={L('শোনো', 'Listen')}
          >
            <Volume2 size={20} />
          </button>
          {hint}
        </p>

        <div className="play-board sm:mt-4">
          <Board key={`${g.id}-${level}-${round}`} level={level} kidId={data.activeId ?? 'guest'} onFinish={finish} />
        </div>
      </div>

      {result && (
        <LevelFinish
          stars={result.stars}
          best={result.best}
          detail={result.detail}
          hasNext={level + 1 < g.levels}
          onNext={() => go(level + 1)}
          onAgain={() => go(level)}
          onLadder={() => nav(`/explore/${g.id}`)}
        />
      )}
    </Page>
  )
}
