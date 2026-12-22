import { CircleHelp } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { GradeBadge } from '../components/GradeBadge'
import { Page } from '../components/Page'
import { QuizHistory } from '../components/QuizHistory'
import { QuizSession } from '../components/QuizSession'
import { VoiceNotice } from '../components/VoiceNotice'
import { activities } from '../content/activities'
import { preschoolQuizzes } from '../content/preschool-quiz'
import { useT } from '../i18n/useT'
import { now } from '../lib/clock'
import { useKid } from '../lib/progress/ProgressContext'
import { gradeFor, pickSession } from '../lib/srs'
import { preTeachId } from '../lib/teaching'

/** Questions in one Pre-School quiz run (the bank is much bigger, so each run is different). */
const PRESCHOOL_QUIZ_SIZE = 10

/**
 * A graded Pre-School quiz, like a lesson quiz: wrong answers come back in the same quiz and
 * on later days, and the result goes to the gradebook under "pre:<activity id>".
 */
export function PreschoolQuiz() {
  const { id = '' } = useParams()
  const { L, N, pick, lang } = useT()
  const navigate = useNavigate()
  const kid = useKid()
  const [run, setRun] = useState(0)
  const activity = activities.find((a) => a.id === id && a.quiz)
  const bank = preschoolQuizzes[id]
  if (!activity || !bank) return <Navigate to="/preschool" replace />
  const lessonId = preTeachId(id)
  const result = kid.lessons[lessonId]
  const back = activity.module === 'rhymes' ? '/preschool/rhymes' : `/preschool/${activity.module}`

  return (
    <Page title={pick(activity.title)} backTo={back}>
      <VoiceNotice lang={activity.module === 'english' ? 'en' : activity.module === 'rhymes' ? lang : 'bn'} />
      <p className="mt-2 flex flex-wrap items-center gap-2 text-lg text-ink/70">
        <CircleHelp size={20} className="text-grape" />
        {L(`প্রতিবার ${N(PRESCHOOL_QUIZ_SIZE)}টি প্রশ্ন, মোট ${N(bank.length)}টি থেকে।`, `${PRESCHOOL_QUIZ_SIZE} questions each time, from ${bank.length}.`)}
        {result && result.attempts > 0 && (
          <span className="flex items-center gap-1">
            {L('সেরা', 'Best')} <GradeBadge grade={gradeFor(result.best)} size={26} />
          </span>
        )}
      </p>
      <Run key={run} bank={bank} lessonId={lessonId} onDone={() => navigate(back)} onBack={() => navigate(back)} onRestart={() => setRun((r) => r + 1)} />
      {result && (
        <section className="mt-6">
          <QuizHistory kid={kid} lessonId={lessonId} />
        </section>
      )}
    </Page>
  )
}

function Run({ bank, lessonId, onDone, onBack, onRestart }: { bank: (typeof preschoolQuizzes)[string]; lessonId: string; onDone: () => void; onBack: () => void; onRestart: () => void }) {
  const kid = useKid()
  // Picked once per run: due questions first, then new ones.
  const [items] = useState(() => {
    const byId = new Map(bank.map((q) => [q.id, q]))
    return pickSession(
      bank.map((q) => q.id),
      kid.cards,
      now(),
      PRESCHOOL_QUIZ_SIZE,
    ).map((qid) => byId.get(qid)!)
  })
  return <QuizSession items={items} lessonId={lessonId} onDone={onDone} onBack={onBack} onRestart={onRestart} />
}
