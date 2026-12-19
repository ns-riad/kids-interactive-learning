/**
 * /play/public: the public library. Quizzes teachers have shared and an administrator has approved: search, look
 * inside, host, copy to my quizzes, or report a problem. "My submissions" shows the state of my own.
 */
import { AlertTriangle, CopyPlus, Eye, EyeOff, Flag, Play, Search, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { Page } from '../../components/Page'
import { authMessage } from '../../components/cloud/authMessage'
import { useT } from '../../i18n/useT'
import { HostGate } from '../components/HostGate'
import { HostSetup } from '../components/HostSetup'
import { QuizPeek } from '../components/QuizPeek'
import { flagText, reasonText, statusText, statusTone } from '../components/moderationText'
import { btnMain, btnSoft, card, input } from '../components/ui'
import type { GameSettings, QuizDoc } from '../engine/types'
import { createGame, type SeriesChoice } from '../firebase/api'
import { approvedQuizzes, copyPublic, mySubmissions, NOTE_LEN, REPORT_REASONS, reportQuiz, withdrawQuiz, type PublicQuiz, type ReportReason } from '../firebase/publicLibrary'

export function PublicLibrary() {
  const { L } = useT()
  return (
    <HostGate title={L('সবার লাইব্রেরি', 'Public library')}>
      <PublicView />
    </HostGate>
  )
}

function PublicView() {
  const { L, N } = useT()
  const nav = useNavigate()
  const [tab, setTab] = useState<'browse' | 'mine'>('browse')
  const [items, setItems] = useState<PublicQuiz[] | null>(null)
  const [mine, setMine] = useState<PublicQuiz[] | null>(null)
  const [search, setSearch] = useState('')
  const [lang, setLang] = useState<'' | 'bn' | 'en'>('')
  const [subject, setSubject] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const [reporting, setReporting] = useState<PublicQuiz | null>(null)
  const [hosting, setHosting] = useState<QuizDoc | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')

  const load = useCallback(() => {
    approvedQuizzes().then(setItems, (e) => setError(authMessage(e, L)))
    mySubmissions().then(setMine, () => setMine([]))
  }, [L])
  useEffect(() => {
    load()
  }, [load])

  const subjects = useMemo(() => [...new Set((items ?? []).map((i) => i.subject).filter(Boolean))].sort(), [items])
  const shown = (items ?? []).filter((i) => {
    const s = search.trim().toLowerCase()
    return (!s || `${i.title} ${i.description} ${i.subject} ${i.level} ${i.authorName}`.toLowerCase().includes(s)) && (!lang || i.lang === lang) && (!subject || i.subject === subject)
  })

  const copy = async (it: PublicQuiz) => {
    setBusy(true)
    setError('')
    try {
      await copyPublic(it)
      setNote(L('আপনার কুইজে খসড়া হিসেবে কপি হলো।', 'Copied to your quizzes as a draft.'))
    } catch (e) {
      setError(authMessage(e, L))
    } finally {
      setBusy(false)
    }
  }
  const host = async (gs: GameSettings, hours: number | null, series: SeriesChoice) => {
    if (!hosting) return
    setBusy(true)
    try {
      nav(`/play/host/${await createGame(hosting, gs, hours, series)}`)
    } catch (e) {
      setError(e instanceof Error && !('code' in e) ? e.message : authMessage(e, L))
      setBusy(false)
    }
  }

  const tabBtn = (t: typeof tab, label: string, n?: number) => (
    <button className={`lift rounded-full px-4 py-2 text-lg font-bold shadow ${tab === t ? 'bg-ink text-white' : 'bg-white'}`} onClick={() => setTab(t)} aria-pressed={tab === t} data-public-tab={t}>
      {label}
      {n !== undefined && ` (${N(n)})`}
    </button>
  )

  return (
    <Page title={L('সবার লাইব্রেরি', 'Public library')} backTo="/play/library">
      <div className="flex flex-col gap-4 py-4">
        <p className="text-lg text-ink/70">
          {L(
            'শিক্ষকদের শেয়ার করা কুইজ, পরিচালকের পড়ে দেখার পর এখানে আসে। খেলান, নিজের কুইজে কপি করে বদলে নিন, বা কোনো সমস্যা জানান।',
            'Quizzes shared by teachers, shown once an administrator has read them. Host one, copy it to your quizzes to change it, or report a problem.',
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          {tabBtn('browse', L('খুঁজুন', 'Browse'))}
          {tabBtn('mine', L('আমার জমা', 'My submissions'), mine?.length)}
        </div>
        {(error || note) && (
          <p className={`text-lg ${error ? 'text-berry-deep' : 'text-leaf-deep'}`} role={error ? 'alert' : 'status'}>
            {error || note}
          </p>
        )}

        {tab === 'browse' ? (
          <>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <label className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink/40" size={20} />
                <input
                  className={`${input} pl-10`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={L('নাম, বিষয় বা শ্রেণি খুঁজুন', 'Search by title, subject or level')}
                  aria-label={L('খুঁজুন', 'Search')}
                  data-public-search
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5 sm:flex">
                <select className={`${input} font-bold sm:w-40`} value={lang} onChange={(e) => setLang(e.target.value as typeof lang)} aria-label={L('ভাষা', 'Language')}>
                  <option value="">{L('সব ভাষা', 'Any language')}</option>
                  <option value="bn">বাংলা</option>
                  <option value="en">English</option>
                </select>
                <select className={`${input} font-bold sm:w-48`} value={subject} onChange={(e) => setSubject(e.target.value)} aria-label={L('বিষয়', 'Subject')}>
                  <option value="">{L('সব বিষয়', 'Any subject')}</option>
                  {subjects.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {items === null ? (
              <p className="text-xl">{L('লোড হচ্ছে...', 'Loading...')}</p>
            ) : !shown.length ? (
              <p className={`${card} text-lg text-ink/70`}>
                {items.length
                  ? L('কিছু পাওয়া যায়নি।', 'Nothing found.')
                  : L('এখনো কোনো কুইজ নেই। নিজের কুইজের পাশে পৃথিবী চিহ্ন চেপে প্রথমটি শেয়ার করুন।', 'No quizzes yet. Share the first one with the globe button next to your quiz.')}{' '}
                <Link to="/play/library" className="font-bold text-sky-deep underline">
                  {L('আমার কুইজ', 'My quizzes')}
                </Link>
              </p>
            ) : (
              <ul className="grid gap-3 md:grid-cols-2" data-public-list={shown.length}>
                {shown.map((it) => (
                  <li key={it.id} className={`${card} flex flex-col gap-2`} data-public-quiz={it.title}>
                    <h3 className="text-xl font-extrabold break-words">{it.title}</h3>
                    <p className="flex flex-wrap gap-1.5 text-sm">
                      {[it.subject, it.level, it.lang === 'bn' ? 'বাংলা' : 'English', L(`${N(it.count)}টি প্রশ্ন`, `${it.count} questions`)].filter(Boolean).map((t) => (
                        <span key={t} className="rounded-full bg-cream px-2.5 py-0.5 font-bold">
                          {t}
                        </span>
                      ))}
                    </p>
                    {it.description && <p className="text-ink/80 break-words">{it.description}</p>}
                    <p className="text-sm text-ink/70">{L(`শেয়ার করেছেন: ${it.authorName || 'একজন শিক্ষক'}`, `Shared by ${it.authorName || 'a teacher'}`)}</p>
                    {open === it.id && <QuizPeek quiz={it.quiz} />}
                    <div className="mt-1 flex flex-wrap gap-2">
                      <button className={btnMain} disabled={busy} onClick={() => setHosting(it.quiz)} data-public-host>
                        <Play size={20} /> {L('খেলান', 'Host')}
                      </button>
                      <button className={btnSoft} disabled={busy} onClick={() => void copy(it)} data-public-copy>
                        <CopyPlus size={20} /> {L('আমার কুইজে কপি', 'Copy to my quizzes')}
                      </button>
                      <button
                        className={btnSoft}
                        onClick={() => setOpen(open === it.id ? null : it.id)}
                        aria-label={L('ভেতরে দেখুন', 'Look inside')}
                        title={L('ভেতরে দেখুন', 'Look inside')}
                        data-public-peek
                      >
                        {open === it.id ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                      <button
                        className={`${btnSoft} text-berry-deep`}
                        onClick={() => setReporting(it)}
                        aria-label={L('সমস্যা জানান', 'Report a problem')}
                        title={L('সমস্যা জানান', 'Report a problem')}
                        data-public-report
                      >
                        <Flag size={20} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : mine === null ? (
          <p className="text-xl">{L('লোড হচ্ছে...', 'Loading...')}</p>
        ) : !mine.length ? (
          <p className={`${card} text-lg text-ink/70`}>
            {L('আপনি এখনো কোনো কুইজ শেয়ার করেননি। "আমার কুইজ" পাতায় কুইজের পাশে পৃথিবী চিহ্ন চাপুন।', 'You have not shared a quiz yet. Press the globe button next to a quiz on "My quizzes".')}
          </p>
        ) : (
          <ul className="flex flex-col gap-2" data-my-submissions={mine.length}>
            {mine.map((it) => (
              <li key={it.id} className={`${card} flex flex-col gap-2 py-4`} data-submission={it.status}>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="min-w-0 flex-1 text-xl font-extrabold break-words">{it.title}</h3>
                  <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${statusTone[it.status]}`}>{statusText(it.status, L)}</span>
                  <button
                    className="lift flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-berry-deep shadow"
                    onClick={() => confirm(L('জমা দেওয়া কপিটি সরিয়ে নেবেন? আপনার মূল কুইজ থাকবে।', 'Take the shared copy back? Your own quiz stays.')) && void withdrawQuiz(it.id).then(load)}
                    aria-label={L('সরিয়ে নিন', 'Take back')}
                    title={L('সরিয়ে নিন', 'Take back')}
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
                <p className="text-sm text-ink/70">
                  {L(`পাঠানো: ${new Date(it.submittedAt).toLocaleDateString('bn-BD')}`, `Sent ${new Date(it.submittedAt).toLocaleDateString('en-GB')}`)}
                  {it.reviewedAt > 0 && ` · ${L(`পর্যালোচনা: ${new Date(it.reviewedAt).toLocaleDateString('bn-BD')}`, `reviewed ${new Date(it.reviewedAt).toLocaleDateString('en-GB')}`)}`}
                </p>
                {it.note && <p className="rounded-2xl bg-cream/60 p-3">{L(`পরিচালকের মন্তব্য: ${it.note}`, `Note from the administrator: ${it.note}`)}</p>}
                {it.flags.length > 0 && it.status === 'pending' && (
                  <p className="flex flex-wrap gap-1.5">
                    {it.flags.map((f) => (
                      <span key={f} className="inline-flex items-center gap-1 rounded-full bg-sun/30 px-2 py-0.5 text-sm font-bold">
                        <AlertTriangle size={14} /> {flagText(f, L)}
                      </span>
                    ))}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      {reporting && (
        <ReportDialog
          item={reporting}
          onClose={() => setReporting(null)}
          onSent={(ok) => (
            setReporting(null),
            ok ? setNote(L('ধন্যবাদ, পরিচালক দেখবেন।', 'Thank you, an administrator will look at it.')) : setError(L('এই কুইজের বিষয়ে আপনি আগেই জানিয়েছেন।', 'You have already reported this quiz.'))
          )}
        />
      )}
      {hosting && <HostSetup title={hosting.title} busy={busy} error={error} onClose={() => setHosting(null)} onStart={(gs, hours, series) => void host(gs, hours, series)} />}
    </Page>
  )
}

function ReportDialog({ item, onClose, onSent }: { item: PublicQuiz; onClose: () => void; onSent: (ok: boolean) => void }) {
  const { L } = useT()
  const [reason, setReason] = useState<ReportReason>('wrong')
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-3" role="dialog" aria-modal="true" aria-label={L('সমস্যা জানান', 'Report a problem')} data-report-dialog>
      <div className="w-full max-w-md rounded-[2rem] bg-white p-5 shadow-xl">
        <h2 className="flex items-center gap-2 text-2xl font-extrabold">
          <Flag className="shrink-0 text-berry-deep" /> {L('সমস্যা জানান', 'Report a problem')}
        </h2>
        <p className="mt-1 text-ink/70 break-words">{item.title}</p>
        <fieldset className="mt-3 flex flex-col gap-1.5">
          {REPORT_REASONS.map((r) => (
            <label key={r} className="flex items-center gap-2 text-lg">
              <input type="radio" name="reason" className="size-5 accent-tiger" checked={reason === r} onChange={() => setReason(r)} />
              {reasonText(r, L)}
            </label>
          ))}
        </fieldset>
        <textarea
          className={`${input} mt-3`}
          rows={3}
          maxLength={NOTE_LEN}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={L('কোন প্রশ্নে, কী সমস্যা (ঐচ্ছিক)', 'Which question and what is wrong (optional)')}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            className={btnMain}
            disabled={busy}
            onClick={() => {
              setBusy(true)
              void reportQuiz(item.id, reason, text).then(onSent)
            }}
            data-report-send
          >
            {L('পাঠান', 'Send')}
          </button>
          <button className={btnSoft} onClick={onClose}>
            {L('বাতিল', 'Cancel')}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
