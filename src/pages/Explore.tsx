import { Brain, Route, ChevronRight, Layers, Lightbulb, Medal, Puzzle, Search, Blocks, Code, Star, Telescope, TrendingUp, Trophy, type LucideIcon } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Page } from '../components/Page'
import { books, lessonsOf } from '../content/curriculum'
import { useT } from '../i18n/useT'
import { useKid, useProfile, useProgress } from '../lib/progress/ProgressContext'
import { GAMES, gameStars, nextLevel, stageOf } from '../thinking/ladder'
import type { Bi } from '../lib/types'

/** Games that stretch thinking, available now. */
const games: { to: string; icon: LucideIcon; title: Bi; body: Bi }[] = [
  { to: '/preschool/math/puzzle', icon: Brain, title: { bn: 'মাথা খাটাই', en: 'Brain puzzles' }, body: { bn: 'সংখ্যার ধারা, হারানো সংখ্যা, দাঁড়িপাল্লা', en: 'Sequences, missing numbers, balances' } },
  { to: '/preschool/math/patterns', icon: Puzzle, title: { bn: 'এরপর কী?', en: 'What comes next?' }, body: { bn: 'প্যাটার্ন চিনি ও শেষ করি', en: 'Spot and finish patterns' } },
  { to: '/preschool/math/odd', icon: Search, title: { bn: 'কোনটি আলাদা?', en: 'Odd one out' }, body: { bn: 'মিল আর অমিল খুঁজি', en: 'Find what does not belong' } },
]

/** How the thinking ladders work, shown as three short facts. */
const ladderFacts: { icon: LucideIcon; text: Bi }[] = [
  { icon: TrendingUp, text: { bn: 'ধাপে ধাপে উপরে উঠি', en: 'Climb level by level' } },
  { icon: Layers, text: { bn: 'প্রতি শ্রেণিতে ২০ ধাপ', en: '20 levels per class' } },
  { icon: Medal, text: { bn: 'প্রতি ২০ ধাপ শেষে শ্রেণি চ্যাম্পিয়ন', en: 'Class champion every 20 levels' } },
]

/** Tracks being built next (shown so families know what is coming). */
const upcoming: { icon: LucideIcon; title: Bi }[] = [
  { icon: Route, title: { bn: 'পথের ধাঁধা', en: 'Route puzzles' } },
  { icon: Blocks, title: { bn: 'সেতু বানাই', en: 'Bridge builder' } },
  { icon: Code, title: { bn: 'কোড দিয়ে ছবি আঁকি', en: 'Code a picture' } },
]

export function Explore() {
  const { L, pick, N } = useT()
  const fromLessons = books.flatMap((b) => lessonsOf(b).flatMap((l) => (l.content?.explore ?? []).map((e, i) => ({ key: `${l.id}-${i}`, lesson: l, e }))))

  return (
    <Page title={L('সৃজনশীল জগৎ', 'Creative zone')} backTo="/">
      <p className="mt-2 flex items-center justify-center gap-2 text-center text-base text-ink/70 sm:text-lg">
        <Telescope className="shrink-0 text-grape" /> {L('বইয়ের বাইরে: ভাবি, খুঁজি আর বানাই।', 'Beyond the book: think, search, make.')}
      </p>

      <div className="mt-5 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-2xl font-extrabold">
          <Trophy className="shrink-0 text-sun" /> {L('ভাবনার সিঁড়ি', 'Thinking ladders')}
        </h2>
        <Link
          to={`/leaderboards?cat=game-${GAMES[0].id}`}
          aria-label={L('লিডারবোর্ড', 'Leaderboards')}
          title={L('লিডারবোর্ড', 'Leaderboards')}
          className="lift flex size-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-white text-base font-bold whitespace-nowrap text-grape shadow sm:size-auto sm:px-4 sm:py-2"
        >
          <Trophy size={20} className="text-sun" /> <span className="hidden sm:inline">{L('লিডারবোর্ড', 'Leaderboards')}</span>
        </Link>
      </div>
      {/* How the ladders work, in three equal tiles instead of paragraphs. */}
      <ul className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
        {ladderFacts.map(({ icon: Icon, text }) => (
          <li
            key={text.en}
            className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-white/80 px-2 py-2.5 text-center text-sm leading-snug font-bold text-ink/70 shadow-sm sm:flex-row sm:gap-2 sm:text-base"
          >
            <Icon size={20} className="shrink-0 text-grape" />
            <span>{pick(text)}</span>
          </li>
        ))}
      </ul>
      <Ladders />

      <h2 className="mt-6 text-2xl font-extrabold">{L('আরও মাথা খাটানোর খেলা', 'More thinking games')}</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {games.map(({ to, icon: Icon, title, body }) => (
          <motion.div key={to} whileHover={{ y: -4 }}>
            <Link to={to} state={{ from: '/explore' }} className="flex h-full items-center gap-3 rounded-[2rem] bg-white p-4 shadow">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-grape text-white">
                <Icon size={28} />
              </span>
              <span>
                <span className="block text-xl font-extrabold">{pick(title)}</span>
                <span className="block text-base text-ink/60">{pick(body)}</span>
              </span>
            </Link>
          </motion.div>
        ))}
      </div>

      {fromLessons.length > 0 && (
        <>
          <h2 className="mt-6 text-2xl font-extrabold">{L('পাঠ থেকে আরও', 'More from the lessons')}</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {fromLessons.map(({ key, lesson, e }) => (
              <Link key={key} to={`/book/${lesson.book.id}/${lesson.no}`} className="lift rounded-[2rem] bg-white p-4 shadow">
                <span className="flex items-center gap-2 text-xl font-extrabold text-grape">
                  <Lightbulb size={22} /> {pick(e.title)}
                </span>
                <span className="mt-1 block text-lg">{pick(e.body)}</span>
                <span className="mt-1 block text-sm text-ink/50">
                  {pick(lesson.book.title)} · {L(`পাঠ ${N(lesson.no)}`, `Lesson ${lesson.no}`)}
                </span>
              </Link>
            ))}
          </div>
        </>
      )}

      <h2 className="mt-6 text-2xl font-extrabold text-ink/60">{L('শীঘ্রই আসছে', 'Coming soon')}</h2>
      {/* Three equal tiles in one row, so the row is even in both languages. */}
      <ul className="mt-3 grid grid-cols-3 gap-2 pb-6 sm:gap-3">
        {upcoming.map(({ icon: Icon, title }) => (
          <li
            key={title.en}
            className="flex flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-ink/15 bg-white/60 px-2 py-4 text-center text-base leading-snug font-bold text-ink/60 sm:flex-row sm:text-lg"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-grape shadow-sm">
              <Icon size={22} />
            </span>
            {pick(title)}
          </li>
        ))}
      </ul>
    </Page>
  )
}

