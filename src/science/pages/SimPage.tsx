import { ChevronDown, CircleCheck, ExternalLink, Info, Lightbulb, Maximize, Minimize, Play, Wrench } from 'lucide-react'
import { useRef, useState, type JSX } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Page } from '../../components/Page'
import { PHET_CREDIT_BN, phetUrl, simById, simKey, type PhetSim } from '../../content/science/sims'
import { useT } from '../../i18n/useT'
import { buildKey, labFor } from '../../content/science/labs'
import { useFullscreen } from '../../lib/fullscreen'
import { useKid, useStore } from '../../lib/progress/ProgressContext'
import { Circuit } from '../sims/Circuit'
import { FloatSink } from '../sims/FloatSink'
import { Germination } from '../sims/Germination'
import { HeatWater } from '../sims/HeatWater'
import { Lever } from '../sims/Lever'
import { Magnets } from '../sims/Magnets'
import { Rolling } from '../sims/Rolling'
import { Shadows } from '../sims/Shadows'
import { SoilDrain } from '../sims/SoilDrain'

const OWN: Record<string, () => JSX.Element> = {
  'float-sink': FloatSink,
  circuit: Circuit,
  shadows: Shadows,
  magnets: Magnets,
  'heat-water': HeatWater,
  germination: Germination,
  'soil-drain': SoilDrain,
  rolling: Rolling,
  lever: Lever,
}

/** One simulation: "try this" prompts, then our own simulator, or a PhET simulation in a frame with its credit. */
export function SimPage({ id }: { id: string }) {
  const { L, N, pick } = useT()
  const [showTry, setShowTry] = useState(false)
  const sim = simById(id)
  if (!sim) return <Navigate to="/science" replace />
  const Own = sim.kind === 'own' ? OWN[sim.id] : undefined
  const lab = labFor(sim.id)
  return (
    <Page title={pick(sim.title)} backTo={`/science?class=${sim.classes[0]}`}>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink/70 sm:text-base">
          {pick(sim.topic)} · {L('শ্রেণি', 'Class')} {sim.classes.map((c) => N(c)).join(', ')}
        </p>
        <button
          type="button"
          onClick={() => setShowTry((v) => !v)}
          aria-expanded={showTry}
          className="lift inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-extrabold shadow-sm"
        >
          <Lightbulb size={16} className="shrink-0 text-tiger" />
          {L('এগুলো করে দেখো', 'Try this')}
          <ChevronDown size={16} className={`transition-transform ${showTry ? 'rotate-180' : ''}`} />
        </button>
      </div>
      {showTry && (
        <section className="mt-2 rounded-3xl bg-white p-3.5 shadow sm:p-4">
          <ol className="list-decimal space-y-1 pl-5 text-sm leading-relaxed sm:text-base">
            {sim.tryThis.map((t) => (
              <li key={t.en}>{pick(t)}</li>
            ))}
          </ol>
        </section>
      )}
      {lab && <BuildLink id={sim.id} />}
      <div className="mt-3 pb-8">{Own ? <Own /> : sim.kind === 'phet' && <PhetFrame sim={sim} />}</div>
    </Page>
  )
}

/** Build it: set up the bench before running the simulator (optional, the simulator works without it). */
function BuildLink({ id }: { id: string }) {
  const { L } = useT()
  const kid = useKid()
  const built = !!kid?.completed[buildKey(id)]
  return (
    <Link to={`/science/sims/${id}/build`} className="lift mt-2 flex min-h-10 items-center gap-2 rounded-full bg-grape/10 px-4 py-1.5 text-sm font-bold text-grape-deep sm:text-base">
      {built ? <CircleCheck size={20} className="shrink-0 text-leaf" /> : <Wrench size={20} className="shrink-0" />}
      <span className="flex-1">
        {built ? L('টেবিল সাজানো হয়েছে। আবার সাজাতে চাও?', 'Bench built. Build it again?') : L('আগে নিজে টেবিল সাজাও: কী কী লাগবে, কোথায় বসবে', 'First build the bench yourself: what goes where')}
      </span>
    </Link>
  )
}

