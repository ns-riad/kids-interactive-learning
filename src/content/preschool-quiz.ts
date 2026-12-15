/**
 * Pre-School quizzes: EDIT HERE. Graded quizzes for the early games, with many practice
 * questions (each quiz asks 10, chosen by spaced repetition, so they come back over days).
 *
 * The picture questions use OTHER words than the letter cards (the card says অ-তে অজগর;
 * the quiz asks about অলি), so a child shows they know the letter, not one picture.
 *
 * Question ids are "pre:<quizId>:<key>" and must never change once published.
 */
import type { Bi, Lang } from '../lib/types'
import { banglaConsonants, banglaVowels, type LetterItem } from './bangla-alphabet'
import { keyOf, pickOthers, Q, say } from './curriculum/build'
import type { QuizItem } from './curriculum/types'
import { englishLetters } from './english-alphabet'
import { numbers } from './numbers'
import { rhymes } from './rhymes'

/** A pictured word for quizzes. `inside`: the letter is in the word but does not start it. */
type QWord = { word: string; pic: string; inside?: boolean }

/** Extra Bangla words per letter, different from the letter-card words. */
export const bnQuizWords: Record<string, QWord[]> = {
  অ: [{ word: 'অলি', pic: '🐝' }],
  আ: [
    { word: 'আনারস', pic: '🍍' },
    { word: 'আপেল', pic: '🍎' },
  ],
  ই: [
    { word: 'ইলিশ', pic: '🐟' },
    { word: 'ইট', pic: '🧱' },
  ],
  ঈ: [{ word: 'ঈদ', pic: '🕌' }],
  উ: [
    { word: 'উড়োজাহাজ', pic: '✈️' },
    { word: 'উল', pic: '🧶' },
  ],
  ঊ: [{ word: 'ঊষা', pic: '🌅' }],
  ঋ: [{ word: 'ঋতু', pic: '🌦️' }],
  এ: [{ word: 'এক', pic: '☝️' }],
  ও: [{ word: 'ওজন', pic: '⚖️' }],
  ক: [
    { word: 'কুকুর', pic: '🐕' },
    { word: 'কলম', pic: '🖊️' },
  ],
  খ: [
    { word: 'খাতা', pic: '📒' },
    { word: 'খেলনা', pic: '🧸' },
  ],
  গ: [
    { word: 'গোলাপ', pic: '🌹' },
    { word: 'গাড়ি', pic: '🚗' },
  ],
  ঘ: [
    { word: 'ঘুড়ি', pic: '🪁' },
    { word: 'ঘোড়া', pic: '🐎' },
  ],
  ঙ: [{ word: 'আঙুর', pic: '🍇', inside: true }],
  চ: [
    { word: 'চেয়ার', pic: '🪑' },
    { word: 'চিংড়ি', pic: '🦐' },
  ],
  ছ: [
    { word: 'ছাগল', pic: '🐐' },
    { word: 'ছবি', pic: '🖼️' },
  ],
  জ: [
    { word: 'জবা', pic: '🌺' },
    { word: 'জুতা', pic: '👟' },
  ],
  ঝ: [
    { word: 'ঝিনুক', pic: '🐚' },
    { word: 'ঝাড়ু', pic: '🧹' },
  ],
  ট: [
    { word: 'টুপি', pic: '🧢' },
    { word: 'টাকা', pic: '💵' },
  ],
  ঠ: [{ word: 'ঠেলাগাড়ি', pic: '🛒' }],
  ড: [{ word: 'ডিম', pic: '🥚' }],
  ঢ: [{ word: 'ঢেউ', pic: '🌊' }],
  ণ: [{ word: 'মণি', pic: '💎', inside: true }],
  ত: [
    { word: 'তারা', pic: '⭐' },
    { word: 'তোতা', pic: '🦜' },
  ],
  থ: [{ word: 'থাবা', pic: '🐾' }],
  দ: [
    { word: 'দাঁত', pic: '🦷' },
    { word: 'দুধ', pic: '🥛' },
  ],
  ধ: [{ word: 'ধনুক', pic: '🏹' }],
  ন: [
    { word: 'নাক', pic: '👃' },
    { word: 'নদী', pic: '🏞️' },
  ],
  প: [
    { word: 'পাতা', pic: '🍃' },
    { word: 'পেঁচা', pic: '🦉' },
  ],
  ফ: [
    { word: 'ফড়িং', pic: '🦗' },
    { word: 'ফুটবল', pic: '⚽' },
  ],
  ব: [
    { word: 'বাঘ', pic: '🐅' },
    { word: 'বিড়াল', pic: '🐈' },
  ],
  ভ: [
    { word: 'ভাত', pic: '🍚' },
    { word: 'ভেড়া', pic: '🐑' },
  ],
  ম: [
    { word: 'মুরগি', pic: '🐔' },
    { word: 'মই', pic: '🪜' },
  ],
  য: [{ word: 'যোগ', pic: '➕' }],
  র: [
    { word: 'রুটি', pic: '🫓' },
    { word: 'রাজা', pic: '🤴' },
  ],
  ল: [
    { word: 'লবণ', pic: '🧂' },
    { word: 'লাঠি', pic: '🦯' },
  ],
  শ: [
    { word: 'শাপলা', pic: '🪷' },
    { word: 'শিয়াল', pic: '🦊' },
  ],
  স: [
    { word: 'সিংহ', pic: '🦁' },
    { word: 'সাইকেল', pic: '🚲' },
  ],
  হ: [
    { word: 'হাত', pic: '✋' },
    { word: 'হেলিকপ্টার', pic: '🚁' },
  ],
  ড়: [{ word: 'বাড়ি', pic: '🏠', inside: true }],
  য়: [{ word: 'পায়রা', pic: '🕊️', inside: true }],
  ৎ: [{ word: 'জগৎ', pic: '🌍', inside: true }],
  'ং': [{ word: 'সিংহ', pic: '🦁', inside: true }],
  'ঁ': [{ word: 'দাঁত', pic: '🦷', inside: true }],
}

