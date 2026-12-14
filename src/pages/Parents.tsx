import { BookOpen, Lock, Star, Timer, Volume2 } from 'lucide-react'
import { SoundCheck } from '../components/SoundCheck'
import { useState } from 'react'
import { Page } from '../components/Page'
import { activities, modules } from '../content/activities'
import { banglaConsonants, banglaVowels } from '../content/bangla-alphabet'
import { englishLetters } from '../content/english-alphabet'
import { useT } from '../i18n/useT'
import { useProgress, useStore } from '../lib/progress/ProgressContext'
import { totalStars } from '../lib/progress/ProgressStore'
import { toBnDigits } from '../content/numbers'

/** Grown-ups only: a sum gate keeps small children out. */
export function Parents() {
  const { lang } = useT()
  const [[a, b]] = useState(() => [6 + Math.floor(Math.random() * 7), 5 + Math.floor(Math.random() * 7)])
  const [answer, setAnswer] = useState('')
  const [ok, setOk] = useState(false)
  const L = (bn: string, en: string) => (lang === 'bn' ? bn : en)

  if (!ok) {
    return (
      <Page title={L('অভিভাবকদের জন্য', 'For grown-ups')} backTo="/">
        <form
          className="mx-auto mt-10 flex max-w-sm flex-col items-center gap-4 rounded-[2rem] bg-white p-6 shadow"
          onSubmit={(e) => {
            e.preventDefault()
            if (Number(answer) === a * b) setOk(true)
            else setAnswer('')
          }}
        >
          <p className="text-center text-xl">{L('বড়দের জন্য: উত্তর লিখুন', 'Grown-ups: please answer')}</p>
          <p className="text-4xl font-extrabold">
            {a} × {b} = ?
          </p>
          <input
            inputMode="numeric"
            value={answer}
            onChange={(e) => setAnswer(e.target.value.replace(/\D/g, ''))}
            className="w-32 rounded-2xl border-2 border-ink/20 px-3 py-2 text-center text-3xl"
            aria-label="answer"
            autoFocus
          />
          <button className="rounded-full bg-tiger px-6 py-2 text-xl font-bold text-white">OK</button>
        </form>
      </Page>
    )
  }
  return <ParentDashboard />
}

function ParentDashboard() {
  const { lang, pick } = useT()
  const progress = useProgress()
  const store = useStore()
  const L = (bn: string, en: string) => (lang === 'bn' ? bn : en)
  const N = (n: number) => (lang === 'bn' ? toBnDigits(n) : String(n))
  const done = (prefix: string) => Object.keys(progress.completed).filter((k) => k.startsWith(prefix + ':')).length

  const coverage = [
    { label: L('স্বরবর্ণ দেখা', 'Bangla vowels seen'), done: done('bn-vowels'), total: banglaVowels.length },
    { label: L('ব্যঞ্জনবর্ণ দেখা', 'Bangla consonants seen'), done: done('bn-consonants'), total: banglaConsonants.length },
    { label: L('বাংলা বর্ণ লেখা', 'Bangla letters traced'), done: done('bn-trace'), total: banglaVowels.length + banglaConsonants.length - 3 },
    { label: L('ইংরেজি বর্ণ দেখা', 'English letters seen'), done: done('en-letters'), total: englishLetters.length },
    { label: L('ইংরেজি বর্ণ লেখা', 'English letters traced'), done: done('en-trace'), total: englishLetters.length },
  ]

  return (
    <Page title={L('অভিভাবক কর্নার', 'Parent corner')} backTo="/">
      <div className="grid gap-4 py-4 md:grid-cols-2">
        <section className="rounded-[2rem] bg-white p-5 shadow">
          <h2 className="flex items-center gap-2 text-2xl font-extrabold"><Star className="text-tiger" /> {L('মোট তারা', 'Total stars')}: {N(totalStars(progress))}</h2>
          {modules.map((m) => (
            <div key={m.id} className="mt-3">
              <h3 className="text-xl font-bold">{pick(m.title)}</h3>
              <ul className="text-lg">
                {activities
                  .filter((a) => a.module === m.id)
                  .map((a) => (
                    <li key={a.id} className="flex justify-between border-b border-ink/5 py-1">
                      <span>{pick(a.title)}</span>
                      <span>{N(progress.stars[a.id] ?? 0)}</span>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </section>

        <div className="flex flex-col gap-4">
          <section className="rounded-[2rem] bg-white p-5 shadow">
            <h2 className="flex items-center gap-2 text-2xl font-extrabold"><BookOpen className="text-leaf" /> {L('অগ্রগতি', 'Progress')}</h2>
            {coverage.map((c) => (
              <div key={c.label} className="mt-3">
                <div className="flex justify-between text-lg">
                  <span>{c.label}</span>
                  <span>
                    {N(c.done)}/{N(c.total)}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-cream">
                  <div className="h-full rounded-full bg-leaf" style={{ width: `${(c.done / c.total) * 100}%` }} />
                </div>
              </div>
            ))}
          </section>

          <section className="rounded-[2rem] bg-white p-5 shadow">
            <h2 className="flex items-center gap-2 text-2xl font-extrabold"><Timer className="text-sky" /> {L('বিরতির সময়', 'Break reminder')}</h2>
            <p className="text-lg text-ink/70">
              {L('এতক্ষণ খেলার পর শিশুকে বিশ্রাম নিতে বলা হবে।', 'After this long, the app asks your child to take a break.')}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {[0, 10, 15, 20, 30].map((m) => (
                <button
                  key={m}
                  onClick={() => store.updateSettings({ breakMinutes: m })}
                  className={`rounded-full px-4 py-2 text-lg font-bold shadow ${progress.settings.breakMinutes === m ? 'bg-tiger text-white' : 'bg-cream'}`}
                >
                  {m === 0 ? L('বন্ধ', 'Off') : `${N(m)} ${L('মিনিট', 'min')}`}
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-[2rem] bg-white p-5 shadow">
            <h2 className="mb-3 flex items-center gap-2 text-2xl font-extrabold"><Volume2 className="text-tiger" /> {L('সাউন্ড চেক', 'Sound check')}</h2>
            <SoundCheck L={L} />
          </section>

          <section className="rounded-[2rem] bg-white p-5 shadow">
            <h2 className="flex items-center gap-2 text-2xl font-extrabold"><Lock className="text-grape" /> {L('গোপনীয়তা', 'Privacy')}</h2>
            <p className="text-lg text-ink/70">
              {L(
                'সব অগ্রগতি শুধু এই ডিভাইসে রাখা হয়। কোনো অ্যাকাউন্ট নেই, কোনো তথ্য পাঠানো হয় না।',
                'All progress is kept only on this device. There are no accounts and nothing is sent anywhere.',
              )}
            </p>
            <button
              onClick={() => {
                if (confirm(L('সব তারা ও অগ্রগতি মুছে ফেলবেন?', 'Erase all stars and progress?'))) store.reset()
              }}
              className="mt-3 rounded-full bg-berry px-5 py-2 text-lg font-bold text-white shadow"
            >
              {L('অগ্রগতি মুছুন', 'Reset progress')}
            </button>
          </section>
        </div>
      </div>
    </Page>
  )
}
