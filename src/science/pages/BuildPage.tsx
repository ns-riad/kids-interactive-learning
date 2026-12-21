/**
 * Build it (docs/plans/science-corner.md, section 6): set up the bench for one of our own simulators, then run it.
 */
import { ArrowRight, CircleCheck, Wrench } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Page } from '../../components/Page'
import { buildKey, labFor } from '../../content/science/labs'
import { simById } from '../../content/science/sims'
import { useT } from '../../i18n/useT'
import { useKid, useStore } from '../../lib/progress/ProgressContext'
import { BuildBench } from '../lab/BuildBench'

export function BuildPage({ id }: { id: string }) {
  const { L, pick } = useT()
  const store = useStore()
  const kid = useKid()
  const sim = simById(id)
  const lab = labFor(id)
  const [done, setDone] = useState(false)
  if (!sim || !lab) return <Navigate to={sim ? `/science/sims/${id}` : '/science'} replace />
  const before = !!kid?.completed?.[buildKey(id)]
  const finish = () => {
    setDone(true)
    store.markCompleted(buildKey(id))
  }
  return (
    <Page title={L(`নিজে সাজাও: ${sim.title.bn}`, `Build it: ${pick(sim.title)}`)} backTo={`/science/sims/${id}`}>
      <section className="mt-3 rounded-[2rem] bg-white p-4 shadow sm:p-5">
        <h2 className="flex items-center gap-2 text-lg font-extrabold sm:text-xl">
          <Wrench size={22} className="shrink-0 text-grape" /> {pick(lab.goal)}
        </h2>
        <p className="mt-1 text-base text-ink/70">{L('ট্রেতে দুটি জিনিস আছে যা এই পরীক্ষায় লাগে না।', 'Two things on the tray are not needed for this test.')}</p>
        <div className="mt-3">
          <BuildBench lab={lab} onDone={finish} />
        </div>
      </section>
      {(done || before) && (
        <Link to={`/science/sims/${id}`} className="lift mt-4 mb-8 flex items-center gap-3 rounded-[2rem] bg-gradient-to-r from-leaf to-sky p-4 text-white shadow-[0_6px_0_rgba(0,0,0,0.08)] sm:p-5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
            <CircleCheck size={26} />
          </span>
          <span className="flex-1">
            <span className="block text-lg font-extrabold sm:text-xl">
              {done ? L('সব ঠিক জায়গায়! এবার চালাও', 'All in place! Now run it') : L('আগে সাজিয়েছ। সরাসরি চালাতে পারো', 'You built this before. Run it now')}
            </span>
            <span className="block text-base opacity-90">{pick(sim.title)}</span>
          </span>
          <ArrowRight size={24} className="shrink-0" />
        </Link>
      )}
    </Page>
  )
}
