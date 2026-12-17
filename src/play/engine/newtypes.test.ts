import { describe, expect, it } from 'vitest'
import { parseCsv, rowsToQuestions, templateCsv } from './importRows'
import { answerText, blankQuestion, correctText, evaluate, GUIDE_LEN, isValidAnswer, OPEN_LEN, OPEN_TIME, parseCloze, partMarks, pinDistance, publish, readNumber, validate } from './questions'
import { buildReport } from './score'
import { defaultSettings, type Answer, type AnswerValue, type Player, type Question } from './types'

const q = (over: Partial<Question>): Question => ({ ...blankQuestion(over.type ?? 'quiz'), prompt: 'Q', ...over })
const opts = (...t: string[]) => t.map((text) => ({ text }))
const mark = (question: Question, value: AnswerValue | undefined, partial = true, seed = 1) => {
  const { pub, key } = publish(question, false, seed)
  return evaluate(pub, key, value, partial)
}

describe('fill in the blanks', () => {
  const qq = q({ type: 'blanks', prompt: '', cloze: 'The [sun|Sun] rises in the [east] and sets in the [west].' })

  it('reads blanks with several accepted words', () => {
    expect(parseCloze('a [b|c] d [e]')).toEqual({ segments: ['a ', ' d ', ''], blanks: [['b', 'c'], ['e']] })
    expect(parseCloze('a [b').error).toBeTruthy()
    expect(parseCloze('a ] b').error).toBeTruthy()
    expect(parseCloze('a [b [c]]').error).toBeTruthy()
  })

  it('validates the text', () => {
    expect(validate(qq)).toEqual([])
    expect(validate(q({ type: 'blanks', cloze: 'no blanks here' }))).not.toEqual([])
    expect(validate(q({ type: 'blanks', cloze: 'empty [ ] blank' }))).not.toEqual([])
    expect(validate(q({ type: 'blanks', cloze: '[a] [b] [c] [d] [e] [f] [g]' }))).not.toEqual([])
  })

  it('keeps the missing words out of the public question', () => {
    const { pub, key } = publish(qq, false, 1)
    expect(pub.segments).toEqual(['The ', ' rises in the ', ' and sets in the ', '.'])
    expect(JSON.stringify(pub)).not.toContain('east')
    expect(key.blanks).toEqual([{ a: ['sun', 'Sun'] }, { a: ['east'] }, { a: ['west'] }])
  })

  it('marks each blank, with partial credit', () => {
    expect(mark(qq, ['SUN', ' east ', 'west'])).toEqual({ correct: true, fraction: 1 })
    expect(mark(qq, ['sun', 'west', 'west']).fraction).toBeCloseTo(2 / 3)
    expect(mark(qq, ['sun', 'west', 'west'], false).fraction).toBe(0)
    expect(mark(qq, ['sun']).fraction).toBe(0)
    expect(mark(qq, 'sun').fraction).toBe(0)
  })

  it('checks answers before sending', () => {
    const { pub } = publish(qq, false, 1)
    expect(isValidAnswer(pub, ['a', '', 'c'])).toBe(true)
    expect(isValidAnswer(pub, ['', '', ''])).toBe(false)
    expect(isValidAnswer(pub, ['a', 'b'])).toBe(false)
    expect(isValidAnswer(pub, ['a', 'b', 'x'.repeat(41)])).toBe(false)
    expect(answerText(pub, ['sun', '', 'west'])).toBe('sun | _ | west')
  })
})

describe('number answer', () => {
  const qq = q({ type: 'number', number: { answer: 7, tolerance: 0.5, unit: 'days' } })

  it('accepts answers within the allowed difference and gives half credit up to twice it', () => {
    expect(validate(qq)).toEqual([])
    expect(mark(qq, 7.5)).toEqual({ correct: true, fraction: 1 })
    expect(mark(qq, 6.2)).toEqual({ correct: false, fraction: 0.5 })
    expect(mark(qq, 6.2, false).fraction).toBe(0)
    expect(mark(qq, 9).fraction).toBe(0)
    expect(mark(q({ type: 'number', number: { answer: 0.3, tolerance: 0 } }), 0.1 + 0.2).correct).toBe(true)
  })

  it('reads typed numbers in Bangla or English digits', () => {
    expect(readNumber('৭')).toBe(7)
    expect(readNumber(' 2,5 ')).toBe(2.5)
    expect(readNumber('-৩.৫')).toBe(-3.5)
    expect(readNumber('7 days')).toBeNull()
    expect(readNumber('')).toBeNull()
  })

  it('hides the answer and shows the unit', () => {
    const { pub, key } = publish(qq, false, 1)
    expect(pub.unit).toBe('days')
    expect(pub).not.toHaveProperty('number')
    expect(key.number).toEqual({ answer: 7, tolerance: 0.5 })
    expect(correctText(pub, key)).toBe('7 ± 0.5 days')
    expect(isValidAnswer(pub, NaN)).toBe(false)
    expect(validate(q({ type: 'number', number: { answer: NaN, tolerance: 0 } }))).not.toEqual([])
  })
})

