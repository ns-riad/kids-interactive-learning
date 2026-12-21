/** The Science Lab under /science: loaded only when someone opens it, and closed until the owner opens it (admin portal). */
import { Eye, FlaskConical, House, Lock } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link, Route, Routes, useParams } from 'react-router-dom'
import { Page } from '../components/Page'
import { useT } from '../i18n/useT'
import { useFeature } from '../lib/site/features'
import { BuildPage } from './pages/BuildPage'
import { ExperimentPage } from './pages/ExperimentPage'
import { HomeExperimentPage } from './pages/HomeExperimentPage'
import { HowWeTeach } from './pages/HowWeTeach'
import { Notebook } from './pages/Notebook'
import { ScienceCorner } from './pages/ScienceCorner'
import { SimPage } from './pages/SimPage'
import './science.css'

export default function ScienceRoutes() {
  const { open, preview } = useFeature('science')
  if (!open) return <ScienceLocked />
  return (
    <>
      {preview && <PreviewNote />}
      <Routes>
        <Route index element={<ScienceCorner />} />
        <Route path="how" element={<HowWeTeach />} />
        <Route path="notebook" element={<Notebook />} />
        <Route path="sims/:id" element={<FreshSim />} />
        <Route path="sims/:id/build" element={<FreshBuild />} />
        <Route path=":id" element={<FreshExperiment />} />
        <Route path=":id/home" element={<FreshHome />} />
      </Routes>
    </>
  )
}

/** A fresh page (no leftover prediction or answers) for every experiment. */
function FreshExperiment() {
  const { id = '' } = useParams()
  return <ExperimentPage key={id} id={id} />
}

/** A fresh Try at home page for every experiment. */
function FreshHome() {
  const { id = '' } = useParams()
  return <HomeExperimentPage key={id} id={id} />
}

/** A fresh bench for every Build it. */
function FreshBuild() {
  const { id = '' } = useParams()
  return <BuildPage key={id} id={id} />
}

/** A fresh simulator for every simulation. */
function FreshSim() {
  const { id = '' } = useParams()
  return <SimPage key={id} id={id} />
}

/** What children see while the corner is closed. */
function ScienceLocked() {
  const { L } = useT()
  const reduce = useReducedMotion()
  return (
    <Page title={L('বিজ্ঞান ল্যাব', 'Science Lab')} backTo="/">
      <div className="mx-auto mt-10 flex max-w-md flex-col items-center gap-4 rounded-[2rem] bg-white p-8 text-center shadow">
        <motion.span
          className="relative flex size-24 items-center justify-center rounded-full bg-leaf/15 text-leaf"
          animate={reduce ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <FlaskConical size={48} />
          <span className="absolute -right-1 -bottom-1 flex size-9 items-center justify-center rounded-full bg-ink text-white shadow">
            <Lock size={18} />
          </span>
        </motion.span>
        <h2 className="text-2xl font-extrabold">{L('শীঘ্রই খুলবে', 'Opening soon')}</h2>
        <p className="text-lg leading-relaxed text-ink/70">
          {L('বিজ্ঞান ল্যাব তৈরি হচ্ছে। খুললেই হোম পেজে তালা সরে যাবে।', 'The Science Lab is being made ready. When it opens, the lock on the home page goes away.')}
        </p>
        <Link to="/" className="lift flex items-center gap-2 rounded-full bg-tiger px-5 py-2.5 text-lg font-bold text-white shadow">
          <House size={20} /> {L('হোমে ফিরি', 'Back home')}
        </Link>
      </div>
    </Page>
  )
}

/** For the administrator checking the corner before opening it. */
function PreviewNote() {
  const { L } = useT()
  return (
    <div className="pointer-events-none fixed bottom-3 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink/90 px-4 py-1.5 text-sm font-bold whitespace-nowrap text-white shadow-lg">
      <Eye size={16} /> {L('অ্যাডমিন হিসেবে দেখছেন: শিশুদের জন্য এখনও বন্ধ', 'Admin preview: still closed for children')}
    </div>
  )
}
