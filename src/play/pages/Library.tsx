/** /play/library: the teacher's quizzes, in folders, ready to edit, copy or host. */
import { BarChart3, ChevronDown, Copy, Dumbbell, Folder, Globe, LayoutTemplate, LineChart, Pencil, Play, Plus, Search, Trash2, Trophy, Users } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Page } from '../../components/Page'
import { authMessage } from '../../components/cloud/authMessage'
import { useT } from '../../i18n/useT'
import { HostGate } from '../components/HostGate'
import { HostSetup } from '../components/HostSetup'
import { SharePublic } from '../components/SharePublic'
import { btnMain, btnSoft, card, input } from '../components/ui'
import { validate } from '../engine/questions'
import type { GameSettings, QuizDoc } from '../engine/types'
import { createGame, deleteQuiz, myQuizzes, newQuizId, saveQuiz, type SeriesChoice } from '../firebase/api'

export function Library() {
  const { L } = useT()
  return (
    <HostGate title={L('আমার কুইজ', 'My quizzes')}>
      <LibraryInner />
    </HostGate>
  )
}

function LibraryInner() {
  const { L, N } = useT()
  const nav = useNavigate()
  const [quizzes, setQuizzes] = useState<QuizDoc[] | null>(null)
  const [folder, setFolder] = useState<string | null>(null)
  const [sharing, setSharing] = useState<QuizDoc | null>(null)
  const [search, setSearch] = useState('')
  const [hosting, setHosting] = useState<QuizDoc | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(() => myQuizzes().then(setQuizzes, (e) => setError(authMessage(e, L))), [L])
  useEffect(() => {
    void load()
  }, [load])

  const folders = useMemo(() => [...new Set((quizzes ?? []).map((q) => q.folder).filter(Boolean))].sort(), [quizzes])
  const folderCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const q of quizzes ?? []) {
      if (q.folder) counts.set(q.folder, (counts.get(q.folder) ?? 0) + 1)
    }
    return counts
  }, [quizzes])
  const shown = (quizzes ?? []).filter((q) => (folder === null || q.folder === folder) && (!search || q.title.toLowerCase().includes(search.toLowerCase())))

  const host = async (gs: GameSettings, homeworkHours: number | null, series: SeriesChoice) => {
    if (!hosting) return
    setBusy(true)
    setError('')
    try {
      const id = await createGame(hosting, gs, homeworkHours, series)
      nav(`/play/host/${id}`)
    } catch (e) {
      setError(e instanceof Error && !('code' in e) ? e.message : authMessage(e, L))
      setBusy(false)
    }
  }

  const actionTile = 'lift flex w-full items-center justify-center gap-2 rounded-2xl px-3 py-3 text-center text-base font-bold shadow sm:text-lg'

  return (
    <Page title={L('আমার কুইজ', 'My quizzes')} backTo="/play">
      <div className="flex flex-col gap-4 py-4">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Link to="/play/create" className={`${actionTile} col-span-2 bg-tiger-deep text-white`}>
            <Plus size={20} className="shrink-0" /> <span className="truncate">{L('নতুন কুইজ', 'New quiz')}</span>
          </Link>
          <Link to="/play/create?template=1" className={`${actionTile} bg-white text-ink`} data-new-template>
            <LayoutTemplate size={20} className="shrink-0 text-sky-deep" /> <span className="truncate">{L('টেমপ্লেট থেকে', 'From template')}</span>
          </Link>
          <Link to="/play/reports" className={`${actionTile} bg-white text-ink`}>
            <BarChart3 size={20} className="shrink-0 text-grape-deep" /> <span className="truncate">{L('আগের ফলাফল', 'Past games')}</span>
          </Link>
          <Link to="/play/series" className={`${actionTile} bg-white text-ink`}>
            <Trophy size={20} className="shrink-0 text-leaf-deep" /> <span className="truncate">{L('সিরিজ ও বোনাস', 'Series & bonus')}</span>
          </Link>
          <Link to="/play/insights" className={`${actionTile} bg-white text-ink`} data-insights-link>
            <LineChart size={20} className="shrink-0 text-sky-deep" /> <span className="truncate">{L('অগ্রগতি', 'Insights')}</span>
          </Link>
          <Link to="/play/shared" className={`${actionTile} bg-white text-ink`} data-team-libraries>
            <Users size={20} className="shrink-0 text-sky-deep" /> <span className="truncate">{L('দলের লাইব্রেরি', 'Team libraries')}</span>
          </Link>
          <Link to="/play/public" className={`${actionTile} bg-white text-ink`} data-public-library>
            <Globe size={20} className="shrink-0 text-tiger-deep" /> <span className="truncate">{L('সবার লাইব্রেরি', 'Public library')}</span>
          </Link>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink/40" size={20} />
            <input className={`${input} pl-10`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={L('কুইজ খুঁজুন...', 'Search quizzes...')} aria-label={L('খুঁজুন', 'Search')} />
          </label>
          {folders.length > 0 && (
            <label className="relative sm:w-64">
              <Folder className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink/70" size={18} />
              <select className={`${input} appearance-none pr-10 pl-10 font-bold`} value={folder ?? ''} onChange={(e) => setFolder(e.target.value || null)} aria-label={L('ফোল্ডার', 'Folders')}>
                <option value="">{L(`সব ফোল্ডার (${N(quizzes?.length ?? 0)})`, `All folders (${quizzes?.length ?? 0})`)}</option>
                {folders.map((f) => (
                  <option key={f} value={f}>
                    {f} ({N(folderCounts.get(f) ?? 0)})
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink/70" size={18} />
            </label>
          )}
        </div>
        {error && (
          <p className="text-lg text-berry-deep" role="alert">
            {error}
          </p>
        )}
        {quizzes === null ? (
          <p className="text-xl">{L('লোড হচ্ছে...', 'Loading...')}</p>
        ) : !shown.length ? (
          <div className={`${card} text-center text-xl`}>
            {quizzes.length
              ? L('কিছু পাওয়া যায়নি।', 'Nothing found.')
              : L('এখনো কোনো কুইজ নেই। "নতুন কুইজ" চেপে শুরু করুন, বইয়ের পাঠ থেকেও প্রশ্ন আনা যায়।', 'No quizzes yet. Press "New quiz" to start; you can bring in questions from the book lessons too.')}
          </div>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {shown.map((q) => {
              const ready = q.questions.filter((x) => validate(x).length === 0).length
              return (
                <li key={q.id} className={`${card} flex flex-col gap-2`}>
                  <div className="flex items-start gap-2">
                    <h3 className="min-w-0 flex-1 text-2xl font-extrabold break-words">{q.title || L('নাম নেই', 'Untitled')}</h3>
                    <span className={`rounded-full px-3 py-0.5 text-sm font-bold ${q.status === 'published' ? 'bg-leaf/20 text-leaf-deep' : 'bg-sun/40'}`}>
                      {q.status === 'published' ? L('প্রকাশিত', 'Published') : L('খসড়া', 'Draft')}
                    </span>
                  </div>
                  <p className="text-ink/70">
                    {L(`${N(q.questions.length)}টি প্রশ্ন`, `${q.questions.length} questions`)}
                    {ready < q.questions.length && ` · ${L(`${N(q.questions.length - ready)}টি অসম্পূর্ণ`, `${q.questions.length - ready} unfinished`)}`}
                    {q.folder && ` · ${q.folder}`} · {new Date(q.updatedAt).toLocaleDateString()}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    <button className={btnMain} disabled={!ready} onClick={() => setHosting(q)}>
                      <Play size={20} /> {L('খেলান বা বাড়ির কাজ দিন', 'Host or set as homework')}
                    </button>
                    {ready > 0 && (
                      <Link to={`/play/practice/${q.id}`} className={btnSoft}>
                        <Dumbbell size={20} /> {L('একা অনুশীলন', 'Practise alone')}
                      </Link>
                    )}
                    <Link to={`/play/edit/${q.id}`} className={btnSoft}>
                      <Pencil size={20} /> {L('সম্পাদনা', 'Edit')}
                    </Link>
                    <button
                      className={btnSoft}
                      disabled={!ready}
                      onClick={() => setSharing(q)}
                      aria-label={L('সবার সাথে শেয়ার', 'Share publicly')}
                      title={L('সবার সাথে শেয়ার', 'Share publicly')}
                      data-share-open
                    >
                      <Globe size={20} />
                    </button>
                    <button
                      className={btnSoft}
                      onClick={() => void saveQuiz({ ...q, id: newQuizId(), title: `${q.title} (${L('কপি', 'copy')})`, status: 'draft', createdAt: Date.now(), version: 0 }).then(load)}
                      aria-label={L('কপি করুন', 'Duplicate')}
                    >
                      <Copy size={20} />
                    </button>
                    <button
                      className={`${btnSoft} text-berry-deep`}
                      onClick={() => {
                        if (confirm(L('কুইজটি মুছে ফেলবেন? আগের খেলার ফলাফল থেকে যাবে।', 'Delete this quiz? Results of past games stay.'))) void deleteQuiz(q.id).then(load)
                      }}
                      aria-label={L('মুছুন', 'Delete')}
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
      {sharing && <SharePublic quiz={sharing} onClose={() => setSharing(null)} />}
      {hosting && <HostSetup title={hosting.title} busy={busy} error={error} onClose={() => setHosting(null)} onStart={(gs, hours, series) => void host(gs, hours, series)} />}
    </Page>
  )
}