describe('matching pairs', () => {
  const qq = q({ type: 'match', options: opts('Cat', 'Dog', 'Cow', 'Hen'), pairs: opts('Kitten', 'Puppy', 'Calf', 'Chick') })

  it('mixes the right side and never lines it up', () => {
    for (let seed = 1; seed < 40; seed++) {
      const { pub, key } = publish(qq, false, seed)
      expect(pub.right!.map((o) => o.text)).not.toEqual(['Kitten', 'Puppy', 'Calf', 'Chick'])
      expect(key.correct.map((r) => pub.right![r].text)).toEqual(['Kitten', 'Puppy', 'Calf', 'Chick'])
      expect(pub).not.toHaveProperty('pairs')
    }
  })

  it('marks each pair, with partial credit', () => {
    const { pub, key } = publish(qq, false, 5)
    expect(evaluate(pub, key, key.correct, true)).toEqual({ correct: true, fraction: 1 })
    const two = [key.correct[1], key.correct[0], key.correct[2], key.correct[3]]
    expect(evaluate(pub, key, two, true).fraction).toBe(0.5)
    expect(partMarks(pub, key, two)).toEqual([false, false, true, true])
    expect(isValidAnswer(pub, two)).toBe(true)
    expect(isValidAnswer(pub, [0, 0, 1, 2])).toBe(false)
    expect(answerText(pub, key.correct)).toBe('Cat = Kitten; Dog = Puppy; Cow = Calf; Hen = Chick')
  })

  it('needs both sides and different right-hand items', () => {
    expect(validate(qq)).toEqual([])
    expect(validate({ ...qq, pairs: opts('a', 'a', 'b', 'c') })).not.toEqual([])
    expect(validate({ ...qq, pairs: opts('a', '', 'b', 'c') })).not.toEqual([])
  })
})

describe('sorting into groups', () => {
  const qq = q({ type: 'classify', groups: ['Fruit', 'Vegetable'], options: opts('Mango', 'Potato', 'Banana', 'Carrot'), correct: [0, 1, 0, 1] })

  it('keeps each item with its group when shuffled', () => {
    expect(validate(qq)).toEqual([])
    const { pub, key } = publish(qq, true, 9)
    expect(pub.groups).toEqual(['Fruit', 'Vegetable'])
    pub.options.forEach((o, i) => expect(key.correct[i]).toBe(['Mango', 'Banana'].includes(o.text!) ? 0 : 1))
  })

  it('marks each item', () => {
    expect(mark(qq, [0, 1, 0, 1]).correct).toBe(true)
    expect(mark(qq, [0, 0, 0, 0]).fraction).toBe(0.5)
    expect(mark(qq, [0, 0, 0, 0], false).fraction).toBe(0)
    const { pub } = publish(qq, false, 1)
    expect(isValidAnswer(pub, [0, 1, 2, 0])).toBe(false)
    expect(answerText(pub, [0, 1, 0, 1])).toBe('Mango: Fruit; Potato: Vegetable; Banana: Fruit; Carrot: Vegetable')
  })

  it('needs 2 to 4 named groups and a group for every item', () => {
    expect(validate({ ...qq, groups: ['Fruit'] })).not.toEqual([])
    expect(validate({ ...qq, groups: ['Fruit', ''] })).not.toEqual([])
    expect(validate({ ...qq, correct: [0, 1, 0] })).not.toEqual([])
    expect(validate({ ...qq, correct: [0, 1, 0, 2] })).not.toEqual([])
  })
})

describe('pin on a picture', () => {
  const qq = q({ type: 'pin', show: { pic: { emoji: '🐘' } }, target: { x: 30, y: 60, r: 10 } })

  it('hides the spot and keeps the picture', () => {
    expect(validate(qq)).toEqual([])
    const { pub, key } = publish(qq, false, 1)
    expect(pub).not.toHaveProperty('target')
    expect(pub.show?.pic).toEqual({ emoji: '🐘' })
    expect(key.target).toEqual({ x: 30, y: 60, r: 10 })
  })

  it('measures distance on the 4 by 3 board', () => {
    expect(pinDistance(30, 60, { x: 30, y: 60, r: 1 })).toBe(0)
    expect(pinDistance(30, 80, { x: 30, y: 60, r: 1 })).toBe(15)
  })

  it('accepts pins inside the circle and gives fading credit just outside', () => {
    expect(mark(qq, [35, 65])).toEqual({ correct: true, fraction: 1 })
    expect(mark(qq, [45, 60])).toEqual({ correct: false, fraction: 0.25 })
    expect(mark(qq, [45, 60], false).fraction).toBe(0)
    expect(mark(qq, [80, 10]).fraction).toBe(0)
    const { pub } = publish(qq, false, 1)
    expect(isValidAnswer(pub, [101, 3])).toBe(false)
    expect(isValidAnswer(pub, [1, 2, 3])).toBe(false)
  })

  it('needs a picture and a spot', () => {
    expect(validate(q({ type: 'pin' }))).not.toEqual([])
    expect(validate({ ...qq, target: { x: 30, y: 60, r: 80 } })).not.toEqual([])
    expect(validate({ ...qq, show: undefined, image: 'data:image/jpeg;base64,xx' })).toEqual([])
    expect(validate({ ...qq, show: undefined, image: 'x'.repeat(300_000) })).not.toEqual([])
  })
})

