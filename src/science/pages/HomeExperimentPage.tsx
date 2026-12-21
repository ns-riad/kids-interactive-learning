/**
 * Try at home (docs/plans/science-corner.md, phase 2): the home version of an experiment with safe household things.
 * The child starts it, does it for real, then records what happened by choosing. Nothing but the choice is kept.
 */
import { BookOpenCheck, CalendarClock, CircleCheck, House, Lightbulb, NotebookPen, Package, Play, RotateCcw, ShieldCheck, Users, Volume2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Page } from '../../components/Page'
import { PageLoading } from '../../components/PageGuard'
import { shuffle } from '../../components/Quiz'
import { homeReady, infoById, loadClass } from '../../content/science'
import type { Experiment } from '../../content/science/types'
import { useT } from '../../i18n/useT'
import { now } from '../../lib/clock'
import { useKid, useStore } from '../../lib/progress/ProgressContext'
import { playCorrect } from '../../lib/sfx'
import { speak, stopSpeaking } from '../../lib/speech'

export function HomeExperimentPage({ id }: { id: string }) {
  const { L } = useT()
  const info = infoById(id)
  const [exp, setExp] = useState<Experiment | null>(null)
  useEffect(() => {
    if (info) void loadClass(info.classNo).then((list) => setExp(list.find((e) => e.id === id) ?? null))
  }, [info, id])
  useEffect(() => () => stopSpeaking(), [])
  if (!info || !info.home) return <Navigate to={info ? `/science/${id}` : '/science'} replace />
  return (
    <Page title={L(`বাড়িতে করি`, `Try at home`)} backTo={`/science/${id}`}>
      {exp?.home ? <Body exp={exp} /> : <PageLoading />}
    </Page>
  )
}

