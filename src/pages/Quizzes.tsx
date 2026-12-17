import { ChevronDown, CircleHelp, Lock, RotateCcw, Star } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Page } from '../components/Page'
import { activities, modules } from '../content/activities'
import { books, lessonsOf } from '../content/curriculum'
import { preschoolQuizzes } from '../content/preschool-quiz'
import { preTeachId } from '../lib/teaching'
import { classNos, classTitle, subjectStyle } from '../content/curriculum/subjects'
import type { ClassNo } from '../content/curriculum/types'
import { useT } from '../i18n/useT'
import { isUnlocked, lessonMastery } from '../lib/learning'
import { useKid, useProfile, useProgress } from '../lib/progress/ProgressContext'

const KEY = 'khelaghor.quizzes.open'
/** Which classes and subjects are open, kept for this visit so coming back from a quiz keeps the place. */
function useOpen() {
  const [open, setOpen] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Record<string, boolean>
    } catch {
      return {}
    }
  })
  const toggle = (id: string) =>
    setOpen((o) => {
      const next = { ...o, [id]: !o[id] }
      try {
        sessionStorage.setItem(KEY, JSON.stringify(next))
      } catch {
        /* storage blocked: still works for this page */
      }
      return next
    })
  return [open, toggle] as const
}

type Group = { id: string; title: string; color: string; count: number; body: ReactNode }

/**
 * Every quiz in one place: classes first, then the subjects of a class, then its quizzes.
 * Everything starts closed so the page is short; the learner's own class is marked.
 */
export function Quizzes() {
  const { L, N, pick } = useT()
  const { settings } = useProgress()
  const kid = useKid()
  const profile = useProfile()
  const [open, toggle] = useOpen()

  const stars3 = (stars: number) =>
    stars > 0 && (
      <span className="flex shrink-0">
        {[1, 2, 3].map((i) => (
          <Star key={i} size={16} className={i <= stars ? 'text-sun' : 'text-ink/15'} fill="currentColor" strokeWidth={1.2} />
        ))}
      </span>
    )

  const groupsFor = (c: ClassNo): Group[] => {
    if (c === 0) {
      return modules
        .map((m) => {
          const list = activities.filter((a) => a.quiz && a.module === m.id)
          return {
            id: `pre-${m.id}`,
            title: pick(m.title),
            color: m.color,
            count: list.length,
            body: list.map((a) => (
              <Link key={a.id} to={a.path} className="lift flex items-center gap-3 rounded-3xl bg-white p-3 shadow">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-grape text-white">
                  <CircleHelp size={24} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-lg font-bold">{pick(a.title)}</span>
                  <span className="block text-sm text-ink/60">{L(`${N(preschoolQuizzes[a.id].length)}টি প্রশ্ন`, `${preschoolQuizzes[a.id].length} questions`)}</span>
                </span>
                {stars3(kid.lessons[preTeachId(a.id)]?.stars ?? 0)}
              </Link>
            )),
          }
        })
        .filter((g) => g.count > 0)
    }
    return books
      .filter((b) => b.classNo === c)
      .map((book) => {
        const s = subjectStyle[book.subject]
        const withQuiz = lessonsOf(book).filter((l) => l.content?.quiz?.length)
        return {
          id: book.id,
          title: pick(s.title),
          color: s.bg,
          count: withQuiz.length,
          body: withQuiz.map((l) => {
            const unlocked = isUnlocked(l, kid, settings)
            const m = lessonMastery(l, kid) ?? 0
            return (
              <Link
                key={l.id}
                to={unlocked ? `/book/${book.id}/${l.no}?step=quiz` : `/book/${book.id}/${l.no}`}
                className={`lift flex items-center gap-3 rounded-3xl bg-white p-3 shadow ${unlocked ? '' : 'opacity-55'}`}
              >
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white ${unlocked ? 'bg-grape' : 'bg-ink/30'}`}>
                  {unlocked ? <CircleHelp size={24} /> : <Lock size={20} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-lg font-bold">
                    {L(`পাঠ ${N(l.no)}`, `Lesson ${l.no}`)}: {pick(l.title)}
                  </span>
                  <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-cream">
                    <span className="block h-full rounded-full bg-leaf" style={{ width: `${m * 100}%` }} />
                  </span>
                </span>
                {stars3(kid.lessons[l.id]?.stars ?? 0)}
              </Link>
            )
          }),
        }
      })
      .filter((g) => g.count > 0)
  }

  return (
    <Page title={L('সব কুইজ', 'All quizzes')} backTo="/">
      <Link to="/review" className="lift mt-3 flex items-center gap-3 rounded-[2rem] bg-grape p-4 text-white shadow">
        <RotateCcw size={32} className="shrink-0" />
        <span className="text-2xl font-extrabold">{L('আজকের অনুশীলন', 'Today’s review')}</span>
      </Link>

      <div className="mt-5 flex flex-col gap-3 pb-6">
        {classNos.map((c) => {
          const groups = groupsFor(c)
          const total = groups.reduce((n, g) => n + g.count, 0)
          const id = `class-${c}`
          const isOpen = !!open[id]
          const mine = profile?.classNo === c
          return (
            <section key={c} className="overflow-hidden rounded-[2rem] bg-white/70 shadow">
              <button onClick={() => toggle(id)} aria-expanded={isOpen} className="flex w-full items-center gap-3 bg-white p-4 text-left">
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-2xl font-extrabold">{pick(classTitle(c))}</span>
                    {mine && <span className="rounded-full bg-tiger/15 px-2.5 py-0.5 text-sm font-bold text-tiger">{L('আমার শ্রেণি', 'My class')}</span>}
                  </span>
                  <span className="block text-base text-ink/60">
                    {total ? L(`${N(groups.length)}টি বিষয় · ${N(total)}টি কুইজ`, `${groups.length} subject${groups.length > 1 ? 's' : ''} · ${total} quizzes`) : L('শীঘ্রই আসছে', 'Coming soon')}
                  </span>
                </span>
                <ChevronDown size={26} className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && (
                <div className="flex flex-col gap-2 p-3">
                  {!groups.length && <p className="rounded-3xl bg-cream/80 p-4 text-center text-lg text-ink/70">{L('এই শ্রেণির কুইজ শীঘ্রই আসছে।', 'Quizzes for this class are coming soon.')}</p>}
                  {groups.map((g) => {
                    const gOpen = !!open[g.id]
                    return (
                      <div key={g.id} className="overflow-hidden rounded-3xl bg-white shadow-sm">
                        <button onClick={() => toggle(g.id)} aria-expanded={gOpen} className="flex w-full items-center gap-3 p-3 text-left">
                          <span className={`size-4 shrink-0 rounded-full ${g.color}`} />
                          <span className="min-w-0 flex-1 truncate text-xl font-extrabold">{g.title}</span>
                          <span className="shrink-0 rounded-full bg-cream px-2.5 py-0.5 text-sm font-bold text-ink/60">{L(`${N(g.count)}টি কুইজ`, `${g.count} quizzes`)}</span>
                          <ChevronDown size={22} className={`shrink-0 transition-transform ${gOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {gOpen && <div className="grid grid-cols-1 gap-3 bg-cream/40 p-3 sm:grid-cols-2">{g.body}</div>}
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          )
        })}
      </div>
    </Page>
  )
}
