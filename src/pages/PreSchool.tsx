import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { FloatingBackdrop } from '../components/FloatingBackdrop'
import { Mascot } from '../components/Mascot'
import { Page } from '../components/Page'
import { activities, ageBands, modules } from '../content/activities'
import { useT } from '../i18n/useT'
import { useProgress, useStore } from '../lib/progress/ProgressContext'

const MotionLink = motion.create(Link)

/** Pre-School: the early games and rhymes (before Class 1), by subject, filtered by age. */
export function PreSchool() {
  const { t, pick, L } = useT()
  const { settings } = useProgress()
  const store = useStore()
  const reduce = useReducedMotion()
  const band = settings.ageBand

  const visible = (moduleId: string) =>
    activities.some((a) => a.module === moduleId && (band === null || a.ages.includes(band)))

  const chip = (active: boolean) =>
    `lift rounded-full px-3 py-1.5 text-base font-bold shadow sm:px-5 sm:py-2.5 sm:text-xl ${active ? 'bg-tiger text-white' : 'bg-white hover:bg-sun/40'}`

  return (
    <Page title={L('প্রাক-প্রাথমিক', 'Pre-School')} backTo="/" className="pb-4 sm:pb-10">
      <FloatingBackdrop />
      <div className="flex flex-col items-center pt-1 text-center sm:pt-4">
        <Mascot
          size={130}
          say={t('tagline')}
          interactive
          className="h-20 w-20 sm:h-[130px] sm:w-[130px]"
          bubbleClassName="text-lg sm:text-xl"
        />
      </div>

      <section className="mt-2 text-center sm:mt-6">
        <h2 className="text-xl font-extrabold sm:text-2xl">{t('howOld')}</h2>
        <div className="mt-2 flex flex-wrap justify-center gap-2 sm:mt-3 sm:gap-3">
          {ageBands.map((b) => (
            <button key={b.id} onClick={() => store.updateSettings({ ageBand: b.id })} className={chip(band === b.id)}>
              {pick(b.label)}
            </button>
          ))}
          <button onClick={() => store.updateSettings({ ageBand: null })} className={chip(band === null)}>
            {t('allAges')}
          </button>
        </div>
      </section>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-4 sm:gap-6">
        {modules
          .filter((m) => visible(m.id))
          .map((m, i) => (
            // Outer layer floats gently; inner link reacts to hover and taps.
            <motion.div
              key={m.id}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={reduce ? { scale: 1, opacity: 1 } : { scale: 1, opacity: 1, y: [0, -10, 0] }}
              transition={{
                scale: { delay: i * 0.08 },
                opacity: { delay: i * 0.08 },
                y: { duration: 3.2 + i * 0.35, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 },
              }}
            >
              <MotionLink
                to={m.id === 'rhymes' ? '/preschool/rhymes' : `/preschool/${m.id}`}
                whileHover={{ scale: 1.05, rotate: i % 2 ? 1.5 : -1.5 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                className="group flex aspect-[4/3] flex-col items-stretch gap-2 rounded-[1.75rem] bg-white p-2.5 sm:aspect-square sm:rounded-[2rem] sm:p-3 [@media(max-height:700px)]:aspect-[16/10] shadow-[0_8px_0_rgba(0,0,0,0.08)] transition-shadow hover:shadow-[0_14px_24px_-6px_rgba(0,0,0,0.2)]"
              >
                <span className={`${m.color} min-h-0 flex-1 overflow-hidden rounded-2xl`}>
                  <img src={`${import.meta.env.BASE_URL}${m.cover}`} alt="" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                </span>
                <span className="text-center text-xl font-extrabold text-ink sm:text-2xl">{pick(m.title)}</span>
              </MotionLink>
            </motion.div>
          ))}
      </div>

    </Page>
  )
}
