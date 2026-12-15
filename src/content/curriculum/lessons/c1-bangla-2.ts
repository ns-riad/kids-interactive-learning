/**
 * Class 1 Bangla (আমার বাংলা বই), lessons 20 to 54: text copied from the book.
 * Lessons 1 to 19 are in c1-bangla.ts.
 */
import { keyOf, pickOthers } from '../build'
import { askBn, type BnWord, fillBn, hasSign, hearRead, letterCards, letterRowsQuiz, type LetterRow, picWord, readStep } from '../banglaGen'
import { B } from '../mathGen'
import { bnLetterPool, hearLetter } from '../quizBuilders'
import type { Choice, LessonContent, QuizItem } from '../types'

const P = (no: number) => `c1-bangla:${no}`
const e = (emoji: string): Choice => ({ pic: { emoji } })
const consonants = bnLetterPool.slice(bnLetterPool.indexOf('ক'), bnLetterPool.indexOf('ৎ') + 1)

/** Letters to choose from: the lesson's own letters plus their neighbours (as in c1-bangla.ts). */
function neighbours(letters: string[], group: string[]) {
  const first = group.indexOf(letters[0])
  const last = group.indexOf(letters[letters.length - 1])
  return group.slice(Math.max(0, first - 2), Math.min(group.length, last + 3))
}

/** A "বর্ণ শিখি" lesson: letter cards, tracing, and a quiz (the hear-the-letter items keep their old ids). */
function letters(no: number, rows: LetterRow[], pictureWords: BnWord[], lines: string[], group = consonants): LessonContent {
  const ls = rows.map((r) => r.letter)
  const pool = neighbours(ls, group)
  return {
    steps: [letterCards(rows), readStep({ bn: 'ছবি দেখি শব্দ বলি', en: 'Look and say' }, lines), { kind: 'trace', glyphs: ls }],
    quiz: [...ls.map((l, i) => hearLetter(P(no), l, pool, i)), ...letterRowsQuiz(P(no), rows, pictureWords, group)],
  }
}

/** A "কার শিখি" lesson: two words per sign. */
function kar(no: number, signs: { name: string; sign: string; words: BnWord[] }[], wrongWords: string[]): LessonContent {
  const p = P(no)
  const quiz: QuizItem[] = []
  const all = signs.flatMap((s) => s.words.map((w) => w[0]))
  signs.forEach((s, i) => {
    quiz.push(
      askBn(p, `sign-of-${s.name}`, { bn: `${s.name}-এর চিহ্ন কোনটি?`, en: `Which is the sign for ${s.name}?` }, `◌${s.sign}`, pickOthers(['া', 'ি', 'ী', 'ু', 'ূ', 'ৃ', 'ে', 'ৈ', 'ো', 'ৌ'], [s.sign], 3, i).map((x) => `◌${x}`)),
    )
    s.words.forEach((w, j) => {
      quiz.push(hasSign(p, `${s.name}-কার`, s.sign, w[0], pickOthers(wrongWords, [], 2, i * 2 + j)))
      if (w[1]) quiz.push(picWord(p, w, pickOthers([...all, ...wrongWords], [w[0]], 2, i + j)))
      quiz.push(hearRead(p, w[0], pickOthers([...all, ...wrongWords], [w[0]], 2, i + j + 1)))
    })
  })
  return {
    steps: [
      { kind: 'letters', title: { bn: 'দেখি ও বলি', en: 'Look and say' }, letters: signs.flatMap((s) => s.words.map(([word, emoji]) => ({ letter: `◌${s.sign}`, word, pic: emoji ? { emoji } : undefined }))) },
      { kind: 'trace', glyphs: signs.map((s) => s.sign) },
    ],
    quiz,
  }
}

/** A "পড়ি ও লিখি" lesson: words, their sentences, one sentence to copy. */
function readWrite(no: number, pairs: [word: string, phrase: string, emoji?: string][], sentence: string, others: string[]): LessonContent {
  const p = P(no)
  const words = pairs.map((x) => x[0])
  return {
    steps: [readStep({ bn: 'পড়ি', en: 'Read' }, [...pairs.map(([w, s]) => `${w}। ${s}`), sentence]), { kind: 'trace', glyphs: words }],
    quiz: [
      ...pairs.map(([w], i) => hearRead(p, w, pickOthers([...words, ...others], [w], 3, i))),
      ...pairs.filter(([, , em]) => em).map(([w, , em], i) => picWord(p, [w, em], pickOthers([...words, ...others], [w], 2, i + 2))),
      ...pairs.map(([w, s], i) => fillBn(p, keyOf(w), s.replace(w, '___'), w, pickOthers(words, [w], 2, i))),
      fillBn(p, 'sentence', sentence.replace(/\S+।$/, '___।'), sentence.match(/(\S+)।$/)![1], others.slice(0, 2)),
    ],
  }
}

/** Words for wrong choices in কার lessons (no vowel signs at all). */
const plain = ['কল', 'বক', 'ঘর', 'মগ', 'জল', 'বন', 'পথ', 'হাত']

