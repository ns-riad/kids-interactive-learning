import { BarChart3, BookOpen, ChevronDown, Copy, GraduationCap, NotebookPen, Play, Plus, Radio, Square, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AccountCard } from '../components/cloud/AccountCard'
import { WordCards } from '../components/cloud/WordCards'
import { authMessage } from '../components/cloud/authMessage'
import { GrownUpGate } from '../components/GrownUpGate'
import { Page } from '../components/Page'
import { bookById, books, lessonsOf } from '../content/curriculum'
import { classTitle, subjectStyle } from '../content/curriculum/subjects'
import { useT } from '../i18n/useT'
import { useCloud } from '../lib/cloud/CloudContext'
import type { ClassDoc, Session } from '../lib/cloud/firebase'
import { lessonTitle } from '../lib/learning'
import { useProgress, useStore } from '../lib/progress/ProgressContext'
import { lessonPath, preTeachId, PRE, setTeaching, teachLabel, useTeaching } from '../lib/teaching'
import { activities, modules } from '../content/activities'

const card = 'rounded-[2rem] bg-white p-5 shadow'
const h2 = 'flex items-center gap-2 text-2xl font-extrabold'

/** The teacher's room: classes, teach now, the teaching log, and each student's progress. */
export function Teach() {
  const { L } = useT()
  return (
    <GrownUpGate title={L('শিক্ষকের ঘর', 'Teaching')}>
      <TeachRoom />
    </GrownUpGate>
  )
}

function TeachRoom() {
  const { L } = useT()
  const cloud = useCloud()
  const [classes, setClasses] = useState<ClassDoc[]>([])
  const [sessions, setSessions] = useState<Session[]>([])
  const [err, setErr] = useState('')

  const { fb } = cloud
  const fetchAll = useCallback(async () => {
    const m = await fb()
    return Promise.all([m.myClasses(), m.mySessions()])
  }, [fb])
  const show = useCallback(
    (p: Promise<[ClassDoc[], Session[]]>) =>
      p.then(
        ([c, s]) => {
          setClasses(c)
          setSessions(s)
          setErr('')
        },
        (e: unknown) => setErr(authMessage(e, L)),
      ),
    [L],
  )
  const reload = useCallback(() => show(fetchAll()), [show, fetchAll])

  const signedIn = cloud.status === 'signedIn'
  useEffect(() => {
    if (signedIn) void show(fetchAll())
  }, [signedIn, show, fetchAll])

  return (
    <Page title={L('শিক্ষকের ঘর', 'Teaching')} backTo="/parents">
      {!signedIn ? (
        <div className="grid gap-4 py-4">
          <p className="rounded-[2rem] bg-white p-5 text-lg shadow">
            {L(
              'পড়ানোর হিসাব রাখতে আর শিক্ষার্থীদের অগ্রগতি দেখতে সাইন ইন করুন। যেকোনো মা-বাবা, শিক্ষক বা বড় ভাইবোন শিক্ষক হতে পারেন।',
              'Sign in to keep a teaching log and see your students’ progress. Any parent, teacher or older sibling can teach.',
            )}
          </p>
          <AccountCard />
        </div>
      ) : (
        <div className="grid gap-4 py-4 md:grid-cols-2">
          {err && <p className="text-lg text-berry md:col-span-2">{err}</p>}
          <TeachNow onSaved={reload} />
          <LiveQuiz />
          <Classes classes={classes} onChange={reload} />
          <Delivery sessions={sessions} onChange={reload} />
          <WordCards />
        </div>
      )}
    </Page>
  )
}