/** A card per thinking-game ladder: where the child is, stars, and a bar to the top. */
function Ladders() {
  const { L, N, pick } = useT()
  const kid = useKid()
  const { settings } = useProgress()
  const profile = useProfile()
  const reduce = useReducedMotion()
  return (
    <div className="mt-3 grid auto-rows-fr gap-4 sm:grid-cols-3">
      {GAMES.map((g, i) => {
        const next = nextLevel(kid, g, profile?.classNo ?? 0, settings.openAllGameLevels)
        const done = next >= g.levels
        const Icon = g.icon
        return (
          <motion.div
            key={g.id}
            className="h-full"
            initial={reduce ? false : { y: 24, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { y: [0, -6, 0], opacity: 1 }}
            transition={{ opacity: { delay: i * 0.1 }, y: reduce ? undefined : { duration: 3.6 + i * 0.5, repeat: Infinity, ease: 'easeInOut' } }}
          >
            <motion.div className="h-full" whileHover={{ scale: 1.04, rotate: i % 2 ? 1 : -1 }} whileTap={{ scale: 0.97 }}>
              <Link
                to={`/explore/${g.id}`}
                className="group relative flex h-full flex-col gap-3 overflow-hidden rounded-[2rem] p-5 text-white shadow-[0_8px_0_rgba(0,0,0,0.12)]"
                style={{ background: g.color }}
              >
                <span className="absolute -right-5 -top-5 opacity-20 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110" aria-hidden>
                  <Icon size={120} />
                </span>
                <span className="relative flex items-center gap-3">
                  <span className="flex size-14 items-center justify-center rounded-2xl bg-white/25 transition-transform group-hover:-rotate-12">
                    <Icon size={30} />
                  </span>
                  <span className="text-2xl font-extrabold leading-tight">{pick(g.title)}</span>
                </span>
                <span className="relative text-base opacity-90">{pick(g.body)}</span>
                <span className="relative mt-auto flex items-center justify-between text-lg font-bold">
                  <span>{done ? L('সব ধাপ শেষ!', 'All done!') : `${L(`ধাপ ${N(next + 1)}`, `Level ${next + 1}`)} · ${pick(stageOf(g, next).title)}`}</span>
                  <span className="flex items-center gap-1">
                    <Star size={18} fill="currentColor" /> {N(gameStars(kid, g))}
                  </span>
                </span>
                <span className="relative h-3 overflow-hidden rounded-full bg-white/30">
                  <motion.span
                    className="block h-full rounded-full bg-white"
                    initial={reduce ? false : { width: 0 }}
                    animate={{ width: `${(Math.min(next, g.levels) / g.levels) * 100}%` }}
                    transition={{ duration: 1, delay: 0.3 + i * 0.1 }}
                  />
                </span>
                <span
                  className="relative flex items-center gap-1 self-end rounded-full bg-white px-4 py-1.5 text-lg font-extrabold transition-transform group-hover:translate-x-1"
                  style={{ color: g.color }}
                >
                  {next === 0 ? L('শুরু করি', 'Start') : done ? L('আবার খেলি', 'Play again') : L('চালিয়ে যাই', 'Continue')} <ChevronRight size={20} />
                </span>
              </Link>
            </motion.div>
          </motion.div>
        )
      })}
    </div>
  )
}
