import { ArrowLeft, Star } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useKid, useProfile, useStore } from '../lib/progress/ProgressContext'
import { totalStars } from '../lib/progress/ProgressStore'
import { useT } from '../i18n/useT'
import { toBnDigits } from '../content/numbers'
import { stopSpeaking } from '../lib/speech'
import { Avatar } from './Avatar'

const logo = `${import.meta.env.BASE_URL}favicon.svg`

export function TopBar({ title, backTo }: { title?: string; backTo?: string }) {
  const kid = useKid()
  const profile = useProfile()
  const store = useStore()
  const { t, lang } = useT()
  const navigate = useNavigate()
  const stars = totalStars(kid)
  const nested = backTo !== undefined
  const ref = useRef<HTMLElement>(null)

  // Tells sticky parts of the page (the drawing tools) how tall this bar is: a long title can wrap.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const set = () => document.documentElement.style.setProperty('--topbar-h', `${el.offsetHeight}px`)
    set()
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <header ref={ref} className="sticky top-0 z-20 flex items-center gap-1.5 bg-cream/85 px-3 py-2 backdrop-blur sm:gap-2 sm:px-6">
      {nested && (
        <button
          onClick={() => {
            stopSpeaking()
            navigate(backTo)
          }}
          className="lift flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white shadow"
          aria-label={t('back')}
          title={t('back')}
        >
          <ArrowLeft size={26} strokeWidth={2.6} />
        </button>
      )}

      {/* The logo and name always lead home. */}
      <Link
        to="/"
        onClick={stopSpeaking}
        className="group flex shrink-0 items-center gap-2 rounded-full py-1 sm:pr-2"
        aria-label={t('home')}
        title={t('home')}
      >
        <img
          src={logo}
          alt=""
          className="h-11 w-11 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110"
        />
        <span
          className={`text-2xl font-extrabold text-tiger transition-colors group-hover:text-berry sm:text-3xl ${
            nested ? 'hidden md:inline' : ''
          }`}
        >
          {t('appName')}
        </span>
      </Link>

      <h1 className="line-clamp-2 min-w-0 flex-1 px-1 py-1 text-center text-balance text-[clamp(.95rem,4vw,1.125rem)] leading-tight font-extrabold sm:text-3xl sm:leading-snug">
        {title}
      </h1>

      {profile && (
        <Link to="/profiles" onClick={stopSpeaking} className="hidden shrink-0 sm:block" title={profile.name} aria-label={profile.name}>
          <Avatar profile={profile} size={48} className="transition-transform hover:scale-110" />
        </Link>
      )}
      <Link
        to="/achievements"
        className="lift flex h-12 shrink-0 items-center gap-1.5 rounded-full bg-sun px-3 text-xl font-bold shadow sm:px-4"
        aria-label={`${t('stars')}: ${stars}`}
        title={t('stickers')}
      >
        <Star size={22} fill="#fff" stroke="#e8a400" strokeWidth={2} />
        {lang === 'bn' ? toBnDigits(stars) : stars}
      </Link>
      <button
        onClick={() => store.updateSettings({ uiLang: lang === 'bn' ? 'en' : 'bn' })}
        className="lift h-12 shrink-0 rounded-full bg-white px-4 text-lg font-bold shadow"
        aria-label="Change language / ভাষা বদলাও"
        title="Change language / ভাষা বদলাও"
      >
        {lang === 'bn' ? 'EN' : 'বাং'}
      </button>
    </header>
  )
}