// ---- classes ----
function Classes({ classes, onChange }: { classes: ClassDoc[]; onChange: () => Promise<void> }) {
  const { L, N } = useT()
  const cloud = useCloud()
  const data = useProgress()
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState('')
  const meta = cloud.engine?.meta()
  const studentsIn = (code: string) => data.profiles.filter((p) => meta?.classCodes[p.id]?.includes(code))

  return (
    <section className={`${card} flex flex-col justify-between gap-4`}>
      <div>
        <h2 className={h2}>
          <GraduationCap className="text-grape" /> {L('আমার ক্লাস', 'My classes')}
        </h2>
        <p className="mt-1 text-lg text-ink/70">
          {L(
            'ক্লাস কোডটি শিশুর মা-বাবাকে দিন। তাঁরা "অভিভাবকের নিয়ন্ত্রণ" পাতায় শিশুর নামের নিচে কোডটি লিখলে শিশুটি আপনার শিক্ষার্থী হবে।',
            'Give the class code to a child’s parent. When they type it under the child’s name on their "Parental Control" page, the child becomes your student.',
          )}
        </p>
        <ul className="mt-3 flex flex-col gap-2">
          {classes.map((c) => {
            const kids = studentsIn(c.code)
            return (
              <li key={c.code} className="rounded-2xl border border-ink/10 bg-cream/40 p-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="flex-1 text-xl font-bold">{c.name}</span>
                  <span className="rounded-xl bg-white px-3 py-1 font-mono text-2xl font-extrabold tracking-widest shadow-sm">{c.code}</span>
                  <button
                    onClick={() => {
                      void navigator.clipboard?.writeText(c.code)
                      setCopied(c.code)
                    }}
                    className="lift rounded-full bg-white p-2 shadow"
                    aria-label={L('কোড কপি', 'Copy code')}
                  >
                    <Copy size={18} />
                  </button>
                  <button
                    onClick={() => {
                      if (!confirm(L('ক্লাসটি মুছবেন? নতুন কেউ এই কোডে যোগ দিতে পারবে না। আগে যোগ দেওয়া শিক্ষার্থীরা থাকবে।', 'Delete this class? Nobody new can join with the code. Students who already joined stay.'))) return
                      void cloud.fb().then((fb) => fb.deleteClass(c.code)).then(onChange)
                    }}
                    className="lift rounded-full bg-white p-2 text-berry shadow"
                    aria-label={L('মুছুন', 'Delete')}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                {copied === c.code && <p className="text-sm text-leaf">{L('কপি হয়েছে', 'Copied')}</p>}
                <p className="mt-1 text-ink/70">
                  {kids.length === 0 ? L('এখনো কেউ যোগ দেয়নি।', 'No students yet.') : `${N(kids.length)} ${L('জন', kids.length === 1 ? 'student' : 'students')}: ${kids.map((k) => k.name).join(', ')}`}
                </p>
              </li>
            )
          })}
        </ul>
      </div>
      <form
        className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]"
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          setBusy(true)
          void cloud
            .fb()
            .then((fb) => fb.createClass(name.trim()))
            .then(() => setName(''))
            .then(onChange)
            .finally(() => setBusy(false))
        }}
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={L('ক্লাসের নাম, যেমন: বিকেলের পড়া', 'Class name, e.g. Evening lessons')}
          className="w-full min-w-0 rounded-full border-2 border-ink/15 bg-white px-4 py-2 text-lg"
          maxLength={60}
        />
        <button disabled={busy || !name.trim()} className="lift flex w-full items-center justify-center gap-2 rounded-full bg-grape px-5 py-2 text-lg font-bold text-white shadow disabled:opacity-40">
          <Plus size={20} /> {L('নতুন ক্লাস', 'New class')}
        </button>
      </form>
    </section>
  )
}

