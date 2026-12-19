/** Sending a quiz to the public library: a short description, subject and level, the automatic checks, then review. */
import { AlertTriangle, CheckCircle2, Globe, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { authMessage } from '../../components/cloud/authMessage'
import { useT } from '../../i18n/useT'
import { quizFlags } from '../engine/moderation'
import type { QuizDoc } from '../engine/types'
import { getSubmission, META_LEN, NOTE_LEN, submitQuiz, withdrawQuiz, type PublicQuiz } from '../firebase/publicLibrary'
import { flagText, statusText, statusTone } from './moderationText'
import { btnMain, btnSoft, input } from './ui'

export function SharePublic({ quiz, onClose }: { quiz: QuizDoc; onClose: () => void }) {
  const { L, N } = useT()
  const [current, setCurrent] = useState<PublicQuiz | null | undefined>(undefined)
  const [description, setDescription] = useState(quiz.description)
  const [subject, setSubject] = useState('')
  const [level, setLevel] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const flags = useMemo(() => quizFlags({ ...quiz, description }), [quiz, description])

  useEffect(() => {
    void getSubmission(quiz.id).then((s) => {
      setCurrent(s)
      if (s) {
        setDescription(s.description)
        setSubject(s.subject)
        setLevel(s.level)
      }
    })
  }, [quiz.id])

  const send = async () => {
    setBusy(true)
    setError('')
    try {
      await submitQuiz(quiz, { description, subject, level })
      setSent(true)
    } catch (e) {
      setError(authMessage(e, L))
    } finally {
      setBusy(false)
    }
  }
  const withdraw = async () => {
    if (!confirm(L('জমা দেওয়া কপিটি সরিয়ে নেবেন?', 'Take the shared copy back?'))) return
    await withdrawQuiz(quiz.id).catch((e) => setError(authMessage(e, L)))
    setCurrent(null)
  }

  // On document.body: the page around it moves (its motion would otherwise hold the fixed layer).
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-3" role="dialog" aria-modal="true" aria-label={L('সবার সাথে শেয়ার', 'Share publicly')} data-share-public>
      <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-[2rem] bg-white p-5 shadow-xl">
        <div className="flex items-center gap-3">
          <Globe className="shrink-0 text-sky-deep" />
          <h2 className="min-w-0 flex-1 text-2xl font-extrabold break-words">{quiz.title || L('নাম নেই', 'Untitled')}</h2>
          <button className="lift flex size-10 shrink-0 items-center justify-center rounded-full bg-cream" onClick={onClose} aria-label={L('বন্ধ', 'Close')}>
            <X size={20} />
          </button>
        </div>
        {sent ? (
          <div className="mt-4 flex flex-col gap-3" data-share-sent>
            <p className="flex items-start gap-2 text-lg">
              <CheckCircle2 className="mt-0.5 shrink-0 text-leaf-deep" />
              {L(
                'পাঠানো হয়েছে। একজন পরিচালক পড়ে দেখার পর কুইজটি সবার জন্য খোলা লাইব্রেরিতে দেখা যাবে। অবস্থা দেখুন "সবার লাইব্রেরি" পাতার "আমার জমা" অংশে।',
                'Sent. Once an administrator has read it, the quiz shows in the public library. Follow it under "My submissions" on the public library page.',
              )}
            </p>
            <button className={btnMain} onClick={onClose}>
              {L('ঠিক আছে', 'Done')}
            </button>
          </div>
        ) : (
          <div className="mt-3 flex flex-col gap-3">
            <p className="text-ink/70">
              {L(
                'কুইজের একটি কপি পর্যালোচনার জন্য পাঠানো হবে। অনুমোদনের পর যেকোনো শিক্ষক এটি দেখতে, কপি করতে ও খেলাতে পারবেন। আপনার ফোল্ডার ও ফলাফল শেয়ার হয় না।',
                'A copy of the quiz goes for review. Once approved, any teacher can see, copy and host it. Your folders and results are not shared.',
              )}
            </p>
            {current && (
              <div className="rounded-2xl bg-cream/60 p-3" data-share-status={current.status}>
                <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${statusTone[current.status]}`}>{statusText(current.status, L)}</span>
                {current.note && <p className="mt-2 text-ink/80">{L(`পরিচালকের মন্তব্য: ${current.note}`, `Note from the administrator: ${current.note}`)}</p>}
                {current.status !== 'removed' && (
                  <p className="mt-1 text-sm text-ink/70">{L('আবার পাঠালে কপিটি বদলে যাবে এবং নতুন করে পর্যালোচনা হবে।', 'Sending again replaces the copy and asks for a new review.')}</p>
                )}
              </div>
            )}
            <label className="flex flex-col gap-1 font-bold">
              {L('ছোট বিবরণ', 'Short description')}
              <textarea
                className={input}
                rows={3}
                maxLength={NOTE_LEN}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={L('কী নিয়ে, কাদের জন্য', 'What it covers and who it is for')}
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 font-bold">
                {L('বিষয়', 'Subject')}
                <input className={input} maxLength={META_LEN} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={L('যেমন গণিত', 'e.g. Digital logic')} data-share-subject />
              </label>
              <label className="flex flex-col gap-1 font-bold">
                {L('শ্রেণি বা স্তর', 'Class or level')}
                <input className={input} maxLength={META_LEN} value={level} onChange={(e) => setLevel(e.target.value)} placeholder={L('যেমন তৃতীয় শ্রেণি', 'e.g. First year')} />
              </label>
            </div>
            {flags.length > 0 && (
              <ul className="flex flex-col gap-1 rounded-2xl bg-sun/20 p-3" data-share-flags={flags.join(' ')}>
                {flags.map((f) => (
                  <li key={f} className="flex items-center gap-2 font-bold">
                    <AlertTriangle size={18} className="shrink-0 text-tiger-deep" /> {flagText(f, L)}
                  </li>
                ))}
                <li className="text-sm text-ink/70">{L('এগুলো পরিচালককে দেখানো হবে। দরকার হলে আগে কুইজটি ঠিক করে নিন।', 'The administrator will see these. Fix the quiz first if needed.')}</li>
              </ul>
            )}
            {error && <p className="text-berry-deep">{error}</p>}
            <div className="flex flex-wrap gap-2">
              <button className={btnMain} disabled={busy || current === undefined || current?.status === 'removed' || !quiz.questions.length} onClick={() => void send()} data-share-send>
                <Globe size={20} /> {current ? L('আবার পাঠান', 'Send again') : L('পর্যালোচনায় পাঠান', 'Send for review')}
              </button>
              {current && (
                <button className={`${btnSoft} text-berry-deep`} onClick={() => void withdraw()}>
                  {L('সরিয়ে নিন', 'Take back')}
                </button>
              )}
            </div>
            <p className="text-sm text-ink/70">{L(`${N(quiz.questions.length)}টি প্রশ্ন`, `${quiz.questions.length} questions`)}</p>
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
