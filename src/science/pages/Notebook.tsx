/**
 * The lab notebook (docs/plans/science-corner.md, section 7): everything the child has done in the Science Lab, on
 * this device and synced ones. Home experiments ready to record come first.
 */
import { CalendarClock, CircleCheck, Eye, FlaskConical, House, Lightbulb, NotebookPen, SlidersHorizontal, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page } from '../../components/Page'
import { PageLoading } from '../../components/PageGuard'
import { SCIENCE_CLASSES, doneKey, homeReady, loadClass } from '../../content/science'
import { SIMS, simKey } from '../../content/science/sims'
import type { Experiment } from '../../content/science/types'
import { useT } from '../../i18n/useT'
import { now } from '../../lib/clock'
import { useKid } from '../../lib/progress/ProgressContext'

export function Notebook() {
  const { L } = useT()
  const [all, setAll] = useState<Experiment[] | null>(null)
  useEffect(() => {
    void Promise.all(SCIENCE_CLASSES.map((c) => loadClass(c))).then((l) => setAll(l.flat()))
  }, [])
  return (
    <Page title={L('আমার ল্যাব খাতা', 'My lab notebook')} backTo="/science">
      {all ? <Body all={all} /> : <PageLoading />}
    </Page>
  )
}

function Stat({ icon, n, label }: { icon: React.ReactNode; n: string; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-[1.5rem] bg-white p-3 shadow-[0_4px_0_rgba(0,0,0,0.06)]">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-cream">{icon}</span>
      <span>
        <span className="block text-2xl leading-none font-extrabold">{n}</span>
        <span className="text-sm font-bold text-ink/60">{label}</span>
      </span>
    </div>
  )
}

