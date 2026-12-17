import { CircleHelp, Lock, RotateCcw, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Page } from '../components/Page'
import { activities } from '../content/activities'
import { books, lessonsOf } from '../content/curriculum'
import { preschoolQuizzes } from '../content/preschool-quiz'
import { preTeachId } from '../lib/teaching'
import { classTitle, subjectStyle } from '../content/curriculum/subjects'
import { useT } from '../i18n/useT'
import { isUnlocked, lessonMastery } from '../lib/learning'
import { useKid, useProgress } from '../lib/progress/ProgressContext'

/** Every lesson quiz in one place, by book, plus today's review. */
export function Quizzes() {
  const { L, N, pick } = useT()
  const { settings } = useProgress()
  const kid = useKid()

  return (
    <Page title={L('সব কুইজ', 'All quizzes')} backTo="/">
      <Link to="/review" className="lift mt-3 flex items-center gap-3 rounded-[2rem] bg-grape p-4 text-white shadow">
        <RotateCcw size={32} />
        <span className="text-2xl font-extrabold">{L('আজকের অনুশীলন', 'Today’s review')}</span>
      </Link>

      <section className="mt-6">
        <h2 className="text-2xl font-extrabold text-sky">{pick(classTitle(0))}</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {activities
            .filter((a) => a.quiz)
            .map((a) => {
              const stars = kid.lessons[preTeachId(a.id)]?.stars ?? 0
              return (
                <Link key={a.id} to={a.path} className="lift flex items-center gap-3 rounded-3xl bg-white p-3 shadow">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-grape text-white">
                    <CircleHelp size={24} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-lg font-bold">{pick(a.title)}</span>
                    <span className="block text-sm text-ink/60">{L(`${N(preschoolQuizzes[a.id].length)}টি প্রশ্ন`, `${preschoolQuizzes[a.id].length} questions`)}</span>
                  </span>
                  {stars > 0 && (
                    <span className="flex shrink-0">
                      {[1, 2, 3].map((i) => (
                        <Star key={i} size={16} className={i <= stars ? 'text-sun' : 'text-ink/15'} fill="currentColor" strokeWidth={1.2} />
                      ))}
                    </span>
                  )}
                </Link>
              )
            })}
        </div>
      </section>

      {books.map((book) => {
        const withQuiz = lessonsOf(book).filter((l) => l.content?.quiz?.length)
        if (!withQuiz.length) return null
        const s = subjectStyle[book.subject]
        return (
          <section key={book.id} className="mt-6">
            <h2 className={`text-2xl font-extrabold ${s.text}`}>
              {pick(s.title)} · {pick(classTitle(book.classNo))}
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {withQuiz.map((l) => {
                const open = isUnlocked(l, kid, settings)
                const m = lessonMastery(l, kid) ?? 0
                const stars = kid.lessons[l.id]?.stars ?? 0
                return (
                  <Link
                    key={l.id}
                    to={open ? `/book/${book.id}/${l.no}?step=quiz` : `/book/${book.id}/${l.no}`}
                    className={`lift flex items-center gap-3 rounded-3xl bg-white p-3 shadow ${open ? '' : 'opacity-55'}`}
                  >
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white ${open ? 'bg-grape' : 'bg-ink/30'}`}>
                      {open ? <CircleHelp size={24} /> : <Lock size={20} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-lg font-bold">
                        {L(`পাঠ ${N(l.no)}`, `Lesson ${l.no}`)}: {pick(l.title)}
                      </span>
                      <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-cream">
                        <span className="block h-full rounded-full bg-leaf" style={{ width: `${m * 100}%` }} />
                      </span>
                    </span>
                    {stars > 0 && (
                      <span className="flex shrink-0">
                        {[1, 2, 3].map((i) => (
                          <Star key={i} size={16} className={i <= stars ? 'text-sun' : 'text-ink/15'} fill="currentColor" strokeWidth={1.2} />
                        ))}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          </section>
        )
      })}
    </Page>
  )
}
