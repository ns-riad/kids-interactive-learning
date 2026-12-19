/** Class goal (cooperative mode): one bar for the whole class, with the target marked on it. */
import { motion, useReducedMotion } from 'framer-motion'
import { PartyPopper, Target, TrendingUp, Users } from 'lucide-react'
import { useT } from '../../i18n/useT'
import { goalProgress } from '../engine/goal'
import { maxScore } from '../engine/score'
import type { PublicQuestion } from '../engine/types'

type BoardLike = { q: number; all: Record<string, { score: number }> }

export function ClassGoal({ board, questions, streak, target, ended, big }: { board: BoardLike; questions: PublicQuestion[]; streak: boolean; target: number; ended: boolean; big?: boolean }) {
  const { L, N } = useT()
  const reduce = useReducedMotion()
  const upTo = ended ? questions.length : Math.min(questions.length, board.q + 1)
  const g = goalProgress(
    Object.values(board.all).map((e) => e.score),
    maxScore(questions.slice(0, upTo), streak),
    target,
    ended,
  )
  const color = g.state === 'reached' || g.state === 'onTrack' ? 'var(--color-leaf)' : g.state === 'close' ? 'var(--color-sun)' : 'var(--color-tiger)'
  const message =
    g.state === 'reached'
      ? L('লক্ষ্য পূরণ! সবাইকে অভিনন্দন', 'Goal reached! Well done, everyone')
      : g.state === 'onTrack'
        ? L('ঠিক পথে আছি, এভাবেই চলুক', 'On track, keep it up')
        : ended
          ? L(`এবার হয়নি: ক্লাস পেয়েছে ${N(g.percent)}%`, `Not this time: the class reached ${g.percent}%`)
          : g.state === 'close'
            ? L('প্রায় পৌঁছে গেছি, প্রতিটি উত্তর কাজে লাগবে', 'Nearly there, every answer counts')
            : L(`আরও ${N(g.target - g.percent)}% দরকার, সবাই মিলে চেষ্টা করি`, `${g.target - g.percent}% more to go, together`)
  const Icon = g.state === 'reached' ? PartyPopper : TrendingUp
  return (
    <div className={`w-full rounded-3xl bg-white text-left shadow-sm ${big ? 'p-6' : 'p-4'}`} data-class-goal={g.percent} data-goal-state={g.state}>
      <div className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-1 ${big ? 'text-3xl' : 'text-xl'}`}>
        <span className="flex items-center gap-2 font-extrabold">
          <Target className="shrink-0 text-grape-deep" size={big ? 36 : 24} />
          {L(`ক্লাসের লক্ষ্য: সবাই মিলে ${N(g.target)}%`, `Class goal: ${g.target}% together`)}
        </span>
        <span className={`flex items-center gap-1 text-ink/70 ${big ? 'text-xl' : 'text-base'}`}>
          <Users size={big ? 22 : 16} /> {N(g.players)}
        </span>
      </div>
      <div
        className={`relative mt-3 rounded-full bg-cream ${big ? 'h-10' : 'h-7'}`}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={g.percent}
        aria-label={L('ক্লাসের অগ্রগতি', 'Class progress')}
      >
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ background: color }}
          initial={{ width: reduce ? `${g.percent}%` : '0%' }}
          animate={{ width: `${g.percent}%` }}
          transition={{ duration: reduce ? 0 : 1, ease: 'easeOut' }}
        />
        <span aria-hidden className="absolute -inset-y-1.5 w-1 -translate-x-1/2 rounded-full bg-ink" style={{ left: `${g.target}%` }} />
        <span className={`absolute inset-y-0 right-3 flex items-center font-extrabold ${big ? 'text-2xl' : 'text-lg'}`}>{N(g.percent)}%</span>
      </div>
      <p className={`mt-3 flex items-center gap-2 font-bold ${big ? 'text-2xl' : 'text-lg'}`}>
        <Icon className="shrink-0" size={big ? 28 : 20} style={{ color }} /> {message}
      </p>
    </div>
  )
}
