import { Check, ChevronDown, ChevronRight, CircleHelp, FlaskConical, House, Play, RotateCcw, Star, Trophy, Zap } from 'lucide-react'
import { Fragment, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { GradeBadge } from '../components/GradeBadge'
import { LiveResults } from '../components/LiveResults'
import { Page } from '../components/Page'
import { QuizHistory } from '../components/QuizHistory'
import { modules } from '../content/activities'
import { books } from '../content/curriculum'
import { catalogue } from '../content/science'
import { classTitle, subjectStyle } from '../content/curriculum/subjects'
import { useT } from '../i18n/useT'
import { attemptsFor, bookGrade, type LessonGrade } from '../lib/grades'
import { lessonTitle } from '../lib/learning'
import { preschoolGrade, type ActivityGrade } from '../lib/preschool'
import { useProgress } from '../lib/progress/ProgressContext'
import { emptyKid, type Profile } from '../lib/progress/ProgressStore'
import { gradeBands, gradeFor, type Grade } from '../lib/srs'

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
      {data.profiles.length > 1 && <LearnerPicker profiles={data.profiles} current={kidId} onPick={(id) => setParams({ kid: id }, { replace: true })} />}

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
      {profile && quizzes.length === 0 && pre.rounds === 0 && !kid.live?.length && (
        <p className="mt-4 rounded-3xl bg-white p-4 text-lg shadow">
          {L(
            `${profile.name || 'শিক্ষার্থী'} এখনো কোনো কুইজ খেলেনি। কুইজ খেললে এখানে প্রতিটি পাঠের গ্রেড দেখা যাবে।`,
            `${profile.name || 'This learner'} has not taken a quiz yet. Grades for each lesson will show here.`,
          )}
        </p>
      )}

      {kid.live && kid.live.length > 0 && <LiveResults live={kid.live} />}

      {showPre && (
        <section className="mt-6 overflow-hidden rounded-[2rem] bg-white shadow">
          <BookHeader
            open={isOpen('preschool')}
            onToggle={() => setOpened((o) => ({ ...o, preschool: !isOpen('preschool') }))}
            bg="bg-sky"
            title={pick(classTitle(0))}
            count={L(`${N(pre.total)}টি খেলার ${N(pre.tried)}টি শুরু`, `${pre.tried}/${pre.total} activities started`)}
            average={pre.average}
            points={pre.points}
            grade={pre.grade}
          />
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
            <BookHeader
              open={isOpen(g.book.id)}
              onToggle={() => setOpened((o) => ({ ...o, [g.book.id]: !isOpen(g.book.id) }))}
              bg={s.bg}
              title={`${pick(s.title)} · ${pick(classTitle(g.book.classNo))}`}
              count={L(`${N(g.attempted)}/${N(g.withQuiz)} পাঠের কুইজ`, `${g.attempted}/${g.withQuiz} lesson quizzes`)}
              average={g.average}
              points={g.points}
              grade={g.grade}
            />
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

      <ScienceGrades kid={kid} open={isOpen('science')} onToggle={() => setOpened((o) => ({ ...o, science: !isOpen('science') }))} />

      {ownClass !== undefined && (hidden > 0 || allClasses) && (
        <button onClick={() => setAllClasses(!allClasses)} className="lift mt-6 flex items-center gap-2 rounded-full bg-white px-5 py-2 text-lg font-bold shadow">
          {allClasses ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
          {allClasses
            ? L(`শুধু ${pick(classTitle(ownClass))} আর চেষ্টা করা বই দেখাও`, `Show only ${pick(classTitle(ownClass))} and books tried`)
            : L(`অন্য শ্রেণির বইও দেখাও (${N(hidden)})`, `Show other class books too (${hidden})`)}
        </button>
      )}

      {/* The Bangladeshi grading scale, seven grades in one even row. */}
      <section className="mt-6 rounded-[2rem] bg-white p-4 shadow">
        <h2 className="mb-3 text-lg font-extrabold">{L('গ্রেডের হিসাব (নম্বর %)', 'Grade scale (marks %)')}</h2>
        <ul className="grid grid-cols-7 gap-1 sm:gap-3">
          {gradeBands.map((b, i) => (
            <li key={b.grade} className="flex flex-col items-center gap-1 rounded-2xl bg-cream/60 py-2 text-center">
              <GradeBadge grade={b.grade} size={34} />
              <span className="text-xs leading-tight font-bold whitespace-nowrap text-ink/70 sm:text-sm">
                {N(b.from)}–{N(i === 0 ? 100 : gradeBands[i - 1].from - 1)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {review.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-2xl font-extrabold">{L('দৈনিক অনুশীলন', 'Daily review')}</h2>
          <QuizHistory kid={kid} lessonId={null} />
        </section>
      )}
    </Page>
  )
}

/**
 * A subject's bar: the title and the grade on the first line, the counts on the second, so the grade
 * never wraps away from the title in either language.
 */
/** Science Lab: Explain questions right on the first try in each experiment's best round, and home experiments done. */
function ScienceGrades({ kid, open, onToggle }: { kid: ReturnType<typeof emptyKid>; open: boolean; onToggle: () => void }) {
  const { L, N, pick } = useT()
  const rows = catalogue.flatMap((e) => {
    const r = kid.science?.[e.id]
    return r && (r.of !== undefined || r.doneAt) ? [{ e, r }] : []
  })
  if (!rows.length) return null
  const scored = rows.filter((x) => x.r.of)
  const right = scored.reduce((n, x) => n + (x.r.best ?? 0), 0)
  const asked = scored.reduce((n, x) => n + (x.r.of ?? 0), 0)
  const average = asked ? right / asked : null
  const home = rows.filter((x) => x.r.doneAt).length
  return (
    <section className="mt-6 overflow-hidden rounded-[2rem] bg-white shadow">
      <BookHeader
        open={open}
        onToggle={onToggle}
        bg="bg-leaf"
        title={L('বিজ্ঞান ল্যাব', 'Science Lab')}
        count={L(`${N(scored.length)}টি পরীক্ষা ব্যাখ্যা · ${N(home)}টি বাড়িতে`, `${scored.length} experiments explained · ${home} at home`)}
        average={average}
        points={right}
        grade={average === null ? null : gradeFor(average)}
      />
      {open && (
        <>
          <div className="hidden grid-cols-[1fr_6rem_4rem_4rem] gap-2 border-b border-ink/10 px-4 py-2 text-sm font-bold text-ink/60 sm:grid">
            <span>{L('পরীক্ষা', 'Experiment')}</span>
            <span className="text-center">{L('প্রথমবারে ঠিক', 'First try')}</span>
            <span className="text-center">{L('গ্রেড', 'Grade')}</span>
            <span className="text-center">{L('বাড়িতে', 'At home')}</span>
          </div>
          <ul>
            {rows.map(({ e, r }) => (
              <li key={e.id} className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-2 border-b border-ink/5 px-4 py-2 sm:grid-cols-[1fr_6rem_4rem_4rem]">
                <Link to={`/science/${e.id}`} className="flex min-w-0 items-center gap-2 font-bold hover:underline">
                  <FlaskConical size={18} className="shrink-0 text-leaf" /> <span className="min-w-0">{pick(e.title)}</span>
                </Link>
                <span className="text-center text-base">{r.of ? `${N(r.best ?? 0)}/${N(r.of)}` : '–'}</span>
                <span className="flex justify-center">{r.of ? <GradeBadge grade={gradeFor((r.best ?? 0) / r.of)} size={30} /> : '–'}</span>
                <span className="flex justify-center">{r.doneAt ? <House size={20} className="text-tiger" aria-label={L('বাড়িতে করা হয়েছে', 'Done at home')} /> : '–'}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

function BookHeader({
  open,
  onToggle,
  bg,
  title,
  count,
  average,
  points,
  grade,
}: {
  open: boolean
  onToggle: () => void
  bg: string
  title: string
  count: string
  average: number | null
  points: number
  grade: Grade | null
}) {
  const { N } = useT()
  return (
    <button onClick={onToggle} aria-expanded={open} className={`grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 p-4 text-left text-white ${bg}`}>
      {open ? <ChevronDown size={26} /> : <ChevronRight size={26} />}
      <h2 className="min-w-0 text-2xl font-extrabold leading-snug">{title}</h2>
      <span className="row-span-2 flex items-center">
        <GradeBadge grade={grade} size={40} />
      </span>
      <span className="col-start-2 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-base font-bold opacity-95">
        <span>{count}</span>
        {average !== null && <span>{N(Math.round(average * 100))}%</span>}
        <span className="flex items-center gap-1">
          <Zap size={16} /> {N(points)}
        </span>
      </span>
    </button>
  )
}

/** Choose whose grades to see: one even button that opens a list, however many learners there are. */
function LearnerPicker({ profiles, current, onPick }: { profiles: Profile[]; current: string | null; onPick: (id: string) => void }) {
  const { L, N, pick } = useT()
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
  const me = profiles.find((p) => p.id === current) ?? profiles[0]
  const name = (p: Profile) => p.name || L('শিক্ষার্থী', 'Learner')
  const many = profiles.length > 1
  // How many learners are in each class, for the right end of the bar.
  const perClass = [...profiles.reduce((m, p) => m.set(p.classNo, (m.get(p.classNo) ?? 0) + 1), new Map<Profile['classNo'], number>())].sort((a, b) => Number(a[0]) - Number(b[0]))
  return (
    <div ref={box} className="relative mt-3">
      {/* One full-width bar: the question and the learner count, learners per class, then the chosen learner at the right end. */}
      <div className="flex items-center gap-3 rounded-[2rem] bg-white p-1.5 pl-5 shadow sm:gap-4">
        <span className="flex shrink-0 flex-col leading-tight">
          <span className="text-base font-bold text-ink/70">{L('কার গ্রেড?', 'Whose grades?')}</span>
          <span className="text-sm text-ink/50">{L(`${N(profiles.length)} জন শিক্ষার্থী`, `${profiles.length} learner${many ? 's' : ''}`)}</span>
        </span>
        <span aria-hidden className="h-9 w-px shrink-0 bg-ink/10" />
        {many && (
          <span className="hidden min-w-0 flex-wrap gap-1.5 md:flex" aria-label={L('শ্রেণি অনুযায়ী শিক্ষার্থী', 'Learners per class')}>
            {perClass.map(([c, n]) => (
              <span key={String(c)} className="flex items-center gap-1.5 rounded-full bg-cream/70 py-1 pl-3 pr-1 text-sm font-bold whitespace-nowrap text-ink/70">
                {pick(classTitle(c))}
                <span className="grid h-6 min-w-6 place-items-center rounded-full bg-white px-1.5 text-ink">{N(n)}</span>
              </span>
            ))}
          </span>
        )}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className={`lift flex min-w-0 flex-1 items-center gap-3 rounded-full bg-cream/80 py-1 pl-1 pr-3 text-left ${many ? 'md:ml-auto md:max-w-sm md:flex-none' : ''}`}
        >
          <Avatar profile={me} size={40} />
          <span className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className="truncate text-lg font-bold">{name(me)}</span>
            <span className="truncate text-sm text-ink/60">{pick(classTitle(me.classNo))}</span>
          </span>
          <ChevronDown size={22} className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>
      {open && (
        <ul role="listbox" className="absolute z-20 mt-2 grid max-h-96 w-full grid-cols-1 gap-1.5 overflow-y-auto rounded-3xl bg-white p-2 shadow-lg sm:grid-cols-2 lg:grid-cols-3">
          {profiles.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                role="option"
                aria-selected={p.id === me.id}
                onClick={() => {
                  onPick(p.id)
                  setOpen(false)
                }}
                className={`flex w-full items-center gap-3 rounded-full py-1.5 pl-1.5 pr-4 text-left text-lg font-bold ${p.id === me.id ? 'bg-ink text-white' : 'hover:bg-cream'}`}
              >
                <Avatar profile={p} size={32} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{name(p)}</span>
                  <span className={`block text-sm font-normal ${p.id === me.id ? 'text-white/70' : 'text-ink/55'}`}>{pick(classTitle(p.classNo))}</span>
                </span>
                {p.id === me.id && <Check size={20} className="shrink-0" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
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
