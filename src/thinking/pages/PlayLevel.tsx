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
import { speak } from '../../lib/speech'
import { LevelFinish, StarRow } from '../components/LevelFinish'
import { ChessGame } from '../games/ChessGame'
import { TangramGame } from '../games/TangramGame'
import { MentalGame } from '../games/MentalGame'
import { SUDOKU_LEVELS } from '../games/sudoku'
import { SudokuGame } from '../games/SudokuGame'
import { SYMMETRY_LEVELS } from '../games/symmetry'
import { SymmetryGame } from '../games/SymmetryGame'
import type { GameProps } from '../games/types'
import '../fit.css'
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

function instructions(game: GameId, level: number, L: (bn: string, en: string) => string) {
  if (game === 'tangram') return L('টুকরো দিয়ে ছায়াটি পূরণ করো।', 'Fill the shadow with the pieces.')
  if (game === 'chess') return L('ঘুঁটি বেছে একটি ঘরে ছোঁও।', 'Choose a piece, then tap a square.')
  if (game === 'sudoku') {
    const s = SUDOKU_LEVELS[level]
    return s.shapes
      ? L('প্রতিটি সারি, কলাম আর মোটা দাগের ঘরে প্রতিটি আকার একবার করে বসাও। একটা ঘর ছুঁয়ে আকার বেছে নাও।', 'Every row, column and thick box has each shape once. Tap a square, then a shape.')
      : L(
          `প্রতিটি সারি, কলাম আর মোটা দাগের ঘরে ১ থেকে ${s.n === 4 ? '৪' : s.n === 6 ? '৬' : '৯'} প্রতিটি সংখ্যা একবার করে বসাও।`,
          `Every row, column and thick box has each number from 1 to ${s.n} once.`,
        )
  }
  if (game === 'symmetry') {
    const a = SYMMETRY_LEVELS[level].axis
    return a === 'vertical'
      ? L('আয়নার রেখার ডান পাশটা বাম পাশের মতো উল্টো করে রং করো।', 'Paint the right side so it mirrors the left side.')
      : a === 'horizontal'
        ? L('নিচের অংশটা উপরের অংশের আয়নার ছবির মতো রং করো।', 'Paint the bottom half as the mirror image of the top half.')
        : L('দুটো আয়না! বাকি তিন কোনা উপরের বাম কোনার মতো আয়নায় রং করো।', 'Two mirrors! Paint the other three corners as mirror images of the top-left one.')
  }
  return L('ঘড়ি শেষ হওয়ার আগে ১০টি অঙ্কের উত্তর দাও। ৬টি ঠিক হলে পরের ধাপ খুলবে।', 'Answer 10 sums before time runs out. Get 6 right to open the next level.')
}
