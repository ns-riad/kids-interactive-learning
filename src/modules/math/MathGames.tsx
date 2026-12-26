import { Search } from 'lucide-react'
import { useCallback, type ReactNode } from 'react'
import { pickOne, Quiz, randInt, shuffle } from '../../components/Quiz'
import { countables } from '../../content/numbers'
import { useT } from '../../i18n/useT'
import { sayPhrase, speak } from '../../lib/speech'
import { shapeNames, type ShapeId } from '../../content/phrases'
import type { Bi, Lang } from '../../lib/types'
import { fmt, numberChoices, numWord } from './num'

const numOptions = (answer: number, lang: Lang, spread = 3) => numberChoices(answer, spread).map((n) => ({ key: String(n), content: fmt(n, lang), correct: n === answer, label: String(n) }))

const Objects = ({ emoji, n, crossed = 0 }: { emoji: string; n: number; crossed?: number }) => (
  <div className="flex max-w-md flex-wrap justify-center gap-1">
    {Array.from({ length: n }, (_, i) => (
      <span key={i} className={`emoji relative text-5xl ${i >= n - crossed ? 'opacity-30' : ''}`}>
        {emoji}
        {i >= n - crossed && <span className="absolute inset-0 flex items-center justify-center text-5xl text-berry">✕</span>}
      </span>
    ))}
  </div>
)

// ---------------- Counting ----------------
export function CountGame() {
  const { t, lang } = useT()
  const makeRound = useCallback(() => {
    const n = randInt(1, 10)
    const emoji = pickOne(countables)
    return {
      prompt: <Objects emoji={emoji} n={n} />,
      speakPrompt: () => void sayPhrase('count', lang),
      options: numOptions(n, lang, 2),
    }
  }, [lang])
  return <Quiz activityId="math-count" hint={t('howMany')} makeRound={makeRound} optionClass="text-6xl" />
}

// ---------------- Shapes ----------------
type Shape = { id: ShapeId; name: Bi; svg: (fill: string) => ReactNode }
const shapes: Shape[] = [
  { id: 'circle', name: shapeNames.circle, svg: (f) => <circle cx="50" cy="50" r="40" fill={f} /> },
  { id: 'square', name: shapeNames.square, svg: (f) => <rect x="12" y="12" width="76" height="76" rx="4" fill={f} /> },
  { id: 'triangle', name: shapeNames.triangle, svg: (f) => <polygon points="50,8 92,88 8,88" fill={f} /> },
  { id: 'rectangle', name: shapeNames.rectangle, svg: (f) => <rect x="4" y="25" width="92" height="50" rx="4" fill={f} /> },
  { id: 'star', name: shapeNames.star, svg: (f) => <polygon points="50,5 61,38 96,38 68,59 78,93 50,72 22,93 32,59 4,38 39,38" fill={f} /> },
  { id: 'heart', name: shapeNames.heart, svg: (f) => <path d="M50 88 C10 60 5 35 20 20 C33 8 47 15 50 28 C53 15 67 8 80 20 C95 35 90 60 50 88 Z" fill={f} /> },
  { id: 'oval', name: shapeNames.oval, svg: (f) => <ellipse cx="50" cy="50" rx="45" ry="28" fill={f} /> },
  { id: 'diamond', name: shapeNames.diamond, svg: (f) => <polygon points="50,5 90,50 50,95 10,50" fill={f} /> },
]
const shapeColors = ['#ff8a3d', '#4aa8ff', '#3bb273', '#e0526b', '#8e6cf0', '#ffcf4a']

export function ShapesGame() {
  const { t, lang } = useT()
  const makeRound = useCallback(() => {
    const answer = pickOne(shapes)
    const choices = shuffle([answer, ...shuffle(shapes.filter((s) => s !== answer)).slice(0, 3)])
    const name = answer.name[lang]
    return {
      prompt: <span className="text-5xl font-extrabold text-tiger">{name}</span>,
      speakPrompt: () => void sayPhrase(`shape-${answer.id}`, lang),
      options: choices.map((s) => ({
        key: s.id,
        label: s.name.en,
        content: (
          <svg viewBox="0 0 100 100" className="h-24 w-24">
            {s.svg(pickOne(shapeColors))}
          </svg>
        ),
        correct: s === answer,
      })),
    }
  }, [lang])
  return <Quiz activityId="math-shapes" hint={t('findShape')} makeRound={makeRound} />
}

