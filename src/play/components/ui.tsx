/** Shared pieces of the live quiz screens, in the site's own colours and shapes. */
import { PlayerAvatar } from './Rewards'
import { importOrReload } from '../../lib/newVersion'
import confetti from 'canvas-confetti'
import { motion, useReducedMotion } from 'framer-motion'
import { Cloud, Crown, Flower2, Leaf, Medal, Moon, Star, Sun, Trophy, type LucideIcon } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { PicView } from '../../components/PicView'
import type { Choice } from '../../content/curriculum/types'
import { toBnDigits } from '../../content/numbers'
import { picBook } from '../engine/fromAcademy'
import type { PublicQuestion } from '../engine/types'
import { TEAMS } from '../engine/teams'
import { MathText } from './MathText'

export const card = 'rounded-[2rem] bg-white p-5 shadow'
export const btn = 'lift inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-lg font-bold shadow disabled:opacity-50 disabled:pointer-events-none'
export const btnMain = `${btn} bg-tiger-deep text-white`
export const btnSoft = `${btn} bg-white text-ink`
export const input = 'w-full rounded-2xl border-2 border-ink/15 bg-white px-3 py-2 text-lg focus:border-sky focus:outline-none'

/**
 * Each answer has a colour AND a shape and letter, so it can be told apart without colour
 * (colour-blind players, black-and-white projectors).
 */
export const OPTION_STYLES: { bg: string; ring: string; icon: LucideIcon; letter: string }[] = [
  { bg: 'bg-tiger-deep', ring: 'ring-tiger', icon: Sun, letter: 'A' },
  { bg: 'bg-sky-deep', ring: 'ring-sky', icon: Cloud, letter: 'B' },
  { bg: 'bg-leaf-deep', ring: 'ring-leaf', icon: Leaf, letter: 'C' },
  { bg: 'bg-grape-deep', ring: 'ring-grape', icon: Moon, letter: 'D' },
  { bg: 'bg-berry-deep', ring: 'ring-berry', icon: Flower2, letter: 'E' },
  { bg: 'bg-ink', ring: 'ring-ink', icon: Star, letter: 'F' },
]

export function OptionContent({ o, q, big }: { o: Choice; q: PublicQuestion; big?: boolean }) {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-3">
      {o.pic && <PicView pic={o.pic} book={picBook(q)} className={big ? 'h-24 w-28' : 'h-16 w-20'} emojiClass={big ? 'text-6xl' : 'text-5xl'} />}
      {o.text && (
        <span className={`min-w-0 break-words ${big ? 'text-3xl' : 'text-2xl'} font-bold`}>
          <MathText text={o.text} />
        </span>
      )}
    </span>
  )
}

export function OptionBadge({ i, size = 26 }: { i: number; size?: number }) {
  const s = OPTION_STYLES[i % OPTION_STYLES.length]
  const Icon = s.icon
  return (
    <span className="flex shrink-0 items-center gap-1 rounded-full bg-white/25 px-2 py-1 text-lg font-extrabold" aria-hidden>
      <Icon size={size} strokeWidth={2.6} />
      {s.letter}
    </span>
  )
}

/** The question's picture or word, if it has one. */
export function ShowBox({ q, big }: { q: PublicQuestion; big?: boolean }) {
  // A pin question shows its picture as the board itself.
  if (!q.show || q.type === 'pin') return null
  return (
    <div className="flex flex-col items-center gap-1">
      {q.show.pic && <PicView pic={q.show.pic} book={picBook(q)} className={big ? 'h-56 w-72' : 'h-36 w-48'} emojiClass={big ? 'text-9xl' : 'text-8xl'} />}
      {q.show.text && <span className={`${big ? 'text-7xl' : 'text-5xl'} font-extrabold`}>{q.show.text}</span>}
    </div>
  )
}

/** Round countdown. `total` null = no limit. */
export function TimerRing({ left, total, size = 88 }: { left: number | null; total: number | null; size?: number }) {
  const r = size / 2 - 6
  const c = 2 * Math.PI * r
  const share = left === null || !total ? 1 : Math.max(0, Math.min(1, left / total))
  const secs = left === null ? null : Math.ceil(left / 1000)
  const low = secs !== null && secs <= 5
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="timer" aria-live="off" aria-label={secs === null ? 'No time limit' : `${secs} seconds left`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="white" stroke="rgba(43,26,16,0.1)" strokeWidth={8} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={low ? 'var(--color-berry)' : 'var(--color-sky)'}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - share)}
          style={{ transition: 'stroke-dashoffset 0.25s linear' }}
        />
      </svg>
      <span className={`absolute inset-0 flex items-center justify-center text-3xl font-extrabold ${low ? 'text-berry-deep' : ''}`}>{secs === null ? '∞' : secs}</span>
    </div>
  )
}

