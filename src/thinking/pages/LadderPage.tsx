import { motion, useReducedMotion } from 'framer-motion'
import { Brush, Crown, Play, Star, Trophy } from 'lucide-react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { FloatingBackdrop } from '../../components/FloatingBackdrop'
import { Page } from '../../components/Page'
import { useT } from '../../i18n/useT'
import { useKid, useProfile, useProgress } from '../../lib/progress/ProgressContext'
import { LadderMap } from '../components/LadderMap'
import { ACTIVE_BANDS } from '../bands'
import { championsWon, gameById, gameStars, homeBand, isOpen, levelStars, nextLevel, stageOf } from '../ladder'

export function LadderPage() {
  const { game: id } = useParams()
  const g = gameById(id)
  const { L, N, pick } = useT()
  const kid = useKid()
  const { settings } = useProgress()
  const profile = useProfile()
  const nav = useNavigate()
  const reduce = useReducedMotion()
  if (!g) return <Navigate to="/explore" replace />

  const classNo = profile?.classNo ?? 0
  const home = homeBand(classNo)
  const next = nextLevel(kid, g, classNo, settings.openAllGameLevels)
  const open = Array.from({ length: g.levels }, (_, i) => isOpen(kid, g, i, classNo, settings.openAllGameLevels))
  const crowns = championsWon(kid, g)
  const stars = Array.from({ length: g.levels }, (_, i) => levelStars(kid, g.id, i))
  const total = gameStars(kid, g)
  const Icon = g.icon
  const finished = next >= g.levels
  const playLevel = finished ? g.levels - 1 : next

  return (
    <Page title={pick(g.title)} backTo="/explore">
      <FloatingBackdrop />
      <section className="relative mt-3 overflow-hidden rounded-[2rem] p-5 text-white shadow-lg" style={{ background: g.color }}>
        <motion.span
          className="absolute -right-6 -top-6 opacity-20"
          animate={reduce ? undefined : { rotate: [0, 12, -6, 0], y: [0, -6, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden
        >
          <Icon size={160} />
        </motion.span>
        <div className="relative flex flex-wrap items-center gap-4">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-white/25">
            <Icon size={36} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-lg opacity-90">{pick(g.body)}</p>
            <p className="text-base opacity-80">{pick(g.how)}</p>
          </div>
        </div>
        <div className="relative mt-4 flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1 rounded-full bg-white/25 px-4 py-1.5 text-lg font-bold">
            {finished ? <Trophy size={20} /> : null}
            {finished ? L('সব ধাপ শেষ!', 'All levels done!') : L(`ধাপ ${N(next + 1)} / ${N(g.levels)}`, `Level ${next + 1} of ${g.levels}`)}
          </span>
          <span className="flex items-center gap-1 rounded-full bg-white/25 px-4 py-1.5 text-lg font-bold">
            <Star size={20} fill="currentColor" /> {N(total)} / {N(g.levels * 3)}
          </span>
          <span className="flex items-center gap-1 rounded-full bg-white/25 px-4 py-1.5 text-lg font-bold">
            <Crown size={20} /> {N(crowns)} / {N(ACTIVE_BANDS)}
          </span>
          {!finished && (
            <span className="rounded-full bg-white/25 px-4 py-1.5 text-lg font-bold leading-snug">
              {pick(stageOf(g, next).title)} · {pick(g.topic(next))}
            </span>
          )}
          <motion.button
            whileHover={{ scale: 1.06, y: -3 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => nav(`/explore/${g.id}/${playLevel}`)}
            className="ml-auto flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xl font-extrabold shadow-[0_5px_0_rgba(0,0,0,0.15)]"
            style={{ color: g.color }}
          >
            <Play size={24} fill="currentColor" /> {finished ? L('আবার খেলি', 'Play again') : !stars.some(Boolean) ? L('শুরু করি', 'Start') : L('চালিয়ে যাই', 'Continue')}
          </motion.button>
        </div>
      </section>

      {g.id === 'symmetry' && (
        <Link to="/explore/symmetry/free" className="lift mt-3 flex items-center gap-3 rounded-[2rem] bg-white p-4 shadow">
          <span className="flex size-12 items-center justify-center rounded-full bg-grape text-white">
            <Brush />
          </span>
          <span>
            <span className="block text-xl font-extrabold">{L('আয়নায় আঁকি', 'Mirror drawing')}</span>
            <span className="block text-ink/60">{L('যা খুশি আঁকো, আয়না নকশা বানিয়ে দেবে', 'Draw anything; the mirrors make a pattern')}</span>
          </span>
        </Link>
      )}

      <div className="mt-6 pb-8">
        <LadderMap game={g} stars={stars} next={next} open={open} home={home} profile={profile} onOpen={(lv) => nav(`/explore/${g.id}/${lv}`)} />
      </div>
    </Page>
  )
}
