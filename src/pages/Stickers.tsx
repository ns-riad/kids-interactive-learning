import { motion } from 'framer-motion'
import { Page } from '../components/Page'
import { STARS_PER_STICKER, stickers } from '../content/stickers'
import { toBnDigits } from '../content/numbers'
import { useT } from '../i18n/useT'
import { useProgress } from '../lib/progress/ProgressContext'
import { totalStars } from '../lib/progress/ProgressStore'

export function Stickers() {
  const { t, lang } = useT()
  const progress = useProgress()
  const stars = totalStars(progress)
  const unlocked = Math.floor(stars / STARS_PER_STICKER)
  const toNext = STARS_PER_STICKER - (stars % STARS_PER_STICKER)

  return (
    <Page title={t('stickers')} backTo="/">
      {unlocked < stickers.length && (
        <p className="py-3 text-center text-xl">
          {t('nextSticker')} <b>⭐ {lang === 'bn' ? toBnDigits(toNext) : toNext}</b>
        </p>
      )}
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
        {stickers.map((s, i) => (
          <motion.div
            key={s}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: i * 0.02 }}
            className={`flex aspect-square items-center justify-center rounded-3xl text-5xl shadow ${i < unlocked ? 'bg-white' : 'bg-ink/10'}`}
          >
            {i < unlocked ? <span className="emoji">{s}</span> : <span className="text-3xl text-ink/30">?</span>}
          </motion.div>
        ))}
      </div>
    </Page>
  )
}