const days = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার']
const numberWordsBn = ['', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়', 'দশ', 'এগারো', 'বারো', 'তেরো', 'চৌদ্দ', 'পনেরো', 'ষোলো', 'সতেরো', 'আঠারো', 'উনিশ', 'বিশ']

export const c1BanglaLessons2: Record<number, LessonContent> = {
  20: letters(
    20,
    [
      { letter: 'চ', word: 'চক', sentence: 'চক দিয়ে লেখা পড়ি।' },
      { letter: 'ছ', word: 'ছন', sentence: 'ছন দিয়ে ঘর গড়ি।', emoji: '🛖' },
      { letter: 'জ', word: 'জগ', sentence: 'জগ থেকে জল ঢালো।', emoji: '🫗' },
      { letter: 'ঝ', word: 'ঝড়', sentence: 'ঝড় আসে মেঘ কালো।', emoji: '🌪️' },
      { letter: 'ঞ', word: 'মিঞ', sentence: 'মিঞ মিঞ ডেকে যায় বিড়ালটা আঙিনায়।', emoji: '🐈' },
    ],
    [['চশমা', '👓'], ['ছই'], ['জল', '💧'], ['ঝরনা'], ['মিঞা', '☂️']],
    ['দাদু চশমা পরেন।', 'নৌকার ওপর ছই থাকে।', 'জল পড়ে পাতা নড়ে।', 'ঝরনা থেকে পানি পড়ে।', 'মিঞা সাহেব ছাতা মাথায় দিয়ে চলেন।'],
  ),
  21: kar(21, [{ name: 'আ', sign: 'া', words: [['কাক', '🐦‍⬛'], ['কাগজ', '📰']] }], plain),
  22: kar(
    22,
    [
      { name: 'ই', sign: 'ি', words: [['ঘি', '🫙']] },
      { name: 'ঈ', sign: 'ী', words: [['কীট', '🐛']] },
    ],
    plain,
  ),
  23: letters(
    23,
    [
      { letter: 'ট', word: 'টব', sentence: 'টব ভরা ফুল গাছে।', emoji: '🪴' },
      { letter: 'ঠ', word: 'ঠোঙা', sentence: 'ঠোঙা ভরা মুড়ি আছে।' },
      { letter: 'ড', word: 'ডাব', sentence: 'ডাব আনি ঝুড়ি ভরে।', emoji: '🥥' },
      { letter: 'ঢ', word: 'ঢাক', sentence: 'ঢাক বাজে জোরে জোরে।', emoji: '🥁' },
      { letter: 'ণ', word: 'লবণ', sentence: 'লবণ দিলে বাড়বে স্বাদ। বেশি দিলে বরবাদ।', emoji: '🧂' },
    ],
    [['টমেটো', '🍅'], ['ঠোঁট', '👄'], ['ডিম', '🥚'], ['ঢাল', '🛡️'], ['হরিণ', '🦌']],
    ['টমেটো খেতে খুব মজা।', 'টিয়া পাখির ঠোঁট লাল।', 'পাখি ডিম পাড়ে।', 'ঢাল তলোয়ার ঝনঝনিয়ে বাজে।', 'হরিণ দেখতে খুব সুন্দর।'],
  ),
  24: letters(
    24,
    [
      { letter: 'ত', word: 'তবলা', sentence: 'তবলা আনো একটু বাজাই।' },
      { letter: 'থ', word: 'থলে', sentence: 'থলে নিয়ে বাজারে যাই।', emoji: '👜' },
      { letter: 'দ', word: 'দই', sentence: 'দই খাই মজা করে।' },
      { letter: 'ধ', word: 'ধনুক', sentence: 'ধনুক দেখো একটু ধরে।', emoji: '🏹' },
      { letter: 'ন', word: 'নখ', sentence: 'নখ কেটে ছোটো রাখি হাত ধুয়ে ভালো থাকি।', emoji: '💅' },
    ],
    [['তালা', '🔒'], ['থালা', '🍽️'], ['দড়ি', '🪢'], ['ধান', '🌾'], ['নল']],
    ['তালা খুলতে চাবি লাগে।', 'আমি থালায় ভাত খাই।', 'দড়ি অনেক কাজে লাগে।', 'আমাদের অনেক রকম ধান আছে।', 'আমি নল দিয়ে গাছে পানি দিই।'],
  ),
  25: {
    steps: [readStep({ bn: 'ট্রেন (শামসুর রাহমান)', en: 'The train (Shamsur Rahman)' }, ['ঝক ঝকাঝক ট্রেন চলেছে', 'রাত দুপুরে অই।', 'ট্রেন চলেছে, ট্রেন চলেছে', 'ট্রেনের বাড়ি কই?', 'একটু জিরোয়, ফের ছুটে যায়', 'মাঠ পেরুলেই বন।', 'পুলের ওপর বাজনা বাজে', 'ঝন ঝনাঝন ঝন।']), { kind: 'draw', pages: [36] }],
    quiz: [
      askBn(P(25), 'sound', { bn: 'ট্রেন কেমন শব্দ করে চলে?', en: 'What sound does the train make?' }, 'ঝক ঝকাঝক', ['টাপুর টুপুর', 'কিচিরমিচির']),
      askBn(P(25), 'after-field', { bn: 'মাঠ পেরুলেই কী?', en: 'What comes after the field?' }, 'বন', ['নদী', 'বাড়ি']),
      askBn(P(25), 'bridge', { bn: 'পুলের ওপর কী বাজে?', en: 'What plays on the bridge?' }, 'বাজনা', ['ঘণ্টা', 'বাঁশি']),
      fillBn(P(25), 'when', 'ঝক ঝকাঝক ট্রেন চলেছে রাত ___ অই।', 'দুপুরে', ['সকালে', 'বিকেলে']),
      fillBn(P(25), 'home', 'ট্রেনের ___ কই?', 'বাড়ি', ['গাড়ি', 'মাঠ']),
      askBn(P(25), 'poet', { bn: '"ট্রেন" কবিতাটি কার লেখা?', en: 'Who wrote "The train"?' }, 'শামসুর রাহমান', ['রবীন্দ্রনাথ ঠাকুর', 'জসীমউদ্দীন']),
      askBn(P(25), 'train-pic', { bn: 'কোনটি ট্রেন?', en: 'Which one is a train?' }, e('🚆'), [e('🚌'), e('⛵')]),
    ],
  },
  26: letters(
    26,
    [
      { letter: 'প', word: 'পথ', sentence: 'পথ দিয়ে চলে গাড়ি।', emoji: '🛣️' },
      { letter: 'ফ', word: 'ফল', sentence: 'ফল কিনে যাব বাড়ি।', emoji: '🍎' },
      { letter: 'ব', word: 'বক', sentence: 'বক দূরে উড়ে যায়।' },
      { letter: 'ভ', word: 'ভাত', sentence: 'ভাইবোন ভাত খায়।', emoji: '🍚' },
      { letter: 'ম', word: 'মগ', sentence: 'মগ ভরে পানি নাও। ফুল গাছে পানি দাও।' },
    ],
    [['পাখি', '🐦'], ['ফড়িং'], ['বই', '📖'], ['ভালুক', '🐻'], ['মই', '🪜']],
    ['পাখিরা কিচিরমিচির করে ডাকে।', 'ফড়িং দেখতে খুব সুন্দর।', 'আমি বই পড়ি।', 'চিড়িয়াখানায় ভালুক আছে।', 'মই বেয়ে উপরে উঠি।'],
  ),
  27: kar(
    27,
    [
      { name: 'উ', sign: 'ু', words: [['ঘুম', '😴']] },
      { name: 'ঊ', sign: 'ূ', words: [['কূপ']] },
    ],
    plain,
  ),
  28: kar(28, [{ name: 'ঋ', sign: 'ৃ', words: [['ঘৃত'], ['তৃণ', '🌿']] }], plain),
  29: kar(
    29,
    [
      { name: 'এ', sign: 'ে', words: [['মেঘ', '☁️']] },
      { name: 'ঐ', sign: 'ৈ', words: [['বৈঠা', '🛶']] },
    ],
    plain,
  ),
  30: letters(
    30,
    [
      { letter: 'য', word: 'যব', sentence: 'যব কেটে ভাইজান আঁটি বেঁধে বাড়ি যান।' },
      { letter: 'র', word: 'রস', sentence: 'রস খেতে মজা ভারি খেজুর গাছে রসের হাঁড়ি।' },
      { letter: 'ল', word: 'লতা', sentence: 'লতা ওঠে লাঠি বেয়ে অলি ছোটে মধু খেয়ে।', emoji: '🌿' },
    ],
    [['যমজ', '👬'], ['রবি', '🌅'], ['লাঠি']],
    ['ওরা যমজ ভাই।', 'পুব আকাশে রবি ওঠে।', 'দশের লাঠি একের বোঝা।'],
  ),
  31: kar(
    31,
    [
      { name: 'ও', sign: 'ো', words: [['চোখ', '👁️']] },
      { name: 'ঔ', sign: 'ৌ', words: [['নৌকা', '⛵']] },
    ],
    plain,
  ),
  32: letters(
    32,
    [
      { letter: 'শ', word: 'শসা', sentence: 'শসা কিনে বাড়ি আনে।', emoji: '🥒' },
      { letter: 'ষ', word: 'মহিষ', sentence: 'মহিষ দিয়ে গাড়ি টানে।', emoji: '🐃' },
      { letter: 'স', word: 'সকাল', sentence: 'সকাল বেলা সবাই জাগে।', emoji: '🌅' },
      { letter: 'হ', word: 'হাত', sentence: 'হাত ধোও খাওয়ার আগে।', emoji: '🙌' },
    ],
    [['শকুন'], ['চাষি', '🧑‍🌾'], ['সড়ক', '🛣️'], ['হাতুড়ি', '🔨']],
    ['শকুন অনেক বড়ো পাখি।', 'চাষি ভাই চাষ করে।', 'সড়ক মানে রাস্তা।', 'হাতুড়ি অনেক কাজে লাগে।'],
  ),
  33: letters(
    33,
    [
      { letter: 'ড়', word: 'ঝড়', sentence: 'ঝড় হলে লাগে ভয়।', emoji: '🌪️' },
      { letter: 'ঢ়', word: 'আষাঢ়', sentence: 'আষাঢ় মাসে বৃষ্টি হয়।', emoji: '🌧️' },
      { letter: 'য়', word: 'ময়না', sentence: 'ময়না পাখি গান গায়।' },
      { letter: 'ৎ', word: 'উৎসব', sentence: 'উৎসবে ঘর সাজায়।', emoji: '🎉' },
    ],
    [['ঘুড়ি', '🪁'], ['পায়রা', '🕊️'], ['শরৎ']],
    ['আমার ঘুড়ির রং লাল।', 'আষাঢ় মাসে বৃষ্টি হয়।', 'পায়রা ডাকে বাক বাকুম।', 'শরৎকালে কাশফুল ফোটে।'],
  ),
  34: letters(
    34,
    [
      { letter: 'ং', word: 'রং', sentence: 'রং দিয়ে ছবি আঁকি, ফুল ফল গাছ পাখি।', emoji: '🎨' },
      { letter: 'ঃ', word: 'দুঃখ', sentence: 'দুঃখ ভুলে সুখী হও, জেনো তুমি একা নও।', emoji: '😢' },
      { letter: 'ঁ', word: 'চাঁদ', sentence: 'চাঁদ উঠেছে ওই আকাশে, চাঁদের সাথে খোকা হাসে।', emoji: '🌙' },
    ],
    [['ফড়িং'], ['হাঁস', '🦆']],
    ['ফুলের বনে ফড়িং উড়ে বেড়ায়।', 'সুখ ও দুঃখ মিলেই জীবন।', 'হাঁস প্যাঁক প্যাঁক করে ডাকে।'],
    bnLetterPool.slice(bnLetterPool.indexOf('ড়')),
  ),
  35: {
    steps: [readStep({ bn: 'ছবি দেখি শব্দ বানাই', en: 'Look at pictures, make words' }, ['ব + ই = বই', 'ব + ক = বক', 'ব + ল = বল', 'ম + ই = মই', 'ম + গ = মগ'])],
    quiz: [
      picWord(P(35), ['বই', '📖'], ['বল', 'মই']),
      picWord(P(35), ['বল', '⚽'], ['বই', 'মগ']),
      picWord(P(35), ['মই', '🪜'], ['মগ', 'বক']),
      askBn(P(35), 'b-i', { bn: 'ব আর ই মিলে কী হয়?', en: 'ব and ই make?' }, 'বই', ['বক', 'মই']),
      askBn(P(35), 'b-k', { bn: 'ব আর ক মিলে কী হয়?', en: 'ব and ক make?' }, 'বক', ['বল', 'মগ']),
      askBn(P(35), 'm-g', { bn: 'ম আর গ মিলে কী হয়?', en: 'ম and গ make?' }, 'মগ', ['মই', 'বই']),
      askBn(P(35), 'm-i', { bn: 'ম আর ই মিলে কী হয়?', en: 'ম and ই make?' }, 'মই', ['মগ', 'বল']),
    ],
  },
  36: readWrite(36, [['কাক', 'কাক ডাকে।', '🐦‍⬛'], ['ঘি', 'ঘি কিনি।'], ['নীল', 'নীল আকাশ।']], 'আমি নদী দেখি।', ['ফুল', 'মেঘ', 'বই']),
  37: readWrite(37, [['ফুল', 'হলুদ ফুল', '🌼'], ['ময়ূর', 'ময়ূর নাচে', '🦚'], ['তৃণ', 'সবুজ তৃণ', '🌿']], 'আমি ফুল তুলি।', ['কাক', 'নৌকা', 'ঘি']),
  38: readWrite(38, [['মেঘ', 'মেঘ ডাকে।', '☁️'], ['শৈবাল', 'শৈবাল ভাসে।'], ['ভোর', 'ভোর হয়েছে।', '🌅'], ['নৌকা', 'নৌকা চলে।', '⛵']], 'নদীতে শৈবাল ভাসে।', ['ফুল', 'কাক', 'চাঁদ']),
  40: {
    steps: [readStep({ bn: 'মামার বাড়ি (জসীমউদ্দীন)', en: 'Uncle’s house (Jasimuddin)' }, ['আয় ছেলেরা, আয় মেয়েরা,', 'ফুল তুলিতে যাই,', 'ফুলের মালা গলায় দিয়ে', 'মামার বাড়ি যাই।', 'ঝড়ের দিনে মামার দেশে', 'আম কুড়াতে সুখ', 'পাকা জামের শাখায় উঠি', 'রঙিন করি মুখ।'])],
    quiz: [
      askBn(P(40), 'where', { bn: 'ফুলের মালা গলায় দিয়ে ছেলে মেয়েরা কোথায় যেতে চায়?', en: 'Where do the children want to go?' }, 'মামার বাড়ি', ['স্কুলে', 'বাজারে']),
      askBn(P(40), 'when-mango', { bn: 'কখন আম কুড়াতে সুখ?', en: 'When is it fun to pick up mangoes?' }, 'ঝড়ের দিনে', ['শীতের দিনে', 'রাতের বেলা']),
      fillBn(P(40), 'mala', 'ফুলের মালা গলায় দিয়ে ___ বাড়ি যাই।', 'মামার', ['দাদার', 'নানার']),
      fillBn(P(40), 'jam', 'পাকা ___ শাখায় উঠি রঙিন করি মুখ।', 'জামের', ['আমের', 'কলার']),
      fillBn(P(40), 'phul', 'আয় ছেলেরা, আয় মেয়েরা, ফুল ___ যাই।', 'তুলিতে', ['খাইতে', 'কিনিতে']),
      askBn(P(40), 'poet', { bn: '"মামার বাড়ি" কবিতাটি কার লেখা?', en: 'Who wrote this poem?' }, 'জসীমউদ্দীন', ['কাজী নজরুল ইসলাম', 'শামসুর রাহমান']),
      askBn(P(40), 'mango', { bn: 'কোনটি আম?', en: 'Which one is a mango?' }, e('🥭'), [e('🍎'), e('🍌')]),
    ],
  },
  41: {
    steps: [readStep({ bn: 'তুলির ঘর', en: 'Tuli’s room' }, ['তুলির ঘর। ঘরে অনেক কিছু আছে।', 'দেখি তো ঘরে কী কী আছে।', 'খাট, টেবিল, চেয়ার, ঘড়ি, বই, বল, জামা, জানালা, বাতি, তবলা।'])],
    quiz: (
      [
        ['খাট', '🛏️'],
        ['চেয়ার', '🪑'],
        ['ঘড়ি', '🕰️'],
        ['বল', '⚽'],
        ['জামা', '👕'],
        ['জানালা', '🪟'],
        ['বাতি', '💡'],
        ['বই', '📚'],
      ] as BnWord[]
    ).map((w, i, all) => picWord(P(41), w, pickOthers(all.map((x) => x[0]), [w[0]], 2, i))),
  },
  42: {
    steps: [readStep({ bn: 'ভোর হলো (কাজী নজরুল ইসলাম)', en: 'Morning has come (Kazi Nazrul Islam)' }, ['ভোর হলো', 'দোর খোলো', 'খুকুমণি ওঠো রে!', 'ঐ ডাকে', 'জুঁই-শাখে', 'ফুল-খুকি ছোটো রে!', 'খুলি হাল', 'তুলি পাল', 'ঐ তরি চলল,', 'এইবার', 'এইবার', 'খুকু চোখ খুলল!', 'আলসে', 'নয় সে', 'ওঠে রোজ সকালে,', 'রোজ তাই', 'চাঁদা ভাই', 'টিপ দেয় কপালে।'])],
    quiz: [
      fillBn(P(42), 'dor', 'ভোর হলো, ___ খোলো', 'দোর', ['চোখ', 'হাল']),
      fillBn(P(42), 'chokh', 'এইবার খুকু ___ খুলল!', 'চোখ', ['দোর', 'পাল']),
      fillBn(P(42), 'kopal', 'চাঁদা ভাই টিপ দেয় ___।', 'কপালে', ['সকালে', 'গালে']),
      askBn(P(42), 'chand', { bn: '"চাঁদ" এর সাথে কোন শব্দ মেলে?', en: 'Which word goes with "চাঁদ" in the poem?' }, 'মামা', ['হাল', 'খুলল']),
      askBn(P(42), 'khuli', { bn: '"খুলি" এর সাথে কোন শব্দ মেলে?', en: 'Which word goes with "খুলি"?' }, 'হাল', ['কপালে', 'মামা']),
      askBn(P(42), 'tip', { bn: '"টিপ" এর সাথে কোন শব্দ মেলে?', en: 'Which word goes with "টিপ"?' }, 'কপালে', ['হাল', 'খুলল']),
      askBn(P(42), 'when', { bn: 'খুকু রোজ কখন ওঠে?', en: 'When does the girl get up every day?' }, 'সকালে', ['দুপুরে', 'রাতে']),
      askBn(P(42), 'poet', { bn: '"ভোর হলো" কবিতাটি কার লেখা?', en: 'Who wrote this poem?' }, 'কাজী নজরুল ইসলাম', ['জসীমউদ্দীন', 'রবীন্দ্রনাথ ঠাকুর']),
    ],
  },
  43: {
    steps: [readStep({ bn: 'পড়ি', en: 'Read' }, ['পাখি গান গায়।', 'দূরে উড়ে যায়।', 'গান গেয়ে পাখি করে ডাকাডাকি।', 'ভোর হলো। রোদ উঠেছে। হাত-মুখ ধুয়ে নিলাম।', 'এবার কিছু খাব। মা মুড়ি খেতে দিলেন।', 'আমি এখন পড়তে বসব। পড়া শেষ হলে গোসল করব। তারপর স্কুলে যাব।'])],
    quiz: [
      fillBn(P(43), 'jay', 'উড়ে উড়ে ___।', 'যায়', ['খায়']),
      fillBn(P(43), 'mach', 'জলে ভাসে ___।', 'মাছ', ['ঘড়ি']),
      fillBn(P(43), 'megh', 'মেঘ উড়ে ___।', 'যায়', ['চায়']),
      fillBn(P(43), 'gan', 'পাখি ___ গায়।', 'গান', ['ভাত', 'বই']),
      askBn(P(43), 'ate', { bn: 'মা কী খেতে দিলেন?', en: 'What did mother give to eat?' }, 'মুড়ি', ['ভাত', 'রুটি']),
      askBn(P(43), 'after', { bn: 'পড়া শেষ হলে কী করব?', en: 'What will I do after studying?' }, 'গোসল করব', ['ঘুমাব', 'খেলব']),
      askBn(P(43), 'bird', { bn: 'কোনটি পাখি?', en: 'Which one is a bird?' }, e('🐦'), [e('🐟'), e('🌳')]),
    ],
  },
  44: {
    steps: [readStep({ bn: 'যেতে যেতে পড়ি', en: 'Read on the way' }, ['তুলি পথে যেতে যেতে পড়ে।', 'মহান বিজয় দিবস', 'বাংলাদেশ শিশু একাডেমি', 'এই শহর আমার, আপনার এবং সবার।', 'ফুল ছেঁড়া নিষেধ', 'আমরি বাংলা ভাষা', 'বইঘর: এখানে বই, কাগজ, কলম ও খাতা পাওয়া যায়', 'এখানে ময়লা ফেলুন'])],
    quiz: [
      askBn(P(44), 'flower', { bn: '"ফুল ছেঁড়া নিষেধ" মানে কী?', en: 'What does "ফুল ছেঁড়া নিষেধ" mean?' }, 'ফুল ছিঁড়ব না', ['ফুল ছিঁড়ব', 'ফুল কিনব']),
      askBn(P(44), 'bin', { bn: 'ময়লা কোথায় ফেলব?', en: 'Where do we put rubbish?' }, e('🗑️'), [e('🛣️'), e('🏞️')]),
      askBn(P(44), 'boighor', { bn: 'বইঘরে কী পাওয়া যায়?', en: 'What can we get at the bookshop?' }, 'বই, কাগজ, কলম ও খাতা', ['মাছ ও ভাত', 'জামা ও জুতা']),
      askBn(P(44), 'minar', { bn: 'ছবির এই জায়গার নাম কী?', en: 'What is this place?' }, 'শহিদ মিনার', ['স্কুল', 'বাজার']),
      askBn(P(44), 'bijoy', { bn: 'বিজয় দিবস কবে?', en: 'When is Victory Day?' }, '১৬ই ডিসেম্বর', ['২১শে ফেব্রুয়ারি', '১লা বৈশাখ']),
    ],
  },
  45: {
    steps: [readStep({ bn: 'সাত দিনের কথা', en: 'The seven days' }, ['সাত দিনে এক সপ্তাহ। সাত দিনের সাতটি নাম।', ...days, 'রাফি সাত দিনে অনেক কাজ করে।', 'গান শোনে, গান শেখে। ছবি আঁকে। সাইকেল চালায়।', 'মাঠে খেলতে যায়। ছড়ার বই পড়ে। কাগজ কেটে ফুল বানায়। ছুটির দিনে বেড়াতে যায়।'])],
    quiz: [
      askBn(P(45), 'week', { bn: 'সাত দিনে কী হয়?', en: 'Seven days make a?' }, 'এক সপ্তাহ', ['এক মাস', 'এক বছর']),
      ...[0, 2, 4, 5].map((i) => askBn(P(45), `after-${i}`, { bn: `${days[i]}-এর পরে কোন বার?`, en: `Which day comes after ${days[i]}?` }, days[(i + 1) % 7], pickOthers(days, [days[(i + 1) % 7], days[i]], 2, i))),
      askBn(P(45), 'first', { bn: 'ট্রেনের প্রথম বগিতে কোন বার?', en: 'Which day is first on the train?' }, 'রবিবার', ['সোমবার', 'শনিবার']),
      askBn(P(45), 'pto', { bn: '"সপ্তাহ" শব্দে কোন যুক্তবর্ণ?', en: 'Which joined letter is in "সপ্তাহ"?' }, 'প্ত', ['ট্র', 'ক্র']),
      askBn(P(45), 'kro', { bn: '"শুক্রবার" শব্দে কোন যুক্তবর্ণ?', en: 'Which joined letter is in "শুক্রবার"?' }, 'ক্র', ['প্ত', 'ঙ্গ']),
      askBn(P(45), 'ngo', { bn: '"মঙ্গলবার" শব্দে কোন যুক্তবর্ণ?', en: 'Which joined letter is in "মঙ্গলবার"?' }, 'ঙ্গ', ['স্প', 'ট্র']),
    ],
  },
  46: {
    steps: [readStep({ bn: 'পিঁপড়া ও পায়রার গল্প', en: 'The ant and the dove' }, ['এক নদীর ধারে একটা ছোটো পিঁপড়া বাস করত।', 'একদিন তার খুব পানির পিপাসা পেল। সে পানি খেতে নদীর ধারে গেল।', 'নদীতে অনেক ঢেউ ছিল। পিঁপড়াটি নদীর ঢেউয়ে ভেসে গেল।', 'নদীর পাড়ে একটা বড়ো গাছ ছিল। সেই গাছে একটা বড়ো পায়রা বাস করত।', 'পায়রাটি গাছ থেকে একটি পাতা ফেলে দিল। পিঁপড়াটি পাতার উপর উঠে বসল।', 'এভাবে পিঁপড়াটি বেঁচে গেল। তখন পায়রা আর পিঁপড়া ভালো বন্ধু হয়ে গেল।', 'একদিন একজন লোক তীর-ধনুক নিয়ে পায়রাটিকে মারতে গেল।', 'তখন পিঁপড়াটি লোকটার পায়ে অনেক জোরে কামড় দিল।', 'তীরটা পায়রার গায়ে লাগল না। পায়রাটি সাথে সাথে উড়ে গেল।', 'এভাবে একটা ছোটো পিঁপড়া একটা পায়রার জীবন বাঁচাল।'])],
    quiz: [
      askBn(P(46), 'small', { bn: 'কে ছোটো, পিঁপড়া না পায়রা?', en: 'Who is small, the ant or the dove?' }, 'পিঁপড়া', ['পায়রা']),
      askBn(P(46), 'why-river', { bn: 'পিঁপড়া কেন নদীর ধারে গেল?', en: 'Why did the ant go to the river?' }, 'পানি খেতে', ['খেলতে', 'ঘুমাতে']),
      askBn(P(46), 'ant-saved', { bn: 'পিঁপড়া কেমন করে বাঁচতে পারল?', en: 'How was the ant saved?' }, 'পাতার উপর উঠে', ['সাঁতার কেটে', 'উড়ে উড়ে']),
      askBn(P(46), 'dove-saved', { bn: 'পায়রা কেমন করে বাঁচতে পারল?', en: 'How was the dove saved?' }, 'পিঁপড়া লোকটার পায়ে কামড় দিল', ['পায়রা লুকিয়ে ছিল', 'লোকটা চলে গেল']),
      askBn(P(46), 'man', { bn: 'লোকটার হাতে কী ছিল?', en: 'What did the man have?' }, 'তীর-ধনুক', ['লাঠি', 'ছাতা']),
      askBn(P(46), 'friends', { bn: 'শেষে পায়রা আর পিঁপড়া কী হলো?', en: 'What did the dove and the ant become?' }, 'ভালো বন্ধু', ['শত্রু', 'ভাইবোন']),
      askBn(P(46), 'ant-pic', { bn: 'কোনটি পিঁপড়া?', en: 'Which one is an ant?' }, e('🐜'), [e('🕊️'), e('🐞')]),
    ],
  },
  47: {
    steps: [readStep({ bn: 'আজকের দিন', en: 'Today' }, ['আজ অনেক রোদ। খুব গরম লাগছে।', 'অনেক মেঘ করেছে। আজ মেঘলা দিন।', 'এখন অনেক বাতাস। ঝড় আসছে।', 'শীতকালে শীত লাগে। গরম কাপড় গায়ে দিই।', 'খুব চমৎকার দিন। চলো, বেড়াতে যাই।'])],
    quiz: [
      askBn(P(47), 'sunny', { bn: 'অনেক রোদ হলে কেমন লাগে?', en: 'How does it feel when it is very sunny?' }, 'গরম', ['শীত', 'ভয়']),
      askBn(P(47), 'winter', { bn: 'শীতে গরম কাপড় পরতে হয় কেন?', en: 'Why do we wear warm clothes in winter?' }, 'শীত লাগে বলে', ['গরম লাগে বলে', 'বৃষ্টি হয় বলে']),
      askBn(P(47), 'storm', { bn: 'অনেক বাতাস হলে কী আসে?', en: 'What comes with a lot of wind?' }, 'ঝড়', ['রোদ', 'চাঁদ']),
      askBn(P(47), 'cloudy', { bn: 'কোন ছবিটি মেঘলা দিনের?', en: 'Which picture shows a cloudy day?' }, e('☁️'), [e('☀️'), e('❄️')]),
      askBn(P(47), 'nodi', { bn: '"নদী" এর সাথে কোনটি মেলে?', en: 'What goes with "নদী"?' }, 'নৌকা', ['বিছানা', 'গান']),
      askBn(P(47), 'pakhi', { bn: '"পাখি" এর সাথে কোনটি মেলে?', en: 'What goes with "পাখি"?' }, 'গান', ['নৌকা', 'বিছানা']),
      askBn(P(47), 'sobuj', { bn: '"সবুজ" এর সাথে কোনটি মেলে?', en: 'What goes with "সবুজ"?' }, 'পাতা', ['বাতাস', 'নৌকা']),
      askBn(P(47), 'ghum', { bn: '"ঘুম" এর সাথে কোনটি মেলে?', en: 'What goes with "ঘুম"?' }, 'বিছানা', ['পাতা', 'গান']),
    ],
  },
  48: {
    steps: [readStep({ bn: 'ছুটি (রবীন্দ্রনাথ ঠাকুর)', en: 'Holiday (Rabindranath Tagore)' }, ['মেঘের কোলে রোদ হেসেছে', 'বাদল গেছে টুটি,', 'আজ আমাদের ছুটি ও ভাই,', 'আজ আমাদের ছুটি।', 'কী করি আজ ভেবে না পাই,', 'পথ হারিয়ে কোন বনে যাই,', 'কোন মাঠে যে ছুটে বেড়াই,', 'সকল ছেলে জুটি।', 'আজ আমাদের ছুটি ও ভাই,', 'আজ আমাদের ছুটি।'])],
    quiz: [
      fillBn(P(48), 'rod', 'মেঘের কোলে ___ হেসেছে', 'রোদ', ['চাঁদ', 'ফুল']),
      fillBn(P(48), 'bon', 'পথ হারিয়ে কোন ___ যাই', 'বনে', ['ঘরে', 'নদীতে']),
      fillBn(P(48), 'chuti', 'আজ আমাদের ___ ও ভাই', 'ছুটি', ['পড়া', 'স্কুল']),
      askBn(P(48), 'badol', { bn: 'কী চলে গেছে?', en: 'What has gone away?' }, 'বাদল', ['রোদ', 'মেঘ']),
      askBn(P(48), 'poet', { bn: '"ছুটি" কবিতাটি কার লেখা?', en: 'Who wrote "ছুটি"?' }, 'রবীন্দ্রনাথ ঠাকুর', ['কাজী নজরুল ইসলাম', 'জসীমউদ্দীন']),
      askBn(P(48), 'feel', { bn: 'ছুটির দিনে শিশুদের কেমন লাগছে?', en: 'How do the children feel on the holiday?' }, 'আনন্দ', ['দুঃখ', 'ভয়']),
    ],
  },
  49: {
    steps: [readStep({ bn: 'আমাদের দেশ', en: 'Our country' }, ['আমাদের দেশের নাম বাংলাদেশ। এ দেশে অনেক নদী আছে। নদীতে নৌকা চলে।', 'পাখিরা গান গায়। গাছে গাছে ফুল ফোটে।', 'এ দেশের আকাশ নীল। আকাশে সাদা মেঘ উড়ে বেড়ায়। রাতে চাঁদ ওঠে। খুব ভালো লাগে।', 'এ দেশের পাহাড় সবুজ। ফসলের মাঠ সবুজ।', 'মাঠে মাঠে ফসল ফলে। খালবিলে অনেক মাছ পাওয়া যায়।', 'ভোর বেলায় দোয়েল ডাকে। দোয়েল আমাদের জাতীয় পাখি।', 'আমাদের দেশ খুব সুন্দর।'])],
    quiz: [
      askBn(P(49), 'name', { bn: 'আমাদের দেশের নাম কী?', en: 'What is the name of our country?' }, 'বাংলাদেশ', ['ভারত', 'নেপাল']),
      askBn(P(49), 'sky', { bn: 'এ দেশের আকাশ কেমন?', en: 'What colour is the sky?' }, 'নীল', ['লাল', 'হলুদ']),
      askBn(P(49), 'bird', { bn: 'আমাদের জাতীয় পাখির নাম কী?', en: 'What is our national bird?' }, 'দোয়েল', ['ময়না', 'কাক']),
      askBn(P(49), 'khalbil', { bn: 'খালবিলে কী পাওয়া যায়?', en: 'What do we find in canals and marshes?' }, 'মাছ', ['ফল', 'বই']),
      askBn(P(49), 'hill', { bn: 'এ দেশের পাহাড় কেমন?', en: 'What colour are the hills?' }, 'সবুজ', ['সাদা', 'কালো']),
      askBn(P(49), 'nando', { bn: '"আনন্দ" শব্দে কোন যুক্তবর্ণ?', en: 'Which joined letter is in "আনন্দ"?' }, 'ন্দ', ['ঙ্গ', 'প্ত']),
      askBn(P(49), 'flag', { bn: 'কোনটি আমাদের দেশের পতাকা?', en: 'Which is our flag?' }, e('🇧🇩'), [e('🇯🇵'), e('🇮🇳')]),
    ],
  },
  50: {
    steps: [readStep({ bn: 'মাছের রাজা', en: 'King of fish' }, ['ইলিশ আমাদের জাতীয় মাছ। ইলিশ মাছের রং রুপালি।', 'ইলিশ মাছ সাগরে থাকে। ডিম দেওয়ার সময়ে নদীতে আসে।', 'ইলিশ হলো মাছের রাজা। ইলিশ ভাজা খেতে মজা।', 'আমি ইলিশ মাছ খাই। মা ইলিশ মাছ খান। বাবা ইলিশ মাছ খান। আমরা সবাই ইলিশ মাছ খাই।'])],
    quiz: [
      askBn(P(50), 'national', { bn: 'আমাদের জাতীয় মাছ কোনটি?', en: 'What is our national fish?' }, 'ইলিশ', ['রুই', 'বোয়াল']),
      askBn(P(50), 'where', { bn: 'ইলিশ কোথায় থাকে?', en: 'Where does the hilsa live?' }, 'সাগরে', ['পুকুরে', 'বিলে']),
      askBn(P(50), 'called', { bn: 'ইলিশকে কী বলা হয়?', en: 'What is the hilsa called?' }, 'মাছের রাজা', ['মাছের রানি', 'মাছের উজির']),
      askBn(P(50), 'colour', { bn: 'ইলিশ মাছের রং কেমন?', en: 'What colour is the hilsa?' }, 'রুপালি', ['লাল', 'সবুজ']),
      askBn(P(50), 'river', { bn: 'ইলিশ কখন নদীতে আসে?', en: 'When does the hilsa come to the river?' }, 'ডিম দেওয়ার সময়ে', ['শীতকালে', 'রাতে']),
      askBn(P(50), 'fish', { bn: 'কোনটি মাছ?', en: 'Which one is a fish?' }, e('🐟'), [e('🐸'), e('🦆')]),
    ],
  },
  51: {
    steps: [readStep({ bn: 'সংখ্যা শিখি', en: 'Learn numbers' }, numberWordsBn.slice(1).map((w, i) => `${B(i + 1)}  ${w}`))],
    quiz: [
      ...[3, 7, 12, 14, 18, 20].map((n, i) =>
        askBn(P(51), `word-${n}`, { bn: `${B(n)} কথায় কী?`, en: `${n} in words?` }, numberWordsBn[n], pickOthers(numberWordsBn.slice(1), [numberWordsBn[n]], 2, i), { text: B(n) }),
      ),
      ...[5, 10, 19].map((n) =>
        askBn(P(51), `digit-${n}`, { bn: `"${numberWordsBn[n]}" সংখ্যায় কত?`, en: `"${numberWordsBn[n]}" in digits?` }, B(n), [B(n + 1), B(n - 1)], { text: numberWordsBn[n] }),
      ),
      askBn(P(51), 'hali', { bn: 'কয়টিতে এক হালি?', en: 'How many make a হালি?' }, 'চারটিতে', ['দুইটিতে', 'ছয়টিতে']),
      askBn(P(51), 'seasons', { bn: 'বাংলাদেশে কয়টি ঋতু?', en: 'How many seasons does Bangladesh have?' }, 'ছয়টি', ['চারটি', 'বারোটি']),
      askBn(P(51), 'months', { bn: 'কত মাসে এক বছর?', en: 'How many months make a year?' }, 'বারো', ['দশ', 'সাত']),
      askBn(P(51), 'football', { bn: 'ফুটবল দলে কতজন খেলোয়াড়?', en: 'How many players in a football team?' }, 'এগারো', ['নয়', 'বিশ']),
      askBn(P(51), 'bir', { bn: 'বীরশ্রেষ্ঠ কতজন?', en: 'How many Birshreshtho are there?' }, 'সাতজন', ['পাঁচজন', 'দশজন']),
      askBn(P(51), 'eyes', { bn: 'আমাদের কয়টি চোখ?', en: 'How many eyes do we have?' }, 'দুইটি', ['একটি', 'তিনটি']),
      askBn(P(51), 'choddo', { bn: '"চৌদ্দ" শব্দে কোন যুক্তবর্ণ?', en: 'Which joined letter is in "চৌদ্দ"?' }, 'দ্দ', ['ন্দ', 'প্ত']),
    ],
  },
  52: {
    steps: [readStep({ bn: 'আমাদের মুক্তিযুদ্ধ', en: 'Our Liberation War' }, ['১৯৭১ সালে আমাদের দেশে একটা যুদ্ধ হয়েছিল। অনেক বড়ো যুদ্ধ। সেই যুদ্ধকে আমরা মুক্তিযুদ্ধ বলি।', 'দেশের জন্য যাঁরা যুদ্ধ করেন তাঁরা মুক্তিযোদ্ধা।', 'মুক্তিযোদ্ধারা অনেক কষ্ট করেছেন। ৯ মাস ধরে যুদ্ধ করেছেন।', 'দেশের জন্য যুদ্ধ করে যাঁরা মারা যান তাঁরা শহিদ।', '১৯৭১ সালের ১৬ই ডিসেম্বর মুক্তিযোদ্ধারা জয়ী হন। বাংলাদেশ স্বাধীন হয়।', '২৬শে মার্চ আমাদের স্বাধীনতা দিবস। ১৬ই ডিসেম্বর আমাদের বিজয় দিবস।'])],
    quiz: [
      askBn(P(52), 'year', { bn: 'মুক্তিযুদ্ধ কোন সালে হয়েছিল?', en: 'In which year was the Liberation War?' }, '১৯৭১', ['১৯৫২', '২০০০']),
      askBn(P(52), 'months', { bn: 'মুক্তিযোদ্ধারা কয় মাস ধরে যুদ্ধ করেছেন?', en: 'For how many months did they fight?' }, '৯ মাস', ['২ মাস', '১২ মাস']),
      askBn(P(52), 'independence', { bn: 'আমাদের স্বাধীনতা দিবস কোনটি?', en: 'When is our Independence Day?' }, '২৬শে মার্চ', ['১৬ই ডিসেম্বর', '২১শে ফেব্রুয়ারি']),
      askBn(P(52), 'victory', { bn: 'আমাদের বিজয় দিবস কোনটি?', en: 'When is our Victory Day?' }, '১৬ই ডিসেম্বর', ['২৬শে মার্চ', '১লা বৈশাখ']),
      askBn(P(52), 'jodha', { bn: 'দেশকে মুক্ত করতে যাঁরা যুদ্ধ করেন তাঁদের কী বলে?', en: 'What do we call those who fought to free the country?' }, 'মুক্তিযোদ্ধা', ['শিক্ষক', 'চাষি']),
      askBn(P(52), 'juddho', { bn: '"যুদ্ধ" মানে কী?', en: 'What does "যুদ্ধ" mean?' }, 'লড়াই', ['খেলা', 'ছুটি']),
    ],
  },
  53: {
    steps: [readStep({ bn: 'শব্দ নিয়ে খেলা', en: 'Playing with words' }, ['অভি ক বর্ণ দিয়ে একটি শব্দ বলল। শব্দটি হলো কলম।', 'কলমের শেষ বর্ণ ম। তুলি ম দিয়ে একটি শব্দ বলল। সেটি হলো ময়ূর।', 'ময়ূরের শেষ বর্ণ র। রাফি র দিয়ে একটি শব্দ বলল। সেটি হলো রাত।', 'মিলি বলল ত দিয়ে বানানো শব্দ। সেটি হলো তাল।', 'এখন তুমি ল দিয়ে একটি শব্দ বলো।'])],
    quiz: [
      askBn(P(53), 'kolom-end', { bn: '"কলম" এর শেষ বর্ণ কোনটি?', en: 'What is the last letter of "কলম"?' }, 'ম', ['ক', 'ল']),
      askBn(P(53), 'after-kolom', { bn: '"কলম" এর পরে কোন শব্দ বলা যায়?', en: 'Which word can come after "কলম"?' }, 'ময়ূর', ['রাত', 'তাল']),
      askBn(P(53), 'after-moyur', { bn: '"ময়ূর" এর পরে কোন শব্দ বলা যায়?', en: 'Which word can come after "ময়ূর"?' }, 'রাত', ['কলম', 'বই']),
      askBn(P(53), 'after-rat', { bn: '"রাত" এর পরে কোন শব্দ বলা যায়?', en: 'Which word can come after "রাত"?' }, 'তাল', ['ময়ূর', 'মই']),
      askBn(P(53), 'after-tal', { bn: '"তাল" এর পরে কোন শব্দ বলা যায়?', en: 'Which word can come after "তাল"?' }, 'লতা', ['বক', 'হাত']),
      askBn(P(53), 'start-k', { bn: 'কোন শব্দটি ক দিয়ে শুরু?', en: 'Which word starts with ক?' }, 'কলা', ['মাছ', 'রাত']),
    ],
  },
  54: {
    steps: [readStep({ bn: 'আমার ঠিকানা', en: 'My address' }, ['নাম', 'মায়ের নাম', 'বাবার নাম', 'গ্রামের নাম/বাসা নম্বর', 'ডাকঘর', 'থানা/উপজেলা', 'জেলা'])],
    quiz: [
      askBn(P(54), 'why', { bn: 'ঠিকানা কেন জানা দরকার?', en: 'Why should we know our address?' }, 'পথ হারালে বাড়ি ফিরতে', ['খেলতে', 'গান গাইতে']),
      askBn(P(54), 'letter', { bn: 'চিঠি কোথা থেকে আসে?', en: 'Where do letters come from?' }, 'ডাকঘর', ['বাজার', 'মাঠ']),
      askBn(P(54), 'big', { bn: 'কোনটি সবচেয়ে বড়ো?', en: 'Which one is the biggest?' }, 'জেলা', ['গ্রাম', 'বাসা']),
      askBn(P(54), 'part', { bn: 'কোনটি ঠিকানার অংশ?', en: 'Which one is part of an address?' }, 'জেলা', ['রং', 'খেলা']),
      askBn(P(54), 'house', { bn: 'কোনটি বাড়ি?', en: 'Which one is a house?' }, e('🏠'), [e('🏫'), e('🌳')]),
    ],
    teacherNotes: { bn: 'শিশুর সাথে মুখে মুখে ঠিকানা বলুন। অ্যাপে কোনো ব্যক্তিগত তথ্য লিখবেন না।', en: 'Practise the address aloud with the child. Do not type personal details into the app.' },
  },
}
