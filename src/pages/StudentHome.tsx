import { Blocks, BookOpen, ChevronDown, Flame, GraduationCap, KeyRound, Lock, RotateCcw, Star, Zap } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { FloatingBackdrop } from '../components/FloatingBackdrop'
import { Page } from '../components/Page'
import { HomeFooter } from '../components/HomeFooter'
import './StudentHome.css'
import { WeeklyGoal } from '../components/WeeklyGoal'
import { ComingSoonSign, PlaceholderCover, StoryTileArt } from '../components/ShelfArt'
import { shelfFor, shelfSubjects, type ShelfItem } from '../content/curriculum/shelf'
import { booksForClass, coverUrl, lessonById, quizItemById } from '../content/curriculum'
import { modules } from '../content/activities'
import { classNos, classTitle } from '../content/curriculum/subjects'
import type { ClassNo } from '../content/curriculum/types'
import { useT } from '../i18n/useT'
import { now } from '../lib/clock'
import { bookProgress, lessonTitle, nextLesson } from '../lib/learning'
import { moduleProgress } from '../lib/preschool'
import { useKid, useProgress } from '../lib/progress/ProgressContext'
import { totalStars } from '../lib/progress/ProgressStore'
import { currentStreak, dueIds } from '../lib/srs'
import { useLocks, useStoryAccess } from '../lib/site/features'

const MotionLink = motion.create(Link)

/** Whether the window is at least 640 px wide (Tailwind's sm): a phone gets the compact home. */
const SM = '(min-width: 640px)'
function useSmUp() {
  return useSyncExternalStore(
    (on) => {
      const m = window.matchMedia(SM)
      m.addEventListener('change', on)
      return () => m.removeEventListener('change', on)
    },
    () => window.matchMedia(SM).matches,
  )
}

/*
 * Phone cards (books and Pre-School alike) stand like books: the whole cover, and beside it a spine in the
 * subject's theme colour, darkened so white writing reads on it, with the subject and the progress on one line
 * running up it (vertical writing turned to read from the bottom). From 640 px up the same parts sit under the cover.
 */
const spineColor = (bg: string) => ({ '--spine': `color-mix(in oklab, var(--color-${bg.replace(/^bg-/, '')}) 74%, black)` }) as CSSProperties
const SPINE =
  'flex min-w-0 shrink-0 flex-col gap-1 sm:flex-1 max-sm:order-first max-sm:flex-row max-sm:items-center max-sm:justify-between max-sm:gap-2 max-sm:rounded-lg max-sm:bg-[var(--spine)] max-sm:px-1 max-sm:py-1.5 max-sm:[writing-mode:vertical-rl] max-sm:rotate-180'
const SPINE_TITLE = 'leading-tight max-sm:text-white! max-sm:text-[0.8rem] max-sm:whitespace-nowrap'
const SPINE_COUNT = 'text-[10px] leading-tight font-bold whitespace-nowrap text-white/90 tabular-nums sm:hidden'