function Body({ all }: { all: Experiment[] }) {
  const { L, N, pick } = useT()
  const kid = useKid()
  const t = now()
  const sci = kid?.science ?? {}
  const done = (k: string) => !!kid?.completed[k]
  const watched = all.filter((e) => done(doneKey.watched(e.id)))
  const homeDone = all.filter((e) => e.home && sci[e.id]?.doneAt)
  const started = all.filter((e) => e.home && sci[e.id]?.homeAt && !sci[e.id]?.doneAt)
  const ready = started.filter((e) => homeReady(sci[e.id]!.homeAt!, e.home!.days, t))
  const waiting = started.filter((e) => !ready.includes(e))
  const sims = SIMS.filter((s) => done(simKey(s.id)))
  const touched = all.filter((e) => done(doneKey.watched(e.id)) || done(doneKey.predicted(e.id)) || sci[e.id])

  return (
    <div className="mx-auto max-w-4xl pb-8">
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat icon={<Eye className="text-sky-deep" />} n={N(watched.length)} label={L('পরীক্ষা দেখা', 'Experiments watched')} />
        <Stat icon={<Star className="text-tiger" />} n={N(all.filter((e) => done(doneKey.explained(e.id))).length)} label={L('ব্যাখ্যা করা', 'Explained')} />
        <Stat icon={<House className="text-tiger-deep" />} n={N(homeDone.length)} label={L('বাড়িতে করা', 'Done at home')} />
        <Stat icon={<SlidersHorizontal className="text-grape" />} n={N(sims.length)} label={L('সিমুলেশন চ্যালেঞ্জ', 'Simulator challenges')} />
      </div>

      {ready.length > 0 && (
        <section className="mt-5 rounded-[2rem] bg-sun/25 p-4 sm:p-5">
          <h2 className="flex items-center gap-2 text-xl font-extrabold">
            <NotebookPen size={22} className="text-grape" /> {L('ফলাফল লেখার সময় হয়েছে', 'Ready to record')}
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {ready.map((e) => (
              <Link key={e.id} to={`/science/${e.id}/home`} className="lift inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-base font-bold shadow">
                <House size={18} className="text-tiger" /> {pick(e.title)}
              </Link>
            ))}
          </div>
        </section>
      )}
      {waiting.length > 0 && (
        <section className="mt-4 rounded-[2rem] bg-white p-4 shadow sm:p-5">
          <h2 className="flex items-center gap-2 text-xl font-extrabold">
            <CalendarClock size={22} className="text-tiger" /> {L('চলছে', 'In progress')}
          </h2>
          <ul className="mt-2 grid gap-1 text-base">
            {waiting.map((e) => {
              const left = Math.max(1, Math.ceil((sci[e.id]!.homeAt! + (e.home!.days ?? 0) * 86_400_000 - t) / 86_400_000))
              return (
                <li key={e.id}>
                  <Link to={`/science/${e.id}/home`} className="font-bold underline decoration-ink/20 underline-offset-4">
                    {pick(e.title)}
                  </Link>{' '}
                  <span className="text-ink/60">{L(`আর ${N(left)} দিন`, `${left} more day${left === 1 ? '' : 's'}`)}</span>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <h2 className="mt-6 flex items-center gap-2 text-2xl font-extrabold">
        <FlaskConical size={24} className="text-leaf" /> {L('আমার পরীক্ষাগুলো', 'My experiments')}
      </h2>
      {touched.length === 0 ? (
        <p className="mt-2 rounded-[2rem] bg-white p-5 text-lg text-ink/70 shadow">
          {L('এখনো কিছু নেই। বিজ্ঞান ল্যাবে একটি পরীক্ষা দেখো বা বাড়িতে করো, এখানে জমা হবে।', 'Nothing yet. Watch an experiment in the Science Lab or try one at home, and it will appear here.')}{' '}
          <Link to="/science" className="font-bold text-leaf-deep underline">
            {L('বিজ্ঞান ল্যাবে যাই', 'Go to the Science Lab')}
          </Link>
        </p>
      ) : (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {touched.map((e) => {
            const r = sci[e.id]
            return (
              <li key={e.id} className="rounded-[2rem] bg-white p-4 shadow-[0_6px_0_rgba(0,0,0,0.06)]">
                <Link to={`/science/${e.id}`} className="text-lg leading-snug font-extrabold hover:underline">
                  {pick(e.title)}
                </Link>
                <div className="mt-2 flex flex-wrap gap-2 text-sm font-bold">
                  {done(doneKey.watched(e.id)) && (
                    <span className="flex items-center gap-1 rounded-full bg-sky/15 px-2.5 py-1 text-sky-deep">
                      <Eye size={15} /> {L('দেখা', 'Watched')}
                    </span>
                  )}
                  {r?.of !== undefined && (
                    <span className="flex items-center gap-1 rounded-full bg-sun/30 px-2.5 py-1">
                      <Star size={15} className="fill-sun text-tiger" /> {L(`${N(r.best ?? 0)}/${N(r.of)} প্রথমবারেই ঠিক`, `${r.best ?? 0}/${r.of} right first time`)}
                    </span>
                  )}
                </div>
                {e.home && r?.doneAt && (
                  <p className="mt-2 flex items-start gap-2 text-base">
                    {r.pick === 0 ? <CircleCheck size={18} className="mt-0.5 shrink-0 text-leaf" /> : <Lightbulb size={18} className="mt-0.5 shrink-0 text-sky-deep" />}
                    <span>
                      <span className="font-bold">{L('বাড়িতে দেখেছি: ', 'At home I saw: ')}</span>
                      {pick(e.home.choices[r.pick ?? 0])}
                      <span className="text-ink/50"> · {new Date(r.doneAt).toLocaleDateString(L('bn-BD', 'en-GB'), { day: 'numeric', month: 'short' })}</span>
                    </span>
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {sims.length > 0 && (
        <>
          <h2 className="mt-6 flex items-center gap-2 text-2xl font-extrabold">
            <SlidersHorizontal size={24} className="text-grape" /> {L('সিমুলেশন', 'Simulations')}
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {sims.map((s) => (
              <Link key={s.id} to={`/science/sims/${s.id}`} className="lift inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-base font-bold shadow">
                <CircleCheck size={18} className="text-leaf" /> {pick(s.title)}
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
