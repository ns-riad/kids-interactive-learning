import { motion, useReducedMotion } from 'framer-motion'
import { BookOpen, CircleCheck, Eye, FlaskConical, GraduationCap } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Page } from '../../components/Page'
import { SCIENCE_CLASSES, catalogue, doneKey, lessonOf, type ScienceClass } from '../../content/science'
import { useT } from '../../i18n/useT'
import { useKid, useProfile } from '../../lib/progress/ProgressContext'

const CLASS_NAMES = {
  3: { bn: 'তৃতীয় শ্রেণি', en: 'Class 3' },
  4: { bn: 'চতুর্থ শ্রেণি', en: 'Class 4' },
  5: { bn: 'পঞ্চম শ্রেণি', en: 'Class 5' },
}

/** The Science corner: the experiments of one class, each with what the child has done. */
export function ScienceCorner() {
  const { L, N, pick } = useT()
  const kid = useKid()
  const profile = useProfile()
  const reduce = useReducedMotion()
  const [params, setParams] = useSearchParams()
  const own = profile?.classNo
  const fromUrl = Number(params.get('class'))
  const classNo: ScienceClass = (SCIENCE_CLASSES as readonly number[]).includes(fromUrl)
    ? (fromUrl as ScienceClass)
    : (SCIENCE_CLASSES as readonly number[]).includes(own ?? 0)
      ? (own as ScienceClass)
      : 3
  const list = catalogue.filter((e) => e.classNo === classNo)
  const done = (key: string) => !!kid?.completed[key]
  const watched = list.filter((e) => done(doneKey.watched(e.id))).length

  return (
    <Page title={L('বিজ্ঞান কোণ', 'Science corner')} backTo="/">
      <p className="mt-2 flex items-center justify-center gap-2 text-center text-base text-ink/70 sm:text-lg">
        <FlaskConical className="shrink-0 text-leaf" /> {L('বইয়ের পরীক্ষা: আগে অনুমান, তারপর দেখা, শেষে ব্যাখ্যা।', 'Book experiments: guess first, then watch, then explain.')}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label={L('শ্রেণি', 'Class')} className="flex gap-1 rounded-full bg-white p-1 shadow">
          {SCIENCE_CLASSES.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={c === classNo}
              onClick={() => setParams({ class: String(c) }, { replace: true })}
              className={`min-h-11 rounded-full px-4 text-base font-bold whitespace-nowrap transition-colors sm:px-5 ${c === classNo ? 'bg-leaf text-white' : 'text-ink/70 hover:bg-cream'}`}
            >
              {pick(CLASS_NAMES[c])}
            </button>
          ))}
        </div>
        <Link to="/science/how" className="lift flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-base font-bold text-grape shadow">
          <GraduationCap size={20} /> {L('কীভাবে শেখাই', 'How we teach')}
        </Link>
      </div>

      <p className="mt-3 text-base font-bold text-ink/60">{L(`${N(list.length)}টি পরীক্ষার ${N(watched)}টি দেখা হয়েছে`, `${watched} of ${list.length} experiments watched`)}</p>

      <div className="mt-3 grid gap-4 pb-6 sm:grid-cols-2">
        {list.map((e, i) => {
          const lesson = lessonOf(e)
          const seen = done(doneKey.watched(e.id))
          const explained = done(doneKey.explained(e.id))
          return (
            <motion.div key={e.id} initial={reduce ? false : { y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.05 }} whileHover={reduce ? undefined : { y: -4 }}>
              <Link to={`/science/${e.id}`} className="flex h-full items-start gap-3 rounded-[2rem] bg-white p-4 shadow-[0_6px_0_rgba(0,0,0,0.08)]">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-leaf to-sky text-white">
                  <FlaskConical size={28} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-xl leading-snug font-extrabold">{pick(e.title)}</span>
                  {lesson && (
                    <span className="flex items-center gap-1.5 text-sm text-ink/60">
                      <BookOpen size={16} className="shrink-0" />
                      {L(`অধ্যায় ${N(lesson.no)}: ${lesson.title.bn} · পৃষ্ঠা ${N(e.page)}`, `Chapter ${lesson.no}: ${lesson.title.en} · page ${e.page}`)}
                    </span>
                  )}
                  <span className="mt-1 flex flex-wrap gap-2 text-sm font-bold">
                    <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 ${seen ? 'bg-sky/15 text-sky-deep' : 'bg-cream text-ink/50'}`}>
                      <Eye size={16} /> {L('দেখা', 'Watched')}
                    </span>
                    <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 ${explained ? 'bg-leaf/15 text-leaf-deep' : 'bg-cream text-ink/50'}`}>
                      <CircleCheck size={16} /> {L('ব্যাখ্যা', 'Explained')}
                    </span>
                  </span>
                </span>
              </Link>
            </motion.div>
          )
        })}
      </div>
    </Page>
  )
}
