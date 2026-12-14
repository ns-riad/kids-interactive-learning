import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Mascot } from '../components/Mascot'
import { Page } from '../components/Page'
import { activities, ageBands, modules } from '../content/activities'
import { useT } from '../i18n/useT'
import { useProgress, useStore } from '../lib/progress/ProgressContext'

export function Home() {
  const { t, pick } = useT()
  const { settings } = useProgress()
  const store = useStore()
  const band = settings.ageBand

  const visible = (moduleId: string) =>
    activities.some((a) => a.module === moduleId && (band === null || a.ages.includes(band)))

  return (
    <Page>
      <div className="flex flex-col items-center gap-2 pt-4 text-center">
        <Mascot size={130} say={t('tagline')} />
      </div>

      <section className="mt-6 text-center">
        <h2 className="text-2xl font-extrabold">{t('howOld')}</h2>
        <div className="mt-3 flex flex-wrap justify-center gap-3">
          {ageBands.map((b) => (
            <button
              key={b.id}
              onClick={() => store.updateSettings({ ageBand: b.id })}
              className={`flex items-center gap-2 rounded-full px-5 py-3 text-xl font-bold shadow active:scale-95 ${
                band === b.id ? 'bg-tiger text-white' : 'bg-white'
              }`}
            >
              <span className="emoji">{b.icon}</span> {pick(b.label)}
            </button>
          ))}
          <button
            onClick={() => store.updateSettings({ ageBand: null })}
            className={`rounded-full px-5 py-3 text-xl font-bold shadow active:scale-95 ${band === null ? 'bg-tiger text-white' : 'bg-white'}`}
          >
            {t('allAges')}
          </button>
        </div>
      </section>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {modules.filter((m) => visible(m.id)).map((m, i) => (
          <motion.div key={m.id} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: i * 0.08 }}>
            <Link
              to={m.id === 'rhymes' ? '/rhymes' : `/${m.id}`}
              className={`${m.color} flex aspect-square flex-col items-center justify-center gap-2 rounded-[2rem] text-white shadow-[0_8px_0_rgba(0,0,0,0.15)] transition active:translate-y-1 active:shadow-none`}
            >
              <span className={`font-extrabold ${m.icon.length > 2 ? 'text-5xl' : 'emoji text-7xl'}`}>{m.icon}</span>
              <span className="text-3xl font-extrabold">{pick(m.title)}</span>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/stickers" className="rounded-full bg-white px-6 py-3 text-xl font-bold shadow active:scale-95">
          🎁 {t('stickers')}
        </Link>
        <Link to="/parents" className="rounded-full bg-white px-6 py-3 text-xl font-bold shadow active:scale-95">
          👪 {t('parents')}
        </Link>
      </div>
    </Page>
  )
}