// ---- teach now ----
function TeachNow({ onSaved }: { onSaved: () => Promise<void> }) {
  const { L, N, pick } = useT()
  const cloud = useCloud()
  const store = useStore()
  const data = useProgress()
  const navigate = useNavigate()
  const session = useTeaching()
  const [tick, setTick] = useState(() => Date.now())
  const [childIds, setChildIds] = useState<string[]>(() => session?.childIds ?? (data.activeId ? [data.activeId] : []))
  const [lessonIds, setLessonIds] = useState<string[]>(() => session?.lessonIds ?? [])
  const [minutes, setMinutes] = useState('')
  const [note, setNote] = useState('')
  // A textbook, or 'preschool' for the Pre-School games.
  const [bookId, setBookId] = useState<string>(books[0].id)
  const [pickLesson, setPickLesson] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    if (!session) return
    const t = window.setInterval(() => setTick(Date.now()), 15_000)
    return () => window.clearInterval(t)
  }, [session])

  /** Lessons the chosen children worked on since the session started. */
  const detected = (start: number) => {
    const ids = new Set<string>()
    for (const id of childIds) {
      const k = data.kids[id]
      if (!k) continue
      k.log.filter((l) => l.at >= start && l.lessonId).forEach((l) => ids.add(l.lessonId!))
      Object.entries(k.lessons)
        .filter(([, r]) => r.doneAt >= start)
        .forEach(([lid]) => ids.add(lid))
      Object.entries(k.play ?? {})
        .filter(([, r]) => r.lastAt >= start)
        .forEach(([aid]) => ids.add(preTeachId(aid)))
    }
    return [...ids]
  }

  const allSelected = data.profiles.length > 1 && childIds.length === data.profiles.length
  const selectedLearner = allSelected ? '__all__' : (childIds[0] ?? '')
  const selectLearner = (val: string) => {
    setChildIds(val === '__all__' ? data.profiles.map((p) => p.id) : val ? [val] : [])
  }
  const addLesson = (id: string) => {
    if (!id) return
    setLessonIds((x) => (x.includes(id) ? x : [...x, id]))
    if (session && !session.lessonIds.includes(id)) setTeaching({ ...session, lessonIds: [...session.lessonIds, id] })
  }
  const book = bookId === 'preschool' ? undefined : bookById(bookId as Parameters<typeof bookById>[0])
  const elapsed = session ? Math.max(1, Math.round((tick - session.start) / 60_000)) : 0

  const start = () => {
    if (childIds.length === 0) {
      setMsg({ ok: false, text: L('আগে শিক্ষার্থী বাছুন।', 'Choose who you are teaching first.') })
      return
    }
    setMsg(null)
    setTeaching({ start: Date.now(), childIds, lessonIds })
    // The first chosen child learns on this screen; the lesson opens straight away.
    store.setActive(childIds[0])
    if (lessonIds[0]) navigate(lessonPath(lessonIds[0]))
  }

  const finish = () => {
    if (!session) return
    setMinutes(String(elapsed))
    setLessonIds((l) => [...new Set([...l, ...detected(session.start)])])
    setTeaching(null)
    setMsg({ ok: true, text: L('পড়ানো শেষ। নিচে দেখে নিয়ে হিসাবে লিখুন।', 'Session finished. Check the details below and save it to the log.') })
  }

  const lessonChips = (
    <div className="mt-1 flex flex-wrap gap-2">
      {lessonIds.map((id) => {
        const name = teachLabel(id, { L, N, pick })?.long ?? id
        return (
          <span key={id} className="flex items-center gap-1 rounded-full bg-white px-3 py-1 shadow-sm">
            {session ? (
              <Link to={lessonPath(id)} className="font-bold text-grape underline-offset-2 hover:underline">
                {name}
              </Link>
            ) : (
              <span>{name}</span>
            )}
            <button type="button" onClick={() => setLessonIds((x) => x.filter((y) => y !== id))} className="text-ink/50 hover:text-berry" aria-label={L('বাদ দিন', 'Remove')}>
              ×
            </button>
          </span>
        )
      })}
      {lessonIds.length === 0 && <span className="text-ink/60">{L('এখনো কোনো পাঠ বাছা হয়নি।', 'No lesson chosen yet.')}</span>}
    </div>
  )

  return (
    <section className={`${card} md:col-span-2`}>
      <h2 className={h2}>
        <NotebookPen className="text-tiger" /> {L('আজ পড়াই', 'Teach now')}
      </h2>

      <p className="mt-2 text-lg font-bold">{L('১. কাকে পড়াচ্ছেন?', '1. Who are you teaching?')}</p>
      {data.profiles.length > 0 ? (
        <label className="relative mt-2 block w-full">
          <select
            value={selectedLearner}
            onChange={(e) => selectLearner(e.target.value)}
            aria-label={L('কাকে পড়াচ্ছেন?', 'Who are you teaching?')}
            className="w-full appearance-none rounded-2xl border-2 border-ink/15 bg-white py-2 pr-10 pl-4 text-base font-bold focus:border-sky focus:outline-none"
          >
            {data.profiles.length > 1 && (
              <option value="__all__">
                {L(`সব শিক্ষার্থী (${N(data.profiles.length)})`, `All learners (${data.profiles.length})`)}
              </option>
            )}
            {data.profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name || L('শিক্ষার্থী', 'Learner')} · {pick(classTitle(p.classNo))}
              </option>
            ))}
          </select>
          <ChevronDown size={18} className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink/60" />
        </label>
      ) : (
        <p className="mt-1 text-ink/60">{L('এখনো কোনো শিক্ষার্থী নেই।', 'No learners yet.')}</p>
      )}

      <p className="mt-4 text-lg font-bold">{L('২. কোন পাঠ পড়াবেন?', '2. Which lessons?')}</p>
      {lessonChips}
      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label className="relative w-full">
          <select value={bookId} onChange={(e) => setBookId(e.target.value)} className="w-full appearance-none rounded-2xl border-2 border-ink/15 bg-white py-2 pr-9 pl-4 text-base font-bold focus:border-sky focus:outline-none">
            <option value="preschool">{pick(classTitle(0))}</option>
            {books.map((b) => (
              <option key={b.id} value={b.id}>
                {pick(subjectStyle[b.subject].title)} · {pick(classTitle(b.classNo))}
              </option>
            ))}
          </select>
          <ChevronDown size={18} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink/60" />
        </label>
        <label className="relative w-full">
          <select
            value={pickLesson}
            onChange={(e) => {
              addLesson(e.target.value)
              setPickLesson('')
            }}
            className="w-full appearance-none rounded-2xl border-2 border-ink/15 bg-white py-2 pr-9 pl-4 text-base font-bold focus:border-sky focus:outline-none"
          >
            <option value="">{book ? L('পাঠ বাছুন (যোগ হবে)', 'Choose a lesson to add') : L('খেলা বাছুন (যোগ হবে)', 'Choose a game to add')}</option>
            {book
              ? lessonsOf(book).map((l) => (
                  <option key={l.id} value={l.id}>
                    {lessonTitle(l, L, N, pick)}
                  </option>
                ))
              : modules.map((m) => (
                  <optgroup key={m.id} label={pick(m.title)}>
                    {activities
                      .filter((a) => a.module === m.id)
                      .map((a) => (
                        <option key={a.id} value={preTeachId(a.id)}>
                          {pick(a.title)}
                        </option>
                      ))}
                  </optgroup>
                ))}
          </select>
          <ChevronDown size={18} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink/60" />
        </label>
      </div>

      <div className="mt-4">
        {!session ? (
          <button onClick={start} className="lift flex w-full items-center justify-center gap-2 rounded-full bg-leaf px-6 py-3 text-xl font-bold text-white shadow">
            <Play size={22} /> {lessonIds.length ? L('পড়ানো শুরু, পাঠ খুলি', 'Start teaching and open the lesson') : L('পড়ানো শুরু', 'Start teaching')}
          </button>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:items-center">
            <span className="text-center text-xl font-bold sm:text-left">
              {L('চলছে', 'Teaching for')} {N(elapsed)} {L('মিনিট', 'min')}
            </span>
            {lessonIds[0] && (
              <Link to={lessonPath(lessonIds[0])} className="lift flex w-full items-center justify-center gap-2 rounded-full bg-grape px-5 py-2.5 text-lg font-bold text-white shadow">
                <BookOpen size={20} /> {L('পাঠে ফিরে যাই', 'Back to the lesson')}
              </Link>
            )}
            <button onClick={finish} className="lift flex w-full items-center justify-center gap-2 rounded-full bg-berry px-5 py-2.5 text-lg font-bold text-white shadow">
              <Square size={18} /> {L('শেষ', 'Finish')}
            </button>
          </div>
        )}
      </div>
      <p className="mt-1 text-ink/60">
        {L(
          'শুরু করলে প্রথম পাঠটি খুলবে, আর নিচে একটা ছোট বার থাকবে: সময়, পাঠগুলো আর "শেষ" বোতাম। পড়ানোর সময় সব পাঠ খোলা থাকে।',
          'Starting opens the first lesson, and a small bar stays at the bottom with the time, the lessons and Finish. While teaching, every lesson is open.',
        )}
      </p>

      <form
        className="mt-4 grid gap-3 rounded-2xl bg-cream/50 p-4"
        onSubmit={(e) => {
          e.preventDefault()
          const mins = Number(minutes)
          if (!mins || childIds.length === 0) {
            setMsg({ ok: false, text: L('শিক্ষার্থী বাছুন আর কত মিনিট পড়ালেন লিখুন।', 'Choose the learners and enter the minutes.') })
            return
          }
          setBusy(true)
          void cloud
            .fb()
            .then((fb) =>
              fb.logSession({
                at: Date.now(),
                minutes: mins,
                childIds,
                childNames: childIds.map((id) => data.profiles.find((p) => p.id === id)?.name ?? ''),
                lessonIds,
                note: note.trim(),
              }),
            )
            .then(async () => {
              setLessonIds([])
              setMinutes('')
              setNote('')
              setMsg({ ok: true, text: L('পড়ানোর হিসাবে লেখা হয়েছে।', 'Saved to your teaching log.') })
              await onSaved()
            })
            .catch((err: unknown) => setMsg({ ok: false, text: authMessage(err, L) }))
            .finally(() => setBusy(false))
        }}
      >
        <p className="text-lg font-bold">{L('৩. হিসাবে লিখি', '3. Save to the log')}</p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-lg" htmlFor="mins">
            {L('কত মিনিট', 'Minutes')}
          </label>
          <input id="mins" inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value.replace(/\D/g, ''))} className="w-24 rounded-full border-2 border-ink/15 px-3 py-1 text-lg" />
          <span className="text-ink/60">{L('(শেষ চাপলে নিজে থেকে বসে যায়)', '(filled in when you press Finish)')}</span>
        </div>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={500}
          rows={2}
          placeholder={L('নোট (ইচ্ছা হলে): কী ভালো হলো, কোথায় কঠিন লাগল', 'Note (optional): what went well, what was hard')}
          className="rounded-2xl border-2 border-ink/15 px-3 py-2 text-lg"
        />
        <button disabled={busy} className="lift flex w-full items-center justify-center rounded-full bg-tiger px-6 py-2.5 text-lg font-bold text-white shadow disabled:opacity-50">
          {L('হিসাবে লিখি', 'Save to log')}
        </button>
      </form>
      {msg && <p className={`mt-2 text-lg ${msg.ok ? 'text-leaf' : 'text-berry'}`}>{msg.text}</p>}
    </section>
  )
}