/** Extra English words per letter, different from the letter-card words. */
export const enQuizWords: Record<string, QWord[]> = {
  A: [
    { word: 'Ant', pic: '🐜' },
    { word: 'Airplane', pic: '✈️' },
  ],
  B: [
    { word: 'Banana', pic: '🍌' },
    { word: 'Bear', pic: '🐻' },
  ],
  C: [
    { word: 'Car', pic: '🚗' },
    { word: 'Cake', pic: '🎂' },
  ],
  D: [
    { word: 'Duck', pic: '🦆' },
    { word: 'Drum', pic: '🥁' },
  ],
  E: [
    { word: 'Egg', pic: '🥚' },
    { word: 'Eagle', pic: '🦅' },
  ],
  F: [
    { word: 'Frog', pic: '🐸' },
    { word: 'Flower', pic: '🌸' },
  ],
  G: [
    { word: 'Goat', pic: '🐐' },
    { word: 'Guitar', pic: '🎸' },
  ],
  H: [
    { word: 'Horse', pic: '🐎' },
    { word: 'House', pic: '🏠' },
  ],
  I: [{ word: 'Island', pic: '🏝️' }],
  J: [
    { word: 'Jellyfish', pic: '🪼' },
    { word: 'Jeep', pic: '🚙' },
  ],
  K: [
    { word: 'Key', pic: '🔑' },
    { word: 'Kangaroo', pic: '🦘' },
  ],
  L: [
    { word: 'Lemon', pic: '🍋' },
    { word: 'Leaf', pic: '🍃' },
  ],
  M: [
    { word: 'Moon', pic: '🌙' },
    { word: 'Mouse', pic: '🐭' },
  ],
  N: [
    { word: 'Nose', pic: '👃' },
    { word: 'Nut', pic: '🥜' },
  ],
  O: [
    { word: 'Owl', pic: '🦉' },
    { word: 'Octopus', pic: '🐙' },
  ],
  P: [
    { word: 'Pen', pic: '🖊️' },
    { word: 'Pig', pic: '🐷' },
  ],
  R: [
    { word: 'Rainbow', pic: '🌈' },
    { word: 'Rose', pic: '🌹' },
  ],
  S: [
    { word: 'Star', pic: '⭐' },
    { word: 'Snake', pic: '🐍' },
  ],
  T: [
    { word: 'Tree', pic: '🌳' },
    { word: 'Train', pic: '🚂' },
  ],
  U: [{ word: 'Unicorn', pic: '🦄' }],
  V: [
    { word: 'Violin', pic: '🎻' },
    { word: 'Volcano', pic: '🌋' },
  ],
  W: [
    { word: 'Whale', pic: '🐳' },
    { word: 'Watermelon', pic: '🍉' },
  ],
  Y: [{ word: 'Yarn', pic: '🧶' }],
  Z: [{ word: 'Zero', pic: '0️⃣' }],
}

