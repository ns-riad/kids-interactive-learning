/**
 * Upload a textbook PDF: it is committed as source.pdf to a short-lived branch book-upload/<request>, the book
 * workflow is started, and its progress is shown stage by stage until the draft is ready to review.
 */
import { ExternalLink, FileUp, FileText, Sparkles, TriangleAlert, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { books } from '../../content/curriculum'
import { shelfSubjects } from '../../content/curriculum/shelf'
import { useT } from '../../i18n/useT'
import { toBn } from '../labels'
import { useRepo } from './repo'
import { commitFiles, dispatch, parseRunTitle, runFailure, runSteps, runs as listRuns, uploadBlob, type Run } from './github'
import { CLASSES, bookIdOf, guessFromFileName, newRequestId, stageOf, subjectsOf, type StageKey } from './meta'
import { Btn, Card, ErrorNote, Stepper } from './ui'

const MAX_MB = 95

export default function Upload() {
  const { L } = useT()
  const repo = useRepo()
  const [params] = useSearchParams()
  const [file, setFile] = useState<File | null>(null)
  const [classNo, setClassNo] = useState(Number(params.get('class')) || 5)
  const [subject, setSubject] = useState(params.get('subject') || '')
  const [year, setYear] = useState('')
  const [ai, setAi] = useState(false)
  const [replace, setReplace] = useState(false)
  const [drag, setDrag] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [job, setJob] = useState<{ request: string; bookId: string; stage: StageKey; failed: boolean; run: Run | null; reason?: string } | null>(null)
  const input = useRef<HTMLInputElement>(null)

  const bookId = subject ? bookIdOf(classNo, subject) : ''
  const existing = books.find((b) => b.id === bookId)
  const handWritten = !!existing && existing.source !== 'generated'
  const tooBig = !!file && file.size > MAX_MB * 1024 * 1024
  const ready = !!file && !!subject && !tooBig && (!handWritten || replace) && !job

  const pick = (f: File | undefined) => {
    if (!f) return
    if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') return setError(new Error(L('শুধু পিডিএফ ফাইল দেওয়া যাবে।', 'Only PDF files can be uploaded.')))
    setError(null)
    setFile(f)
    const g = guessFromFileName(f.name)
    if (g.classNo && !params.get('class')) setClassNo(g.classNo)
    if (g.subject && !params.get('subject')) setSubject(g.subject)
  }

  const start = async () => {
    if (!file || !subject) return
    const request = newRequestId()
    setError(null)
    setJob({ request, bookId, stage: 'upload', failed: false, run: null })
    try {
      const blob = await uploadBlob(file)
      const branch = `book-upload/${request}`
      await commitFiles(branch, [{ path: 'source.pdf', sha: blob }], `Upload ${file.name} for ${bookId}`, { create: true })
      await dispatch({ source: branch, file_name: file.name.slice(0, 120), book_id: bookId, year, ai, replace, request })
      setJob((j) => j && { ...j, stage: 'queue' })
    } catch (e) {
      setError(e)
      setJob(null)
    }
  }

  // Follow the run: find it by the request id in its name, then read its job steps until it finishes.
  const active = !!job && job.stage !== 'upload' && job.run?.status !== 'completed'
  const request = job?.request
  const runId = job?.run?.id
  const { reload } = repo
  useEffect(() => {
    if (!active) return
    let live = true
    const look = async () => {
      try {
        const all = await listRuns()
        const run = runId ? all.find((r) => r.id === runId) : all.find((r) => parseRunTitle(r.display_title)?.request === request)
        if (!live || !run) return
        const steps = await runSteps(run.id).catch(() => [])
        if (!live) return
        const s = stageOf(run, steps)
        setJob((j) => j && { ...j, run, stage: s.stage, failed: s.failed })
        if (run.status === 'completed') {
          reload()
          if (s.failed) {
            const reason = await runFailure(run.id).catch(() => '')
            if (live && reason) setJob((j) => j && { ...j, reason })
          }
        }
      } catch (e) {
        if (live) setError(e)
      }
    }
    void look()
    const t = setInterval(look, 6000)
    return () => {
      live = false
      clearInterval(t)
    }
  }, [active, request, runId, reload])

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
      <div className="flex flex-col gap-4">
        <Card title={L('পিডিএফ থেকে বই তৈরি', 'Build a book from a PDF')}>
          <ErrorNote error={error} />
          {/* Drop zone */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => input.current?.click()}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current?.click()}
            onDragOver={(e) => {
              e.preventDefault()
              setDrag(true)
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDrag(false)
              pick(e.dataTransfer.files[0])
            }}
            className={`mb-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors ${drag ? 'border-[var(--series-1)] bg-[var(--seq-100)]' : 'border-[var(--border)] hover:border-[var(--seq-300)] hover:bg-[var(--page-plane)]'}`}
          >
            <input ref={input} type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
            {file ? (
              <>
                <FileText size={28} className="text-[var(--series-1)]" />
                <span className="font-medium break-all">{file.name}</span>
                <span className="num text-xs text-[var(--text-secondary)]">{(file.size / 1024 / 1024).toFixed(1)} MB</span>
                {!job && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setFile(null)
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--bad-text)]"
                  >
                    <X size={12} /> {L('অন্য ফাইল', 'Choose another')}
                  </button>
                )}
              </>
            ) : (
              <>
                <FileUp size={28} className="text-[var(--series-1)] transition-transform group-hover:-translate-y-0.5" />
                <span className="font-medium">{L('বইয়ের পিডিএফ এখানে টেনে আনুন, বা চাপ দিয়ে বেছে নিন', 'Drop the book’s PDF here, or click to choose it')}</span>
                <span className="text-xs text-[var(--text-secondary)]">{L(`এনসিটিবির পিডিএফ, সর্বোচ্চ ${toBn(MAX_MB)} এমবি`, `The NCTB PDF, up to ${MAX_MB} MB`)}</span>
              </>
            )}
          </div>
          {tooBig && (
            <p className="mb-3 text-sm text-[var(--bad-text)]">
              {L('ফাইলটি অনেক বড়। কম্পিউটারে npm run book:build দিয়ে তৈরি করুন।', 'The file is too large for upload. Build it on a computer with npm run book:build.')}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={L('শ্রেণি', 'Class')}>
              <select value={classNo} disabled={!!job} onChange={(e) => setClassNo(Number(e.target.value))} className={selectCls}>
                {CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {L(`শ্রেণি ${toBn(c)}`, `Class ${c}`)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={L('বিষয়', 'Subject')}>
              <select value={subject} disabled={!!job} onChange={(e) => setSubject(e.target.value)} className={selectCls}>
                <option value="">{L('বেছে নিন', 'Choose')}</option>
                {subjectsOf(classNo).map((s) => (
                  <option key={s} value={s}>
                    {L(shelfSubjects[s].title.bn, shelfSubjects[s].title.en)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={L('সংস্করণের বছর', 'Edition year')}>
              <input
                inputMode="numeric"
                value={year}
                disabled={!!job}
                onChange={(e) => setYear(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder={L('পাতা থেকে পড়া হবে', 'Read from the pages')}
                className={selectCls}
              />
            </Field>
          </div>

          <label className="mt-4 flex cursor-pointer items-start gap-2 text-sm">
            <input type="checkbox" checked={ai} disabled={!!job} onChange={(e) => setAi(e.target.checked)} className="mt-0.5 accent-[var(--series-1)]" />
            <span>
              <span className="inline-flex items-center gap-1 font-medium">
                <Sparkles size={14} className="text-[var(--series-2)]" /> {L('এআই দিয়ে আরও ভালো করা', 'Improve with AI')}
              </span>
              <span className="block text-xs text-[var(--text-secondary)]">
                {L(
                  'প্রতিটি অধ্যায়ের প্রশ্ন ও ইংরেজি নাম আরও ভালো হয়। রিপোজিটরিতে ANTHROPIC_API_KEY থাকলে চলে; একবার করা অধ্যায় আবার খরচ ছাড়াই আসে।',
                  'Better questions and English titles for each chapter. Runs when the repository has the ANTHROPIC_API_KEY secret; a chapter done once comes back free.',
                )}
              </span>
            </span>
          </label>

          {handWritten && (
            <label className="mt-3 flex cursor-pointer items-start gap-2 rounded-lg bg-[#fff1e6] p-3 text-sm text-[#7a3510]">
              <input type="checkbox" checked={replace} disabled={!!job} onChange={(e) => setReplace(e.target.checked)} className="mt-0.5 accent-[#a4470f]" />
              <span>
                <span className="inline-flex items-center gap-1 font-medium">
                  <TriangleAlert size={14} /> {L('এই বইটি হাতে লেখা পাঠ দিয়ে তৈরি', 'This book has hand-written lessons')}
                </span>
                <span className="block text-xs">
                  {L(
                    'নতুন সংস্করণ প্রকাশ করলে হাতে লেখা খেলা ও কুইজের জায়গায় পিডিএফ থেকে তৈরি পাঠ আসবে। নিশ্চিত হলে টিক দিন।',
                    'Publishing the new edition puts lessons built from the PDF in place of the hand-written steps and quizzes. Tick to confirm.',
                  )}
                </span>
              </span>
            </label>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Btn tone="primary" onClick={start} disabled={!ready} busy={job?.stage === 'upload'}>
              <FileUp size={14} /> {L('আপলোড করে তৈরি শুরু', 'Upload and build')}
            </Btn>
            {bookId && <span className="text-xs text-[var(--text-secondary)]">{L(`বইয়ের আইডি: ${bookId}`, `Book id: ${bookId}`)}</span>}
          </div>
        </Card>

        {job && (
          <Card
            title={L(`${job.bookId} তৈরি হচ্ছে`, `Building ${job.bookId}`)}
            actions={
              job.run && (
                <a href={job.run.html_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-[var(--series-1)] hover:underline">
                  {L('গিটহাবে দেখুন', 'View on GitHub')} <ExternalLink size={13} />
                </a>
              )
            }
          >
            <Stepper stage={job.stage} failed={job.failed} />
            {job.failed && (
              <div className="mt-4 flex flex-col gap-2 text-sm text-[var(--bad-text)]">
                <p>
                  {job.reason
                    ? L('তৈরি করা যায়নি। কারণ:', 'The build failed. The reason:')
                    : L(
                        'তৈরি করা যায়নি। গিটহাবের লগে কারণ দেখুন, বা কম্পিউটারে npm run book:build চালিয়ে দেখুন।',
                        'The build failed. See the reason in the GitHub log, or try npm run book:build on a computer.',
                      )}
                </p>
                {job.reason && (
                  <pre className="max-h-60 overflow-auto whitespace-pre-wrap rounded-lg border border-[#fecdca] bg-[#fef3f2] p-3 font-[inherit] text-[13px] leading-relaxed">{job.reason}</pre>
                )}
              </div>
            )}
            {job.stage === 'done' && (
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to={`/admin/content/draft/${job.bookId}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--good-text)] px-3 py-1.5 text-sm font-medium text-white hover:brightness-110"
                >
                  {L('খসড়া দেখুন', 'Review the draft')}
                </Link>
                <Btn
                  onClick={() => {
                    setJob(null)
                    setFile(null)
                  }}
                >
                  {L('আরেকটি বই', 'Another book')}
                </Btn>
              </div>
            )}
            {job.stage !== 'done' && !job.failed && (
              <p className="mt-4 text-xs text-[var(--text-secondary)]">
                {L('এই পাতা বন্ধ করলেও কাজ চলবে; পরে "বইগুলো" তে খসড়া পাবেন।', 'The build keeps going if you close this page; the draft will appear under Books.')}
              </p>
            )}
          </Card>
        )}
      </div>

      <Card title={L('কী কী হয়', 'What happens')}>
        <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
          <li>{L('পিডিএফ গিটহাবে যায়; গিটহাব অ্যাকশনস বিনা খরচে বই তৈরি করে।', 'The PDF goes to GitHub, where GitHub Actions builds the book for free.')}</li>
          <li>
            {L(
              'প্রচ্ছদ, প্রতিটি পাতার ছবি, ওসিআর দিয়ে লেখা পড়া, সূচিপত্র থেকে অধ্যায়, খেলা ও কুইজ।',
              'Cover, an image of every page, the text read by OCR, chapters from the contents page, steps and quizzes.',
            )}
          </li>
          <li>{L('সব কিছু একটি খসড়ায় জমা হয়; সাইটে কিছু বদলায় না।', 'Everything is saved as a draft; the site does not change.')}</li>
          <li>{L('খসড়া দেখে অধ্যায় ও প্রশ্ন ঠিক করুন, তারপর "প্রকাশ" চাপুন।', 'Check the chapters and questions in the draft, then press Publish.')}</li>
        </ol>
        <p className="mt-3 text-xs text-[var(--text-secondary)]">{L('একটি বই তৈরি হতে সাধারণত ৫ থেকে ১৫ মিনিট লাগে।', 'A book usually takes 5 to 15 minutes.')}</p>
      </Card>
    </div>
  )
}

const selectCls = 'w-full rounded-lg border border-[var(--border)] bg-white px-2.5 py-1.5 text-sm disabled:opacity-60'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
    </label>
  )
}