describe('listen and answer', () => {
  const qq = q({ type: 'audio', say: { text: 'আম', lang: 'bn' }, options: opts('আম', 'জাম', 'কলা'), correct: [0] })

  it('marks like a quiz and needs something to read aloud', () => {
    expect(validate(qq)).toEqual([])
    expect(validate({ ...qq, say: { text: ' ', lang: 'bn' } })).not.toEqual([])
    expect(mark(qq, 0).correct).toBe(true)
    expect(mark(qq, 1).correct).toBe(false)
    const { pub, key } = publish(qq, true, 3)
    expect(pub.options[key.correct[0]].text).toBe('আম')
  })
})

describe('report for the new types', () => {
  const questions = [
    q({ type: 'blanks', cloze: 'a [b] c [d]' }),
    q({ type: 'match', options: opts('1', '2'), pairs: opts('one', 'two') }),
    q({ type: 'pin', show: { pic: { emoji: '🐘' } }, target: { x: 50, y: 50, r: 10 } }),
    q({ type: 'number', number: { answer: 10, tolerance: 0 } }),
    q({ type: 'audio', say: { text: 'x', lang: 'en' }, options: opts('x', 'y'), correct: [0] }),
  ]
  const parts = questions.map((x) => publish(x, false, 2))
  const player = (uid: string): Player => ({ uid, nickname: uid, studentId: '', custom: '', joinedAt: 0, approved: true, removed: false })
  const ans = (uid: string, qi: number, value: AnswerValue): Answer => ({ uid, q: qi, value, at: 1000, anchor: 1000, usedMs: 0 })
  const k = parts[1].key.correct
  const r = buildReport({
    questions: parts.map((p) => p.pub),
    keys: parts.map((p) => p.key),
    settings: { scoring: 'accuracy', negative: 0, partial: true, streak: false, passPercent: 0 },
    players: [player('a'), player('b')],
    answers: [
      ans('a', 0, ['b', 'd']),
      ans('b', 0, ['b', 'x']),
      ans('a', 1, k),
      ans('b', 1, [k[1], k[0]]),
      ans('a', 2, [50, 50]),
      ans('b', 2, [50, 80]),
      ans('a', 3, 10),
      ans('b', 3, 14),
      ans('a', 4, 0),
      ans('b', 4, 1),
    ],
    played: 5,
  })

  it('scores partial answers and works out per-part results', () => {
    expect(r.players.find((p) => p.uid === 'a')!.score).toBe(5000)
    expect(r.players.find((p) => p.uid === 'b')!.score).toBe(500)
    expect(r.questions[0].parts).toEqual([100, 50])
    expect(r.questions[1].parts).toEqual([50, 50])
    expect(r.questions[2].avgOff).toBeCloseTo(11.25)
    expect(r.questions[3].avgOff).toBe(2)
    expect(r.questions[4].counts).toEqual([1, 1])
    expect(r.questions[4].correctIdx).toEqual([0])
    expect(r.questions[0].correctText).toBe('b | d')
  })
})

describe('spreadsheet import of the new types', () => {
  it('reads every new kind from the template', () => {
    const { questions, problems } = rowsToQuestions(parseCsv(templateCsv()), 20)
    expect(problems).toEqual([])
    const by = Object.fromEntries(questions.map((x) => [x.type, x]))
    expect(Object.keys(by)).toEqual(expect.arrayContaining(['blanks', 'number', 'match', 'classify', 'pin', 'audio']))
    expect(parseCloze(by.blanks.cloze!).blanks).toEqual([['পূর্ব'], ['পশ্চিম']])
    expect(by.number.number).toEqual({ answer: 7, tolerance: 0, unit: 'days' })
    expect(by.match.pairs!.map((o) => o.text)).toEqual(['Kitten', 'Puppy', 'Calf'])
    expect(by.classify.groups).toEqual(['ফল', 'সবজি'])
    expect(by.classify.correct).toEqual([0, 1, 0, 1])
    expect(by.pin.target).toEqual({ x: 30, y: 60, r: 12 })
    expect(by.pin.show?.pic).toEqual({ emoji: '🐘' })
    expect(by.audio.say).toEqual({ text: 'আম', lang: 'bn' })
    expect(by.audio.correct).toEqual([0])
  })

  it('takes a sentence with brackets from the question cell, and group numbers', () => {
    const { questions, problems } = rowsToQuestions(
      [
        ['Type', 'Question', 'Option 1', 'Option 2', 'Groups'],
        ['fill', 'I like [mango]', '', '', ''],
        ['sort', 'Sort', 'a = 1', 'b = 2', 'x;y'],
      ],
      20,
    )
    expect(problems).toEqual([])
    expect(questions[0].cloze).toBe('I like [mango]')
    expect(questions[1].correct).toEqual([0, 1])
  })
})