// ---------------- Patterns ----------------
const patternSets = [
  ['🔴', '🔵', '🟡', '🟢'],
  ['🍎', '🍌', '🍇', '🥭'],
  ['🐱', '🐶', '🐰', '🐸'],
  ['⭐', '🌙', '☀️', '☁️'],
  ['🔺', '🟦', '🟣', '🔶'],
]
const patternRules = [
  [0, 1],
  [0, 0, 1],
  [0, 1, 1],
  [0, 1, 2],
  [0, 1, 2, 1],
]

export function PatternsGame() {
  const { t, lang } = useT()
  const makeRound = useCallback(() => {
    const setNo = randInt(0, patternSets.length - 1)
    const ruleNo = randInt(0, patternRules.length - 1)
    const set = shuffle(patternSets[setNo])
    const rule = patternRules[ruleNo]
    const shown = rule.length * 2 + randInt(0, rule.length - 1)
    const seq = Array.from({ length: shown }, (_, i) => set[rule[i % rule.length]])
    const answer = set[rule[shown % rule.length]]
    return {
      prompt: (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {seq.map((e, i) => (
            <span key={i} className="emoji text-5xl">
              {e}
            </span>
          ))}
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl border-4 border-dashed border-tiger text-4xl font-extrabold text-tiger">?</span>
        </div>
      ),
      id: `${setNo}-${ruleNo}`,
      speakPrompt: () => void sayPhrase('patternNext', lang),
      options: shuffle(set).map((e) => ({ key: e, content: <span className="emoji">{e}</span>, correct: e === answer })),
    }
  }, [lang])
  return <Quiz activityId="math-patterns" hint={t('whatNext')} makeRound={makeRound} />
}

// ---------------- Add & take away ----------------
export function AddGame() {
  const { lang } = useT()
  const makeRound = useCallback(() => {
    const emoji = pickOne(countables)
    const add = Math.random() < 0.6
    let a: number, b: number, answer: number
    if (add) {
      a = randInt(1, 5)
      b = randInt(1, 5)
      answer = a + b
    } else {
      a = randInt(3, 9)
      b = randInt(1, a - 1)
      answer = a - b
    }
    const op = add ? '+' : '−'
    const sentence =
      lang === 'bn' ? `${numWord(a, 'bn')} ${add ? 'যোগ' : 'বিয়োগ'} ${numWord(b, 'bn')} সমান কত?` : `${numWord(a, 'en')} ${add ? 'plus' : 'take away'} ${numWord(b, 'en')} makes how many?`
    return {
      prompt: (
        <div className="flex flex-col items-center gap-2">
          {add ? (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Objects emoji={emoji} n={a} />
              <span className="text-5xl font-extrabold">+</span>
              <Objects emoji={emoji} n={b} />
            </div>
          ) : (
            <Objects emoji={emoji} n={a} crossed={b} />
          )}
          <span className="text-5xl font-extrabold">
            {fmt(a, lang)} {op} {fmt(b, lang)} = ?
          </span>
        </div>
      ),
      id: `${a}${op}${b}`,
      speakPrompt: () => void speak(sentence, lang),
      options: numOptions(answer, lang, 2),
    }
  }, [lang])
  return <Quiz activityId="math-add" hint={lang === 'bn' ? 'গুনে উত্তর দাও' : 'Count and answer'} makeRound={makeRound} />
}