// ---- how much was delivered ----
function Delivery({ sessions, onChange }: { sessions: Session[]; onChange: () => Promise<void> }) {
  const { L, N, pick } = useT()
  const cloud = useCloud()
  const [all, setAll] = useState(false)
  const [now] = useState(() => Date.now())
  const week = sessions.filter((s) => s.at >= now - 7 * 86_400_000)
  const sum = (xs: Session[]) => xs.reduce((n, s) => n + s.minutes, 0)
  const taught = useMemo(() => new Set(sessions.flatMap((s) => s.lessonIds)), [sessions])
  const date = (t: number) => new Date(t).toLocaleDateString(L('bn-BD', 'en-GB'), { day: 'numeric', month: 'short' })
  const shown = all ? sessions : sessions.slice(0, 8)

  return (
    <section className={`${card} md:col-span-2`}>
      <h2 className={h2}>
        <BarChart3 className="text-tiger" /> {L('কতটা পড়ালাম', 'What I taught')}
      </h2>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-2xl bg-cream p-2">
          <b className="block text-2xl">{N(week.length)}</b>
          <span className="text-sm">{L('এই সপ্তাহে দিন', 'Sessions, 7 days')}</span>
        </div>
        <div className="rounded-2xl bg-cream p-2">
          <b className="block text-2xl">{N(sum(week))}</b>
          <span className="text-sm">{L('মিনিট, ৭ দিনে', 'Minutes, 7 days')}</span>
        </div>
        <div className="rounded-2xl bg-cream p-2">
          <b className="block text-2xl">{N(taught.size)}</b>
          <span className="text-sm">{L('মোট পাঠ পড়ানো', 'Lessons taught')}</span>
        </div>
      </div>

      <h3 className="mt-4 flex items-center gap-2 text-xl font-bold">
        <BookOpen size={20} /> {L('বই কতটা পড়ানো হলো', 'Book coverage')}
      </h3>
      {[...taught].some((id) => id.startsWith(PRE)) && (
        <div className="mt-2">
          <div className="flex justify-between text-lg">
            <span>{pick(classTitle(0))}</span>
            <span>
              {N(activities.filter((a) => taught.has(preTeachId(a.id))).length)}/{N(activities.length)}
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-cream">
            <div className="h-full rounded-full bg-sky" style={{ width: `${(activities.filter((a) => taught.has(preTeachId(a.id))).length / activities.length) * 100}%` }} />
          </div>
        </div>
      )}
      {books
        .filter((b) => lessonsOf(b).some((l) => taught.has(l.id)))
        .map((b) => {
          const ls = lessonsOf(b)
          const done = ls.filter((l) => taught.has(l.id)).length
          const s = subjectStyle[b.subject]
          return (
            <div key={b.id} className="mt-2">
              <div className="flex justify-between text-lg">
                <span>
                  {pick(s.title)} · {pick(classTitle(b.classNo))}
                </span>
                <span>
                  {N(done)}/{N(ls.length)}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-cream">
                <div className={`h-full rounded-full ${s.bg}`} style={{ width: `${(done / ls.length) * 100}%` }} />
              </div>
            </div>
          )
        })}
      {taught.size === 0 && <p className="text-ink/60">{L('পড়ানোর হিসাব লিখলে এখানে দেখা যাবে।', 'Shows up once you log a session.')}</p>}

      <h3 className="mt-4 text-xl font-bold">{L('পড়ানোর হিসাব', 'Teaching log')}</h3>
      <ul>
        {shown.map((s) => (
          <li key={s.id} className="flex gap-2 border-b border-ink/5 py-2 text-lg">
            <span className="flex-1">
              <b>{date(s.at)}</b> · {N(s.minutes)} {L('মিনিট', 'min')} · {s.childNames.join(', ')}
              {s.lessonIds.length > 0 && (
                <span className="block text-base text-ink/70">
                  {s.lessonIds
                    .map((id) => teachLabel(id, { L, N, pick })?.short)
                    .filter((x) => x !== undefined)
                    .join(', ')}
                </span>
              )}
              {s.note && <span className="block text-base italic text-ink/60">{s.note}</span>}
            </span>
            <button
              onClick={() => {
                if (confirm(L('এই হিসাবটি মুছবেন?', 'Delete this entry?'))) void cloud.fb().then((fb) => fb.deleteSession(s.id)).then(onChange)
              }}
              className="self-start text-ink/40 hover:text-berry"
              aria-label={L('মুছুন', 'Delete')}
            >
              <Trash2 size={18} />
            </button>
          </li>
        ))}
      </ul>
      {sessions.length > 8 && (
        <button onClick={() => setAll(!all)} className="mt-3 flex w-full items-center justify-center rounded-full bg-cream px-4 py-2 text-sm font-bold text-ink/80 hover:bg-cream/70">
          {all ? L('কম দেখাও', 'Show less') : L(`সব দেখাও (${N(sessions.length)})`, `Show all (${sessions.length})`)}
        </button>
      )}
      <Link to="/parents" className="lift mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-cream px-5 py-2.5 text-base font-bold text-ink shadow">
        <BarChart3 size={18} className="text-tiger" /> {L('শিক্ষার্থীদের অগ্রগতির রিপোর্ট দেখুন', 'View student progress reports')}
      </Link>
    </section>
  )
}

