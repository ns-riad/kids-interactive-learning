import { useEffect, useState } from 'react'
import { useT } from '../i18n/useT'
import { hasVoice } from '../lib/speech'
import type { Lang } from '../lib/types'

/** A gentle note when the device has no text-to-speech voice for this language. */
export function VoiceNotice({ lang }: { lang: Lang }) {
  const { t } = useT()
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setMissing(true)
      return
    }
    const check = () => setMissing(!hasVoice(lang))
    check()
    speechSynthesis.addEventListener('voiceschanged', check)
    return () => speechSynthesis.removeEventListener('voiceschanged', check)
  }, [lang])

  if (!missing) return null
  return (
    <p className="mx-auto my-2 max-w-2xl rounded-2xl bg-sun/40 px-4 py-2 text-center text-base">
      🔇 {t('noVoice')}
    </p>
  )
}