// ---------------- Odd one out ----------------
const groups: { name: Bi; items: string[] }[] = [
  { name: { bn: 'ফল', en: 'fruits' }, items: ['🍎', '🍌', '🍇', '🥭', '🍉', '🍍', '🍊'] },
  { name: { bn: 'প্রাণী', en: 'animals' }, items: ['🐯', '🐘', '🐒', '🐄', '🐐', '🦁', '🐻'] },
  { name: { bn: 'যানবাহন', en: 'vehicles' }, items: ['🚗', '🚌', '🚲', '🚂', '✈️', '⛵', '🛺'] },
  { name: { bn: 'পানির প্রাণী', en: 'water animals' }, items: ['🐟', '🐬', '🐙', '🦀', '🐳', '🐢'] },
  { name: { bn: 'সবজি', en: 'vegetables' }, items: ['🥕', '🍆', '🥦', '🌽', '🥔', '🥒'] },
  { name: { bn: 'পোশাক', en: 'clothes' }, items: ['👕', '👖', '👗', '🧦', '🧢', '🧣'] },
]

export function OddOneOutGame() {
  const { t, lang } = useT()
  const makeRound = useCallback(() => {
    const [main, other] = shuffle(groups)
    const same = shuffle(main.items).slice(0, 3)
    const odd = pickOne(other.items)
    return {
      id: `${main.name.en}-${odd}`,
      prompt: <Search size={72} strokeWidth={2} className="text-grape" />,
      speakPrompt: () => void sayPhrase('oddOne', lang),
      options: shuffle([...same, odd]).map((e) => ({
        key: e,
        content: <span className="emoji">{e}</span>,
        correct: e === odd,
      })),
    }
  }, [lang, t])
  return <Quiz activityId="math-odd" hint={t('oddOne')} makeRound={makeRound} />
}

// ---------------- Brain puzzles (7–10, early olympiad thinking) ----------------
export function PuzzleGame() {
  const { lang } = useT()
  const makeRound = useCallback(() => {
    const kind = randInt(0, 2)
    const f = (n: number) => fmt(n, lang)

    if (kind === 0) {
      // Number sequence: +k steps or doubling.
      const doubling = Math.random() < 0.3
      const start = doubling ? randInt(1, 3) : randInt(1, 10)
      const step = randInt(2, 5)
      const seq = Array.from({ length: 5 }, (_, i) => (doubling ? start * 2 ** i : start + step * i))
      const answer = seq.pop()!
      return {
        prompt: (
          <span className="text-5xl font-extrabold">
            {seq.map(f).join(', ')}, <span className="text-tiger">?</span>
          </span>
        ),
        id: `seq-${seq.join('-')}`,
        speakPrompt: () => void sayPhrase('numberNext', lang),
        options: numberChoices(answer, doubling ? 4 : step, 0).map((n) => ({ key: String(n), content: f(n), correct: n === answer })),
      }
    }

    if (kind === 1) {
      // Missing number: a + ? = c
      const a = randInt(2, 12)
      const b = randInt(2, 9)
      return {
        prompt: (
          <span className="text-5xl font-extrabold">
            {f(a)} + <span className="text-tiger">?</span> = {f(a + b)}
          </span>
        ),
        id: `miss-${a}-${b}`,
        speakPrompt: () => void sayPhrase('missingNumber', lang),
        options: numberChoices(b, 3, 1).map((n) => ({ key: String(n), content: f(n), correct: n === b })),
      }
    }

    // Balance puzzle: apple + apple + apple = 12, so apple = ?
    const emoji = pickOne(['🍎', '🐟', '⭐', '🍌'])
    const k = randInt(2, 4)
    const v = randInt(2, 6)
    return {
      prompt: (
        <div className="flex flex-col items-center gap-2 text-5xl font-extrabold">
          <span>
            {Array.from({ length: k }, () => emoji).join(' + ')} = {f(k * v)}
          </span>
          <span>
            <span className="emoji">{emoji}</span> = <span className="text-tiger">?</span>
          </span>
        </div>
      ),
      id: `bal-${emoji}-${k}-${v}`,
      speakPrompt: () => void sayPhrase('balance', lang),
      options: numberChoices(v, 2, 1).map((n) => ({ key: String(n), content: f(n), correct: n === v })),
    }
  }, [lang])
  return <Quiz activityId="math-puzzle" hint={lang === 'bn' ? 'ভেবে দেখো!' : 'Think it through!'} makeRound={makeRound} optionClass="text-5xl" />
}
