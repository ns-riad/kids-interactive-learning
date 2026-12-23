import { ArrowLeft, Palette, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useProfile, useProgress, useStore } from '../lib/progress/ProgressContext'
import { useT } from '../i18n/useT'
import { getThemeMeta } from '../lib/themes'
import { stopSpeaking, toggleMuted, useSoundMuted } from '../lib/speech'
import { Avatar } from './Avatar'
import { TextSizeButton } from './TextSize'
import { ThemePicker } from './ThemePicker'

const logo = `${import.meta.env.BASE_URL}favicon.svg`

export function TopBar({ title, backTo }: { title?: string; backTo?: string }) {
  const profile = useProfile()
  const store = useStore()
  const { t, lang, L } = useT()
  const navigate = useNavigate()
  const activeTheme = getThemeMeta(useProgress().settings.theme)
  const [themesOpen, setThemesOpen] = useState(false)
  const muted = useSoundMuted()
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
    <>
    <header ref={ref} data-drop-pad="5" className="drop-nav sticky top-0 z-20 flex items-center gap-1.5 bg-cream/85 px-3 py-2 backdrop-blur [--spacing:4px] [--text-2xl:24px] [--text-3xl:30px] [--text-base:16px] [--text-lg:18px] [--text-sm:14px] [--text-xs:12px] sm:gap-2 sm:px-6">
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
      <Link to="/" onClick={stopSpeaking} className="group flex shrink-0 items-center gap-2 rounded-full py-1 sm:pr-2" aria-label={`${t('appName')}, ${t('home')}`} title={t('home')}>
        <img src={logo} alt="" className="h-11 w-11 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
        <span className={`text-2xl font-extrabold text-tiger transition-colors group-hover:text-berry sm:text-3xl ${nested ? 'hidden md:inline' : ''}`}>{t('appName')}</span>
      </Link>

      <h1 className="line-clamp-2 min-w-0 flex-1 px-1 py-1 text-center text-balance text-[clamp(15px,4vw,18px)] leading-tight font-extrabold sm:text-3xl sm:leading-snug">{title}</h1>

      {profile && (
        <Link to="/profile" onClick={stopSpeaking} className="hidden shrink-0 sm:block" title={profile.name} aria-label={profile.name}>
          <Avatar profile={profile} size={48} className="transition-transform hover:scale-110" />
        </Link>
      )}
      <button
        type="button"
        onClick={toggleMuted}
        className={`lift flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow sm:w-auto sm:gap-1.5 sm:px-3.5 ${muted ? 'bg-berry/10 text-berry' : 'bg-white text-ink'}`}
        aria-label={muted ? L('শব্দ চালু করুন', 'Turn sound on') : L('শব্দ বন্ধ করুন', 'Turn sound off')}
        title={muted ? L('শব্দ চালু করুন', 'Turn sound on') : L('শব্দ বন্ধ করুন', 'Turn sound off')}
      >
        {muted ? <VolumeX size={20} /> : <Volume2 size={20} className="text-leaf-deep" />}
      </button>
      <TextSizeButton />
      <button
        type="button"
        onClick={() => setThemesOpen(true)}
        className="lift flex h-12 shrink-0 items-center gap-2 rounded-full bg-white px-3 text-base font-bold shadow sm:px-4"
        aria-label={L('থিম বদলাও', 'Change theme')}
        title={L('থিম গ্যালারি', 'Theme gallery')}
      >
        <Palette size={20} className="text-tiger" />
        <span className="h-3.5 w-3.5 rounded-full border border-ink/20" style={{ backgroundColor: activeTheme.themeColor }} aria-hidden />
        <span className="hidden sm:inline">{L('থিম', 'Theme')}</span>
      </button>
      <button
        onClick={() => store.updateSettings({ uiLang: lang === 'bn' ? 'en' : 'bn' })}
        className="lift h-12 shrink-0 rounded-full bg-white px-4 text-lg font-bold shadow"
        aria-label={`${lang === 'bn' ? 'EN' : 'বাং'}: Change language / ভাষা বদলাও`}
        title="Change language / ভাষা বদলাও"
      >
        {lang === 'bn' ? 'EN' : 'বাং'}
      </button>
    </header>
    {themesOpen && <ThemePicker onClose={() => setThemesOpen(false)} />}
    </>
  )
}

