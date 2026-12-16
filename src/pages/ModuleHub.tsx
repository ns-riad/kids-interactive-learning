import { motion, useReducedMotion } from 'framer-motion'
import { Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/Badge'
import { Page } from '../components/Page'
import { activities, modules, type ModuleId } from '../content/activities'
import { toBnDigits } from '../content/numbers'
import { useT } from '../i18n/useT'
import { useKid, useProgress } from '../lib/progress/ProgressContext'

const MotionLink = motion.create(Link)

export function ModuleHub({ moduleId }: { moduleId: ModuleId }) {
  const { pick, lang } = useT()
  const { settings } = useProgress()
  const { stars } = useKid()
  const reduce = useReducedMotion()
  const mod = modules.find((m) => m.id === moduleId)!
  const list = activities.filter(
    (a) => a.module === moduleId && (settings.ageBand === null || a.ages.includes(settings.ageBand)),
  )

  return (
    <Page title={pick(mod.title)} backTo="/preschool">
      {/* Rows share one height, so a longer (English) title does not make one card bigger. */}
      <div className="grid auto-rows-fr grid-cols-2 gap-4 py-4 sm:grid-cols-3 sm:gap-6">
        {list.map((a, i) => (
          <motion.div
            key={a.id}
            className="h-full"
            initial={{ y: 30, opacity: 0 }}
            animate={reduce ? { y: 0, opacity: 1 } : { y: [0, -6, 0], opacity: 1 }}
            transition={{
              opacity: { delay: i * 0.06 },
              y: reduce ? { delay: i * 0.06 } : { duration: 3.5 + (i % 3) * 0.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 },
            }}
          >
            <MotionLink
              to={a.path}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 300, damping: 16 }}
              className="group relative flex h-full min-h-36 flex-col items-center justify-center gap-2 rounded-[2rem] bg-white p-3 text-center shadow-[0_6px_0_rgba(0,0,0,0.08)] transition-shadow hover:shadow-[0_14px_26px_-8px_rgba(0,0,0,0.25)]"
            >
              <span
                className={`${mod.color} flex h-20 w-20 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6`}
              >
                <Badge icon={a.icon} size={40} className="text-4xl" />
              </span>
              <span className="text-lg leading-tight font-bold sm:text-2xl">{pick(a.title)}</span>
              {stars[a.id] ? (
                <span className="absolute top-2 right-3 flex items-center gap-1 rounded-full bg-sun px-2 text-base font-bold">
                  <Star size={14} fill="#fff" stroke="#e8a400" />
                  {lang === 'bn' ? toBnDigits(stars[a.id]) : stars[a.id]}
                </span>
              ) : null}
            </MotionLink>
          </motion.div>
        ))}
      </div>
    </Page>
  )
}
