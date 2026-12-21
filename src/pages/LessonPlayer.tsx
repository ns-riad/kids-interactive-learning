import { ArrowLeft, ArrowRight, BookOpen, Check, CircleHelp, FlaskConical, Gamepad2, Lightbulb, List, Lock, SkipForward, Sparkles, Star, Telescope, UserRound } from 'lucide-react'
import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BookPageView } from '../components/BookPageView'
import { StepView } from '../components/lesson/Steps'
import { TeacherCardsStep } from '../components/lesson/TeacherCards'
import { Mascot } from '../components/Mascot'
import { Page } from '../components/Page'
import { QuizSession } from '../components/QuizSession'
import { activities } from '../content/activities'
import { bookById, lessonsOf } from '../content/curriculum'
import { experimentsForLesson } from '../content/science'
import { useFeature } from '../lib/site/features'
import { parsePageNumber } from '../content/numbers'
import type { Lesson, QuizItem, Step } from '../content/curriculum/types'
import { isMathStep, mathStepLabels } from '../content/curriculum/mathSteps'
import { useT } from '../i18n/useT'
import { now } from '../lib/clock'
import { cardQuizItems, cardsFor, useCardCache } from '../lib/customCards'
import { bookPagePath, isUnlocked, lessonTitle } from '../lib/learning'
import { useTeaching } from '../lib/teaching'
import { useKid, useProgress, useStore } from '../lib/progress/ProgressContext'
import { stopSpeaking } from '../lib/speech'
import { pickSession } from '../lib/srs'

type PlayerStep = { kind: 'pages' } | { kind: 'step'; step: Step } | { kind: 'teacher' } | { kind: 'quiz' } | { kind: 'explore' } | { kind: 'done' }

const stepLabel = (s: PlayerStep, L: (bn: string, en: string) => string, pick: (b: { bn: string; en: string }) => string) => {
  switch (s.kind) {
    case 'pages':
      return L('বইয়ের পাতা', 'Book pages')
    case 'teacher':
      return L('শিক্ষকের কাছ থেকে', 'From your teacher')
    case 'quiz':
      return L('খেলি ও যাচাই করি', 'Quiz')
    case 'explore':
      return L('আরও জানি', 'Explore further')
    case 'done':
      return L('শেষ!', 'Done!')
    case 'step':
      if (s.step.title) return pick(s.step.title)
      return (
        (
          { letters: L('বর্ণ শিখি', 'Letters'), words: L('শব্দ শিখি', 'Words'), read: L('পড়ি', 'Read'), trace: L('লিখি', 'Write'), draw: L('আঁকি ও রং করি', 'Draw and colour') } as Partial<
            Record<Step['kind'], string>
          >
        )[s.step.kind] ?? (isMathStep(s.step) ? pick(mathStepLabels[s.step.kind]) : L('অঙ্ক শিখি', 'Math practice'))
      )
  }
}

export function LessonPlayer() {
  const { bookId = '', no = '' } = useParams()
  const book = bookById(bookId)
  const lesson = book ? lessonsOf(book).find((l) => l.no === Number(no)) : undefined
  if (!book || !lesson) return <Navigate to="/" replace />
  // A new key resets the player when moving to the next lesson.
  return <Player key={lesson.id} lesson={lesson} />
}