const shown = (l: LetterItem) => l.display ?? l.letter
/** "অ" or "◌ং" as a choice; the item itself for lookups. */
const letterChoice = (l: LetterItem) => ({ text: shown(l) })

/**
 * Letter questions for one set of letters:
 *  - hear the letter, pick it;
 *  - see a picture (a new word), pick its first letter (or the letter in it);
 *  - see a letter, pick the picture that starts with it (or has it).
 */
function letterQuiz(id: string, letters: LetterItem[], words: Record<string, QWord[]>, lang: Lang): QuizItem[] {
  const p = `pre:${id}`
  const out: QuizItem[] = []
  const bn = lang === 'bn'
  const allWords = letters.flatMap((l) => (words[l.letter] ?? []).map((w) => ({ ...w, letter: l.letter })))
  // Same Unicode form on both sides (ড় and য় can be written two ways).
  const nf = (x: string) => x.normalize('NFC')
  const has = (w: QWord, letter: string) => (w.inside ? nf(w.word).includes(nf(letter)) : nf(w.word).startsWith(nf(letter)))

  letters.forEach((l, i) => {
    const others = pickOthers(letters, [l], 3, i)
    out.push(
      Q(
        p,
        `hear-${l.letter}`,
        bn ? { bn: 'শোনো, কোন বর্ণটি?', en: 'Listen: which letter?' } : { bn: 'শোনো, কোন অক্ষরটি?', en: 'Listen: which letter?' },
        [letterChoice(l), ...others.map(letterChoice)],
        {
          say: { text: l.say ?? l.letter, lang, clip: `name-${l.letter}` },
        },
      ),
    )
    if (!bn) {
      const small = pickOthers(letters, [l], 3, i + 5)
      out.push(
        Q(
          p,
          `small-${l.letter}`,
          { bn: `বড় ${l.letter}-এর ছোট হাতের অক্ষর কোনটি?`, en: `Which is small ${l.letter.toLowerCase()}?` },
          [l.letter.toLowerCase(), ...small.map((x) => x.letter.toLowerCase())],
          {
            say: say(`Which is small ${l.letter}?`, 'en'),
            show: { text: l.letter },
          },
        ),
      )
    }

    for (const w of words[l.letter] ?? []) {
      // A word can be filed under two letters (সিংহ: স, ং), so the key names the letter too.
      const k = `${keyOf(l.letter)}-${keyOf(w.word)}`
      // Letters that are not in the word, so only one choice is right.
      const wrongLetters = pickOthers(
        letters.filter((x) => !nf(w.word).includes(nf(x.letter)) && !w.word.toUpperCase().startsWith(x.letter)),
        [l],
        3,
        i,
      )
      // The word is heard, not shown: written down, its first letter would give the answer away.
      const firstPrompt: Bi = w.inside
        ? { bn: 'ছবির জিনিসটির নামে কোন বর্ণটি আছে?', en: 'Which letter is in the name of this picture?' }
        : bn
          ? { bn: 'ছবির জিনিসটির নাম কোন বর্ণ দিয়ে শুরু?', en: 'Which letter does the name of this picture start with?' }
          : { bn: 'ছবির জিনিসটির নাম কোন অক্ষর দিয়ে শুরু?', en: 'Which letter does the name of this picture start with?' }
      const firstSay = w.inside
        ? say(`${w.word}। ${w.word} শব্দে কোন বর্ণটি আছে?`)
        : bn
          ? say(`${w.word}। ${w.word} কোন বর্ণ দিয়ে শুরু?`)
          : say(`${w.word}. Which letter does ${w.word} start with?`, 'en')
      out.push(
        Q(p, `first-${k}`, firstPrompt, [letterChoice(l), ...wrongLetters.map(letterChoice)], {
          say: firstSay,
          show: { pic: { emoji: w.pic } },
        }),
      )
      const wrongPics = pickOthers(
        allWords.filter((x) => !has(x, l.letter) && x.pic !== w.pic),
        [],
        3,
        i,
      )
      const pickPrompt: Bi = w.inside
        ? { bn: `কোন শব্দে ${shown(l)} আছে?`, en: `Which word has ${shown(l)} in it?` }
        : bn
          ? { bn: `কোনটি ${shown(l)} দিয়ে শুরু?`, en: `Which one starts with ${l.letter}?` }
          : { bn: `কোনটি ${l.letter} দিয়ে শুরু?`, en: `Which one starts with ${l.letter}?` }
      out.push(
        Q(p, `pick-${k}`, pickPrompt, [{ pic: { emoji: w.pic }, text: w.word }, ...wrongPics.map((x) => ({ pic: { emoji: x.pic }, text: x.word }))], {
          say: bn ? say(pickPrompt.bn) : say(pickPrompt.en, 'en'),
          show: { text: shown(l) },
        }),
      )
    }
  })
  return out
}

