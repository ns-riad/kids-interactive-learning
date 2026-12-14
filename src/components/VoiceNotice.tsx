import { VolumeX } from 'lucide-react'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { useT } from '../i18n/useT'
import { hasVoice, speechStatus } from '../lib/speech'
import type { Lang } from '../lib/types'

/** A gentle note when this device can't speak the language, or speech just failed. */
export function VoiceNotice({ lang }: { lang: Lang }) {
  const { t } = useT()
  const [missing, setMissing] = useState(() => !('speechSynthesis' in window))
  const status = useSyncExternalStore(speechStatus.subscribe, speechStatus.get)

  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    const check = () => setMissing(!hasVoice(lang))
    check()
    speechSynthesis.addEventListener('voiceschanged', check)
    return () => speechSynthesis.removeEventListener('voiceschanged', check)
  }, [lang])

  const failed = status?.outcome === 'failed' && status.lang === lang
  if (!missing && !failed) return null
  return (
    <p className="mx-auto my-2 flex max-w-2xl items-center gap-3 rounded-2xl bg-sun/40 px-4 py-2 text-base leading-relaxed">
      <VolumeX size={22} className="shrink-0" />
      <span>{failed ? t('voiceFailed') : t('noVoice')}</span>
    </p>
  )
}
