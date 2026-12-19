/** /play: join a game with a PIN; grown-ups also find their quizzes, hosting and reports here. */
import { BarChart3, FolderOpen, Library, LogIn, Plus, Trophy } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Page } from '../../components/Page'
import { useT } from '../../i18n/useT'
import { btnMain, btnSoft, card, input } from '../components/ui'
import { cleanPin, isPin } from '../engine/names'

export function PlayHome() {
  const { L } = useT()
  const nav = useNavigate()
  const [pin, setPin] = useState('')
  return (
    <Page title={L('লাইভ কুইজ', 'Live quiz')} backTo="/">
      <div className="mx-auto grid max-w-3xl gap-5 py-6">
        <form
          className={`${card} flex flex-col items-center gap-4 text-center`}
          onSubmit={(e) => {
            e.preventDefault()
            if (isPin(cleanPin(pin))) nav(`/play/join/${cleanPin(pin)}`)
          }}
        >
          <h1 className="text-4xl font-extrabold">{L('খেলায় যোগ দাও', 'Join a game')}</h1>
          <p className="text-lg text-ink/70">{L('শিক্ষকের পর্দায় দেখানো ৬ অঙ্কের পিন লেখো', 'Type the 6-digit PIN shown on the teacher’s screen')}</p>
          <input
            className={`${input} max-w-xs text-center font-mono text-4xl tracking-[0.3em]`}
            inputMode="numeric"
            autoComplete="off"
            value={pin}
            onChange={(e) => setPin(cleanPin(e.target.value))}
            placeholder="123456"
            aria-label={L('গেম পিন', 'Game PIN')}
          />
          <button className={`${btnMain} text-2xl`} disabled={!isPin(cleanPin(pin))}>
            <LogIn /> {L('যোগ দাও', 'Join')}
          </button>
          <p className="text-sm text-ink/70">{L('অ্যাকাউন্ট বা ইমেইল লাগবে না।', 'No account or email needed.')}</p>
          <Link to="/play/me" className={btnSoft} data-collection-link>
            <Library size={20} /> {L('আমার সংগ্রহ: ব্যাজ ও মিশন', 'My collection: badges and missions')}
          </Link>
        </form>

        <section className={card}>
          <h2 className="text-2xl font-extrabold">{L('শিক্ষক ও মা-বাবার জন্য', 'For teachers and parents')}</h2>
          <p className="mt-1 text-lg text-ink/70">
            {L('কুইজ বানান, ক্লাস বা পরিবারের সাথে লাইভ খেলুন, আর ফলাফল দেখুন ও ডাউনলোড করুন।', 'Make quizzes, play them live with a class or family, and see and download the results.')}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Link to="/play/create" className="lift flex flex-col items-center gap-2 rounded-3xl bg-tiger-deep p-4 text-xl font-bold text-white shadow">
              <Plus size={32} /> {L('নতুন কুইজ', 'New quiz')}
            </Link>
            <Link to="/play/library" className="lift flex flex-col items-center gap-2 rounded-3xl bg-sky-deep p-4 text-xl font-bold text-white shadow">
              <FolderOpen size={32} /> {L('আমার কুইজ ও খেলা', 'My quizzes')}
            </Link>
            <Link to="/play/reports" className="lift flex flex-col items-center gap-2 rounded-3xl bg-grape-deep p-4 text-xl font-bold text-white shadow">
              <BarChart3 size={32} /> {L('ফলাফল', 'Reports')}
            </Link>
            <Link to="/play/series" className="lift flex flex-col items-center gap-2 rounded-3xl bg-leaf-deep p-4 text-xl font-bold text-white shadow">
              <Trophy size={32} /> {L('সিরিজ', 'Series')}
            </Link>
          </div>
        </section>
      </div>
    </Page>
  )
}