/** Bangla numbers ০ to ২০: count, hear, and name the numeral. */
function numberQuiz(): QuizItem[] {
  const p = 'pre:q-bn-numbers'
  const out: QuizItem[] = []
  const objs = ['🍎', '🐟', '🦆', '⭐', '🌸', '🥭', '🐞', '🎈', '🚗', '🍌']
  for (let n = 1; n <= 10; n++) {
    const others = pickOthers(numbers.slice(1, 11), [numbers[n]], 3, n)
    out.push(
      Q(p, `count-${n}`, { bn: 'কয়টি আছে? গুনে দেখো।', en: 'How many are there? Count them.' }, [numbers[n].bnDigit, ...others.map((x) => x.bnDigit)], {
        show: { text: objs[n - 1].repeat(n) },
      }),
    )
  }
  for (let n = 0; n <= 20; n++) {
    const near = numbers.filter((x) => Math.abs(x.value - n) <= 4 && x.value !== n)
    const others = pickOthers(near, [], 3, n)
    out.push(
      Q(p, `hear-${n}`, { bn: 'শোনো, কোন সংখ্যা?', en: 'Listen: which number?' }, [numbers[n].bnDigit, ...others.map((x) => x.bnDigit)], {
        say: { text: numbers[n].bnWord, lang: 'bn', clip: `num-${n}` },
      }),
    )
    out.push(Q(p, `word-${n}`, { bn: 'এই সংখ্যাটির নাম কী?', en: 'What is this number called?' }, [numbers[n].bnWord, ...others.map((x) => x.bnWord)], { show: { text: numbers[n].bnDigit } }))
  }
  return out
}