function Body({ exp }: { exp: Experiment }) {
  const { L, N, pick, lang } = useT()
  const store = useStore()
  const kid = useKid()
  const home = exp.home!
  const rec = kid?.science?.[exp.id]
  const [recording, setRecording] = useState(false)
  const order = useMemo(() => shuffle(home.choices.map((_, i) => i)), [home])
  const t = now()
  const started = !!rec?.homeAt
  const ready = started && homeReady(rec!.homeAt!, home.days, t)
  const done = !!rec?.doneAt && !recording
  const say = (text: string) => void speak(text, lang)
  const readyOn = started && home.days ? new Date(rec!.homeAt! + home.days * 86_400_000) : null

  const start = () => store.science(exp.id, { homeAt: now() })
  const record = (i: number) => {
    store.science(exp.id, { doneAt: now(), pick: i })
    store.markCompleted(`sci:${exp.id}:home`)
    if (i === 0) playCorrect()
    setRecording(false)
  }

  return (
    <div className="mx-auto max-w-3xl pb-8">
      <section className="mt-3 rounded-[2rem] bg-gradient-to-br from-tiger to-sun p-5 text-white shadow-[0_8px_0_rgba(0,0,0,0.1)] sm:p-6">
        <p className="flex items-start gap-3 text-xl leading-snug font-extrabold sm:text-2xl">
          <House size={30} className="mt-0.5 shrink-0" />
          {pick(exp.question)}
        </p>
        {home.grownUp && (
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/25 px-4 py-1.5 text-base font-extrabold">
            <Users size={18} /> {L('আগে একজন বড়কে ডাকো। তাঁর সাথে মিলে করো।', 'Ask a grown-up first and do it together.')}
          </p>
        )}
      </section>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-[2rem] bg-white p-4 shadow-[0_6px_0_rgba(0,0,0,0.06)] sm:p-5">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Package size={20} className="text-tiger" /> {L('যা লাগবে', 'You need')}
          </h2>
          <ul className="mt-2 flex flex-col gap-1.5 text-base">
            {(home.need ?? exp.materials).map((m) => (
              <li key={m.en} className="flex gap-2">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-tiger" />
                {pick(m)}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[2rem] bg-white p-4 shadow-[0_6px_0_rgba(0,0,0,0.06)] sm:p-5">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <ShieldCheck size={20} className="text-berry" /> {L('নিরাপত্তা', 'Safety')}
          </h2>
          <ul className="mt-2 flex flex-col gap-1.5 text-base">
            {exp.safety.notes.map((m) => (
              <li key={m.en} className="flex gap-2">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-berry" />
                {pick(m)}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section className="mt-4 rounded-[2rem] bg-white p-4 shadow-[0_6px_0_rgba(0,0,0,0.06)] sm:p-6">
        <h2 className="flex items-center gap-2 text-xl font-extrabold sm:text-2xl">
          <BookOpenCheck size={24} className="text-leaf" /> {L('যা করবে', 'What to do')}
        </h2>
        <ol className="mt-3 flex flex-col gap-3">
          {home.steps.map((st, i) => (
            <li key={st.en} className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-leaf text-lg font-extrabold text-white">{N(i + 1)}</span>
              <span className="flex-1 pt-1 text-lg leading-relaxed">{pick(st)}</span>
              <button onClick={() => say(pick(st))} aria-label={L('শুনি', 'Listen')} className="lift flex size-10 shrink-0 items-center justify-center rounded-full bg-cream text-sky-deep">
                <Volume2 size={18} />
              </button>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-4 rounded-[2rem] bg-white p-4 shadow-[0_6px_0_rgba(0,0,0,0.06)] sm:p-6" aria-live="polite">
        <h2 className="flex items-center gap-2 text-xl font-extrabold sm:text-2xl">
          <NotebookPen size={24} className="text-grape" /> {L('কী ঘটল?', 'What happened?')}
        </h2>
        {done ? (
          <div className="mt-3">
            <p className="text-lg">
              {L('তুমি লিখেছ:', 'You recorded:')} <strong>{pick(home.choices[rec!.pick ?? 0])}</strong>
            </p>
            <p className={`mt-2 flex items-start gap-2 rounded-2xl px-3 py-2 text-base font-bold ${rec!.pick === 0 ? 'bg-leaf/15 text-leaf-deep' : 'bg-sky/10 text-sky-deep'}`}>
              {rec!.pick === 0 ? <CircleCheck size={20} className="mt-0.5 shrink-0" /> : <Lightbulb size={20} className="mt-0.5 shrink-0" />}
              {rec!.pick === 0
                ? L('বিজ্ঞানীরাও এটাই দেখেন। দারুণ পর্যবেক্ষণ!', 'That is what scientists see too. Great observing!')
                : L(`সাধারণত দেখা যায়: ${home.choices[0].bn}। আবার সাবধানে করে দেখবে?`, `Usually people see: ${home.choices[0].en}. Will you try it again carefully?`)}
            </p>
            <p className="mt-3 text-base leading-relaxed text-ink/75">{pick(exp.result)}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/science/notebook" className="lift flex min-h-12 items-center gap-2 rounded-full bg-grape px-5 text-base font-extrabold text-white">
                <NotebookPen size={20} /> {L('আমার ল্যাব খাতা', 'My lab notebook')}
              </Link>
              <button onClick={() => setRecording(true)} className="lift flex min-h-12 items-center gap-2 rounded-full bg-cream px-5 text-base font-bold">
                <RotateCcw size={20} /> {L('আবার করে লিখি', 'Did it again: record')}
              </button>
            </div>
          </div>
        ) : !started ? (
          <div className="mt-3">
            <p className="text-lg text-ink/75">
              {home.days
                ? L(`শুরু করলে ${N(home.days)} দিন পর ফলাফল লিখতে পারবে।`, `Once you start, you can record the result after ${home.days} days.`)
                : L('সব গুছিয়ে শুরু করো, শেষ হলে এখানে ফলাফল লেখো।', 'Get everything ready and start; when you finish, record the result here.')}
            </p>
            <button onClick={start} className="lift mt-3 flex min-h-12 items-center gap-2 rounded-full bg-leaf px-6 text-lg font-extrabold text-white">
              <Play size={20} /> {L('শুরু করছি', 'I am starting')}
            </button>
          </div>
        ) : !ready ? (
          <p className="mt-3 flex items-center gap-2 text-lg">
            <CalendarClock size={22} className="shrink-0 text-tiger" />
            {L(
              `অপেক্ষা করো। ${readyOn!.toLocaleDateString('bn-BD', { weekday: 'long', day: 'numeric', month: 'long' })} থেকে ফলাফল লিখতে পারবে।`,
              `Wait and watch. You can record the result from ${readyOn!.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}.`,
            )}
          </p>
        ) : (
          <div className="mt-3">
            <p className="text-lg font-bold">{pick(home.ask)}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {order.map((i) => (
                <button key={i} onClick={() => record(i)} className="lift min-h-12 rounded-2xl border-2 border-ink/10 bg-cream/60 px-3 py-2 text-left text-base font-bold">
                  {pick(home.choices[i])}
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm text-ink/55">{L('যা সত্যি দেখেছ তাই বেছে নাও, অনুমান নয়।', 'Pick what you really saw, not what you guessed.')}</p>
          </div>
        )}
      </section>
    </div>
  )
}