/**
 * A PhET simulation: loaded only when the child presses Start (it comes from phet.colorado.edu, and it is a large
 * download), in Bangla when PhET has a translation, with PhET's credit right under it as their licence asks.
 */
function PhetFrame({ sim }: { sim: PhetSim }) {
  const { L, lang } = useT()
  const store = useStore()
  const [on, setOn] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  // Real full screen where the browser has it; on iPhone the simulation fills the window instead.
  const fs = useFullscreen(box)
  const url = phetUrl(sim, lang)
  const start = () => {
    setOn(true)
    store.markCompleted(simKey(sim.id))
  }
  return (
    <div>
      <div
        ref={box}
        className={
          fs.mode === 'page'
            ? 'fixed inset-0 z-[100] h-[100dvh] w-screen overflow-hidden bg-ink pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]'
            : `relative w-full overflow-hidden bg-ink ${fs.mode === 'real' ? 'h-full' : 'aspect-[4/3] rounded-[2rem] shadow sm:aspect-[16/10]'}`
        }
      >
        {on ? (
          <>
            <iframe src={url} title={L(`${sim.title.bn} (PhET সিমুলেশন)`, `${sim.title.en} (PhET simulation)`)} className="absolute inset-0 h-full w-full border-0" allow="fullscreen" allowFullScreen />
            {fs.full && (
              <button
                onClick={() => void fs.exit()}
                className="lift absolute top-[max(0.5rem,env(safe-area-inset-top))] right-2 z-10 flex min-h-10 items-center gap-1.5 rounded-full bg-white/90 px-3 text-sm font-bold text-ink shadow"
              >
                <Minimize size={16} /> {L('ছোট করি', 'Exit full screen')}
              </button>
            )}
          </>
        ) : (
          <button onClick={start} className="group absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-grape to-sky text-white">
            <span className="flex size-20 items-center justify-center rounded-full bg-white/25 transition-transform group-hover:scale-110">
              <Play size={40} fill="currentColor" />
            </span>
            <span className="text-2xl font-extrabold">{L('সিমুলেশন শুরু করি', 'Start the simulation')}</span>
            <span className="max-w-md px-4 text-center text-sm text-white/90">
              {L('PhET (ইউনিভার্সিটি অফ কলোরাডো বোল্ডার) থেকে খুলবে। প্রথমবার কিছুটা সময় লাগতে পারে।', 'It opens from PhET (University of Colorado Boulder). The first time may take a moment.')}
            </span>
          </button>
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {on && (
          <button onClick={() => void fs.enter()} className="lift flex min-h-10 items-center gap-1.5 rounded-full bg-white px-3 text-sm font-bold shadow">
            <Maximize size={16} /> {L('পুরো পর্দায়', 'Full screen')}
          </button>
        )}
        <a href={url} target="_blank" rel="noreferrer" className="lift flex min-h-10 items-center gap-1.5 rounded-full bg-white px-3 text-sm font-bold shadow">
          <ExternalLink size={16} /> {L('PhET-এ খুলি', 'Open on PhET')}
        </a>
        {lang === 'bn' && !sim.bn && <span className="text-sm text-ink/60">এই সিমুলেশনটি এখনো শুধু ইংরেজিতে আছে।</span>}
      </div>
      {/* PhET's attribution, unchanged, as close as possible to the simulation. */}
      <p className="mt-3 flex items-start gap-2 rounded-2xl bg-white/80 px-3 py-2 text-sm leading-relaxed text-ink/70">
        <Info size={16} className="mt-0.5 shrink-0" />
        <span>
          {lang === 'bn' && (
            <>
              {PHET_CREDIT_BN}
              <br />
            </>
          )}
          <span lang="en">
            Simulation by{' '}
            <a href="https://phet.colorado.edu" target="_blank" rel="noreferrer" className="underline">
              PhET Interactive Simulations
            </a>
            , University of Colorado Boulder, licensed under{' '}
            <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noreferrer" className="underline">
              CC BY-NC 4.0
            </a>{' '}
            (https://phet.colorado.edu).
          </span>
        </span>
      </p>
    </div>
  )
}
