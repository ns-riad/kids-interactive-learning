import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Page } from '../components/Page'
import { activities, modules, type ModuleId } from '../content/activities'
import { useT } from '../i18n/useT'
import { useProgress } from '../lib/progress/ProgressContext'
import { toBnDigits } from '../content/numbers'

export function ModuleHub({ moduleId }: { moduleId: ModuleId }) {
  const { pick, lang } = useT()
  const { settings, stars } = useProgress()
  const mod = modules.find((m) => m.id === moduleId)!
  const list = activities.filter(
    (a) => a.module === moduleId && (settings.ageBand === null || a.ages.includes(settings.ageBand)),
  )

  return (
    <Page title={pick(mod.title)} backTo="/">
      <div className="grid grid-cols-2 gap-4 py-4 sm:grid-cols-3">
        {list.map((a, i) => (
          <motion.div key={a.id} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.06 }}>
            <Link
              to={a.path}
              className="relative flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-[2rem] bg-white p-3 text-center shadow-[0_6px_0_rgba(0,0,0,0.08)] active:scale-95"
            >
              <span className={`${mod.color} flex h-20 w-20 items-center justify-center rounded-full text-5xl font-extrabold text-white`}>
                <span className={/\p{Extended_Pictographic}/u.test(a.icon) ? 'emoji' : ''}>{a.icon}</span>
              </span>
              <span className="text-2xl font-bold">{pick(a.title)}</span>
              {stars[a.id] ? (
                <span className="absolute top-2 right-3 rounded-full bg-sun px-2 text-base font-bold">
                  ⭐ {lang === 'bn' ? toBnDigits(stars[a.id]) : stars[a.id]}
                </span>
              ) : null}
            </Link>
          </motion.div>
        ))}
      </div>
    </Page>
  )
}