function Player({ lesson }: { lesson: Lesson }) {
  const { L, N, pick } = useT()
  const { settings, activeId } = useProgress()
  const kid = useKid()
  const teaching = useTeaching()
  const store = useStore()
  const navigate = useNavigate()
  const { book, content } = lesson
  const science = useFeature('science')
  const experiments = science.open ? experimentsForLesson(lesson) : []
  const [params] = useSearchParams()
  const [quizRun, setQuizRun] = useState(0)
  // Word cards a teacher or parent added to this lesson (kept on the device).
  const cardCache = useCardCache()
  const cards = useMemo(() => cardsFor(cardCache, lesson.id, activeId), [cardCache, lesson.id, activeId])
  const quiz = useMemo(() => [...(content?.quiz ?? []), ...cardQuizItems(cards)], [content, cards])

  const steps = useMemo<PlayerStep[]>(
    () => [
      { kind: 'pages' },
      ...(content?.steps ?? []).map((step) => ({ kind: 'step' as const, step })),
      ...(cards.length ? [{ kind: 'teacher' as const }] : []),
      ...(quiz.length ? [{ kind: 'quiz' as const }] : []),
      ...(content?.explore?.length ? [{ kind: 'explore' as const }] : []),
      { kind: 'done' },
    ],
    [content, cards.length, quiz.length],
  )
  const quizIndex = steps.findIndex((s) => s.kind === 'quiz')
  const [notesOpen, setNotesOpen] = useState(false)
  const initialPage = parsePageNumber(params.get('page') ?? '')
  const initialPageIdx = initialPage !== null ? lesson.pages.indexOf(initialPage) : -1
  // ?step=quiz opens the quiz straight away; ?page=<n> opens on that printed page.
  const [index, setIndex] = useState(() => (params.get('step') === 'quiz' && quizIndex > 0 ? quizIndex : 0))
  const current = steps[Math.min(index, steps.length - 1)]
  const reader = current.kind === 'pages' || (current.kind === 'step' && current.step.kind === 'draw')
  // Book pages shown in a step (the lesson pages, or the pages of a drawing step), turned by the main button.
  const pagesOf = (s: PlayerStep | undefined) => (s?.kind === 'pages' ? lesson.pages : s?.kind === 'step' && s.step.kind === 'draw' ? s.step.pages : [])
  const [pageI, setPageI] = useState(() => (initialPageIdx >= 0 ? initialPageIdx : 0))
  const pageCount = pagesOf(current).length
  const pageAt = Math.min(pageI, Math.max(0, pageCount - 1))
  const morePages = pageAt < pageCount - 1

  const jumpBookPage = (targetPage: number) => {
    stopSpeaking()
    setNotesOpen(false)
    const inCurrent = lesson.pages.indexOf(targetPage)
    if (inCurrent >= 0) {
      setIndex(0)
      setPageI(inCurrent)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    navigate(bookPagePath(book, targetPage, kid, settings, !!teaching))
  }

  useEffect(() => store.openedLesson(lesson.id), [store, lesson.id])
  useEffect(() => {
    if (current.kind === 'done' && !quiz.length) store.finishReading(lesson.id)
  }, [current.kind, quiz.length, store, lesson.id])

  const go = (i: number) => {
    stopSpeaking()
    setNotesOpen(false)
    const to = Math.max(0, Math.min(steps.length - 1, i))
    // Coming back to a step with pages opens its last page; going forward starts at the first.
    setPageI(to < index ? Math.max(0, pagesOf(steps[to]).length - 1) : 0)
    setIndex(to)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const title = lessonTitle(lesson, L, N, pick)
  const back = `/book/${book.id}`

  // A grown-up teaching right now can open any lesson.
  if (!isUnlocked(lesson, kid, settings) && !teaching) {
    return (
      <Page title={title} backTo={back}>
        <div className="mx-auto mt-10 flex max-w-md flex-col items-center gap-4 rounded-[2rem] bg-white p-6 text-center shadow">
          <Lock size={48} className="text-grape" />
          <p className="text-2xl font-bold">{L('আগের পাঠটি শেষ করলে এই পাঠ খুলবে।', 'Finish the lesson before this one to open it.')}</p>
          <p className="text-lg text-ink/60">{L('বড়রা "অভিভাবকের নিয়ন্ত্রণ" পাতায় সব পাঠ খুলে দিতে পারেন।', 'Grown-ups can open all lessons in Parental Control.')}</p>
          <Link to={back} className="lift rounded-full bg-tiger px-6 py-2 text-xl font-bold text-white shadow">
            {L('বইয়ে ফিরি', 'Back to the book')}
          </Link>
        </div>
      </Page>
    )
  }

  const lessons = lessonsOf(book)
  const nextL = lessons[lesson.no]
  const related = activities.filter((a) => a.lessons?.includes(lesson.id))
  const result = kid.lessons[lesson.id]

  const progress = (
    <div className="lesson-progress sticky top-16 z-10 -mx-3 bg-cream/85 px-3 pt-1 pb-2 backdrop-blur sm:-mx-6 sm:px-6">
      <div className="flex items-center gap-2">
        <Link
          to={back}
          onClick={stopSpeaking}
          className="lesson-contents-pill lift flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-ink/80 shadow-sm sm:px-3 sm:text-sm"
        >
          <List size={14} className="shrink-0" />
          <span>{L('সূচিপত্র', 'Contents')}</span>
        </Link>
        <div className="flex flex-1 gap-1.5">
          {steps.map((s, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              aria-current={i === index ? 'step' : undefined}
              aria-label={stepLabel(s, L, pick)}
              title={stepLabel(s, L, pick)}
              className={`h-3 flex-1 rounded-full transition-colors ${i < index ? 'bg-leaf' : i === index ? 'bg-tiger' : 'bg-ink/10 hover:bg-ink/20'}`}
            />
          ))}
        </div>
      </div>
      <p className="mt-1 text-center text-lg font-bold text-ink/70">{stepLabel(current, L, pick)}</p>
    </div>
  )

  const nextStep = steps[index + 1]
  // Extra ways on from a step with pages: notes for the grown-up, straight to the quiz, or skip to the next part.
  const jumpBtn = 'lift flex items-center justify-center gap-2 rounded-full font-bold shadow [&>svg]:shrink-0'
  const jumps = [
    current.kind === 'pages' && content?.teacherNotes && (
      <button
        key="notes"
        onClick={() => setNotesOpen((o) => !o)}
        aria-expanded={notesOpen}
        aria-controls="teacher-notes"
        aria-label={L('শিক্ষক ও অভিভাবকের জন্য', 'For the teacher or parent')}
        title={L('শিক্ষক ও অভিভাবকের জন্য', 'For the teacher or parent')}
        className={`jump-notes ${jumpBtn} h-12 w-12 ${notesOpen ? 'bg-grape text-white' : 'bg-white text-grape'}`}
      >
        <UserRound size={22} /> <span className="jump-label">{L('বড়দের জন্য', 'For grown-ups')}</span>
      </button>
    ),
    current.kind === 'pages' && quizIndex > 0 && (
      <button key="quiz" onClick={() => go(quizIndex)} aria-label={L('কুইজ', 'Quiz')} className={`jump-quiz ${jumpBtn} bg-grape px-4 py-3 text-xl text-white sm:px-5`}>
        <CircleHelp size={22} /> <span className="jump-text">{L('কুইজ', 'Quiz')}</span>
      </button>
    ),
    morePages && nextStep && !(current.kind === 'pages' && nextStep.kind === 'quiz') && (
      <button
        key="skip"
        onClick={() => go(index + 1)}
        aria-label={nextStep.kind === 'done' ? L('শেষ', 'Finish') : `${L('পরের অংশ', 'Next part')}: ${stepLabel(nextStep, L, pick)}`}
        title={nextStep.kind === 'done' ? L('শেষ', 'Finish') : `${L('পরের অংশ', 'Next part')}: ${stepLabel(nextStep, L, pick)}`}
        className={`jump-skip ${jumpBtn} bg-white px-4 py-3 text-xl whitespace-nowrap sm:px-5`}
      >
        {nextStep.kind === 'done' ? <Check size={22} /> : <SkipForward size={22} />}
        <span className="jump-text">{nextStep.kind === 'done' ? L('শেষ', 'Finish') : L('পরের অংশ', 'Next part')}</span>
        {nextStep.kind !== 'done' && <span className="jump-next">{stepLabel(nextStep, L, pick)}</span>}
      </button>
    ),
  ].filter(Boolean)

  return (
    <Page title={title} backTo={back} className={reader ? `lesson-reader pb-10 ${teaching ? 'is-teaching' : ''}` : undefined}>
      {!reader && progress}

      <motion.section key={index} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="py-3">
        {reader && progress}
        {current.kind === 'pages' && (
          <div className="reader-pages flex flex-col gap-3">
            <BookPageView book={book} pages={lesson.pages} index={pageAt} onIndex={setPageI} onJumpPage={jumpBookPage} />
            {notesOpen && content?.teacherNotes && (
              <p id="teacher-notes" className="rounded-3xl bg-white p-4 text-lg shadow">
                <b className="flex items-center gap-2 text-grape">
                  <UserRound size={18} /> {L('শিক্ষক ও অভিভাবকের জন্য', 'For the teacher or parent')}
                </b>
                {pick(content.teacherNotes)}
              </p>
            )}
            {!content && (
              <p className="rounded-3xl bg-white/70 p-4 text-center text-lg text-ink/70">
                {L('এই পাঠের খেলা ও কুইজ শীঘ্রই আসছে। এখন বইয়ের পাতা পড়ো, তারপর "শেষ" চাপো।', 'Games and a quiz for this lesson are coming soon. Read the pages now, then press Next.')}
              </p>
            )}
          </div>
        )}

        {current.kind === 'step' && <StepView step={current.step} lessonId={lesson.id} book={book.id} lang={book.lang} page={pageAt} onPage={setPageI} onJumpPage={jumpBookPage} />}
        {reader && (
          <div className="reader-jumps">
            {jumps}
            <Link to={back} onClick={stopSpeaking} className={`jump-contents ${jumpBtn}`}>
              <List size={20} /> <span className="jump-label">{L('সূচিপত্র', 'Contents')}</span>
            </Link>
          </div>
        )}

        {current.kind === 'teacher' && <TeacherCardsStep cards={cards} lessonId={lesson.id} />}

        {current.kind === 'quiz' && <LessonQuiz key={quizRun} all={quiz} lessonId={lesson.id} onRestart={() => setQuizRun((r) => r + 1)} onDone={() => go(quizIndex + 1)} />}

        {current.kind === 'explore' && (
          <div className="flex flex-col gap-3">
            <p className="flex items-center justify-center gap-2 text-center text-lg text-ink/70">
              <Telescope size={22} className="text-grape" /> {L('যারা আরও জানতে চায়, তাদের জন্য একটু কঠিন কাজ।', 'A little harder, for those who want more.')}
            </p>
            {content!.explore!.map((e, i) => (
              <div key={i} className="rounded-3xl bg-white p-4 shadow">
                <h3 className="flex items-center gap-2 text-2xl font-extrabold text-grape">
                  <Lightbulb size={24} /> {pick(e.title)}
                </h3>
                <p className="mt-1 text-xl">{pick(e.body)}</p>
                {e.to && (
                  <Link to={e.to} className="lift mt-2 inline-block rounded-full bg-grape px-5 py-2 text-lg font-bold text-white shadow">
                    {L('খেলি', 'Play')}
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}

        {current.kind === 'done' && (
          <div className="flex flex-col items-center gap-4 text-center">
            <Mascot size={110} say={L('পাঠ শেষ! খুব ভালো!', 'Lesson finished! Well done!')} mood="wow" />
            {result && (
              <div className="flex gap-1">
                {[1, 2, 3].map((s) => (
                  <Star key={s} size={44} className={s <= result.stars ? 'text-sun' : 'text-ink/15'} fill="currentColor" strokeWidth={1.2} />
                ))}
              </div>
            )}
            {related.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2">
                <span className="w-full text-lg font-bold text-ink/60">{L('আরও অনুশীলন:', 'Practise more:')}</span>
                {related.map((a) => (
                  <Link key={a.id} to={a.path} className="lift flex items-center gap-2 rounded-full bg-white px-4 py-2 text-lg font-bold shadow">
                    <Gamepad2 size={20} className="text-sky" /> {pick(a.title)}
                  </Link>
                ))}
              </div>
            )}
            {experiments.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2">
                <span className="w-full text-lg font-bold text-ink/60">
                  {experiments.length > 1 ? L('বিজ্ঞান ল্যাবে পরীক্ষাগুলো দেখি:', 'Try these in the Science Lab:') : L('বিজ্ঞান ল্যাবে পরীক্ষাটি দেখি:', 'See it in the Science Lab:')}
                </span>
                {experiments.map((e) => (
                  <Link key={e.id} to={`/science/${e.id}`} className="lift flex items-center gap-2 rounded-full bg-white px-4 py-2 text-lg font-bold shadow">
                    {e.extra ? <Sparkles size={20} className="text-tiger" /> : <FlaskConical size={20} className="text-leaf" />} {pick(e.title)}
                  </Link>
                ))}
              </div>
            )}
            <div className="flex flex-wrap justify-center gap-3">
              <Link to={back} className="lift flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xl font-bold shadow">
                <BookOpen size={22} /> {L('বইয়ের তালিকা', 'All lessons')}
              </Link>
              {nextL && (
                <button onClick={() => navigate(`/book/${book.id}/${nextL.no}`)} className="lift flex items-center gap-2 rounded-full bg-tiger px-6 py-3 text-xl font-bold text-white shadow">
                  {L('পরের পাঠ', 'Next lesson')} <ArrowRight size={22} />
                </button>
              )}
            </div>
          </div>
        )}
      </motion.section>

      {/* Step navigation. On a step with several book pages the main button turns the page and only moves on
          after the last one; "Next part" beside it skips ahead. On a desktop the extra buttons sit in the panel
          beside the page (.reader-jumps) instead of this row. The quiz moves on by itself when finished, and
          here offers only Back and a quiet button to skip it. */}
      {current.kind === 'quiz' && (
        <div className="lesson-actions flex items-center justify-between gap-2 pb-6">
          <button
            onClick={() => go(index - 1)}
            aria-label={L('আগে', 'Back')}
            title={L('আগে', 'Back')}
            className="lift flex items-center gap-2 rounded-full bg-white px-4 py-3 text-xl font-bold shadow sm:px-5"
          >
            <ArrowLeft size={22} /> <span className="hidden sm:inline">{L('আগে', 'Back')}</span>
          </button>
          <button
            onClick={() => go(index + 1)}
            title={
              nextStep?.kind === 'done' ? L('কুইজ বাদ দিয়ে শেষ করো', 'Skip the quiz and finish') : `${L('কুইজ বাদ দিয়ে পরের অংশ', 'Skip the quiz')}: ${nextStep ? stepLabel(nextStep, L, pick) : ''}`
            }
            className="lift flex items-center gap-2 rounded-full bg-white px-4 py-3 text-xl font-bold whitespace-nowrap shadow sm:px-5 [&>svg]:shrink-0"
          >
            {nextStep?.kind === 'done' ? L('শেষ', 'Finish') : L('পরের অংশ', 'Next part')} <SkipForward size={22} />
          </button>
        </div>
      )}
      {current.kind !== 'done' && current.kind !== 'quiz' && (
        <div className="lesson-actions flex items-center justify-between gap-2 pb-6">
          <button
            onClick={() => (pageAt > 0 ? setPageI(pageAt - 1) : go(index - 1))}
            disabled={index === 0 && pageAt === 0}
            aria-label={pageAt > 0 ? L('আগের পৃষ্ঠা', 'Previous page') : L('আগে', 'Back')}
            title={pageAt > 0 ? L('আগের পৃষ্ঠা', 'Previous page') : L('আগে', 'Back')}
            className="lift flex items-center gap-2 rounded-full bg-white px-4 py-3 text-xl font-bold shadow disabled:invisible sm:px-5"
          >
            <ArrowLeft size={22} /> <span className="hidden sm:inline">{L('আগে', 'Back')}</span>
          </button>
          {jumps.length > 0 && <span className="lesson-jumps flex items-center gap-2">{jumps}</span>}
          <button
            onClick={() => (morePages ? setPageI(pageAt + 1) : go(index + 1))}
            className="lift flex items-center gap-2 rounded-full bg-tiger px-5 py-3 text-xl font-bold whitespace-nowrap text-white shadow sm:px-6"
          >
            {morePages ? (
              <>
                {L('পরের পৃষ্ঠা', 'Next page')} <ArrowRight size={22} />
              </>
            ) : nextStep?.kind === 'done' ? (
              <>
                <Check size={22} /> {L('শেষ', 'Finish')}
              </>
            ) : (
              <>
                {L('পরের অংশ', 'Next part')} <ArrowRight size={22} />
              </>
            )}
          </button>
        </div>
      )}
    </Page>
  )
}

/** A lesson quiz: picks this run's questions once (due and new ones first). */
function LessonQuiz({ all, lessonId, onDone, onRestart }: { all: QuizItem[]; lessonId: string; onDone: () => void; onRestart: () => void }) {
  const kid = useKid()
  const [items] = useState(() => {
    const byId = new Map(all.map((q) => [q.id, q]))
    // Teacher word cards (ids "<lesson>:t-<card>") always get a few of the places.
    const isCard = (q: QuizItem) => q.id.includes(':t-')
    const book = all.filter((q) => !isCard(q)).map((q) => q.id)
    const cards = all.filter(isCard).map((q) => q.id)
    const nCards = Math.min(cards.length, book.length ? 3 : 8)
    const ids = [...pickSession(book, kid.cards, now(), 8 - nCards), ...pickSession(cards, kid.cards, now(), nCards)]
    return (nCards ? ids.sort(() => Math.random() - 0.5) : ids).map((id) => byId.get(id)!)
  })
  return <QuizSession items={items} lessonId={lessonId} onDone={onDone} onRestart={onRestart} />
}

/** Whole-book page reader used when jumping to a printed page in a locked lesson. */
export function BookPageReader() {
  const { bookId = '', pageNo = '' } = useParams()
  const book = bookById(bookId)
  const { L, N, pick } = useT()
  const { settings } = useProgress()
  const kid = useKid()
  const teaching = useTeaching()
  const navigate = useNavigate()
  const allPages = useMemo(() => (book ? Array.from({ length: book.lastPage }, (_, i) => i + 1) : []), [book])

  if (!book) return <Navigate to="/" replace />

  const parsed = parsePageNumber(pageNo) ?? 1
  const currentPage = Math.max(1, Math.min(book.lastPage, parsed))
  const lessons = lessonsOf(book)
  const targetLesson = lessons.find((l) => l.pages.includes(currentPage))
  const canOpenLesson = !!targetLesson && (isUnlocked(targetLesson, kid, settings) || !!teaching)
  const back = `/book/${book.id}`

  const openPage = (rawPage: number) => {
    stopSpeaking()
    const clamped = Math.max(1, Math.min(book.lastPage, rawPage))
    const target = lessons.find((l) => l.pages.includes(clamped))
    if (target && (isUnlocked(target, kid, settings) || teaching)) {
      navigate(`/book/${book.id}/${target.no}?page=${clamped}`)
      return
    }
    navigate(`/book/${book.id}/page/${clamped}`, { replace: true })
  }

  return (
    <Page title={`${pick(book.title)} · ${L('পৃ.', 'p.')} ${N(currentPage)}`} backTo={back} className={`lesson-reader pb-10 ${teaching ? 'is-teaching' : ''}`}>
      <motion.section key={book.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="py-3">
        <div className="lesson-progress sticky top-16 z-10 -mx-3 bg-cream/85 px-3 pt-1 pb-2 backdrop-blur sm:-mx-6 sm:px-6">
          <div className="flex items-center gap-2">
            <Link
              to={back}
              onClick={stopSpeaking}
              className="lesson-contents-pill lift flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-ink/80 shadow-sm sm:px-3 sm:text-sm"
            >
              <List size={14} className="shrink-0" />
              <span>{L('সূচিপত্র', 'Contents')}</span>
            </Link>
            <span className="truncate text-sm font-bold text-ink/65 lg:hidden">{targetLesson ? lessonTitle(targetLesson, L, N, pick) : pick(book.title)}</span>
          </div>
          <p className="mt-1 text-center text-base font-bold text-ink/70">{targetLesson ? lessonTitle(targetLesson, L, N, pick) : L('বইয়ের পাতা', 'Book page')}</p>
        </div>

        <div className="reader-pages flex flex-col gap-3">
          <BookPageView book={book} pages={allPages} index={currentPage - 1} onIndex={(idx) => openPage(idx + 1)} onJumpPage={openPage} />
        </div>

        <div className="reader-jumps">
          {canOpenLesson ? (
            <Link
              to={`/book/${book.id}/${targetLesson.no}?page=${currentPage}`}
              className="lift flex items-center justify-center gap-2 rounded-full bg-grape font-bold text-white shadow [&>svg]:shrink-0"
            >
              <BookOpen size={20} /> <span className="jump-label">{L('পাঠ ও কুইজে যান', 'Open lesson & quiz')}</span>
            </Link>
          ) : (
            <p className="flex items-start gap-2 rounded-2xl bg-cream px-3 py-2 text-sm text-ink/70">
              <Lock size={15} className="mt-0.5 shrink-0 text-grape" />
              <span>{L('এই পাঠের কুইজ ও খেলা খুলতে আগের পাঠটি শেষ করুন।', 'Finish the earlier lesson to unlock this chapter’s activities & quiz.')}</span>
            </p>
          )}
          <Link to={back} onClick={stopSpeaking} className="jump-contents lift flex items-center justify-center gap-2 rounded-full font-bold shadow [&>svg]:shrink-0">
            <List size={20} /> <span className="jump-label">{L('সূচিপত্র', 'Contents')}</span>
          </Link>
        </div>
      </motion.section>

      <div className="lesson-actions flex items-center justify-between gap-2 pb-6">
        <button
          onClick={() => openPage(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label={L('আগের পৃষ্ঠা', 'Previous page')}
          className="lift flex items-center gap-2 rounded-full bg-white px-4 py-3 text-xl font-bold shadow disabled:invisible sm:px-5"
        >
          <ArrowLeft size={22} /> <span className="hidden sm:inline">{L('আগের পৃষ্ঠা', 'Prev page')}</span>
        </button>
        <button
          onClick={() => openPage(currentPage + 1)}
          disabled={currentPage >= book.lastPage}
          className="lift flex items-center gap-2 rounded-full bg-tiger px-5 py-3 text-xl font-bold whitespace-nowrap text-white shadow disabled:invisible sm:px-6"
        >
          {L('পরের পৃষ্ঠা', 'Next page')} <ArrowRight size={22} />
        </button>
      </div>
    </Page>
  )
}
