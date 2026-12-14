import { motion, useReducedMotion } from 'framer-motion'
import { Award, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/Badge'
import { FloatingBackdrop } from '../components/FloatingBackdrop'
import { Mascot } from '../components/Mascot'
import { Page } from '../components/Page'
import { activities, ageBands, modules } from '../content/activities'
import { useT } from '../i18n/useT'
import { useProgress, useStore } from '../lib/progress/ProgressContext'

const MotionLink = motion.create(Link)

export function Home() {
  const { t, pick } = useT()
  const { settings } = useProgress()
  const store = useStore()
  const reduce = useReducedMotion()
  const band = settings.ageBand

  const visible = (moduleId: string) =>
    activities.some((a) => a.module === moduleId && (band === null || a.ages.includes(band)))

  const chip = (active: boolean) =>
    `lift rounded-full px-3 py-1.5 text-base font-bold shadow sm:px-5 sm:py-2.5 sm:text-xl ${active ? 'bg-tiger text-white' : 'bg-white hover:bg-sun/40'}`

  return (
    <Page className="pb-4 sm:pb-10">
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
                to={m.id === 'rhymes' ? '/rhymes' : `/${m.id}`}
                whileHover={{ scale: 1.06, rotate: i % 2 ? 2 : -2 }}
                whileTap={{ scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                className={`${m.color} group flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-[1.75rem] p-2 sm:aspect-square sm:gap-2 sm:rounded-[2rem] sm:p-3 [@media(max-height:700px)]:aspect-[16/10] text-white shadow-[0_8px_0_rgba(0,0,0,0.15)] transition-shadow hover:shadow-[0_14px_24px_-6px_rgba(0,0,0,0.3)]`}
              >
                <span className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110">
                  <Badge
                    icon={m.icon}
                    size={56}
                    className={
                      typeof m.icon !== 'string'
                        ? 'size-12 sm:size-[72px]'
                        : m.icon.length > 2
                          ? 'text-4xl sm:text-5xl'
                          : 'text-5xl sm:text-7xl'
                    }
                  />
                </span>
                <span className="text-2xl font-extrabold sm:text-3xl">{pick(m.title)}</span>
              </MotionLink>
            </motion.div>
          ))}
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-3 sm:mt-10">
        <Link to="/stickers" className="lift flex items-center gap-2 rounded-full bg-white px-4 py-2 text-base font-bold shadow sm:px-6 sm:py-3 sm:text-xl">
          <Award size={22} className="text-tiger" /> {t('stickers')}
        </Link>
        <Link to="/parents" className="lift flex items-center gap-2 rounded-full bg-white px-4 py-2 text-base font-bold shadow sm:px-6 sm:py-3 sm:text-xl">
          <Users size={22} className="text-sky" /> {t('parents')}
        </Link>
      </div>

      <p className="mt-3 text-center text-xs text-ink/45 sm:mt-10 sm:text-sm">
        {t('voiceCredit')}{' '}
        <a href="https://elevenlabs.io" target="_blank" rel="noreferrer" className="underline hover:text-ink/70">
          ElevenLabs
        </a>
      </p>
    </Page>
  )
}