/** A real, scannable QR code of the join link. */
export function QrCode({ text, size = 220 }: { text: string; size?: number }) {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    let live = true
    void importOrReload(() => import('qrcode')).then((QR) =>
      QR.toString(text, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#2b1a10', light: '#ffffff' } }).then((s) => live && setSvg(s)),
    )
    return () => {
      live = false
    }
  }, [text])
  return (
    <div
      className="rounded-2xl bg-white p-2 shadow [&>svg]:h-full [&>svg]:w-full"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`QR code: ${text}`}
      data-qr={text}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

/** Bars showing how many chose each answer; right answers get a tick once revealed. */
export function DistributionChart({ q, counts, correct, big }: { q: PublicQuestion; counts: number[]; correct?: number[]; big?: boolean }) {
  const labels = q.type === 'truefalse' ? ['True', 'False'] : q.options.map((o, i) => o.text || `#${i + 1}`)
  const max = Math.max(1, ...counts)
  return (
    <div className="flex items-start justify-center gap-2 sm:gap-3" role="img" aria-label={labels.map((l, i) => `${l}: ${counts[i] ?? 0}`).join(', ')}>
      {labels.map((label, i) => {
        const s = OPTION_STYLES[i % OPTION_STYLES.length]
        const right = correct?.includes(i)
        return (
          <div key={i} className="flex min-w-0 max-w-28 flex-1 flex-col items-center">
            {/* the bar area has a fixed height that holds the count and the tallest bar, so nothing rises into the text above */}
            <div className="flex w-full flex-col items-center justify-end gap-1" style={{ height: big ? 210 : 140 }}>
              <span className="text-2xl leading-none font-extrabold">{counts[i] ?? 0}</span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${((counts[i] ?? 0) / max) * (big ? 170 : 100)}px` }}
                className={`w-full rounded-t-2xl ${s.bg} ${correct && !right ? 'opacity-35' : ''}`}
                style={{ minHeight: 6 }}
              />
            </div>
            <span className={`flex w-full items-center justify-center gap-1 rounded-b-2xl ${s.bg} py-1 text-white ${correct && !right ? 'opacity-35' : ''}`}>
              <OptionBadge i={i} size={18} />
              {right && <span aria-label="right answer">✓</span>}
            </span>
            <span className="mt-1 line-clamp-2 w-full text-center text-sm leading-snug break-words">{label}</span>
          </div>
        )
      })}
    </div>
  )
}

export function WordCloud({ words }: { words: { text: string; n: number }[] }) {
  const max = Math.max(1, ...words.map((w) => w.n))
  const colors = ['text-tiger-deep', 'text-sky-deep', 'text-leaf-deep', 'text-grape-deep', 'text-berry-deep']
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 p-4">
      {words.map((w, i) => (
        <span key={w.text} className={`font-extrabold ${colors[i % colors.length]}`} style={{ fontSize: `${1.1 + (w.n / max) * 2.4}rem` }}>
          {w.text}
        </span>
      ))}
    </div>
  )
}

export type Ranked = { uid: string; nickname: string; score: number; rank: number; last?: number; team?: number; avatar?: string }

export function Leaderboard({ rows, highlight, lang }: { rows: Ranked[]; highlight?: string; lang: 'bn' | 'en' }) {
  const num = (n: number) => (lang === 'bn' ? toBnDigits(n) : String(n))
  return (
    <ol className="flex flex-col gap-2">
      {rows.map((r) => (
        <motion.li layout key={r.uid} className={`flex items-center gap-3 rounded-2xl px-4 py-2 text-xl shadow-sm ${r.uid === highlight ? 'bg-sun' : 'bg-white'}`}>
          <span className="w-10 text-center text-2xl font-extrabold">{num(r.rank)}</span>
          {r.team !== undefined && TEAMS[r.team] && <span aria-hidden className="size-3.5 shrink-0 rounded-full" style={{ background: TEAMS[r.team].color }} />}
          <PlayerAvatar avatar={r.avatar} uid={r.uid} size={34} />
          <span className="min-w-0 flex-1 truncate font-bold">{r.nickname}</span>
          {r.last !== undefined && r.last > 0 && <span className="text-base text-leaf-deep">+{num(r.last)}</span>}
          <span className="font-extrabold">{num(r.score)}</span>
        </motion.li>
      ))}
    </ol>
  )
}

/** Top three on steps, with confetti. */
export function Podium({ rows, lang }: { rows: Ranked[]; lang: 'bn' | 'en' }) {
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce || !rows.length) return
    const t = setTimeout(() => confetti({ particleCount: 160, spread: 90, origin: { y: 0.6 } }), 400)
    // Stop and remove the confetti when leaving, so it does not fall over the next page (or a printout).
    return () => {
      clearTimeout(t)
      confetti.reset()
    }
  }, [reduce, rows.length])
  const num = (n: number) => (lang === 'bn' ? toBnDigits(n) : String(n))
  const order = [rows[1], rows[0], rows[2]]
  const heights = ['h-28', 'h-40', 'h-20']
  const colors = ['bg-sky-deep', 'bg-sun', 'bg-tiger-deep']
  return (
    <div className="flex items-end justify-center gap-3">
      {order.map((r, i) =>
        r ? (
          <motion.div key={r.uid} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: [0.4, 0.8, 0][i] }} className="flex w-28 flex-col items-center gap-1 sm:w-40">
            {i === 1 && <Crown className="text-sun" size={40} fill="currentColor" />}
            <PlayerAvatar avatar={r.avatar} uid={r.uid} size={i === 1 ? 64 : 52} />
            <span className="w-full truncate text-center text-xl font-extrabold">{r.nickname}</span>
            <span className="text-lg">{num(r.score)}</span>
            <div className={`flex w-full items-start justify-center rounded-t-3xl ${colors[i]} ${heights[i]} pt-2 text-4xl font-extrabold text-white`}>{num(r.rank)}</div>
          </motion.div>
        ) : (
          <div key={i} className="w-28 sm:w-40" />
        ),
      )}
    </div>
  )
}

/** A player's result: score and place as two even tiles that never break apart, in either language. */
export function ScoreCard({ score, rank, players, lang }: { score: number; rank: number; players?: number; lang: 'bn' | 'en' }) {
  const num = (n: number) => (lang === 'bn' ? toBnDigits(n) : String(n))
  const L = (bn: string, en: string) => (lang === 'bn' ? bn : en)
  const tile = 'flex min-w-0 flex-1 items-center gap-2 rounded-3xl bg-white px-3 py-3 shadow sm:gap-3 sm:px-4'
  const icon = 'flex size-10 shrink-0 items-center justify-center rounded-full text-white shadow sm:size-12'
  return (
    <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-3" data-score={score}>
      <div className={tile}>
        <span className={`${icon} bg-tiger-deep`}>
          <Trophy size={22} />
        </span>
        <span className="flex min-w-0 flex-col items-start leading-tight">
          <span className="text-sm font-bold text-ink/70">{L('স্কোর', 'Score')}</span>
          <span className="text-2xl font-extrabold whitespace-nowrap sm:text-3xl">{num(score)}</span>
        </span>
      </div>
      <div className={tile}>
        <span className={`${icon} bg-sky-deep`}>
          <Medal size={22} />
        </span>
        <span className="flex min-w-0 flex-col items-start leading-tight">
          <span className="text-sm font-bold text-ink/70">{L('অবস্থান', 'Place')}</span>
          <span className="whitespace-nowrap">
            <span className="text-2xl font-extrabold sm:text-3xl">{num(rank)}</span>
            {players ? <span className="text-base font-bold text-ink/70 sm:text-lg"> / {num(players)}</span> : null}
          </span>
        </span>
      </div>
    </div>
  )
}

export function Center({ children }: { children: ReactNode }) {
  return <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 p-4 text-center">{children}</div>
}

/** Ticks every `ms` while mounted, to redraw timers. */
export function useTick(ms = 200) {
  const [, set] = useState(0)
  useEffect(() => {
    const t = setInterval(() => set((n) => n + 1), ms)
    return () => clearInterval(t)
  }, [ms])
}
