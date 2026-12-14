import { Ear } from 'lucide-react'
import { useCallback } from 'react'
import { letterDisplay } from '../../components/letterSpeech'
import { pickOne, Quiz, shuffle } from '../../components/Quiz'
import type { LetterItem } from '../../content/bangla-alphabet'
import { useT } from '../../i18n/useT'
import { speak } from '../../lib/speech'
import type { Lang } from '../../lib/types'

/**
 * `groups` keeps choices fair: Bangla vowels are asked against vowels and consonants
 * against consonants. English is a single group.
 */
type Props = { groups: LetterItem[][]; lang: Lang; activityId: string }

function options(answer: LetterItem, group: LetterItem[], excludeInWord: boolean) {
  const pool = group.filter(
    (it) =>
      it.letter !== answer.letter &&
      // A wrong choice must not also appear in the picture's word (e.g. ল in কলা).
      !(excludeInWord && answer.word.toUpperCase().includes(it.letter.toUpperCase())),
  )
  return shuffle([answer, ...shuffle(pool).slice(0, 3)]).map((it) => ({
    key: it.letter,
    content: letterDisplay(it),
    correct: it.letter === answer.letter,
    label: it.letter,
  }))
}

/** Hear a letter's name, tap the matching letter. */
export function HearAndFind({ groups, lang, activityId }: Props) {
  const { t } = useT()
  const makeRound = useCallback(() => {
    const group = pickOne(groups)
    const answer = pickOne(group)
    return {
      prompt: <Ear size={80} strokeWidth={2} className="text-sky" />,
      speakPrompt: () => void speak(answer.say ?? answer.letter, lang, { clipId: `name-${answer.letter}` }),
      options: options(answer, group, false),
    }
  }, [groups, lang])
  return <Quiz activityId={activityId} hint={t('findHint')} makeRound={makeRound} optionClass="text-7xl" />
}

/** See a picture and its word, tap its letter. */
export function PictureToLetter({ groups, lang, activityId }: Props) {
  const { t } = useT()
  const makeRound = useCallback(() => {
    const group = pickOne(groups)
    const answer = pickOne(group)
    return {
      prompt: (
        <div className="flex flex-col items-center">
          <span className="emoji text-8xl">{answer.pic}</span>
          <span className="text-4xl font-extrabold">{answer.word}</span>
        </div>
      ),
      speakPrompt: () => void speak(answer.word, lang, { clipId: `word-${answer.word}` }),
      options: options(answer, group, true),
    }
  }, [groups, lang])
  return (
    <Quiz
      activityId={activityId}
      hint={lang === 'bn' ? t('pictureHintBn') : t('pictureHint')}
      makeRound={makeRound}
      optionClass="text-7xl"
    />
  )
}
