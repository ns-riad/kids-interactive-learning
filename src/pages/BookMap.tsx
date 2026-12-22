import { ArrowRight, BookOpen, CircleHelp, ClipboardList, Lock, Star } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { Fragment, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Page } from '../components/Page'
import { bookById, coverUrl, lessonsOf } from '../content/curriculum'
import { parsePageNumber } from '../content/numbers'
import { classTitle, subjectStyle } from '../content/curriculum/subjects'
import { useT } from '../i18n/useT'
import { bookPagePath, bookProgress, isDone, isUnlocked, lessonMastery, nextLesson } from '../lib/learning'
import { useTeaching } from '../lib/teaching'
import { useLocks } from '../lib/site/features'
import { useKid, useProgress } from '../lib/progress/ProgressContext'

/** A book as a path of lessons, like a map: done lessons have stars, the next one glows. */
export function BookMap() {
  const { bookId = '' } = useParams()
  const book = bookById(bookId)
  const { L, N, pick } = useT()
  const { settings } = useProgress()
  const kid = useKid()
  const teaching = useTeaching()
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const [pageDraft, setPageDraft] = useState('')
  const { isLocked } = useLocks()
  if (!book || isLocked(`books.c${book.classNo}.${book.id}`)) return <Navigate to="/" replace />

  const style = subjectStyle[book.subject]
  const lessons = lessonsOf(book)
  const prog = bookProgress(book, kid)
  const upNext = nextLesson(book, kid)
  const num = (n: number) => (book.lang === 'bn' ? N(n) : String(n))

  const jumpPage = (e: FormEvent) => {
    e.preventDefault()
    const parsed = parsePageNumber(pageDraft)
    if (parsed === null) return
    navigate(bookPagePath(book, parsed, kid, settings, !!teaching))
  }

  return (
    <Page title={`${pick(style.title)} · ${pick(classTitle(book.classNo))}`} backTo="/">
      <section className="mt-2 flex flex-col gap-3 rounded-[2rem] bg-white p-4 shadow">
        <div className="flex items-center gap-4">
          <img src={coverUrl(book)} alt="" className="h-32 w-24 shrink-0 rounded-xl object-cover shadow sm:h-40 sm:w-30" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <h2 className="text-2xl font-extrabold sm:text-3xl">{pick(book.title)}</h2>
            <p className="text-lg text-ink/70">{L(`${N(prog.done)}টি পাঠ শেষ, মোট ${N(prog.total)}টি`, `${prog.done} of ${prog.total} lessons done`)}</p>
            <div className="h-4 overflow-hidden rounded-full bg-cream">
              <motion.div className={`h-full rounded-full ${style.bg}`} initial={{ width: 0 }} animate={{ width: `${prog.share * 100}%` }} />
            </div>
            {prog.mastery !== null && (
              <p className="text-base text-ink/60">
                {L('কুইজের প্রশ্ন ভালোভাবে শেখা:', 'Quiz questions learned well:')} {N(Math.round(prog.mastery * 100))}%
              </p>
            )}
          </div>
        </div>
        <div className="grid w-full grid-cols-2 gap-2" data-cover-actions>
          <Link
            to={`/book/${book.id}/${upNext.no}`}
            className={`lift flex min-w-0 items-center justify-center gap-1.5 rounded-full border-2 border-transparent ${style.bg} px-3 py-2 text-base font-bold whitespace-nowrap text-white shadow sm:gap-2 sm:text-xl`}
          >
            <BookOpen size={20} className="shrink-0" /> {prog.done ? L('চালিয়ে যাই', 'Continue') : L('শুরু করি', 'Start')}
          </Link>
          <Link
            to="/grades"
            className="lift flex min-w-0 items-center justify-center gap-1.5 rounded-full border-2 border-ink/10 bg-white px-3 py-2 text-base font-bold whitespace-nowrap shadow-sm sm:gap-2 sm:text-xl"
          >
            <ClipboardList size={20} className="shrink-0" /> {L('গ্রেডবুক', 'Gradebook')}
          </Link>
        </div>
        <form onSubmit={jumpPage} className="flex items-center justify-between gap-2 rounded-2xl bg-cream/70 px-3 py-2">
          <label htmlFor="book-page-jump" className="min-w-0 truncate text-sm font-bold text-ink/75 sm:text-base">
            {L(`পৃষ্ঠায় যান (১-${N(book.lastPage)})`, `Go to page (1-${book.lastPage})`)}
          </label>
          <div className="flex shrink-0 items-center gap-1.5">
            <input
              id="book-page-jump"
              type="text"
              inputMode="numeric"
              value={pageDraft}
              onChange={(e) => setPageDraft(e.target.value)}
              placeholder={L(`১-${N(book.lastPage)}`, `1-${book.lastPage}`)}
              className="w-16 rounded-xl border border-ink/15 bg-white px-2 py-1 text-center text-base font-bold focus:border-tiger focus:outline-none focus:ring-2 focus:ring-tiger/30 sm:w-20 sm:px-2.5"
            />
            <button type="submit" className="lift flex items-center gap-1 rounded-xl bg-tiger px-3 py-1 text-sm font-bold text-white shadow-sm sm:text-base">
              {L('যান', 'Go')} <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </section>

      <ol className="relative mx-auto mt-6 flex max-w-xl flex-col gap-3 pb-10">
        {lessons.map((l, i) => {
          const open = !isLocked(`books.c${book.classNo}.${book.id}.${l.no}`) && isUnlocked(l, kid, settings)
          const done = isDone(l, kid)
          const stars = kid.lessons[l.id]?.stars ?? 0
          const m = lessonMastery(l, kid)
          const isNext = l.id === upNext.id && !done
          const showUnit = l.unit && l.unitLesson === 1
          // Gentle zigzag, like a path.
          const shift = ['sm:ml-0', 'sm:ml-10', 'sm:ml-20', 'sm:ml-10'][i % 4]
          return (
            <Fragment key={l.id}>
              {showUnit && (
                <li className="mt-4 rounded-2xl bg-white/70 px-4 py-2 text-center text-xl font-extrabold text-ink/70">
                  {L(`ইউনিট ${N(l.unit!.no)}`, `Unit ${l.unit!.no}`)}: {pick(l.unit!.title)}
                </li>
              )}
              <motion.li
                className={shift}
                initial={{ opacity: 0, x: -20 }}
                animate={isNext && !reduce ? { opacity: 1, x: 0, scale: [1, 1.03, 1] } : { opacity: 1, x: 0 }}
                transition={isNext && !reduce ? { scale: { duration: 2, repeat: Infinity }, opacity: { delay: Math.min(i, 12) * 0.03 } } : { delay: Math.min(i, 12) * 0.03 }}
              >
                <div className="flex items-center gap-2 sm:w-[85%]">
                  <Link
                    to={`/book/${book.id}/${l.no}`}
                    className={`lift flex min-w-0 flex-1 items-center gap-3 rounded-3xl p-3 shadow ${isNext ? 'bg-white ring-4 ring-sun' : open ? 'bg-white' : 'bg-white/50 text-ink/50'}`}
                  >
                    <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-2xl font-extrabold ${done ? `${style.bg} text-white` : open ? 'bg-cream' : 'bg-ink/10'}`}>
                      {open ? num(l.unitLesson ?? l.no) : <Lock size={22} />}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-xl font-bold">{pick(l.title)}</span>
                      <span className="flex items-center gap-2 text-sm text-ink/55">
                        {L('পৃষ্ঠা', 'Page')} {N(l.pages[0])}
                        {l.content && <span className="rounded-full bg-grape/10 px-2 text-grape">{L('খেলা ও কুইজ', 'Games & quiz')}</span>}
                      </span>
                      {m !== null && m > 0 && (
                        <span className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-cream">
                          <span className="block h-full rounded-full bg-leaf" style={{ width: `${m * 100}%` }} />
                        </span>
                      )}
                    </span>
                    {done && (
                      <span className="flex shrink-0" aria-label={`${stars} stars`}>
                        {[1, 2, 3].map((s) => (
                          <Star key={s} size={18} className={s <= stars ? 'text-sun' : 'text-ink/15'} fill="currentColor" strokeWidth={1.2} />
                        ))}
                      </span>
                    )}
                  </Link>
                  {open && l.content?.quiz?.length ? (
                    <Link
                      to={`/book/${book.id}/${l.no}?step=quiz`}
                      className="lift flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-grape text-white shadow"
                      title={L('সরাসরি কুইজ', 'Quiz')}
                      aria-label={L('সরাসরি কুইজ', 'Quiz')}
                    >
                      <CircleHelp size={22} />
                      <span className="text-[11px] leading-none font-bold">{L('কুইজ', 'Quiz')}</span>
                    </Link>
                  ) : null}
                </div>
              </motion.li>
            </Fragment>
          )
        })}
      </ol>
    </Page>
  )
}