// ---- live quiz (src/play) ----
function LiveQuiz() {
  const { L } = useT()
  const link = 'lift flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-lg font-bold shadow'
  return (
    <section className={`${card} flex flex-col justify-between gap-4`}>
      <div>
        <h2 className={h2}>
          <Radio className="text-berry" /> {L('লাইভ কুইজ', 'Live quiz')}
        </h2>
        <p className="mt-1 text-lg text-ink/70">
          {L(
            'কুইজ বানিয়ে ক্লাসের সাথে লাইভ খেলুন। শিক্ষার্থীরা পিন বা QR কোড দিয়ে ফোন থেকে যোগ দেয়, কোনো অ্যাকাউন্ট লাগে না।',
            'Make a quiz and play it live with the class. Students join from a phone with the PIN or QR code, no account needed.',
          )}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-2">
        <Link to="/play/create" className={`${link} bg-tiger text-white`}>
          <Plus size={20} /> {L('নতুন কুইজ', 'New quiz')}
        </Link>
        <Link to="/play/library" className={`${link} bg-cream`}>
          <BookOpen size={20} /> {L('আমার কুইজ', 'My quizzes')}
        </Link>
        <Link to="/play/reports" className={`${link} bg-cream`}>
          <BarChart3 size={20} /> {L('খেলার ফলাফল', 'Game reports')}
        </Link>
      </div>
    </section>
  )
}
