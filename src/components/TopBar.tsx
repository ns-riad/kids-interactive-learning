import { Link, useNavigate } from 'react-router-dom'
import { useProgress, useStore } from '../lib/progress/ProgressContext'
import { totalStars } from '../lib/progress/ProgressStore'
import { useT } from '../i18n/useT'
import { toBnDigits } from '../content/numbers'
import { stopSpeaking } from '../lib/speech'

export function TopBar({ title, backTo }: { title?: string; backTo?: string }) {
  const progress = useProgress()
  const store = useStore()
  const { t, lang } = useT()
  const navigate = useNavigate()
  const stars = totalStars(progress)

  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 bg-cream/85 px-3 py-2 backdrop-blur sm:px-6">
      {backTo !== undefined ? (
        <button
          onClick={() => {
            stopSpeaking()
            navigate(backTo)
          }}
          className="flex h-14 min-w-14 items-center justify-center rounded-full bg-white px-4 text-2xl shadow active:scale-95"
          aria-label={t('back')}
        >
          ⬅️
        </button>
      ) : (
        <span className="text-3xl font-extrabold text-tiger">{t('appName')}</span>
      )}
      <h1 className="line-clamp-2 flex-1 text-center text-xl leading-tight font-extrabold sm:text-3xl">{title}</h1>
      <Link
        to="/stickers"
        className="flex h-14 items-center gap-1 rounded-full bg-sun px-4 text-xl font-bold shadow active:scale-95"
        aria-label={`${t('stars')}: ${stars}`}
      >
        <span className="emoji">⭐</span>
        {lang === 'bn' ? toBnDigits(stars) : stars}
      </Link>
      <button
        onClick={() => store.updateSettings({ uiLang: lang === 'bn' ? 'en' : 'bn' })}
        className="h-14 rounded-full bg-white px-4 text-lg font-bold shadow active:scale-95"
        aria-label="Change language / ভাষা বদলাও"
      >
        {lang === 'bn' ? 'EN' : 'বাং'}
      </button>
    </header>
  )
}