describe('long answers marked by the teacher', () => {
  const qq = q({ type: 'open', prompt: 'Why do we need trees?', guide: 'Shade, fruit, clean air' })
  const player = (uid: string): Player => ({ uid, nickname: uid, studentId: '', custom: '', joinedAt: 0, approved: true, removed: false })
  const ans = (uid: string, value: AnswerValue): Answer => ({ uid, q: 0, value, at: 9000, anchor: 1000, usedMs: 0 })

  it('gives the question at least two minutes and keeps the guide out of the public question', () => {
    expect(blankQuestion('open', 20).time).toBe(OPEN_TIME)
    expect(blankQuestion('open', null).time).toBeNull()
    const { pub, key } = publish(qq, false, 1)
    expect(JSON.stringify(pub)).not.toContain('Shade')
    expect(key.guide).toBe('Shade, fruit, clean air')
    expect(correctText(pub, key)).toBe('Shade, fruit, clean air')
    expect(validate(q({ type: 'open', guide: 'x'.repeat(GUIDE_LEN + 1) }))).not.toEqual([])
  })

  it('takes written answers up to the limit', () => {
    const { pub } = publish(qq, false, 1)
    expect(isValidAnswer(pub, 'They give shade')).toBe(true)
    expect(isValidAnswer(pub, '   ')).toBe(false)
    expect(isValidAnswer(pub, 'x'.repeat(OPEN_LEN + 1))).toBe(false)
    expect(isValidAnswer(pub, 3)).toBe(false)
  })

  it('marks with the teacher’s mark only, and leaves unmarked answers pending', () => {
    const { pub, key } = publish(qq, false, 1)
    const marked = { ...key, marks: { a: 1, b: 0.5, c: 0, d: 7 } }
    expect(evaluate(pub, marked, 'x', true, 'a')).toEqual({ correct: true, fraction: 1 })
    expect(evaluate(pub, marked, 'x', true, 'b')).toEqual({ correct: false, fraction: 0.5 })
    expect(evaluate(pub, marked, 'x', true, 'c').fraction).toBe(0)
    expect(evaluate(pub, marked, 'x', true, 'd').fraction).toBe(0) // not a mark the teacher can give
    expect(evaluate(pub, marked, 'x', true, 'e').fraction).toBe(0)
  })

  it('scores marks without speed, and counts unmarked answers as neither right nor wrong', () => {
    const { pub, key } = publish(qq, false, 1)
    const r = buildReport({
      questions: [pub],
      keys: [{ ...key, marks: { a: 1, b: 0.5, c: 0 } }],
      settings: { ...defaultSettings, scoring: 'speed', negative: 50 },
      players: ['a', 'b', 'c', 'd', 'e'].map(player),
      answers: [ans('a', 'Shade and fruit'), ans('b', 'Fruit'), ans('c', 'No idea'), ans('d', 'Clean air')],
      played: 1,
    })
    const by = Object.fromEntries(r.players.map((p) => [p.uid, p]))
    expect(by.a.score).toBe(1000) // full points however slow
    expect(by.b.score).toBe(500)
    expect(by.d.score).toBe(0) // pending: no negative marking yet
    expect(by.d.pending).toBe(1)
    expect(by.d.wrong).toBe(0)
    expect(r.questions[0].pending).toBe(1)
    expect(r.questions[0].correctCount).toBe(1)
    expect(r.questions[0].unanswered).toBe(1)
    expect(r.answers.find((x) => x.uid === 'd')!.pending).toBe(true)
    expect(r.questions[0].commonWrong).toEqual([])
  })

  it('reads long-answer rows with their guide from a spreadsheet', () => {
    const { questions, problems } = rowsToQuestions(parseCsv(templateCsv()), 20)
    expect(problems).toEqual([])
    const open = questions.find((x) => x.type === 'open')!
    expect(open.guide).toBe('একটি মত আর অন্তত একটি কারণ')
    expect(open.time).toBe(120)
  })
})