/** Early math: shapes, more or fewer, add and take away within 5, what comes next. */
function mathQuiz(): QuizItem[] {
  const p = 'pre:q-math'
  const out: QuizItem[] = []
  const d = (n: number) => numbers[n].bnDigit
  const shapes = [
    { key: 'circle', bn: 'বৃত্ত', pic: '🔵' },
    { key: 'triangle', bn: 'ত্রিভুজ', pic: '🔺' },
    { key: 'square', bn: 'বর্গ', pic: '🟥' },
    { key: 'star', bn: 'তারা', pic: '⭐' },
  ]
  shapes.forEach((s, i) => {
    const others = shapes.filter((x) => x !== s)
    out.push(Q(p, `shape-${s.key}`, { bn: `কোনটি ${s.bn}?`, en: `Which one is a ${s.key}?` }, [{ text: s.pic }, ...others.map((x) => ({ text: x.pic }))]))
    out.push(Q(p, `shape-name-${s.key}`, { bn: 'এই আকারটির নাম কী?', en: 'What is this shape called?' }, [s.bn, ...pickOthers(others, [], 3, i).map((x) => x.bn)], { show: { text: s.pic } }))
  })
  const objs = ['🍎', '🐟', '🎈', '🌸', '🐞']
  const pairs: [number, number][] = [
    [2, 5],
    [4, 1],
    [3, 6],
    [7, 2],
    [1, 3],
    [5, 4],
  ]
  pairs.forEach(([a, b], i) => {
    const o = objs[i % objs.length]
    const more = a > b
    out.push(Q(p, `more-${a}-${b}`, { bn: 'কোন দিকে বেশি আছে?', en: 'Which side has more?' }, [{ text: o.repeat(more ? a : b) }, { text: o.repeat(more ? b : a) }]))
    out.push(Q(p, `fewer-${a}-${b}`, { bn: 'কোন দিকে কম আছে?', en: 'Which side has fewer?' }, [{ text: o.repeat(more ? b : a) }, { text: o.repeat(more ? a : b) }]))
  })
  const sums: [number, number][] = [
    [1, 1],
    [2, 1],
    [1, 3],
    [2, 2],
    [3, 2],
    [4, 1],
    [2, 3],
    [1, 4],
  ]
  sums.forEach(([a, b], i) => {
    const o = objs[i % objs.length]
    const ans = a + b
    out.push(
      Q(p, `add-${a}-${b}`, { bn: `${d(a)}টি আর ${d(b)}টি মিলে কয়টি?`, en: `${a} and ${b} make how many?` }, [d(ans), ...pickOthers([1, 2, 3, 4, 5, 6], [ans], 3, i).map(d)], {
        show: { text: `${o.repeat(a)} + ${o.repeat(b)}` },
      }),
    )
  })
  const takes: [number, number][] = [
    [3, 1],
    [4, 2],
    [5, 1],
    [5, 3],
    [2, 1],
    [4, 3],
  ]
  takes.forEach(([a, b], i) => {
    const o = objs[(i + 2) % objs.length]
    const ans = a - b
    out.push(
      Q(p, `take-${a}-${b}`, { bn: `${d(a)}টি থেকে ${d(b)}টি চলে গেল। কয়টি থাকল?`, en: `${a} take away ${b} leaves how many?` }, [d(ans), ...pickOthers([0, 1, 2, 3, 4, 5], [ans], 3, i).map(d)], {
        show: { text: o.repeat(a) },
      }),
    )
  })
  const patterns: { key: string; seq: string[]; next: string; wrong: string[] }[] = [
    { key: 'rb', seq: ['🔴', '🔵', '🔴', '🔵', '🔴'], next: '🔵', wrong: ['🔴', '🟢'] },
    { key: 'ssm', seq: ['⭐', '⭐', '🌙', '⭐', '⭐'], next: '🌙', wrong: ['⭐', '☀️'] },
    { key: 'abc', seq: ['🍎', '🍌', '🍇', '🍎', '🍌'], next: '🍇', wrong: ['🍎', '🍌'] },
    { key: 'big', seq: ['🐟', '🐟', '🐠', '🐟', '🐟'], next: '🐠', wrong: ['🐟', '🐬'] },
    { key: 'sq', seq: ['🟥', '🟨', '🟥', '🟨', '🟥'], next: '🟨', wrong: ['🟥', '🟦'] },
  ]
  for (const pt of patterns) {
    out.push(Q(p, `next-${pt.key}`, { bn: 'এরপর কোনটি আসবে?', en: 'What comes next?' }, [pt.next, ...pt.wrong], { show: { text: `${pt.seq.join(' ')} ?` } }))
  }
  const nums: [number, number][] = [
    [3, 7],
    [9, 4],
    [6, 8],
    [2, 1],
    [10, 5],
  ]
  for (const [a, b] of nums) out.push(Q(p, `bigger-${a}-${b}`, { bn: 'কোন সংখ্যাটি বড়?', en: 'Which number is bigger?' }, [d(Math.max(a, b)), d(Math.min(a, b))]))
  return out
}

/** Rhymes: which word comes at the end of the line? */
function rhymeQuiz(): QuizItem[] {
  const p = 'pre:q-rhymes'
  const out: QuizItem[] = []
  const clean = (w: string) => w.replace(/[,.;!?।'"]+$/g, '')
  for (const r of rhymes) {
    const lines = r.lines.filter((l) => l.trim().split(/\s+/).length >= 3)
    const lastWords = [...new Set(lines.map((l) => clean(l.trim().split(/\s+/).pop()!)))]
    lines.forEach((line, i) => {
      const parts = line.trim().split(/\s+/)
      const last = clean(parts.pop()!)
      const others = pickOthers(lastWords, [last], 3, i)
      if (others.length < 2) return
      // The line is not read aloud: that would give the answer away.
      const prompt = { bn: 'লাইনের শেষ শব্দটি কী?', en: 'Which word ends the line?' }
      out.push(
        Q(p, `${r.id}-${i + 1}`, prompt, [last, ...others], {
          say: r.lang === 'bn' ? say(prompt.bn) : say(prompt.en, 'en'),
          show: { text: `${r.title}: ${parts.join(' ')} ____` },
        }),
      )
    })
  }
  return out
}

/** Every Pre-School quiz, by its activity id (see content/activities.ts). */
export const preschoolQuizzes: Record<string, QuizItem[]> = {
  'q-bn-vowels': letterQuiz('q-bn-vowels', banglaVowels, bnQuizWords, 'bn'),
  'q-bn-consonants': letterQuiz('q-bn-consonants', banglaConsonants, bnQuizWords, 'bn'),
  'q-bn-numbers': numberQuiz(),
  'q-en-letters': letterQuiz('q-en-letters', englishLetters, enQuizWords, 'en'),
  'q-math': mathQuiz(),
  'q-rhymes': rhymeQuiz(),
}
