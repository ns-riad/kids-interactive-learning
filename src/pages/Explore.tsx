import { Brain, Castle, Lightbulb, Palette, Puzzle, Search, Shapes, Sigma, Telescope, type LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Page } from '../components/Page'
import { books, lessonsOf } from '../content/curriculum'
import { useT } from '../i18n/useT'
import type { Bi } from '../lib/types'

/** Games that stretch thinking, available now. */
const games: { to: string; icon: LucideIcon; title: Bi; body: Bi }[] = [
  { to: '/preschool/math/puzzle', icon: Brain, title: { bn: 'মাথা খাটাই', en: 'Brain puzzles' }, body: { bn: 'সংখ্যার ধারা, হারানো সংখ্যা, দাঁড়িপাল্লা', en: 'Sequences, missing numbers, balances' } },
  { to: '/preschool/math/patterns', icon: Puzzle, title: { bn: 'এরপর কী?', en: 'What comes next?' }, body: { bn: 'প্যাটার্ন চিনি ও শেষ করি', en: 'Spot and finish patterns' } },
  { to: '/preschool/math/odd', icon: Search, title: { bn: 'কোনটি আলাদা?', en: 'Odd one out' }, body: { bn: 'মিল আর অমিল খুঁজি', en: 'Find what does not belong' } },
]

/** Tracks being built next (shown so families know what is coming). */
const upcoming: { icon: LucideIcon; title: Bi }[] = [
  { icon: Castle, title: { bn: 'দাবা শিখি', en: 'Chess basics' } },
  { icon: Shapes, title: { bn: 'ট্যানগ্রাম', en: 'Tangram' } },
  { icon: Sigma, title: { bn: 'মনে মনে অঙ্ক (অ্যাবাকাস)', en: 'Mental math (abacus)' } },
  { icon: Puzzle, title: { bn: 'ছোট সুডোকু', en: 'Mini sudoku' } },
  { icon: Palette, title: { bn: 'প্রতিসম ছবি আঁকি', en: 'Symmetry drawing' } },
]

export function Explore() {
  const { L, pick, N } = useT()
  const fromLessons = books.flatMap((b) =>
    lessonsOf(b).flatMap((l) => (l.content?.explore ?? []).map((e, i) => ({ key: `${l.id}-${i}`, lesson: l, e }))),
  )

  return (
    <Page title={L('আরও জানি', 'Explore further')} backTo="/">
      <p className="mt-2 flex items-center justify-center gap-2 text-center text-lg text-ink/70">
        <Telescope className="text-grape" /> {L('বইয়ের বাইরে একটু বেশি: ভাবতে, খুঁজতে আর বানাতে শিখি।', 'A step beyond the book: thinking, searching and making.')}
      </p>

      <h2 className="mt-5 text-2xl font-extrabold">{L('মাথা খাটানোর খেলা', 'Thinking games')}</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {games.map(({ to, icon: Icon, title, body }) => (
          <motion.div key={to} whileHover={{ y: -4 }}>
            <Link to={to} className="flex h-full items-center gap-3 rounded-[2rem] bg-white p-4 shadow">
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
      <div className="mt-3 flex flex-wrap gap-2 pb-6">
        {upcoming.map(({ icon: Icon, title }) => (
          <span key={title.en} className="flex items-center gap-2 rounded-full bg-white/60 px-4 py-2 text-lg font-bold text-ink/55">
            <Icon size={20} /> {pick(title)}
          </span>
        ))}
      </div>
    </Page>
  )
}
