/**
 * Review a draft book (branch content/<id>): its report and checks, the chapter list (titles and start pages can be
 * corrected), each chapter's quiz (edit, remove or add questions), then Publish (merge into main, after which the
 * site's deploy workflow runs its tests and puts it live) or Discard (delete the branch).
 */
import { ChevronDown, CircleAlert, CircleCheck, ExternalLink, Pencil, Plus, Rocket, Save, Trash2, TriangleAlert, Undo2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { Book, LessonContent, QuizItem } from '../../content/curriculum/types'
import { useT } from '../../i18n/useT'
import { toBn } from '../labels'
import { useRepo } from './repo'
import { bookPaths, deleteBranch, getRepo, publishDraft, rawUrl, readBookFiles, saveBookFiles, type DraftFiles } from './github'
import { checkDraft, newQuestionId, pageFile } from './meta'
import { Badge, Btn, Card, Confirm, ErrorNote } from './ui'

type Lessons = Record<number, LessonContent>

export default function Draft() {
  const { id = '' } = useParams()
  const { L } = useT()
  const repo = useRepo()
  const branch = `content/${id}`
  const [files, setFiles] = useState<DraftFiles | null>(null)
  const [live, setLive] = useState<DraftFiles | null>(null)
  const [book, setBook] = useState<Book | null>(null)
  const [lessons, setLessons] = useState<Lessons>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState<'' | 'save' | 'publish' | 'discard'>('')
  const [ask, setAsk] = useState<'' | 'publish' | 'discard'>('')
  const [done, setDone] = useState<'' | 'published' | 'discarded'>('')
  const [open, setOpen] = useState<number | null>(null)

  useEffect(() => {
    let alive = true
    Promise.all([readBookFiles(id, branch), readBookFiles(id, 'main').catch(() => null)])
      .then(([d, m]) => {
        if (!alive) return
        if (!d) throw new Error(L('এই খসড়াটি পাওয়া যায়নি।', 'This draft was not found.'))
        setFiles(d)
        setLive(m)
        setBook(d.book)
        setLessons(d.lessons)
      })
      .catch((e) => alive && setError(e))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [id, branch, L])

  const dirty = !!files && !!book && (JSON.stringify(book) !== JSON.stringify(files.book) || JSON.stringify(lessons) !== JSON.stringify(files.lessons))
  const checks = useMemo(() => (book ? checkDraft(book, lessons) : []), [book, lessons])
  const errors = checks.filter((c) => c.level === 'error')

  if (loading)
    return (
      <Card>
        <p className="text-sm text-[var(--text-secondary)]">{L('খসড়া পড়া হচ্ছে...', 'Reading the draft...')}</p>
      </Card>
    )
  if (done)
    return (
      <Card>
        <div className="flex flex-col items-start gap-3">
          <CircleCheck size={28} className="text-[var(--good-text)]" />
          <p className="font-semibold">
            {done === 'published'
              ? L('প্রকাশ করা হয়েছে। পরীক্ষা শেষে কয়েক মিনিটের মধ্যে সাইটে দেখা যাবে।', 'Published. The site shows it in a few minutes, once the tests pass.')
              : L('খসড়াটি মুছে ফেলা হয়েছে।', 'The draft was discarded.')}
          </p>
          <div className="flex gap-2">
            {done === 'published' && (
              <a
                href={`https://github.com/${getRepo()}/actions/workflows/deploy.yml`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm hover:bg-[var(--page-plane)]"
              >
                {L('প্রকাশের অবস্থা', 'Deploy status')} <ExternalLink size={13} />
              </a>
            )}
            <Link to="/admin/content" className="inline-flex items-center rounded-lg bg-[var(--series-1)] px-3 py-1.5 text-sm font-medium text-white hover:bg-[var(--seq-500)]">
              {L('বইগুলোতে ফিরি', 'Back to the books')}
            </Link>
          </div>
        </div>
      </Card>
    )
  if (!book || !files) return <ErrorNote error={error} />

  const report = files.report
  const setToc = (no: number, patch: Partial<Book['toc'][number]>) => setBook({ ...book, toc: book.toc.map((t) => (t.no === no ? { ...t, ...patch } : t)) })
  const setQuiz = (no: number, quiz: QuizItem[]) => setLessons({ ...lessons, [no]: { ...lessons[no], quiz } })
  const questions = Object.values(lessons).reduce((n, l) => n + (l.quiz?.length ?? 0), 0)

  const save = async () => {
    setBusy('save')
    setError(null)
    try {
      await saveBookFiles(id, branch, book, lessons, `Edit draft ${id} in the admin panel`)
      setFiles({ ...files, book, lessons })
    } catch (e) {
      setError(e)
    } finally {
      setBusy('')
    }
  }
  const publish = async () => {
    setBusy('publish')
    setError(null)
    try {
      await publishDraft(branch, `Publish ${id}${book.edition ? ` (${book.edition} edition)` : ''}: ${book.toc.length} chapters, ${questions} questions`)
      repo.reload()
      setDone('published')
    } catch (e) {
      setError(e)
    } finally {
      setBusy('')
      setAsk('')
    }
  }
  const discard = async () => {
    setBusy('discard')
    setError(null)
    try {
      await deleteBranch(branch)
      repo.reload()
      setDone('discarded')
    } catch (e) {
      setError(e)
    } finally {
      setBusy('')
      setAsk('')
    }
  }

  return (
    <div className="pb-20">
      <ErrorNote error={error} />
      <div className="mb-4 grid gap-4 lg:grid-cols-[1fr_22rem]">
        <Card>
          <div className="flex flex-col gap-4 sm:flex-row">
            <img src={rawUrl(bookPaths(id).cover, branch)} alt="" className="h-44 w-32 shrink-0 rounded-lg border border-[var(--border)] object-cover shadow-sm" />
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <Badge tone="draft">{L('খসড়া', 'Draft')}</Badge>
                <span className="text-xs text-[var(--text-secondary)]">{id}</span>
              </div>
              <label className="block">
                <span className="text-xs text-[var(--text-secondary)]">{L('বইয়ের নাম (বাংলা)', 'Book title (Bangla)')}</span>
                <input value={book.title.bn} onChange={(e) => setBook({ ...book, title: { ...book.title, bn: e.target.value } })} className={inputCls + ' text-lg font-semibold'} />
              </label>
              <label className="mt-1 block">
                <span className="text-xs text-[var(--text-secondary)]">{L('বইয়ের নাম (ইংরেজি)', 'Book title (English)')}</span>
                <input value={book.title.en} onChange={(e) => setBook({ ...book, title: { ...book.title, en: e.target.value } })} className={inputCls} />
              </label>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
                <Fact k={L('অধ্যায়', 'Chapters')} v={L(toBn(book.toc.length), String(book.toc.length))} was={live ? L(toBn(live.book.toc.length), String(live.book.toc.length)) : undefined} />
                <Fact
                  k={L('প্রশ্ন', 'Questions')}
                  v={L(toBn(questions), String(questions))}
                  was={live ? String(Object.values(live.lessons).reduce((n, l) => n + (l.quiz?.length ?? 0), 0)) : undefined}
                />
                <Fact k={L('পাতা', 'Pages')} v={L(`১ থেকে ${toBn(book.lastPage)}`, `1 to ${book.lastPage}`)} />
                <Fact k={L('সংস্করণ', 'Edition')} v={book.edition ? L(toBn(book.edition), String(book.edition)) : '...'} was={live?.book.edition ? String(live.book.edition) : undefined} />
              </dl>
              {report && (
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  {L('উৎস: ', 'Source: ')}
                  {report.source.file} · {L(`ওসিআর আস্থা ${Math.round(report.detection.confidence * 100)}%`, `detection confidence ${Math.round(report.detection.confidence * 100)}%`)}
                  {report.ai ? ` · ${L('এআই দিয়ে উন্নত', 'improved with AI')}` : ''}
                </p>
              )}
            </div>
          </div>
        </Card>

        <Card title={L('যাচাই', 'Checks')}>
          {checks.length === 0 && !report?.warnings.length ? (
            <p className="flex items-center gap-2 text-sm text-[var(--good-text)]">
              <CircleCheck size={16} /> {L('সব ঠিক আছে, প্রকাশ করা যাবে।', 'All good: ready to publish.')}
            </p>
          ) : (
            <ul className="max-h-64 space-y-1.5 overflow-auto text-sm">
              {errors.map((c, i) => (
                <li key={`e${i}`} className="flex items-start gap-2 text-[var(--bad-text)]">
                  <CircleAlert size={15} className="mt-0.5 shrink-0" /> {L(c.bn, c.en)}
                </li>
              ))}
              {(report?.warnings ?? []).map((w, i) => (
                <li key={`r${i}`} className="flex items-start gap-2 text-[#7a3510]">
                  <TriangleAlert size={15} className="mt-0.5 shrink-0" /> {w}
                </li>
              ))}
              {checks
                .filter((c) => c.level === 'warning')
                .slice(0, 6)
                .map((c, i) => (
                  <li key={`w${i}`} className="flex items-start gap-2 text-[var(--text-secondary)]">
                    <TriangleAlert size={15} className="mt-0.5 shrink-0" /> {L(c.bn, c.en)}
                  </li>
                ))}
            </ul>
          )}
          {errors.length > 0 && <p className="mt-3 text-xs text-[var(--text-secondary)]">{L('লাল সমস্যাগুলো ঠিক না করলে প্রকাশ করা যাবে না।', 'Fix the red items before publishing.')}</p>}
        </Card>
      </div>

      <Card title={L('অধ্যায় ও কুইজ', 'Chapters and quizzes')}>
        <p className="mb-3 text-xs text-[var(--text-secondary)]">
          {L(
            'নাম বা শুরুর পাতা ভুল হলে এখানে ঠিক করুন। শুরুর পাতা বদলালে পাঠে দেখানো পাতা বদলায়; প্রশ্ন একই থাকে।',
            'Correct a title or start page here. A new start page changes which book pages a lesson shows; its questions stay the same.',
          )}
        </p>
        <ul className="divide-y divide-[var(--border)]">
          {book.toc.map((t) => {
            const quiz = lessons[t.no]?.quiz ?? []
            const isOpen = open === t.no
            return (
              <li key={t.no} className="py-2">
                <div className="grid grid-cols-[2rem_3.5rem_1fr] items-center gap-2 sm:grid-cols-[2rem_3.5rem_4.5rem_1fr_1fr_auto]">
                  <span className="num text-center text-sm font-semibold text-[var(--text-secondary)]">{t.no}</span>
                  <a href={rawUrl(`${bookPaths(id).pages}/${pageFile(t.start + book.pdfPageOffset)}`, branch)} target="_blank" rel="noreferrer" title={L('শুরুর পাতা দেখুন', 'Open the start page')}>
                    <img
                      src={rawUrl(`${bookPaths(id).pages}/${pageFile(t.start + book.pdfPageOffset)}`, branch)}
                      alt=""
                      loading="lazy"
                      className="h-16 w-12 rounded border border-[var(--border)] object-cover object-top transition-transform hover:scale-110"
                    />
                  </a>
                  <label className="col-span-1 flex items-center gap-1 sm:col-span-1">
                    <span className="sr-only">{L('শুরুর পাতা', 'Start page')}</span>
                    <span className="text-xs text-[var(--text-secondary)]">{L('পৃ.', 'p.')}</span>
                    <input type="number" min={1} max={book.lastPage} value={t.start} onChange={(e) => setToc(t.no, { start: Number(e.target.value) })} className={inputCls + ' num w-16'} />
                  </label>
                  <input
                    aria-label={L('বাংলা নাম', 'Bangla title')}
                    value={t.title.bn}
                    onChange={(e) => setToc(t.no, { title: { ...t.title, bn: e.target.value } })}
                    className={inputCls + ' col-span-3 sm:col-span-1'}
                  />
                  <input
                    aria-label={L('ইংরেজি নাম', 'English title')}
                    value={t.title.en}
                    onChange={(e) => setToc(t.no, { title: { ...t.title, en: e.target.value } })}
                    className={inputCls + ' col-span-3 sm:col-span-1'}
                  />
                  <button
                    onClick={() => setOpen(isOpen ? null : t.no)}
                    aria-expanded={isOpen}
                    className={`col-span-3 inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1 text-xs whitespace-nowrap sm:col-span-1 ${quiz.length < 5 ? 'border-[var(--bad-text)]/40 text-[var(--bad-text)]' : 'border-[var(--border)]'} hover:bg-[var(--page-plane)]`}
                  >
                    {L(`${toBn(quiz.length)} প্রশ্ন`, `${quiz.length} questions`)} <ChevronDown size={13} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                </div>
                {isOpen && <QuestionList bookId={id} no={t.no} quiz={quiz} lang={book.lang} onChange={(q) => setQuiz(t.no, q)} />}
              </li>
            )
          })}
        </ul>
      </Card>

      {/* Actions stay in reach while scrolling the chapter list. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-2">
          <span className="text-sm text-[var(--text-secondary)]">{dirty ? L('সংরক্ষণ করা হয়নি এমন পরিবর্তন আছে', 'You have unsaved changes') : L('সব পরিবর্তন সংরক্ষিত', 'All changes saved')}</span>
          <div className="ml-auto flex flex-wrap gap-2">
            {dirty && (
              <Btn
                onClick={() => {
                  setBook(files.book)
                  setLessons(files.lessons)
                }}
              >
                <Undo2 size={14} /> {L('ফিরিয়ে নিন', 'Undo')}
              </Btn>
            )}
            <Btn tone="danger" onClick={() => setAsk('discard')} busy={busy === 'discard'}>
              <Trash2 size={14} /> {L('মুছে দিন', 'Discard')}
            </Btn>
            <Btn onClick={save} disabled={!dirty} busy={busy === 'save'}>
              <Save size={14} /> {L('সংরক্ষণ', 'Save')}
            </Btn>
            <Btn tone="good" onClick={() => setAsk('publish')} disabled={dirty || errors.length > 0} busy={busy === 'publish'} title={dirty ? L('আগে সংরক্ষণ করুন', 'Save first') : undefined}>
              <Rocket size={14} /> {L('প্রকাশ', 'Publish')}
            </Btn>
          </div>
        </div>
      </div>

      <Confirm
        open={ask === 'publish'}
        title={L('সাইটে প্রকাশ করবেন?', 'Publish to the site?')}
        confirmLabel={L('প্রকাশ করুন', 'Publish')}
        tone="good"
        busy={busy === 'publish'}
        onConfirm={publish}
        onClose={() => setAsk('')}
      >
        {L(
          `${book.title.bn} (${id}) সাইটে যাবে: ${toBn(book.toc.length)} অধ্যায়, ${toBn(questions)} প্রশ্ন। পরীক্ষা পাস করলে কয়েক মিনিটে সবাই দেখবে।`,
          `${book.title.en} (${id}) goes live: ${book.toc.length} chapters, ${questions} questions. Everyone sees it a few minutes after the tests pass.`,
        )}
        {(report?.replacedHandWritten || (live && !live.book.source)) && (
          <span className="mt-2 block font-medium text-[#7a3510]">{L('এটি হাতে লেখা পাঠের জায়গা নেবে।', 'This takes the place of the hand-written lessons.')}</span>
        )}
        <span className="mt-2 block">{L('পরে "ইতিহাস" থেকে আগের সংস্করণে ফেরা যাবে।', 'You can go back to the previous version later from History.')}</span>
      </Confirm>
      <Confirm
        open={ask === 'discard'}
        title={L('খসড়াটি মুছে দেবেন?', 'Discard this draft?')}
        confirmLabel={L('মুছে দিন', 'Discard')}
        tone="danger"
        busy={busy === 'discard'}
        onConfirm={discard}
        onClose={() => setAsk('')}
      >
        {L('খসড়া ও এতে করা সব পরিবর্তন মুছে যাবে। সাইটের বই বদলাবে না।', 'The draft and every change made to it are deleted. The book on the site does not change.')}
      </Confirm>
    </div>
  )
}

const inputCls = 'w-full rounded-lg border border-[var(--border)] bg-white px-2 py-1 text-sm focus:border-[var(--series-1)] focus:outline-none'

function Fact({ k, v, was }: { k: string; v: string; was?: string }) {
  const { L } = useT()
  return (
    <div>
      <dt className="text-xs text-[var(--text-secondary)]">{k}</dt>
      <dd className="num font-semibold">
        {v}
        {was !== undefined && (
          <span className="ml-1 text-xs font-normal text-[var(--text-secondary)]">
            ({L('এখন', 'now')} {was})
          </span>
        )}
      </dd>
    </div>
  )
}

/** A chapter's questions: tap a choice to make it the answer, edit the text, remove, or add a question. */
function QuestionList({ bookId, no, quiz, lang, onChange }: { bookId: string; no: number; quiz: QuizItem[]; lang: 'bn' | 'en'; onChange: (q: QuizItem[]) => void }) {
  const { L, pick } = useT()
  const [editing, setEditing] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const update = (id: string, patch: Partial<QuizItem>) => onChange(quiz.map((q) => (q.id === id ? { ...q, ...patch } : q)))
  return (
    <div className="mt-2 ml-0 space-y-2 rounded-xl bg-[var(--page-plane)] p-3 sm:ml-10">
      {quiz.map((q, i) => {
        const text = q.show?.text ?? pick(q.prompt)
        const isEditing = editing === q.id
        return (
          <div key={q.id} className="rounded-lg border border-[var(--border)] bg-white p-2.5">
            <div className="flex items-start gap-2">
              <span className="num mt-0.5 text-xs text-[var(--text-secondary)]">{i + 1}.</span>
              <div className="min-w-0 flex-1">
                <div className="text-xs text-[var(--text-secondary)]">{pick(q.prompt)}</div>
                {isEditing ? (
                  <textarea
                    value={text}
                    rows={2}
                    onChange={(e) =>
                      update(
                        q.id,
                        q.show
                          ? { show: { ...q.show, text: e.target.value }, say: q.say ? { ...q.say, text: e.target.value.replace(/_{3,}/g, ' ... ') } : q.say }
                          : { prompt: { bn: e.target.value, en: e.target.value } },
                      )
                    }
                    className={inputCls}
                  />
                ) : (
                  q.show?.text && <div className="text-sm leading-relaxed">{q.show.text}</div>
                )}
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {q.choices.map((c, k) =>
                    isEditing ? (
                      <input
                        key={k}
                        value={c.text ?? ''}
                        onChange={(e) => update(q.id, { choices: q.choices.map((x, j) => (j === k ? { ...x, text: e.target.value } : x)) })}
                        className={`${inputCls} w-36 ${k === q.answer ? 'border-[var(--good-text)]' : ''}`}
                      />
                    ) : (
                      <button
                        key={k}
                        onClick={() => update(q.id, { answer: k })}
                        title={L('সঠিক উত্তর করুন', 'Make this the right answer')}
                        className={`rounded-full border px-2.5 py-0.5 text-sm transition-colors ${k === q.answer ? 'border-transparent bg-[var(--good-text)] text-white' : 'border-[var(--border)] hover:border-[var(--good-text)]'}`}
                      >
                        {c.text ?? '?'}
                      </button>
                    ),
                  )}
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  onClick={() => setEditing(isEditing ? null : q.id)}
                  className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-[var(--page-plane)] hover:text-[var(--text-primary)]"
                  aria-label={L('সম্পাদনা', 'Edit')}
                >
                  {isEditing ? <CircleCheck size={15} /> : <Pencil size={15} />}
                </button>
                <button
                  onClick={() => onChange(quiz.filter((x) => x.id !== q.id))}
                  className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-[#fdecea] hover:text-[var(--bad-text)]"
                  aria-label={L('মুছুন', 'Remove')}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        )
      })}
      {adding ? (
        <AddQuestion
          lang={lang}
          onAdd={(q) => {
            onChange([...quiz, { ...q, id: newQuestionId(bookId, no, quiz) }])
            setAdding(false)
          }}
          onCancel={() => setAdding(false)}
        />
      ) : (
        <Btn onClick={() => setAdding(true)}>
          <Plus size={14} /> {L('প্রশ্ন যোগ করুন', 'Add a question')}
        </Btn>
      )}
    </div>
  )
}

function AddQuestion({ lang, onAdd, onCancel }: { lang: 'bn' | 'en'; onAdd: (q: Omit<QuizItem, 'id'>) => void; onCancel: () => void }) {
  const { L } = useT()
  const [text, setText] = useState('')
  const [choices, setChoices] = useState(['', '', '', ''])
  const [answer, setAnswer] = useState(0)
  const filled = choices.map((c) => c.trim()).filter(Boolean)
  const ok = text.trim() && filled.length >= 2 && choices[answer].trim() && new Set(filled).size === filled.length
  return (
    <div className="rounded-lg border border-[var(--series-1)]/40 bg-white p-3">
      <label className="mb-2 block">
        <span className="text-xs text-[var(--text-secondary)]">{L('প্রশ্ন', 'Question')}</span>
        <textarea value={text} rows={2} onChange={(e) => setText(e.target.value)} className={inputCls} />
      </label>
      <div className="grid gap-2 sm:grid-cols-2">
        {choices.map((c, k) => (
          <label key={k} className="flex items-center gap-2">
            <input type="radio" name="answer" checked={answer === k} onChange={() => setAnswer(k)} className="accent-[var(--good-text)]" aria-label={L('সঠিক উত্তর', 'Right answer')} />
            <input value={c} onChange={(e) => setChoices(choices.map((x, j) => (j === k ? e.target.value : x)))} placeholder={L(`উত্তর ${toBn(k + 1)}`, `Choice ${k + 1}`)} className={inputCls} />
          </label>
        ))}
      </div>
      <p className="mt-1 text-xs text-[var(--text-secondary)]">{L('গোল বোতাম দিয়ে সঠিক উত্তর বাছুন।', 'Pick the right answer with the round button.')}</p>
      <div className="mt-2 flex gap-2">
        <Btn
          tone="primary"
          disabled={!ok}
          onClick={() => {
            const kept = choices.map((c, k) => ({ c: c.trim(), k })).filter((x) => x.c)
            onAdd({
              prompt: { bn: text.trim(), en: text.trim() },
              say: { text: text.trim(), lang },
              choices: kept.map((x) => ({ text: x.c })),
              answer: kept.findIndex((x) => x.k === answer),
            })
          }}
        >
          <Plus size={14} /> {L('যোগ করুন', 'Add')}
        </Btn>
        <Btn onClick={onCancel}>{L('বাতিল', 'Cancel')}</Btn>
      </div>
    </div>
  )
}