/** One subject on the shelf: the book with its progress, or its cover with a "coming soon" sign. */
function ShelfCard({ item, compact }: { item: ShelfItem; compact: boolean }) {
  const { L, N, pick } = useT()
  const kid = useKid()
  const { isLocked } = useLocks()
  const s = shelfSubjects[item.subject]
  // Phone: three cards to a row, each a cover with its spine on the left (see SPINE above).
  const shape = `flex h-full flex-row items-stretch gap-1 rounded-2xl bg-white p-1.5 shadow-[0_4px_0_rgba(0,0,0,0.08)] sm:flex-col sm:gap-1.5 sm:rounded-[2rem] sm:p-3 sm:shadow-[0_6px_0_rgba(0,0,0,0.08)] ${compact ? 'sm:gap-2' : 'sm:gap-3'}`
  const coverBox = `${s.bg} relative flex aspect-[7/10] min-w-0 flex-1 items-center sm:aspect-auto justify-center overflow-hidden rounded-xl sm:h-40 sm:w-full sm:flex-none sm:shrink-0 sm:rounded-2xl`
  const titleSize = `${SPINE_TITLE} ${compact ? 'sm:text-xl' : 'sm:text-2xl'}`
  // Six books to a row on a tablet leave no room for the book's name (the cover shows it); a desktop has room again,
  // and there a long name such as "Bangladesh and Global Studies" wraps instead of being cut.
  const bookName = `hidden text-base text-ink/60 ${compact ? 'leading-snug min-[960px]:block' : 'truncate sm:block'}`
  // On a phone the cover already carries the lock or the "coming soon" sign, so the spine keeps to the subject.
  const pill = 'mt-auto self-start rounded-full bg-cream px-3 py-0.5 text-sm font-bold max-sm:hidden'
  if (item.book) {
    const b = item.book
    const locked = isLocked(`books.c${b.classNo}.${b.id}`)
    const p = bookProgress(b, kid)
    if (locked) {
      return (
        <div className={`${shape} cursor-not-allowed opacity-75`} aria-label={`${pick(s.title)}: ${L('শীঘ্রই খুলবে', 'Opening soon')}`}>
          <span className={coverBox}>
            <img src={coverUrl(b)} alt="" loading="lazy" className="h-full w-full object-cover object-top opacity-50 saturate-50" />
            <span className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-ink/80 text-white shadow-sm">
              <Lock size={14} strokeWidth={2.5} />
            </span>
          </span>
          <span className={SPINE} style={spineColor(s.bg)}>
            <span className={`${titleSize} font-extrabold ${s.text}`}>{pick(s.title)}</span>
            <span className={bookName}>{pick(b.title)}</span>
            <span className={`${pill} text-ink/60`}>{L('লক করা', 'Locked')}</span>
          </span>
        </div>
      )
    }
    return (
      <MotionLink to={`/book/${b.id}`} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className={shape}>
        <span className={coverBox}>
          <img src={coverUrl(b)} alt="" loading="lazy" className="h-full w-full object-cover object-top opacity-95" />
        </span>
        <span className={SPINE} style={spineColor(s.bg)}>
          <span className={`${titleSize} font-extrabold ${s.text}`}>{pick(s.title)}</span>
          <span className={bookName}>{pick(b.title)}</span>
          <span className={SPINE_COUNT} aria-label={L(`${N(p.done)}/${N(p.total)} পাঠ`, `${p.done}/${p.total} lessons`)}>
            {L(`${N(p.done)}/${N(p.total)}`, `${p.done}/${p.total}`)}
          </span>
          <span className="hidden h-2 overflow-hidden rounded-full bg-cream sm:block sm:h-3">
            <span className={`block h-full rounded-full ${s.bg}`} style={{ width: `${p.share * 100}%` }} />
          </span>
          <span className="hidden text-xs text-ink/55 sm:block sm:text-sm">{L(`${N(p.done)}/${N(p.total)} পাঠ`, `${p.done}/${p.total} lessons`)}</span>
        </span>
      </MotionLink>
    )
  }
  return (
    <div className={`shelf-soon ${shape} cursor-default`} aria-label={`${pick(s.title)}: ${L('শীঘ্রই আসছে', 'Coming soon')}`}>
      <span className={coverBox}>
        {item.cover ? <img src={item.cover} alt="" loading="lazy" className="h-full w-full object-cover object-top opacity-60 saturate-50" /> : <PlaceholderCover subject={item.subject} />}
        <span className="absolute inset-0 bg-gradient-to-t from-white/85 via-white/20 to-transparent" />
        <ComingSoonSign className="absolute bottom-1 left-1/2 h-[74%] max-h-32 w-auto max-w-[80%] -translate-x-1/2" />
      </span>
      <span className={SPINE} style={spineColor(s.bg)}>
        <span className={`${titleSize} font-extrabold ${s.text}`}>{pick(s.title)}</span>
        <span className={bookName}>{pick(s.book)}</span>
        <span className={`${pill} text-ink/55`}>{L('শীঘ্রই আসছে', 'Coming soon')}</span>
      </span>
    </div>
  )
}

