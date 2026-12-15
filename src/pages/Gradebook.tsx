import { ChevronDown, ChevronRight, CircleHelp, Play, RotateCcw, Star, Trophy, Zap } from 'lucide-react'
import { Fragment, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { GradeBadge } from '../components/GradeBadge'
import { Page } from '../components/Page'
import { QuizHistory } from '../components/QuizHistory'
import { modules } from '../content/activities'
import { books } from '../content/curriculum'
import { classTitle, subjectStyle } from '../content/curriculum/subjects'
import { useT } from '../i18n/useT'
import { attemptsFor, bookGrade, type LessonGrade } from '../lib/grades'
import { lessonTitle } from '../lib/learning'
import { preschoolGrade, type ActivityGrade } from '../lib/preschool'
import { useProgress } from '../lib/progress/ProgressContext'
import { emptyKid } from '../lib/progress/ProgressStore'
import { gradeFor } from '../lib/srs'

/**
 * The gradebook: for every book, unit and lesson, how many tries, the best and latest grade,
 * stars and points. `?kid=<id>` shows another learner (for grown-ups and teachers).
 */
export function Gradebook() {
  const { L, N, pick } = useT()
  const data = useProgress()
  const [params, setParams] = useSearchParams()
  const kidId = params.get('kid') ?? data.activeId ?? data.profiles[0]?.id ?? null
  const profile = data.profiles.find((p) => p.id === kidId)
  const kid = (kidId && data.kids[kidId]) || emptyKid()

  const pre = preschoolGrade(kid)
  const quizzes = kid.log.filter((l) => l.asked > 0)
  // Lesson quizzes, the daily review, and Pre-School (its quizzes are counted in `pre`).
  const notPre = quizzes.filter((l) => !l.lessonId?.startsWith('pre:'))
  const points = notPre.reduce((n, l) => n + l.xp, 0) + pre.points
  const asked = notPre.reduce((n, l) => n + l.asked, 0) + pre.rounds
  const right = notPre.reduce((n, l) => n + l.firstTry, 0) + pre.firstTry
  const overall = asked ? right / asked : null
  // The learner's own class, plus books of another class they have already tried
  // (a child may try harder lessons). "Show all classes" lists the rest too.
  const [allClasses, setAllClasses] = useState(false)
  const ownClass = profile?.classNo
  const allGrades = books.map((b) => bookGrade(kid, b)).filter((g) => g.withQuiz > 0 || g.attempted > 0)
  const gradebooks = allGrades.filter((g) => allClasses || ownClass === undefined || g.book.classNo === ownClass || g.attempted > 0)
  const showPre = allClasses || ownClass === undefined || ownClass === 0 || pre.tried > 0
  const hidden = allGrades.length - gradebooks.length + (showPre ? 0 : 1)
  const review = attemptsFor(kid, null)
  // Every subject starts closed; tap it to open or close it.
  const [opened, setOpened] = useState<Record<string, boolean>>({})
  const isOpen = (id: string) => opened[id] ?? false

  return (
    <Page title={L('গ্রেডবুক', 'Gradebook')} backTo="/">
      {data.profiles.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {data.profiles.map((p) => (
            <button
              key={p.id}
              onClick={() => setParams({ kid: p.id }, { replace: true })}
              className={`flex items-center gap-2 rounded-full py-1 pl-1 pr-4 text-lg font-bold shadow ${p.id === kidId ? 'bg-ink text-white' : 'bg-white'}`}
            >
              <Avatar profile={p} size={30} /> {p.name || L('শিক্ষার্থী', 'Learner')}
            </button>
          ))}
        </div>
      )}

      <section className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile icon={<Trophy className="text-sun" />} label={L('সব মিলিয়ে গ্রেড', 'Overall grade')}>
          <GradeBadge grade={overall === null ? null : gradeFor(overall)} size={44} />
        </Tile>
        <Tile icon={<CircleHelp className="text-grape" />} label={L('প্রথমবারেই ঠিক', 'Right first time')}>
          {overall === null ? '–' : `${N(Math.round(overall * 100))}%`}
        </Tile>
        <Tile icon={<RotateCcw className="text-sky" />} label={L('কুইজ খেলা', 'Quizzes taken')}>
          {N(quizzes.length)}
        </Tile>
        <Tile icon={<Zap className="text-tiger" />} label={L('পয়েন্ট', 'Points')}>
          {N(points)}
        </Tile>
      </section>
      {profile && quizzes.length === 0 && pre.rounds === 0 && (
        <p className="mt-4 rounded-3xl bg-white p-4 text-lg shadow">
          {L(
            `${profile.name || 'শিক্ষার্থী'} এখনো কোনো কুইজ খেলেনি। কুইজ খেললে এখানে প্রতিটি পাঠের গ্রেড দেখা যাবে।`,
            `${profile.name || 'This learner'} has not taken a quiz yet. Grades for each lesson will show here.`,
          )}
        </p>
      )}

      {showPre && (
        <section className="mt-6 overflow-hidden rounded-[2rem] bg-white shadow">
          <button
            onClick={() => setOpened((o) => ({ ...o, preschool: !isOpen('preschool') }))}
            aria-expanded={isOpen('preschool')}
            className="flex w-full flex-wrap items-center gap-3 bg-sky p-4 text-left text-white"
          >
            {isOpen('preschool') ? <ChevronDown size={26} className="shrink-0" /> : <ChevronRight size={26} className="shrink-0" />}
            <h2 className="flex-1 text-2xl font-extrabold">{pick(classTitle(0))}</h2>
            <span className="text-lg font-bold">{L(`${N(pre.total)}টি খেলার ${N(pre.tried)}টি শুরু`, `${pre.tried}/${pre.total} activities started`)}</span>
            {pre.average !== null && <span className="text-lg font-bold">{N(Math.round(pre.average * 100))}%</span>}
            <span className="flex items-center gap-1 text-lg font-bold">
              <Zap size={18} /> {N(pre.points)}
            </span>
            <GradeBadge grade={pre.grade} size={40} />
          </button>
          {isOpen('preschool') && (
            <>
              <div className="hidden grid-cols-[1fr_5rem_5rem_4rem_5rem_4rem] gap-2 border-b border-ink/10 px-4 py-2 text-sm font-bold text-ink/60 sm:grid">
                <span>{L('খেলা', 'Game')}</span>
                <span className="text-center">{L('খেলেছে', 'Played')}</span>
                <span className="text-center">{L('প্রথমবারে ঠিক', 'First try')}</span>
                <span className="text-center">{L('গ্রেড', 'Grade')}</span>
                <span className="text-center">{L('তারা', 'Stars')}</span>
                <span className="text-right">{L('পয়েন্ট', 'Points')}</span>
              </div>
              <ul>
                {pre.modules.map((m) => (
                  <Fragment key={m.id}>
                    <li className="bg-cream/60 px-4 py-1 text-lg font-extrabold">{pick(modules.find((x) => x.id === m.id)!.title)}</li>
                    {m.rows.map((r) => (
                      <PlayRow key={r.activity.id} r={r} kid={kid} kidParam={params.get('kid')} />
                    ))}
                  </Fragment>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {gradebooks.map((g) => {
        const s = subjectStyle[g.book.subject]
        let unitShown: number | undefined
        return (
          <section key={g.book.id} className="mt-6 overflow-hidden rounded-[2rem] bg-white shadow">
            <button
              onClick={() => setOpened((o) => ({ ...o, [g.book.id]: !isOpen(g.book.id) }))}
              aria-expanded={isOpen(g.book.id)}
              className={`flex w-full flex-wrap items-center gap-3 p-4 text-left ${s.bg} text-white`}
            >
              {isOpen(g.book.id) ? <ChevronDown size={26} className="shrink-0" /> : <ChevronRight size={26} className="shrink-0" />}
              <h2 className="flex-1 text-2xl font-extrabold">
                {pick(s.title)} · {pick(classTitle(g.book.classNo))}
              </h2>
              <span className="text-lg font-bold">{L(`${N(g.attempted)}/${N(g.withQuiz)} পাঠের কুইজ`, `${g.attempted}/${g.withQuiz} lesson quizzes`)}</span>
              {g.average !== null && <span className="text-lg font-bold">{N(Math.round(g.average * 100))}%</span>}
              <span className="flex items-center gap-1 text-lg font-bold">
                <Zap size={18} /> {N(g.points)}
              </span>
              <GradeBadge grade={g.grade} size={40} />
            </button>
            {isOpen(g.book.id) && (
              <>
                <div className="hidden grid-cols-[1fr_4rem_5rem_4rem_5rem_4rem] gap-2 border-b border-ink/10 px-4 py-2 text-sm font-bold text-ink/60 sm:grid">
                  <span>{L('পাঠ', 'Lesson')}</span>
                  <span className="text-center">{L('চেষ্টা', 'Tries')}</span>
                  <span className="text-center">{L('সেরা', 'Best')}</span>
                  <span className="text-center">{L('শেষবার', 'Latest')}</span>
                  <span className="text-center">{L('তারা', 'Stars')}</span>
                  <span className="text-right">{L('পয়েন্ট', 'Points')}</span>
                </div>
                <ul>
                  {g.rows.map((r) => {
                    const unit = r.lesson.unit
                    const head = unit && unit.no !== unitShown ? unit : null
                    if (unit) unitShown = unit.no
                    return (
                      <Fragment key={r.lesson.id}>
                        {head && (
                          <li className="bg-cream/60 px-4 py-1 text-lg font-extrabold">
                            {L(`ইউনিট ${N(head.no)}`, `Unit ${head.no}`)}: {pick(head.title)}
                          </li>
                        )}
                        <Row r={r} kid={kid} kidParam={params.get('kid')} />
                      </Fragment>
                    )
                  })}
                </ul>
              </>
            )}
          </section>
        )
      })}

      {ownClass !== undefined && (hidden > 0 || allClasses) && (
        <button onClick={() => setAllClasses(!allClasses)} className="lift mt-6 flex items-center gap-2 rounded-full bg-white px-5 py-2 text-lg font-bold shadow">
          {allClasses ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
          {allClasses
            ? L(`শুধু ${pick(classTitle(ownClass))} আর চেষ্টা করা বই দেখাও`, `Show only ${pick(classTitle(ownClass))} and books tried`)
            : L(`অন্য শ্রেণির বইও দেখাও (${N(hidden)})`, `Show other class books too (${hidden})`)}
        </button>
      )}

      {review.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-2xl font-extrabold">{L('দৈনিক অনুশীলন', 'Daily review')}</h2>
          <QuizHistory kid={kid} lessonId={null} />
        </section>
      )}
    </Page>
  )
}

function PlayRow({ r, kid, kidParam }: { r: ActivityGrade; kid: ReturnType<typeof emptyKid>; kidParam: string | null }) {
  const { L, N, pick } = useT()
  const [open, setOpen] = useState(false)
  // Quizzes: runs taken (tap to see each one). Games: rounds. Cards: opened out of all.
  const played = r.activity.quiz
    ? r.quizzes
      ? L(`${N(r.quizzes)}টি কুইজ`, `${r.quizzes} quiz${r.quizzes > 1 ? 'zes' : ''}`)
      : '–'
    : r.rounds
      ? N(r.rounds)
      : r.seen !== null && r.total !== null
        ? `${N(r.seen)}/${N(r.total)}`
        : '–'
  const canOpen = !!r.activity.quiz && r.quizzes > 0
  return (
    <li className="border-b border-ink/5 last:border-0">
      <div className="grid grid-cols-[1fr_auto] items-center gap-2 px-4 py-2 sm:grid-cols-[1fr_5rem_5rem_4rem_5rem_4rem]">
        <button
          onClick={() => canOpen && setOpen(!open)}
          aria-expanded={canOpen ? open : undefined}
          className={`flex min-w-0 items-center gap-2 text-left text-lg ${r.tried ? 'font-bold' : 'text-ink/50'}`}
        >
          {canOpen ? open ? <ChevronDown size={18} className="shrink-0" /> : <ChevronRight size={18} className="shrink-0" /> : <span className="w-[18px] shrink-0" />}
          <span className="truncate">{pick(r.activity.title)}</span>
          <span className="text-sm font-normal text-ink/50 sm:hidden">{played}</span>
        </button>
        <span className="flex items-center gap-2 sm:hidden">
          <GradeBadge grade={r.grade} size={30} />
          {!kidParam && (
            <Link to={r.activity.path} className="rounded-full bg-grape p-2 text-white shadow" aria-label={L('খেলি', 'Play')}>
              <Play size={16} />
            </Link>
          )}
        </span>
        <span className="hidden text-center text-lg sm:block">{played}</span>
        <span className="hidden text-center text-lg sm:block">{r.share === null ? '–' : `${N(Math.round(r.share * 100))}%`}</span>
        <span className="hidden justify-center sm:flex">
          <GradeBadge grade={r.grade} size={28} />
        </span>
        <span className="hidden items-center justify-center gap-1 text-lg sm:flex">
          <Star size={16} className={r.stars ? 'text-sun' : 'text-ink/15'} fill="currentColor" strokeWidth={1} /> {N(r.stars)}
        </span>
        <span className="hidden items-center justify-end gap-2 text-lg sm:flex">
          {N(r.points)}
          {!kidParam && (
            <Link to={r.activity.path} className="lift rounded-full bg-grape p-1.5 text-white shadow" aria-label={L('খেলি', 'Play')}>
              <Play size={14} />
            </Link>
          )}
        </span>
      </div>
      {open && (
        <div className="px-4 pb-3">
          <QuizHistory kid={kid} lessonId={`pre:${r.activity.id}`} />
        </div>
      )}
    </li>
  )
}

function Tile({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-3xl bg-white p-3 text-center shadow">
      {icon}
      <b className="flex min-h-11 items-center text-3xl">{children}</b>
      <span className="text-sm text-ink/70">{label}</span>
    </div>
  )
}

function Row({ r, kid, kidParam }: { r: LessonGrade; kid: ReturnType<typeof emptyKid>; kidParam: string | null }) {
  const { L, N, pick } = useT()
  const [open, setOpen] = useState(false)
  const tried = r.tries > 0
  const quizLink = `/book/${r.lesson.book.id}/${r.lesson.no}?step=quiz`
  return (
    <li className="border-b border-ink/5 last:border-0">
      <div className="grid grid-cols-[1fr_auto] items-center gap-2 px-4 py-2 sm:grid-cols-[1fr_4rem_5rem_4rem_5rem_4rem]">
        <button onClick={() => tried && setOpen(!open)} className={`flex min-w-0 items-center gap-2 text-left text-lg ${tried ? 'font-bold' : 'text-ink/50'}`} aria-expanded={open}>
          {tried ? open ? <ChevronDown size={18} className="shrink-0" /> : <ChevronRight size={18} className="shrink-0" /> : <span className="w-[18px] shrink-0" />}
          <span className="truncate">{lessonTitle(r.lesson, L, N, pick)}</span>
        </button>
        {/* Phones: grade and a play button only; the rest is in the expanded history. */}
        <span className="flex items-center gap-2 sm:hidden">
          <GradeBadge grade={r.bestGrade} size={30} />
          {!kidParam && r.lesson.content?.quiz?.length ? (
            <Link to={quizLink} className="rounded-full bg-grape p-2 text-white shadow" aria-label={L('কুইজ খেলি', 'Take the quiz')}>
              <Play size={16} />
            </Link>
          ) : null}
        </span>
        <span className="hidden text-center text-lg sm:block">{tried ? N(r.tries) : '–'}</span>
        <span className="hidden items-center justify-center gap-1 sm:flex">
          <GradeBadge grade={r.bestGrade} size={28} />
          {r.best !== null && <span className="text-sm text-ink/60">{N(Math.round(r.best * 100))}%</span>}
        </span>
        <span className="hidden justify-center sm:flex">
          <GradeBadge grade={r.lastGrade} size={28} />
        </span>
        <span className="hidden justify-center sm:flex" aria-label={`${r.stars} stars`}>
          {[1, 2, 3].map((n) => (
            <Star key={n} size={16} className={n <= r.stars ? 'text-sun' : 'text-ink/15'} fill="currentColor" strokeWidth={1} />
          ))}
        </span>
        <span className="hidden items-center justify-end gap-2 text-lg sm:flex">
          {N(r.points)}
          {!kidParam && r.lesson.content?.quiz?.length ? (
            <Link to={quizLink} className="lift rounded-full bg-grape p-1.5 text-white shadow" aria-label={L('কুইজ খেলি', 'Take the quiz')}>
              <Play size={14} />
            </Link>
          ) : null}
        </span>
      </div>
      {open && (
        <div className="px-4 pb-3">
          <QuizHistory kid={kid} lessonId={r.lesson.id} />
        </div>
      )}
    </li>
  )
}
