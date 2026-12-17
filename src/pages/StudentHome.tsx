import { Award, Blocks, BookOpen, CircleHelp, ClipboardList, Flame, Palette, Puzzle, Radio, RotateCcw, Star, Trophy, Users, Zap } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { Badge } from '../components/Badge'
import { FloatingBackdrop } from '../components/FloatingBackdrop'
import { Page } from '../components/Page'
import { HomeFooter } from '../components/HomeFooter'
import './StudentHome.css'
import { WeeklyGoal } from '../components/WeeklyGoal'
import { booksForClass, coverUrl, lessonById, quizItemById } from '../content/curriculum'
import { modules } from '../content/activities'
import { classNos, classTitle, subjectStyle } from '../content/curriculum/subjects'
import type { ClassNo } from '../content/curriculum/types'
import { useT } from '../i18n/useT'
import { now } from '../lib/clock'
import { bookProgress, lessonTitle, nextLesson } from '../lib/learning'
import { moduleProgress } from '../lib/preschool'
import { useKid, useProgress } from '../lib/progress/ProgressContext'
import { totalStars } from '../lib/progress/ProgressStore'
import { currentStreak, dueIds } from '../lib/srs'

const MotionLink = motion.create(Link)

/** The child's home: streak, points, review, continue, and their books. */
export function StudentHome() {
  const { L, N, pick, t } = useT()
  const data = useProgress()
  const kid = useKid()
  const reduce = useReducedMotion()
  const profile = data.profiles.find((p) => p.id === data.activeId)
  // The shelf offers Pre-School and every class that has books; a learner in a class whose books are
  // not added yet (Class 3 to 5) starts on the highest class that has them.
  const shelves = classNos.filter((c) => c === 0 || booksForClass(c).length > 0)
  const ownClass = profile?.classNo ?? 1
  const [shelf, setShelf] = useState<ClassNo>(shelves.includes(ownClass) ? ownClass : shelves[shelves.length - 1])

  // On large screens the home grows with the window (see StudentHome.css, html.home-scale).
  useEffect(() => {
    document.documentElement.classList.add('home-scale')
    return () => document.documentElement.classList.remove('home-scale')
  }, [])

  if (!profile) return <Navigate to="/profiles" replace />

  const t0 = now()
  const due = dueIds(kid.cards, t0, 100).filter((id) => quizItemById(id)).length
  const streak = currentStreak(kid.streak, t0)
  const books = booksForClass(shelf)
  const last = kid.lastLessonId ? lessonById(kid.lastLessonId) : undefined
  // Pre-School has no textbook: until a lesson is opened, "Start" leads to its games.
  const cont = last ?? (profile.classNo === 0 ? null : nextLesson(books[0] ?? booksForClass(1)[0], kid))

  const stat = (icon: ReactNode, value: number, label: string) => (
    <div className="flex flex-col items-center rounded-3xl bg-white px-2 py-3 shadow">
      <span className="flex items-center gap-1 text-3xl font-extrabold">
        {icon}
        {N(value)}
      </span>
      <span className="text-sm text-ink/60">{label}</span>
    </div>
  )

  return (
    <Page className="home-page pb-5">
      <FloatingBackdrop />
      <div className="home-summary">
        <section className="mt-2 flex items-center gap-3">
          <Link to="/profiles" title={L('শিক্ষার্থী বদলাও', 'Switch learner')}>
            <Avatar profile={profile} size={72} className="transition-transform hover:scale-110" />
          </Link>
          <div className="min-w-0">
            <h2 className="truncate text-3xl font-extrabold">{L(`হ্যালো, ${profile.name || 'বন্ধু'}!`, `Hello, ${profile.name || 'friend'}!`)}</h2>
            <p className="text-lg text-ink/60">{t('tagline')}</p>
          </div>
        </section>

        <section className="mt-4 grid grid-cols-3 gap-3">
          {stat(<Flame size={26} className="text-berry" />, streak, L('দিনের ধারা', 'Day streak'))}
          {stat(<Zap size={26} className="text-tiger" />, kid.xp, L('পয়েন্ট', 'Points'))}
          {stat(<Star size={26} className="text-sun" fill="currentColor" />, totalStars(kid), L('তারা', 'Stars'))}
        </section>
      </div>
      <div className="home-actions">
        <WeeklyGoal />

        <section className="mt-4 grid gap-3 sm:grid-cols-2">
          <MotionLink
            to={cont ? `/book/${cont.book.id}/${cont.no}` : '/preschool'}
            whileHover={{ y: -4 }}
            className="flex items-center gap-3 rounded-[2rem] bg-tiger p-4 text-white shadow-[0_6px_0_rgba(0,0,0,0.12)]"
          >
            {cont ? <BookOpen size={40} className="shrink-0" /> : <Blocks size={40} className="shrink-0" />}
            <span className="min-w-0">
              <span className="block text-2xl font-extrabold">{last ? L('চালিয়ে যাই', 'Continue') : cont ? L('শুরু করি', 'Start') : L('খেলে শিখি', 'Play and learn')}</span>
              <span className="block truncate text-lg opacity-90">{cont ? lessonTitle(cont, L, N, pick) : pick(classTitle(0))}</span>
            </span>
          </MotionLink>
          <MotionLink to="/review" whileHover={{ y: -4 }} className={`flex items-center gap-3 rounded-[2rem] p-4 shadow-[0_6px_0_rgba(0,0,0,0.12)] ${due ? 'bg-grape text-white' : 'bg-white'}`}>
            <RotateCcw size={40} className="shrink-0" />
            <span>
              <span className="block text-2xl font-extrabold">{L('আজকের অনুশীলন', 'Today’s review')}</span>
              <span className="block text-lg opacity-90">
                {due ? L(`${N(due)}টি প্রশ্ন অপেক্ষা করছে`, `${due} question${due > 1 ? 's' : ''} waiting`) : L('সব মনে আছে! দারুণ!', 'All remembered! Great!')}
              </span>
            </span>
          </MotionLink>
        </section>
      </div>
      <section className="home-shelf mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-extrabold">{L('আমার বই', 'My books')}</h2>
          <div className="flex gap-2">
            {shelves.map((c) => (
              <button key={c} onClick={() => setShelf(c)} className={`lift rounded-full px-4 py-1.5 text-lg font-bold shadow ${shelf === c ? 'bg-ink text-white' : 'bg-white'}`}>
                {pick(classTitle(c))}
              </button>
            ))}
          </div>
        </div>
        {!shelves.includes(profile.classNo) && (
          <p className="mt-2 rounded-2xl bg-white/80 px-4 py-2 text-base text-ink/70 shadow-sm">
            {L(`${classTitle(profile.classNo).bn}র বই শীঘ্রই আসছে। ততক্ষণ এই বইগুলো দিয়ে শিখি।`, `${classTitle(profile.classNo).en} books are coming soon. Until then, learn with these books.`)}
          </p>
        )}
        {shelf === 0 && (
          <div className="home-preschool mt-3 grid grid-cols-1 gap-4 sm:grid-cols-4">
            {modules.map((m, i) => {
              const p = moduleProgress(kid, m.id)
              return (
                <motion.div
                  key={m.id}
                  initial={{ y: 20, opacity: 0 }}
                  animate={reduce ? { y: 0, opacity: 1 } : { y: [0, -6, 0], opacity: 1 }}
                  transition={{ opacity: { delay: i * 0.08 }, y: reduce ? { delay: i * 0.08 } : { duration: 3.4 + i * 0.4, repeat: Infinity, ease: 'easeInOut' } }}
                >
                  <MotionLink
                    to={m.id === 'rhymes' ? '/preschool/rhymes' : `/preschool/${m.id}`}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-3 rounded-[2rem] bg-white p-3 shadow-[0_6px_0_rgba(0,0,0,0.08)] sm:flex-col sm:items-stretch"
                  >
                    <span className={`${m.color} flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl text-white sm:h-32 sm:w-full`}>
                      <Badge icon={m.icon} size={56} className={typeof m.icon !== 'string' ? '' : m.icon.length > 2 ? 'text-4xl' : 'text-6xl'} />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="text-2xl font-extrabold">{pick(m.title)}</span>
                      <span className="h-3 overflow-hidden rounded-full bg-cream">
                        <span className={`block h-full rounded-full ${m.color}`} style={{ width: `${p.share * 100}%` }} />
                      </span>
                      <span className="text-sm text-ink/55">
                        {p.unit === 'cards'
                          ? L(`${N(p.done)}/${N(p.total)}টি ${m.id === 'rhymes' ? 'ছড়া' : 'কার্ড'}`, `${p.done}/${p.total} ${m.id === 'rhymes' ? 'rhymes' : 'cards'}`)
                          : L(`${N(p.total)}টি খেলার ${N(p.done)}টি শুরু`, `${p.done}/${p.total} activities started`)}
                        {p.share > 0 && ` · ${N(Math.round(p.share * 100))}%`}
                      </span>
                    </span>
                  </MotionLink>
                </motion.div>
              )
            })}
          </div>
        )}
        <div className="home-books mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {books.map((b, i) => {
            const s = subjectStyle[b.subject]
            const p = bookProgress(b, kid)
            return (
              <motion.div
                key={b.id}
                initial={{ y: 20, opacity: 0 }}
                animate={reduce ? { y: 0, opacity: 1 } : { y: [0, -6, 0], opacity: 1 }}
                transition={{ opacity: { delay: i * 0.08 }, y: reduce ? { delay: i * 0.08 } : { duration: 3.4 + i * 0.4, repeat: Infinity, ease: 'easeInOut' } }}
              >
                <MotionLink
                  to={`/book/${b.id}`}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-3 rounded-[2rem] bg-white p-3 shadow-[0_6px_0_rgba(0,0,0,0.08)] sm:flex-col sm:items-stretch"
                >
                  <span className={`${s.bg} relative flex h-28 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl sm:h-40 sm:w-full`}>
                    <img src={coverUrl(b)} alt="" loading="lazy" className="h-full w-full object-cover object-top opacity-95" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className={`text-2xl font-extrabold ${s.text}`}>{pick(s.title)}</span>
                    <span className="truncate text-base text-ink/60">{pick(b.title)}</span>
                    <span className="h-3 overflow-hidden rounded-full bg-cream">
                      <span className={`block h-full rounded-full ${s.bg}`} style={{ width: `${p.share * 100}%` }} />
                    </span>
                    <span className="text-sm text-ink/55">{L(`${N(p.done)}/${N(p.total)} পাঠ`, `${p.done}/${p.total} lessons`)}</span>
                  </span>
                </MotionLink>
              </motion.div>
            )
          })}
        </div>
      </section>

      <section className="home-shortcuts mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {/* The creative zone (chess, tangram, sudoku, symmetry, mental maths) is a main attraction: first and highlighted. */}
        <MotionLink
          to="/explore"
          whileHover={reduce ? undefined : { y: -3, scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="home-creative flex min-h-14 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-grape to-sky px-3 py-2 text-center text-lg leading-tight font-extrabold text-white shadow-[0_6px_18px_rgba(142,108,240,0.45)] sm:px-4"
        >
          <motion.span className="flex" animate={reduce ? undefined : { rotate: [0, -10, 10, 0], y: [0, -2, 0] }} transition={{ duration: 3, repeat: Infinity, repeatDelay: 1.5 }}>
            <Puzzle size={22} className="shrink-0" />
          </motion.span>
          {L('সৃজনশীল জগৎ', 'Creative zone')}
        </MotionLink>
        {/* Most used first; the live quiz (mostly for teachers) and the grown-ups' area come last. */}
        {[
          { to: '/achievements', icon: Award, label: L('অর্জন', 'Achievements'), color: 'text-tiger' },
          { to: '/quizzes', icon: CircleHelp, label: L('সব কুইজ', 'All quizzes'), color: 'text-grape' },
          { to: '/leaderboards', icon: Trophy, label: L('লিডারবোর্ড', 'Leaderboards'), color: 'text-sky' },
          { to: '/grades', icon: ClipboardList, label: L('গ্রেডবুক', 'Gradebook'), color: 'text-leaf' },
          { to: '/drawings', icon: Palette, label: L('আমার ছবি', 'My drawings'), color: 'text-berry' },
          { to: '/play', icon: Radio, label: L('লাইভ কুইজ', 'Live quiz'), color: 'text-berry' },
          { to: '/parents', icon: Users, label: L('অভিভাবকের নিয়ন্ত্রণ', 'Parental Control'), color: 'text-leaf' },
        ].map(({ to, icon: Icon, label, color }) => (
          <Link key={to} to={to} className="lift flex min-h-14 items-center justify-center gap-2 rounded-full bg-white px-3 py-2 text-center text-lg leading-tight font-bold shadow sm:px-4">
            <Icon size={22} className={`shrink-0 ${color}`} /> {label}
          </Link>
        ))}
      </section>

      <HomeFooter />
    </Page>
  )
}