/** The class shelf to show: a menu on phones and tablets, six even tabs on a wide screen. */
function ClassPicker({ value, onChange }: { value: ClassNo; onChange: (c: ClassNo) => void }) {
  const { L, pick } = useT()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [open])
  return (
    <>
      <div role="tablist" aria-label={L('শ্রেণি', 'Class')} className="drop-nav hidden grid-cols-6 gap-1 rounded-full bg-white/80 p-1 shadow lg:grid">
        {classNos.map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={value === c}
            onClick={() => onChange(c)}
            className={`rounded-full px-3 py-1.5 text-base font-bold whitespace-nowrap transition-colors ${value === c ? 'bg-ink text-white shadow' : ''}`}
          >
            {pick(classTitle(c))}
          </button>
        ))}
      </div>
      <div ref={box} className="relative lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="lift flex items-center gap-2 rounded-full bg-ink py-2 pl-4 pr-3 text-lg font-bold whitespace-nowrap text-white shadow"
        >
          <GraduationCap size={20} className="shrink-0" />
          {pick(classTitle(value))}
          <ChevronDown size={20} className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          <ul role="listbox" className="absolute right-0 z-30 mt-2 grid w-72 grid-cols-2 gap-2 rounded-3xl bg-white p-2 shadow-xl">
            {classNos.map((c) => (
              <li key={c}>
                <button
                  type="button"
                  role="option"
                  aria-selected={value === c}
                  onClick={() => {
                    onChange(c)
                    setOpen(false)
                  }}
                  className={`w-full rounded-2xl px-2 py-2.5 text-center text-base font-bold ${value === c ? 'bg-ink text-white' : 'bg-cream/70 hover:bg-cream'}`}
                >
                  {pick(classTitle(c))}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}

/**
 * The corners of the site, most used first (Story books end the first row: a "Coming soon" tile does not lead); the
 * live quiz (mostly for teachers) and the grown-ups' area come last. The Creative zone and the Science Lab are the
 * two wide tiles before these.
 */
const TILES = [
  { to: '/achievements', lockKey: 'achievements', art: 'art/achievements.webp', accent: 'text-[#8c4812]', bn: 'অর্জন', en: 'Achievements' },
  { to: '/quizzes', lockKey: 'quizzes', art: 'art/all-quizzes.webp', accent: 'text-[#5638a8]', bn: 'সব কুইজ', en: 'All quizzes' },
  { to: '/leaderboards', lockKey: 'leaderboards', art: 'art/leaderboards.webp', accent: 'text-[#785112]', bn: 'লিডারবোর্ড', en: 'Leaderboards' },
  { to: '/stories', lockKey: 'stories', art: 'art/story-books.webp', accent: 'text-[#9d2b55]', bn: 'গল্পসল্প', en: 'Story books' },
  { to: '/grades', lockKey: 'gradebook', art: 'art/gradebook.webp', accent: 'text-[#0f5c8a]', bn: 'গ্রেডবুক', en: 'Gradebook' },
  { to: '/drawings', lockKey: 'drawings', art: 'art/my-drawings.webp', accent: 'text-[#992944]', bn: 'আমার আঁকা ছবি', en: 'My drawings' },
  { to: '/play', lockKey: 'liveQuiz', art: 'art/live-quiz.webp', accent: 'text-[#b24700]', bn: 'লাইভ কুইজ', en: 'Live quiz' },
  { to: '/parents', art: 'art/parental-control.webp', accent: 'text-[#1e356b]', bn: 'সেটিংস', en: 'Settings' },
] as const

/** The creative zone and the Science Lab as two wide tiles, one above the other, then eight square tiles. */
function HomeTiles() {
  const { L } = useT()
  const reduce = useReducedMotion()
  const { isLocked } = useLocks()
  const storyAccess = useStoryAccess()
  const creativeLocked = isLocked('creative')
  const scienceLocked = isLocked('science')
  return (
    <section className="home-tiles mt-2.5 sm:mt-4" aria-label={L('আরও যা আছে', 'More to explore')}>
      {/* The creative zone (chess, tangram, sudoku, symmetry, mental maths) is a main attraction: first and largest. */}
      <MotionLink
        to={creativeLocked ? '#' : '/explore'}
        onClick={(e) => {
          if (creativeLocked) e.preventDefault()
        }}
        aria-disabled={creativeLocked || undefined}
        whileHover={reduce || creativeLocked ? undefined : { y: -4, scale: 1.02 }}
        whileTap={creativeLocked ? undefined : { scale: 0.97 }}
        className={`home-creative @container relative flex flex-col items-center justify-end overflow-hidden rounded-[2rem] bg-grape p-3 text-center text-white shadow-[0_8px_20px_rgba(142,108,240,0.45)] sm:p-4 ${creativeLocked ? 'cursor-not-allowed opacity-75' : ''}`}
      >
        <img
          src={`${import.meta.env.BASE_URL}art/creative-zone-wide.webp`}
          alt=""
          width={1200}
          height={600}
          className={`absolute inset-0 h-full w-full object-cover object-top ${creativeLocked ? 'opacity-60 saturate-50' : ''}`}
        />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#190f45]/85 via-[#190f45]/30 to-transparent" aria-hidden />
        {creativeLocked && (
          <span className="absolute top-3 right-3 z-10 flex size-7 items-center justify-center rounded-full bg-ink/80 text-white shadow-sm" title={L('শীঘ্রই খুলবে', 'Opening soon')}>
            <Lock size={14} strokeWidth={2.5} />
          </span>
        )}
        <span className="relative z-10 w-full">
          <span className="home-wide-title block text-[min(1.15rem,9cqw)] leading-tight font-extrabold tracking-tight whitespace-nowrap text-white drop-shadow-[0_2px_6px_rgba(12,6,42,0.9)] sm:text-[min(1.5rem,13cqw)]">
            {L('সৃজনশীল জগৎ', 'Creative zone')}
          </span>
          <span className="home-creative-sub mt-0.5 hidden overflow-hidden [-webkit-box-orient:vertical] [-webkit-line-clamp:2] text-[min(0.875rem,6.5cqw)] leading-snug font-semibold text-white/95 drop-shadow-[0_1px_4px_rgba(12,6,42,0.9)] sm:[display:-webkit-box]">
            {L('দাবা, সুডোকু, ট্যানগ্রাম আর আরও অনেক খেলা', 'Chess, sudoku, tangram and more')}
          </span>
        </span>
      </MotionLink>
      {/* The Science Lab, as wide as the creative zone: the lab bench on the right, its name on the left. */}
      <MotionLink
        to={scienceLocked ? '#' : '/science'}
        onClick={(e) => {
          if (scienceLocked) e.preventDefault()
        }}
        aria-disabled={scienceLocked || undefined}
        aria-label={scienceLocked ? `${L('বিজ্ঞান ল্যাব', 'Science Lab')}: ${L('শীঘ্রই খুলবে', 'Opening soon')}` : undefined}
        whileHover={reduce || scienceLocked ? undefined : { y: -4, scale: 1.02 }}
        whileTap={scienceLocked ? undefined : { scale: 0.97 }}
        className={`home-science @container relative flex items-center overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#d9f3e6] via-white to-white shadow-[0_6px_0_rgba(0,0,0,0.08)] ${scienceLocked ? 'cursor-not-allowed opacity-75' : ''}`}
      >
        <span className="relative z-10 flex min-w-0 flex-1 flex-col justify-center gap-0.5 pr-[40%] pl-3 sm:pr-[46%] sm:pl-5">
          <span className="home-wide-title block text-[min(1.15rem,9cqw)] leading-tight font-extrabold whitespace-nowrap text-[#1d6346] sm:text-[min(1.5rem,8.5cqw)]">
            {L('বিজ্ঞান ল্যাব', 'Science Lab')}
          </span>
          <span className="home-creative-sub hidden overflow-hidden [-webkit-box-orient:vertical] [-webkit-line-clamp:2] text-[min(0.875rem,6cqw)] leading-snug text-[#1d6346]/80 sm:[display:-webkit-box]">
            {L('পরীক্ষা, বাড়িতে করি আর সিমুলেশন', 'Experiments, try at home and simulations')}
          </span>
        </span>
        <img
          src={`${import.meta.env.BASE_URL}art/science-lab.webp`}
          alt=""
          width={512}
          height={512}
          className={`pointer-events-none absolute inset-y-1 right-2 h-[calc(100%-0.5rem)] w-auto max-w-[46%] object-contain ${scienceLocked ? 'opacity-55 saturate-50' : ''}`}
        />
        {scienceLocked && (
          <span className="absolute top-3 right-3 z-10 flex size-7 items-center justify-center rounded-full bg-ink/80 text-white shadow-sm" title={L('শীঘ্রই খুলবে', 'Opening soon')}>
            <Lock size={14} strokeWidth={2.5} />
          </span>
        )}
      </MotionLink>
      {TILES.map((tile) => {
        const isStoryTile = 'lockKey' in tile && tile.lockKey === 'stories'
        const rawTileLocked = 'lockKey' in tile && isLocked(tile.lockKey)
        const canUnlockWithPin = isStoryTile && storyAccess.locked && storyAccess.hasPins
        const locked = rawTileLocked && !canUnlockWithPin
        const badgePin = canUnlockWithPin
        return (
          <MotionLink
            key={tile.to}
            to={locked ? '#' : tile.to}
            onClick={(e) => {
              if (locked) e.preventDefault()
            }}
            aria-disabled={locked || undefined}
            whileHover={reduce || locked ? undefined : { y: -4, scale: 1.04 }}
            whileTap={locked ? undefined : { scale: 0.96 }}
            aria-label={badgePin ? `${L(tile.bn, tile.en)}: ${L('পিন দিয়ে খুলুন', 'Unlock with PIN')}` : locked ? `${L(tile.bn, tile.en)}: ${L('শীঘ্রই খুলবে', 'Opening soon')}` : undefined}
            className={`home-tile @container relative flex flex-col items-center overflow-hidden rounded-2xl bg-white text-center shadow-[0_4px_0_rgba(0,0,0,0.08)] sm:rounded-[1.75rem] sm:shadow-[0_6px_0_rgba(0,0,0,0.08)] ${locked ? 'cursor-not-allowed bg-white/75' : ''}`}
          >
            <span className="flex h-12 w-full shrink-0 items-center justify-center px-2 pt-1.5 pb-0.5 sm:h-auto sm:min-h-0 sm:flex-1 sm:px-2 sm:pt-1.5 sm:pb-1">
              {tile.art ? (
                <img src={`${import.meta.env.BASE_URL}${tile.art}`} alt="" width={512} height={512} className={`h-full w-full object-contain ${locked ? 'opacity-55 saturate-50' : ''}`} />
              ) : (
                <StoryTileArt />
              )}
            </span>
            <span className={`h-[2px] w-4/5 shrink-0 bg-gradient-to-r from-transparent via-current to-transparent opacity-45 ${tile.accent}`} aria-hidden />
            <span
              className={`home-tile-label flex min-h-0 w-full flex-1 items-center justify-center px-1 py-1 whitespace-nowrap sm:whitespace-normal text-[clamp(0.7rem,13cqw,0.88rem)] leading-tight font-extrabold sm:flex-none sm:px-1.5 sm:py-1.5 ${tile.accent} ${locked ? 'opacity-60' : ''}`}
            >
              {L(tile.bn, tile.en)}
            </span>
            {(locked || badgePin) && (
              <span
                className={`absolute top-2 right-2 z-10 flex size-6 items-center justify-center rounded-full text-white shadow-sm ${badgePin ? 'bg-[#9d2b55]' : 'bg-ink/80'}`}
                title={badgePin ? L('পিন দিয়ে খুলুন', 'Unlock with PIN') : L('শীঘ্রই খুলবে', 'Opening soon')}
              >
                {badgePin ? <KeyRound size={12} strokeWidth={2.5} /> : <Lock size={13} strokeWidth={2.5} />}
              </span>
            )}
          </MotionLink>
        )
      })}
    </section>
  )
}

/** The child's home: streak, points, review, continue, and their books. */
export function StudentHome() {
  const { L, N, pick, t } = useT()
  const data = useProgress()
  const kid = useKid()
  const reduce = useReducedMotion()
  const { isLocked } = useLocks()
  const smUp = useSmUp()
  const profile = data.profiles.find((p) => p.id === data.activeId)
  const [shelf, setShelf] = useState<ClassNo>(profile?.classNo ?? 1)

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
  const items = shelfFor(shelf)
  const last = kid.lastLessonId ? lessonById(kid.lastLessonId) : undefined
  // Pre-School has no textbook: until a lesson is opened, "Start" leads to its games.
  const cont = last ?? (profile.classNo === 0 ? null : nextLesson(books[0] ?? booksForClass(1)[0], kid))

  // On a phone the three numbers share one small pill beside the greeting (icon and number; the label is read out).
  const stat = (icon: ReactNode, value: number, label: string) => (
    <div className="flex items-center justify-center gap-1 sm:gap-1.5 sm:rounded-2xl sm:bg-white sm:px-3 sm:py-1.5 sm:shadow-sm" title={label}>
      {icon}
      <span className="flex items-baseline gap-1 leading-tight">
        <span className="text-base font-extrabold sm:text-lg">{N(value)}</span>
        <span className="sr-only text-sm whitespace-nowrap text-ink/55 sm:not-sr-only">{label}</span>
      </span>
    </div>
  )
  const action = 'flex min-w-0 items-center gap-2 rounded-3xl px-2.5 py-1.5 shadow-[0_4px_0_rgba(0,0,0,0.1)] sm:gap-2.5 sm:px-3 sm:py-2'

  return (
    <Page className="home-page pb-5">
      <FloatingBackdrop />
      {/* The child's own row: who is learning and their numbers, kept small so the books and corners lead. */}
      <section className="home-summary mt-1 flex items-center gap-x-3 gap-y-2 sm:mt-2 sm:flex-wrap sm:gap-x-4">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <Link to="/profile" title={L('আমার প্রোফাইল', 'My profile')} className="shrink-0">
            <Avatar profile={profile} size={smUp ? 52 : 40} className="transition-transform hover:scale-110" />
          </Link>
          <div className="min-w-0">
            <h2 className="truncate text-xl leading-snug font-extrabold sm:text-2xl">{L(`হ্যালো, ${profile.name || 'বন্ধু'}!`, `Hello, ${profile.name || 'friend'}!`)}</h2>
            <p className="hidden truncate text-base leading-snug text-ink/60 sm:block">{t('tagline')}</p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2.5 rounded-2xl bg-white px-2.5 py-1.5 shadow-sm sm:gap-2 sm:bg-transparent sm:p-0 sm:shadow-none">
          {stat(<Flame size={20} className="shrink-0 text-berry" />, streak, L('দিনের ধারা', 'Day streak'))}
          {stat(<Zap size={20} className="shrink-0 text-tiger" />, kid.xp, L('পয়েন্ট', 'Points'))}
          {stat(<Star size={20} className="shrink-0 text-sun" fill="currentColor" />, totalStars(kid), L('তারা', 'Stars'))}
        </div>
      </section>

      {/* Desktop & tablet keep Goal, Continue and Today's review at the top; on phones they sit cleanly at the bottom below the modules. */}
      {smUp && (
        <section className="home-actions mt-3 grid grid-cols-[1.3fr_1fr_1fr] gap-3">
          <div className="min-w-0">
            <WeeklyGoal />
          </div>
          <MotionLink to={cont ? `/book/${cont.book.id}/${cont.no}` : '/preschool'} whileHover={{ y: -3 }} className={`${action} bg-tiger text-white`}>
            {cont ? <BookOpen className="size-7 shrink-0" /> : <Blocks className="size-7 shrink-0" />}
            <span className="min-w-0">
              <span className="block truncate text-lg leading-snug font-extrabold">{last ? L('চালিয়ে যাই', 'Continue') : cont ? L('শুরু করি', 'Start') : L('খেলে শিখি', 'Play and learn')}</span>
              <span className="block truncate text-sm leading-snug opacity-90">{cont ? lessonTitle(cont, L, N, pick) : pick(classTitle(0))}</span>
            </span>
          </MotionLink>
          <MotionLink to="/review" whileHover={{ y: -3 }} className={`${action} ${due ? 'bg-grape text-white' : 'bg-white'}`}>
            <RotateCcw className="size-7 shrink-0" />
            <span className="min-w-0">
              <span className="block truncate text-lg leading-snug font-extrabold">{L('আজকের অনুশীলন', 'Today’s review')}</span>
              <span className="block truncate text-sm leading-snug opacity-90">
                {due ? L(`${N(due)}টি প্রশ্ন অপেক্ষা করছে`, `${due} question${due > 1 ? 's' : ''} waiting`) : L('সব মনে আছে! দারুণ!', 'All remembered! Great!')}
              </span>
            </span>
          </MotionLink>
        </section>
      )}
      <section className="home-shelf mt-2.5 sm:mt-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold sm:text-2xl">{L('আমার বই', 'My books')}</h2>
          <ClassPicker value={shelf} onChange={setShelf} />
        </div>
        {shelf === 0 && (
          <div className="home-preschool mt-2 grid grid-cols-2 gap-2.5 sm:mt-3 sm:grid-cols-4 sm:gap-4">
            {modules.map((m, i) => {
              const p = moduleProgress(kid, m.id)
              const locked = isLocked(`books.c0.${m.id}`)
              return (
                <motion.div
                  key={m.id}
                  className="h-full"
                  initial={{ y: 20, opacity: 0 }}
                  animate={reduce ? { y: 0, opacity: 1 } : { y: [0, -6, 0], opacity: 1 }}
                  transition={{ opacity: { delay: i * 0.08 }, y: reduce ? { delay: i * 0.08 } : { duration: 3.4 + i * 0.4, repeat: Infinity, ease: 'easeInOut' } }}
                >
                  <MotionLink
                    to={locked ? '#' : m.id === 'rhymes' ? '/preschool/rhymes' : `/preschool/${m.id}`}
                    onClick={(e) => {
                      if (locked) e.preventDefault()
                    }}
                    aria-disabled={locked || undefined}
                    whileHover={locked ? undefined : { scale: 1.03 }}
                    whileTap={locked ? undefined : { scale: 0.97 }}
                    className={`relative flex h-full flex-row items-stretch gap-1 rounded-2xl bg-white p-1.5 shadow-[0_4px_0_rgba(0,0,0,0.08)] sm:flex-col sm:gap-3 sm:rounded-[2rem] sm:p-3 sm:shadow-[0_6px_0_rgba(0,0,0,0.08)] ${locked ? 'cursor-not-allowed opacity-75' : ''}`}
                  >
                    <span
                      className={`${m.color} relative flex aspect-[6/5] min-w-0 flex-1 items-center justify-center overflow-hidden rounded-xl shadow-sm sm:aspect-auto sm:h-36 sm:w-full sm:flex-none sm:shrink-0 sm:rounded-2xl`}
                    >
                      <img src={`${import.meta.env.BASE_URL}${m.cover}`} alt="" className={`h-full w-full object-cover ${locked ? 'opacity-55 saturate-50' : ''}`} />
                      {locked && (
                        <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-ink/80 text-white shadow-sm sm:top-2 sm:right-2 sm:size-6">
                          <Lock size={12} strokeWidth={2.5} />
                        </span>
                      )}
                    </span>
                    <span className={SPINE} style={spineColor(m.color)}>
                      <span className={`font-extrabold sm:text-2xl ${SPINE_TITLE}`}>{pick(m.title)}</span>
                      <span className={SPINE_COUNT}>{L(`${N(p.done)}/${N(p.total)}`, `${p.done}/${p.total}`)}</span>
                      <span className="hidden h-2 overflow-hidden rounded-full bg-cream sm:block sm:h-3">
                        <span className={`block h-full rounded-full ${m.color}`} style={{ width: `${p.share * 100}%` }} />
                      </span>
                      <span className="hidden text-xs text-ink/55 sm:block sm:text-sm">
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
        {shelf !== 0 && (
          <div className={`home-books mt-2 grid grid-cols-3 gap-2 sm:mt-3 ${items.length > 3 ? 'six sm:grid-cols-6 sm:gap-3' : 'sm:grid-cols-3 sm:gap-4'}`}>
            {items.map((item, i) => (
              <motion.div
                key={item.subject}
                className="h-full"
                initial={{ y: 20, opacity: 0 }}
                animate={reduce ? { y: 0, opacity: 1 } : { y: [0, -6, 0], opacity: 1 }}
                transition={{ opacity: { delay: i * 0.08 }, y: reduce ? { delay: i * 0.08 } : { duration: 3.4 + i * 0.4, repeat: Infinity, ease: 'easeInOut' } }}
              >
                <ShelfCard item={item} compact={items.length > 3} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      <div className="mt-3.5 mb-0.5 flex items-center gap-3 sm:mt-3" aria-hidden>
        <span className="h-[2px] flex-1 bg-gradient-to-r from-transparent via-ink/20 to-ink/20" />
        <span className="text-[11px] font-extrabold tracking-wider text-ink/45 uppercase">{L('আরও যা আছে', 'Explore & more')}</span>
        <span className="h-[2px] flex-1 bg-gradient-to-l from-transparent via-ink/20 to-ink/20" />
      </div>

      <HomeTiles />

      {!smUp && (
        <>
          <div className="mt-1 mb-2.5 flex items-center gap-3" aria-hidden>
            <span className="h-[2px] flex-1 bg-gradient-to-r from-transparent via-ink/20 to-ink/20" />
            <span className="text-[11px] font-extrabold tracking-wider text-ink/45 uppercase">{L('আজকের কাজ ও লক্ষ্য', 'Actions & goal')}</span>
            <span className="h-[2px] flex-1 bg-gradient-to-l from-transparent via-ink/20 to-ink/20" />
          </div>
          <section className="home-actions mb-2.5 grid grid-cols-2 gap-2">
            <MotionLink to={cont ? `/book/${cont.book.id}/${cont.no}` : '/preschool'} whileHover={{ y: -3 }} className={`${action} bg-tiger text-white`}>
              {cont ? <BookOpen className="size-5 shrink-0" /> : <Blocks className="size-5 shrink-0" />}
              <span className="min-w-0">
                <span className="block truncate text-[0.95rem] leading-snug font-extrabold">{last ? L('চালিয়ে যাই', 'Continue') : cont ? L('শুরু করি', 'Start') : L('খেলে শিখি', 'Play and learn')}</span>
                <span className="block truncate text-xs leading-snug opacity-90">{cont ? lessonTitle(cont, L, N, pick) : pick(classTitle(0))}</span>
              </span>
            </MotionLink>
            <MotionLink to="/review" whileHover={{ y: -3 }} className={`${action} ${due ? 'bg-grape text-white' : 'bg-white'}`}>
              <RotateCcw className="size-5 shrink-0" />
              <span className="min-w-0">
                <span className="block truncate text-[0.95rem] leading-snug font-extrabold">{L('আজকের অনুশীলন', 'Today’s review')}</span>
                <span className="block truncate text-xs leading-snug opacity-90">
                  {due ? L(`${N(due)}টি প্রশ্ন অপেক্ষা করছে`, `${due} question${due > 1 ? 's' : ''} waiting`) : L('সব মনে আছে! দারুণ!', 'All remembered! Great!')}
                </span>
              </span>
            </MotionLink>
          </section>
          <div className="mb-1">
            <WeeklyGoal />
          </div>
        </>
      )}

      <HomeFooter />
    </Page>
  )
}
