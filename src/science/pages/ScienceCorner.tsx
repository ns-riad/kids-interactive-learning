import { motion, useReducedMotion } from 'framer-motion'
import { BookOpen, CircleCheck, Eye, FlaskConical, GraduationCap, House, Lock, MonitorPlay, NotebookPen, SlidersHorizontal, Sprout } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Page } from '../../components/Page'
import { SCIENCE_CLASSES, catalogue, doneKey, lessonOf, type ScienceClass } from '../../content/science'
import type { ExperimentInfo } from '../../content/science/types'
import { simKey, simsForClass } from '../../content/science/sims'
import { useT } from '../../i18n/useT'
import { now } from '../../lib/clock'
import { useLocks } from '../../lib/site/features'
import { useKid, useProfile } from '../../lib/progress/ProgressContext'

const CLASS_NAMES = {
  3: { bn: 'তৃতীয় শ্রেণি', en: 'Class 3' },
  4: { bn: 'চতুর্থ শ্রেণি', en: 'Class 4' },
  5: { bn: 'পঞ্চম শ্রেণি', en: 'Class 5' },
}

/** The Science Lab: the experiments of one class, each with what the child has done. */
export function ScienceCorner() {
  const { L, N, pick } = useT()
  const kid = useKid()
  const profile = useProfile()
  const reduce = useReducedMotion()
  const [params, setParams] = useSearchParams()
  const { isLocked } = useLocks()
  const own = profile?.classNo
  const fromUrl = Number(params.get('class'))
  const classNo: ScienceClass = (SCIENCE_CLASSES as readonly number[]).includes(fromUrl)
    ? (fromUrl as ScienceClass)
    : (SCIENCE_CLASSES as readonly number[]).includes(own ?? 0)
      ? (own as ScienceClass)
      : 3
  const list = catalogue.filter((e) => e.classNo === classNo)
  const classLocked = isLocked('science') || isLocked(`science.class.${classNo}`)
  const extraLocked = isLocked('science') || isLocked('science.extra')
  const simsLocked = isLocked('science') || isLocked('science.sims')
  const done = (key: string) => !!kid?.completed[key]
  const watched = list.filter((e) => done(doneKey.watched(e.id))).length
  // Home experiments started at least a day ago and not yet recorded (the exact wait is checked on the notebook).
  const ready = Object.values(kid?.science ?? {}).filter((r) => r.homeAt && !r.doneAt && now() - r.homeAt > 3_600_000).length
  const book = list.filter((e) => !e.extra)
  const extra = list.filter((e) => e.extra)
  // Book experiments grouped by chapter, in book order.
  const chapters: { key: string; title: string; items: ExperimentInfo[] }[] = []
  for (const e of book) {
    const lesson = lessonOf(e)
    const key = lesson ? String(lesson.no) : '-'
    const last = chapters[chapters.length - 1]
    if (last?.key === key) last.items.push(e)
    else chapters.push({ key, title: lesson ? L(`অধ্যায় ${N(lesson.no)}: ${lesson.title.bn}`, `Chapter ${lesson.no}: ${lesson.title.en}`) : '', items: [e] })
  }

  const card = (e: ExperimentInfo, i: number, locked: boolean) => {
    const lesson = lessonOf(e)
    const seen = done(doneKey.watched(e.id))
    const explained = done(doneKey.explained(e.id))
    const inner = (
      <>
        <span className={`flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white ${e.extra ? 'from-sun to-tiger' : 'from-leaf to-sky'} ${locked ? 'opacity-60 saturate-50' : ''}`}>
          {e.extra ? <Sprout size={28} /> : <FlaskConical size={28} />}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="pr-7 text-xl leading-snug font-extrabold">{pick(e.title)}</span>
          {lesson && (
            <span className="flex items-center gap-1.5 text-sm text-ink/60">
              <BookOpen size={16} className="shrink-0" />
              {e.extra ? L(`বইয়ের সাথে: অধ্যায় ${N(lesson.no)}, ${lesson.title.bn}`, `Goes with chapter ${lesson.no}: ${lesson.title.en}`) : L(`বইয়ের পৃষ্ঠা ${N(e.page)}`, `Book page ${e.page}`)}
            </span>
          )}
          <span className="mt-1 flex flex-wrap gap-2 text-sm font-bold">
            <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 ${seen ? 'bg-sky/15 text-sky-deep' : 'bg-cream text-ink/50'}`}>
              <Eye size={16} /> {L('দেখা', 'Watched')}
            </span>
            <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 ${explained ? 'bg-leaf/15 text-leaf-deep' : 'bg-cream text-ink/50'}`}>
              <CircleCheck size={16} /> {L('ব্যাখ্যা', 'Explained')}
            </span>
            {e.home && (
              <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 ${kid?.science?.[e.id]?.doneAt ? 'bg-tiger/15 text-tiger-deep' : 'bg-cream text-ink/50'}`}>
                <House size={16} /> {L('বাড়িতে', 'At home')}
              </span>
            )}
          </span>
        </span>
        {locked && (
          <span className="absolute top-3 right-3 flex size-7 items-center justify-center rounded-full bg-ink/80 text-white shadow-sm" title={L('লক করা', 'Locked')}>
            <Lock size={14} strokeWidth={2.5} />
          </span>
        )}
      </>
    )
    return (
      <motion.div key={e.id} initial={reduce ? false : { y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.05 }} whileHover={reduce || locked ? undefined : { y: -4 }}>
        {locked ? (
          <div className="relative flex h-full cursor-not-allowed items-start gap-3 rounded-[2rem] bg-white/80 p-4 opacity-75 shadow-[0_6px_0_rgba(0,0,0,0.08)]" aria-disabled="true">
            {inner}
          </div>
        ) : (
          <Link to={`/science/${e.id}`} className="relative flex h-full items-start gap-3 rounded-[2rem] bg-white p-4 shadow-[0_6px_0_rgba(0,0,0,0.08)]">
            {inner}
          </Link>
        )}
      </motion.div>
    )
  }

  return (
    <Page title={L('বিজ্ঞান ল্যাব', 'Science Lab')} backTo="/">
      <p className="mt-2 flex items-center justify-center gap-2 text-center text-base text-ink/70 sm:text-lg">
        <FlaskConical className="shrink-0 text-leaf" /> {L('বইয়ের পরীক্ষা: আগে অনুমান, তারপর দেখা, শেষে ব্যাখ্যা।', 'Book experiments: guess first, then watch, then explain.')}
      </p>

      <div className="mt-4 flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between md:gap-3">
        <div role="tablist" aria-label={L('শ্রেণি', 'Class')} className="grid w-full grid-cols-3 gap-1 rounded-full bg-white p-1 shadow md:flex md:w-auto">
          {SCIENCE_CLASSES.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={c === classNo}
              onClick={() => setParams({ class: String(c) }, { replace: true })}
              className={`min-h-11 rounded-full px-2 text-center text-sm font-bold whitespace-nowrap transition-colors sm:px-5 sm:text-base ${c === classNo ? 'bg-leaf text-white' : 'text-ink/70 hover:bg-cream'}`}
            >
              {pick(CLASS_NAMES[c])}
            </button>
          ))}
        </div>
        <div className="grid w-full grid-cols-2 gap-2 md:flex md:w-auto">
          <Link to="/science/notebook" className="lift flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-center text-sm font-bold text-tiger-deep shadow sm:gap-2 sm:px-4 sm:text-base">
            <NotebookPen size={18} className="shrink-0" /> <span className="truncate">{L('আমার ল্যাব খাতা', 'My lab notebook')}</span>
            {ready > 0 && <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-berry text-sm text-white">{N(ready)}</span>}
          </Link>
          <Link to="/science/how" className="lift flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-center text-sm font-bold text-grape shadow sm:gap-2 sm:px-4 sm:text-base">
            <GraduationCap size={18} className="shrink-0" /> <span className="truncate">{L('কীভাবে শেখাই', 'How we teach')}</span>
          </Link>
        </div>
      </div>

      <p className="mt-3 text-base font-bold text-ink/60">{L(`${N(list.length)}টি পরীক্ষার ${N(watched)}টি দেখা হয়েছে`, `${watched} of ${list.length} experiments watched`)}</p>

      {chapters.map((c) => (
        <section key={c.key} className="pb-4">
          {c.title && (
            <h2 className="mt-3 flex items-center gap-2 text-lg font-extrabold text-ink/80 sm:text-xl">
              <BookOpen size={20} className="shrink-0 text-leaf" /> {c.title}
            </h2>
          )}
          <div className="mt-2 grid gap-4 sm:grid-cols-2">{c.items.map((e, i) => card(e, i, classLocked))}</div>
        </section>
      ))}

      {/* Extra fun experiments: not in the books, each growing from a book experiment or lesson. */}
      {extra.length > 0 && (
        <>
          <h2 className="mt-2 flex items-center gap-2 text-2xl font-extrabold">
            <Sprout size={24} className="shrink-0 text-tiger" /> {L('বাড়তি মজার পরীক্ষা', 'Extra fun experiments')}
          </h2>
          <p className="mt-1 text-base text-ink/60">
            {L('বইয়ে নেই, কিন্তু বইয়ের পরীক্ষা থেকেই এসেছে। বাড়িতে সহজ জিনিস দিয়ে করা যায়।', 'Not in the books, but they grow from the book experiments. Easy to do at home with simple things.')}
          </p>
          <div className="mt-3 grid gap-4 pb-6 sm:grid-cols-2">{extra.map((e, i) => card(e, i, extraLocked))}</div>
        </>
      )}

      {/* Simulations: our own simulators first, then PhET's, for this class. */}
      <h2 className="mt-2 flex items-center gap-2 text-2xl font-extrabold">
        <SlidersHorizontal size={24} className="shrink-0 text-grape" /> {L('সিমুলেশন', 'Simulations')}
      </h2>
      <p className="mt-1 text-base text-ink/60">{L('নিজে জিনিস বদলে দেখো কী হয়। একবারে একটি জিনিস বদলাও।', 'Change things yourself and see what happens. Change one thing at a time.')}</p>
      <div className="mt-3 grid gap-4 pb-8 sm:grid-cols-2 lg:grid-cols-3">
        {simsForClass(classNo).map((sim, i) => {
          const used = done(simKey(sim.id))
          const inner = (
            <>
              <span
                className={`flex size-14 shrink-0 items-center justify-center rounded-2xl text-white ${sim.kind === 'own' ? 'bg-gradient-to-br from-tiger to-berry' : 'bg-gradient-to-br from-grape to-sky'} ${simsLocked ? 'opacity-60 saturate-50' : ''}`}
              >
                {sim.kind === 'own' ? <SlidersHorizontal size={28} /> : <MonitorPlay size={28} />}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="pr-7 text-xl leading-snug font-extrabold">{pick(sim.title)}</span>
                <span className="text-sm leading-snug text-ink/65">{pick(sim.blurb)}</span>
                <span className="mt-1 flex flex-wrap gap-2 text-xs font-bold">
                  <span className={`rounded-full px-2.5 py-1 ${sim.kind === 'own' ? 'bg-tiger/15 text-tiger-deep' : 'bg-grape/15 text-grape-deep'}`}>
                    {sim.kind === 'own' ? L('খেলাঘরের', 'Khelaghor') : 'PhET'}
                  </span>
                  {used && (
                    <span className="flex items-center gap-1 rounded-full bg-leaf/15 px-2.5 py-1 text-leaf-deep">
                      <CircleCheck size={14} /> {L('করা হয়েছে', 'Tried')}
                    </span>
                  )}
                </span>
              </span>
              {simsLocked && (
                <span className="absolute top-3 right-3 flex size-7 items-center justify-center rounded-full bg-ink/80 text-white shadow-sm" title={L('লক করা', 'Locked')}>
                  <Lock size={14} strokeWidth={2.5} />
                </span>
              )}
            </>
          )
          return (
            <motion.div key={sim.id} initial={reduce ? false : { y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.04 }} whileHover={reduce || simsLocked ? undefined : { y: -4 }}>
              {simsLocked ? (
                <div className="relative flex h-full cursor-not-allowed items-start gap-3 rounded-[2rem] bg-white/80 p-4 opacity-75 shadow-[0_6px_0_rgba(0,0,0,0.08)]" aria-disabled="true">
                  {inner}
                </div>
              ) : (
                <Link to={`/science/sims/${sim.id}`} className="relative flex h-full items-start gap-3 rounded-[2rem] bg-white p-4 shadow-[0_6px_0_rgba(0,0,0,0.08)]">
                  {inner}
                </Link>
              )}
            </motion.div>
          )
        })}
      </div>
    </Page>
  )
}
