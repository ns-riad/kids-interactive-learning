import type { QuizDoc } from '../engine/types'
import { MathText } from './MathText'

/** The questions of a quiz, prompts only (the answers stay inside until it is copied or hosted). */
export function QuizPeek({ quiz }: { quiz: QuizDoc }) {
  return (
    <ol className="flex max-h-72 list-decimal flex-col gap-1 overflow-y-auto rounded-2xl bg-cream/60 py-2 pr-3 pl-8" data-quiz-peek>
      {quiz.questions.map((q) => (
        <li key={q.id} className="break-words">
          <MathText text={q.prompt} />
        </li>
      ))}
    </ol>
  )
}
