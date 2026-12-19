/**
 * The public library, for the administrator: quizzes waiting for review (with the automatic checks worked out again
 * here, since the sender's copy of them cannot be trusted), the ones shown, sent back or taken down, and reports
 * from teachers. Writes go straight to public_quizzes and quiz_reports (firestore.rules, "Public library").
 */
import { AlertTriangle, Check, Flag, Trash2, Undo2, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useT } from '../../i18n/useT'
import { flagText, reasonText, statusText } from '../../play/components/moderationText'
import { quizFlags } from '../../play/engine/moderation'
import { allReports, dismissReport, queue, review, withdrawQuiz, type PublicQuiz, type PublicStatus, type QuizReport } from '../../play/firebase/publicLibrary'
import { Tile, useFmt } from '../charts'
import { Grid, Note } from '../shell'
import { timeLabel } from '../labels'

type View = PublicStatus | 'reports'
const small = 'inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-white px-2.5 py-1 text-sm hover:bg-[var(--page-plane)] disabled:opacity-50'

export default function LibraryReview() {
  const { L, lang } = useT()
  const f = useFmt()
  const [view, setView] = useState<View>('pending')
  const [lists, setLists] = useState<Partial<Record<PublicStatus, PublicQuiz[]>>>({})
  const [reports, setReports] = useState<QuizReport[] | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const load = useCallback(() => {
    for (const s of ['pending', 'approved', 'rejected', 'removed'] as const)
      queue(s).then(
        (l) => setLists((x) => ({ ...x, [s]: l })),
        (e: Error) => setErr(e.message),
      )
    allReports().then(setReports, (e: Error) => setErr(e.message))
  }, [])
  useEffect(load, [load])

  const byId = useMemo(
    () =>
      new Map(
        Object.values(lists)
          .flatMap((l) => l ?? [])
          .map((q) => [q.id, q]),
      ),
    [lists],
  )
  const grouped = useMemo(() => {
    const m = new Map<string, QuizReport[]>()
    for (const r of reports ?? []) m.set(r.quizId, [...(m.get(r.quizId) ?? []), r])
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length)
  }, [reports])

  const views: { id: View; label: string; n: number | undefined }[] = [
    { id: 'pending', label: L('অপেক্ষায়', 'Waiting'), n: lists.pending?.length },
    { id: 'reports', label: L('অভিযোগ', 'Reports'), n: grouped.length },
    { id: 'approved', label: L('দেখানো হচ্ছে', 'Shown'), n: lists.approved?.length },
    { id: 'rejected', label: L('ফেরত', 'Sent back'), n: lists.rejected?.length },
    { id: 'removed', label: L('সরানো', 'Taken down'), n: lists.removed?.length },
  ]

  return (
    <>
      {err && <p className="admin-card mb-4 p-3 text-sm text-[var(--bad-text)]">{err}</p>}
      <Grid cols={4}>
        <Tile label={L('পর্যালোচনার অপেক্ষায়', 'Waiting for review')} value={f.full(lists.pending?.length ?? 0)} />
        <Tile label={L('অভিযোগ পাওয়া কুইজ', 'Quizzes reported')} value={f.full(grouped.length)} />
        <Tile label={L('সবার জন্য দেখানো', 'Shown to everyone')} value={f.full(lists.approved?.length ?? 0)} />
        <Tile label={L('ফেরত বা সরানো', 'Sent back or taken down')} value={f.full((lists.rejected?.length ?? 0) + (lists.removed?.length ?? 0))} />
      </Grid>
      <div className="mb-4 flex flex-wrap gap-2" role="tablist">
        {views.map((v) => (
          <button
            key={v.id}
            role="tab"
            aria-selected={view === v.id}
            onClick={() => setView(v.id)}
            className={`rounded-full border px-3 py-1 text-sm ${view === v.id ? 'border-[var(--series-1)] bg-[var(--series-1)] text-white' : 'border-[var(--border)] bg-white hover:bg-[var(--page-plane)]'}`}
            data-review-view={v.id}
          >
            {v.label}
            {v.n !== undefined && <span className="num ml-1.5 opacity-80">{f.full(v.n)}</span>}
          </button>
        ))}
      </div>

      {view === 'reports' ? (
        reports === null ? null : !grouped.length ? (
          <p className="admin-card p-4 text-sm text-[var(--text-secondary)]">{L('কোনো অভিযোগ নেই।', 'No reports.')}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {grouped.map(([quizId, rs]) => {
              const q = byId.get(quizId)
              return (
                <li key={quizId} className="admin-card p-4 text-sm" data-reported={quizId}>
                  <div className="flex flex-wrap items-center gap-2">
                    <Flag size={16} className="text-[var(--bad-text)]" />
                    <b className="min-w-0 flex-1 text-base break-words">{q?.title ?? quizId}</b>
                    {q && <span className="text-[var(--text-secondary)]">{statusText(q.status, L)}</span>}
                    <span className="num rounded-full bg-[var(--page-plane)] px-2 py-0.5">{L(`${f.full(rs.length)}টি অভিযোগ`, `${rs.length} ${rs.length === 1 ? 'report' : 'reports'}`)}</span>
                  </div>
                  <ul className="mt-2 flex flex-col gap-1">
                    {rs.map((r) => (
                      <li key={r.id}>
                        <b>{reasonText(r.reason, L)}</b>
                        {r.note && `: ${r.note}`} <span className="text-[var(--text-secondary)]">· {timeLabel(r.at, lang)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {q?.status === 'approved' && (
                      <button
                        className={`${small} text-[var(--bad-text)]`}
                        onClick={() => {
                          const note = prompt(L('লেখকের জন্য কারণ', 'Reason, for the author'), rs.map((r) => reasonText(r.reason, L)).join(', '))
                          if (note !== null)
                            void review(quizId, 'removed', note)
                              .then(() => Promise.all(rs.map((r) => dismissReport(r.id))))
                              .then(load, (e: Error) => setErr(e.message))
                        }}
                        data-take-down
                      >
                        <X size={14} /> {L('সরিয়ে নিন', 'Take down')}
                      </button>
                    )}
                    <button className={small} onClick={() => void Promise.all(rs.map((r) => dismissReport(r.id))).then(load, (e: Error) => setErr(e.message))} data-dismiss>
                      <Check size={14} /> {L('অভিযোগ বাতিল', 'Dismiss reports')}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )
      ) : !lists[view] ? null : !lists[view]!.length ? (
        <p className="admin-card p-4 text-sm text-[var(--text-secondary)]">{L('এখানে কিছু নেই।', 'Nothing here.')}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {lists[view]!.map((q) => (
            <Submission key={q.id} q={q} onDone={load} onError={setErr} />
          ))}
        </ul>
      )}
      <Note>
        {L(
          'শিক্ষকেরা কুইজের কপি পাঠান; অনুমোদনের পরই অন্য শিক্ষকেরা দেখতে পান। শিশুরা এই লাইব্রেরি দেখে না। স্বয়ংক্রিয় যাচাই শুধু ইঙ্গিত দেয়, পুরো কুইজ পড়ে সিদ্ধান্ত নিন।',
          'Teachers send copies of their quizzes; other teachers see one only once it is approved. Children never see this library. The automatic checks only point; read the whole quiz before deciding.',
        )}
      </Note>
    </>
  )
}

function Submission({ q, onDone, onError }: { q: PublicQuiz; onDone: () => void; onError: (m: string) => void }) {
  const { L, lang } = useT()
  const f = useFmt()
  const [open, setOpen] = useState(q.status === 'pending')
  const [note, setNote] = useState(q.note)
  const [busy, setBusy] = useState(false)
  const flags = useMemo(() => quizFlags({ ...q.quiz, description: q.description }), [q])
  const act = (p: Promise<unknown>) => {
    setBusy(true)
    p.then(onDone, (e: Error) => onError(e.message)).finally(() => setBusy(false))
  }
  return (
    <li className="admin-card p-4 text-sm" data-submission-review={q.title}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <b className="min-w-0 flex-1 text-base break-words">{q.title}</b>
        <span className="text-[var(--text-secondary)]">
          {q.authorName || L('নাম নেই', 'No name')} · {timeLabel(q.submittedAt, lang)}
        </span>
      </div>
      <p className="mt-1 text-[var(--text-secondary)]">
        {[q.subject, q.level, q.lang === 'bn' ? 'বাংলা' : 'English', L(`${f.full(q.count)}টি প্রশ্ন`, `${q.count} questions`)].filter(Boolean).join(' · ')}
      </p>
      {q.description && <p className="mt-1 break-words">{q.description}</p>}
      {flags.length > 0 && (
        <p className="mt-2 flex flex-wrap gap-1.5" data-review-flags={flags.join(' ')}>
          {flags.map((x) => (
            <span key={x} className="inline-flex items-center gap-1 rounded-full bg-[#fff4e5] px-2 py-0.5 text-[var(--bad-text)]">
              <AlertTriangle size={13} /> {flagText(x, L)}
            </span>
          ))}
        </p>
      )}
      <button className="mt-2 text-[var(--series-1)] underline" onClick={() => setOpen(!open)}>
        {open ? L('প্রশ্ন লুকান', 'Hide the questions') : L('প্রশ্ন ও উত্তর দেখুন', 'Show questions and answers')}
      </button>
      {open && (
        <ol className="mt-2 flex max-h-96 list-decimal flex-col gap-2 overflow-y-auto rounded-lg bg-[var(--page-plane)] py-2 pr-3 pl-8">
          {q.quiz.questions.map((x) => (
            <li key={x.id} className="break-words">
              <span className="mr-1 text-xs text-[var(--text-secondary)]">[{x.type}]</span>
              {x.prompt}
              {x.options?.length > 0 && (
                <ul className="mt-0.5 flex flex-wrap gap-x-3 text-[var(--text-secondary)]">
                  {x.options.map((o, i) => (
                    <li key={i} className={x.correct?.includes(i) ? 'font-semibold text-[var(--good-text)]' : ''}>
                      {x.correct?.includes(i) && <Check size={12} className="mr-0.5 inline" />}
                      {o.text || (o.pic ? L('(ছবি)', '(picture)') : '')}
                    </li>
                  ))}
                </ul>
              )}
              {x.accepted?.length > 0 && <p className="text-[var(--good-text)]">{x.accepted.join(' / ')}</p>}
              {x.explanation && <p className="text-[var(--text-secondary)] italic">{x.explanation}</p>}
            </li>
          ))}
        </ol>
      )}
      <label className="mt-3 flex flex-col gap-1">
        <span className="text-[var(--text-secondary)]">{L('লেখকের জন্য মন্তব্য (ফেরত দিলে দরকার)', 'Note for the author (needed when sending back)')}</span>
        <textarea className="rounded-lg border border-[var(--border)] p-2" rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} data-review-note />
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        {q.status !== 'approved' && q.status !== 'removed' && (
          <button className={`${small} text-[var(--good-text)]`} disabled={busy} onClick={() => act(review(q.id, 'approved', note))} data-approve>
            <Check size={14} /> {L('অনুমোদন', 'Approve')}
          </button>
        )}
        {q.status === 'pending' && (
          <button className={small} disabled={busy || !note.trim()} onClick={() => act(review(q.id, 'rejected', note))} data-reject>
            <Undo2 size={14} /> {L('ফেরত দিন', 'Send back')}
          </button>
        )}
        {q.status === 'approved' && (
          <button className={`${small} text-[var(--bad-text)]`} disabled={busy} onClick={() => act(review(q.id, 'removed', note))} data-take-down>
            <X size={14} /> {L('সরিয়ে নিন', 'Take down')}
          </button>
        )}
        <button className={`${small} text-[var(--bad-text)]`} disabled={busy} onClick={() => confirm(L('কপিটি স্থায়ীভাবে মুছবেন?', 'Delete this copy for good?')) && act(withdrawQuiz(q.id))}>
          <Trash2 size={14} /> {L('মুছুন', 'Delete')}
        </button>
      </div>
    </li>
  )
}
