import { PartyPopper } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mascot } from '../components/Mascot'
import { Page } from '../components/Page'
import { QuizSession } from '../components/QuizSession'
import { quizItemById } from '../content/curriculum'
import { cardQuizItemById } from '../lib/customCards'
import type { QuizItem } from '../content/curriculum/types'
import { useT } from '../i18n/useT'
import { now } from '../lib/clock'
import { useKid } from '../lib/progress/ProgressContext'
import { dueIds, type Card } from '../lib/srs'

const SIZE = 12

/**
 * Daily review: questions that are due again (spaced repetition), weakest first.
 * When nothing is due, the child can still practise the questions they found hardest.
 */
function pickItems(cards: Record<string, Card>, practice: boolean): QuizItem[] {
  const ids = practice
    ? Object.entries(cards)
        .sort(([, a], [, b]) => a.box - b.box || b.lapses - a.lapses)
        .map(([id]) => id)
    : dueIds(cards, now(), 200)
  // Teacher word cards come from the cards kept on this device.
  return ids.map((id) => quizItemById(id) ?? cardQuizItemById(id)).filter((q): q is QuizItem => !!q).slice(0, SIZE)
}

export function Review() {
  const [round, setRound] = useState({ n: 0, practice: false })
  return <ReviewRound key={`${round.practice}-${round.n}`} practice={round.practice} next={(practice) => setRound((r) => ({ n: r.n + 1, practice }))} />
}

function ReviewRound({ practice, next }: { practice: boolean; next: (practice: boolean) => void }) {
  const { L } = useT()
  const kid = useKid()
  const navigate = useNavigate()

  // The list is picked once per round (a new round remounts the page body).
  const [items] = useState<QuizItem[]>(() => pickItems(kid.cards, practice))
  return (
    <Page title={L('আজকের অনুশীলন', 'Today’s review')} backTo="/">
      {items.length ? (
        <QuizSession items={items} lessonId={null} onDone={() => navigate('/')} onRestart={() => next(practice)} />
      ) : (
        <div className="mx-auto mt-8 flex max-w-md flex-col items-center gap-4 text-center">
          <Mascot size={110} say={L('আজ সব মনে আছে!', 'You remember everything today!')} mood="wow" />
          <PartyPopper size={48} className="text-tiger" />
          <p className="text-xl">
            {Object.keys(kid.cards).length
              ? L('প্রশ্নগুলো ঠিক সময়ে আবার আসবে। চাইলে এখনই কঠিনগুলো আবার খেলতে পারো।', 'Questions come back at the right time. You can practise the hard ones now if you like.')
              : L('একটি পাঠের কুইজ খেললে প্রশ্নগুলো এখানে আবার আসবে।', 'Play a lesson quiz, and its questions will come back here to practise.')}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {Object.keys(kid.cards).length > 0 && (
              <button onClick={() => next(true)} className="lift rounded-full bg-grape px-6 py-3 text-xl font-bold text-white shadow">
                {L('কঠিনগুলো খেলি', 'Practise the hard ones')}
              </button>
            )}
            <Link to="/" className="lift rounded-full bg-white px-6 py-3 text-xl font-bold shadow">
              {L('হোমে ফিরি', 'Home')}
            </Link>
          </div>
        </div>
      )}
    </Page>
  )
}
