import { CheckCircle2, CircleAlert, Volume2 } from 'lucide-react'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { playCorrect } from '../lib/sfx'
import { chosenVoice, sayPhrase, speechStatus, voiceNames } from '../lib/speech'
import type { Lang } from '../lib/types'

/** Lets a parent test sound and see which voices this device has. */
export function SoundCheck({ L }: { L: (bn: string, en: string) => string }) {
  const status = useSyncExternalStore(speechStatus.subscribe, speechStatus.get)
  const [testedAt, setTestedAt] = useState(0)
  const [, setVoicesLoaded] = useState(0)

  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    const update = () => setVoicesLoaded((n) => n + 1)
    speechSynthesis.addEventListener('voiceschanged', update)
    return () => speechSynthesis.removeEventListener('voiceschanged', update)
  }, [])

  const test = (lang: Lang) => {
    setTestedAt(Date.now())
    void sayPhrase('soundTest', lang)
  }

  const result = status && status.at >= testedAt && testedAt > 0 ? status : null
  const ok = result && result.outcome !== 'failed'

  return (
    <div className="flex flex-col gap-3 text-lg">
      <div className="grid grid-cols-3 gap-2">
        <button onClick={playCorrect} className="lift flex w-full items-center justify-center rounded-full bg-cream px-3 py-2 font-bold shadow">
          {L('টুং শব্দ', 'Beep')}
        </button>
        <button onClick={() => test('en')} className="lift flex w-full items-center justify-center gap-1.5 rounded-full bg-sky px-3 py-2 font-bold text-white shadow">
          <Volume2 size={18} className="shrink-0" /> English
        </button>
        <button onClick={() => test('bn')} className="lift flex w-full items-center justify-center gap-1.5 rounded-full bg-tiger px-3 py-2 font-bold text-white shadow">
          <Volume2 size={18} className="shrink-0" /> বাংলা
        </button>
      </div>

      {result && (
        <p className={`flex items-start gap-2 rounded-2xl px-3 py-2 leading-relaxed ${ok ? 'bg-leaf/15' : 'bg-berry/15'}`}>
          {ok ? <CheckCircle2 className="mt-1 shrink-0 text-leaf" /> : <CircleAlert className="mt-1 shrink-0 text-berry" />}
          <span>
            {ok
              ? L(
                  `কণ্ঠ চালু হয়েছে (${result.voice ?? 'রেকর্ড করা'})। তবুও শুনতে না পেলে কম্পিউটারের সাউন্ড আউটপুট (স্পিকার/হেডফোন) পরীক্ষা করুন।`,
                  `Speech started (${result.voice ?? 'recording'}). If you still hear nothing, the computer is sending speech to another output: check Sound settings (speakers / headphones).`,
                )
              : L(
                  `কণ্ঠ চালু হয়নি (${result.detail}). ব্রাউজারটি পুরোপুরি বন্ধ করে (Mac-এ Cmd+Q) আবার খুলুন।`,
                  `Speech did not start (${result.detail}). Fully quit the browser (Cmd+Q on Mac) and open it again.`,
                )}
          </span>
        </p>
      )}

      <details className="rounded-2xl bg-cream px-3 py-2 text-base">
        <summary className="cursor-pointer font-bold">{L('এই ডিভাইসের কণ্ঠ', 'Voices on this device')}</summary>
        {(['en', 'bn'] as const).map((lang) => (
          <div key={lang} className="mt-2">
            <b>{lang === 'en' ? 'English' : 'বাংলা'}</b>
            {': '}
            {L('ব্যবহৃত হচ্ছে', 'using')} {chosenVoice(lang) ?? L('কোনোটি নেই', 'none')}
            <VoiceList names={voiceNames(lang)} none={L('কোনো কণ্ঠ পাওয়া যায়নি', 'no voices found')} />
          </div>
        ))}
      </details>
    </div>
  )
}

function VoiceList({ names, none }: { names: string[]; none: string }) {
  if (names.length === 0) return <span className="block text-ink/60">{none}</span>
  const shown = names.slice(0, 6).join(', ')
  return (
    <span className="block text-ink/60">
      {names.length} · {shown}
      {names.length > 6 ? ', …' : ''}
    </span>
  )
}
