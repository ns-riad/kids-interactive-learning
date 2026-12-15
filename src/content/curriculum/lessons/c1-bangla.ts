/**
 * Class 1 Bangla (আমার বাংলা বই): the interactive layer of each lesson, by lesson number.
 * Lessons not listed here still show their book pages.
 * Text is copied from the book; please keep it exactly as printed.
 */
import { bnLetterPool, fillWord, hearLetter, hearWord, letterInWord, mcq, pictureToWord, whichCategory, wordWithLetter } from '../quizBuilders'
import type { LessonContent, QuizItem } from '../types'

const vowels = ['অ', 'আ', 'ই', 'ঈ', 'উ', 'ঊ', 'ঋ', 'এ', 'ঐ', 'ও', 'ঔ']
const consonants = bnLetterPool.slice(bnLetterPool.indexOf('ক'), bnLetterPool.indexOf('ৎ') + 1) // ক to ৎ (36 letters)

/** Letters to choose from: the lesson's own letters plus their neighbours in the alphabet. */
function neighbours(letters: string[], group: string[]) {
  const first = group.indexOf(letters[0])
  const last = group.indexOf(letters[letters.length - 1])
  return group.slice(Math.max(0, first - 2), Math.min(group.length, last + 3))
}

// ---- পাঠ ১৯: বর্ণ শিখি : ক খ গ ঘ ঙ (pages 26 to 27) ----
const L19 = 'c1-bangla:19'
const l19Book = ['kol', 'khoi', 'gom', 'ghor', 'langol', 'kola', 'khor', 'goyna', 'ghori', 'bang']
const kaFamily = ['koi', 'kola', 'kodom', 'kak', 'kokil', 'kabab']
const l19Letters = ['ক', 'খ', 'গ', 'ঘ', 'ঙ']

const l19Quiz: QuizItem[] = [
  ...l19Letters.map((l, i) => hearLetter(L19, l, [...l19Letters, 'চ', 'ছ'], i)),
  ...l19Book.map((id, i) => pictureToWord(L19, id, l19Book, i)),
  ...l19Book.map((id, i) => letterInWord(L19, id, l19Letters, i)),
  fillWord(L19, 'kol', '___ থেকে জল পড়ে।', 'kol', l19Book, 0),
  fillWord(L19, 'khoi', '___ খাই মজা করে।', 'khoi', l19Book, 1),
  fillWord(L19, 'gom', '___ থেকে আটা পাই।', 'gom', l19Book, 2),
  fillWord(L19, 'ghor', '___ থেকে মাঠে যাই।', 'ghor', l19Book, 3),
  fillWord(L19, 'kola', 'আমি ___ খাই।', 'kola', l19Book, 4),
  fillWord(L19, 'khor', 'গরু ___ খায়।', 'khor', l19Book, 5),
  fillWord(L19, 'ghori', '___ টিকটিক করে চলে।', 'ghori', l19Book, 6),
  ...['koi', 'kola', 'kodom', 'kak', 'kabab'].map((id, i) => whichCategory(L19, id, kaFamily, i)),
  ...kaFamily.map((id, i) => hearWord(L19, id, kaFamily, i)),
]

const L19Content: LessonContent = {
  steps: [
    {
      kind: 'letters',
      title: { bn: 'শুনি ও বলি', en: 'Listen and say' },
      letters: [
        { letter: 'ক', word: 'কল', sentence: 'কল থেকে জল পড়ে।' },
        { letter: 'খ', word: 'খই', sentence: 'খই খাই মজা করে।' },
        { letter: 'গ', word: 'গম', sentence: 'গম থেকে আটা পাই।' },
        { letter: 'ঘ', word: 'ঘর', sentence: 'ঘর থেকে মাঠে যাই।' },
        { letter: 'ঙ', word: 'লাঙল', sentence: 'লাঙল নিয়ে চলছে চাষি। চাষির মুখে মধুর হাসি।' },
      ],
    },
    { kind: 'words', title: { bn: 'ছবি দেখি শব্দ বলি', en: 'Look and say the word' }, words: ['kola', 'khor', 'goyna', 'ghori', 'bang'] },
    {
      kind: 'read',
      title: { bn: 'শুনি ও বলি', en: 'Listen and say' },
      lines: ['আমি কলা খাই।', 'গরু খড় খায়।', 'মেয়েটি গয়না পরেছে।', 'ঘড়ি টিকটিক করে চলে।', 'ব্যাঙ ডাকে ঘ্যাঙ ঘ্যাঙ।'],
    },
    { kind: 'trace', title: { bn: 'লিখি', en: 'Write' }, glyphs: l19Letters },
    { kind: 'words', title: { bn: 'ক দিয়ে শব্দ: মাছ, ফল, ফুল, পাখি, খাবার', en: 'Words with ক: fish, fruit, flower, birds, food' }, words: kaFamily },
  ],
  quiz: l19Quiz,
  explore: [
    {
      title: { bn: 'ক দিয়ে আরও শব্দ', en: 'More ক words' },
      body: {
        bn: 'ঘরে আর বাইরে ক দিয়ে কী কী আছে খুঁজে বের করো: কাঁঠাল, কুমড়া, কুকুর, কলম... তোমার খাতায় ছবি এঁকে নাম লেখো।',
        en: 'Find things around you that start with ক: কাঁঠাল (jackfruit), কুমড়া (pumpkin), কুকুর (dog), কলম (pen)... Draw them and write their names.',
      },
    },
    {
      title: { bn: 'শব্দের মালা', en: 'Word chain' },
      body: {
        bn: 'একটি শব্দের শেষ বর্ণ দিয়ে নতুন শব্দ বলো: কলম → মটর → রস → সাপ ... কে বেশি বলতে পারে?',
        en: 'Say a new word that starts with the last letter of the previous one: কলম → মটর → রস → সাপ ... Who can go longest?',
      },
    },
  ],
  teacherNotes: {
    bn: 'প্রতিটি বর্ণের জন্য বইয়ের বাক্যটি শিশুকে দিয়ে বলান। তারপর ঘরের জিনিস দেখিয়ে জিজ্ঞেস করুন: এটা কোন বর্ণ দিয়ে শুরু? ক দিয়ে মাছ, ফল, ফুল, পাখি, খাবারের নাম খুঁজতে দিন।',
    en: 'Have the child say the book sentence for each letter. Then point at things at home and ask which letter they start with. Ask for a fish, fruit, flower, bird and food that start with ক.',
  },
}

// ---- পাঠ ১ থেকে ৯ ----
const P = (no: number) => `c1-bangla:${no}`

const L1: LessonContent = {
  steps: [{ kind: 'read', title: { bn: 'বলি ও লিখি', en: 'Say and write' }, lines: ['আমার নাম ...', 'আমি প্রথম শ্রেণিতে পড়ি।', 'আমার রোল নম্বর ...', 'আমার বিদ্যালয়ের নাম ...'] }],
  quiz: [
    mcq(P(1), 'class', { bn: 'তুমি কোন শ্রেণিতে পড়ো?', en: 'Which class are you in?' }, ['প্রথম শ্রেণি', 'পঞ্চম শ্রেণি', 'দশম শ্রেণি', 'কলেজ']),
    mcq(P(1), 'say-name', { bn: 'নিজের নাম বলতে কী বলি?', en: 'How do we say our name?' }, ['আমার নাম ...', 'তোমার নাম ...', 'ভালো আছি।', 'বিদায়।']),
    mcq(P(1), 'school', { bn: 'আমরা কোথায় পড়তে যাই?', en: 'Where do we go to study?' }, ['বিদ্যালয়ে', 'বাজারে', 'হাসপাতালে', 'নদীতে']),
    mcq(P(1), 'book', { bn: 'এটি কোন বই?', en: 'Which book is this?' }, ['আমার বাংলা বই', 'গণিত বই', 'ইংরেজি বই', 'ছবির খাতা']),
    {
      id: `${P(1)}:q-school-pic`,
      prompt: { bn: 'কোনটি বিদ্যালয়?', en: 'Which one is a school?' },
      say: { text: 'কোনটি বিদ্যালয়?', lang: 'bn' },
      choices: [{ pic: { emoji: '🏫' } }, { pic: { emoji: '🏥' } }, { pic: { emoji: '🏠' } }],
      answer: 0,
    },
  ],
  teacherNotes: {
    bn: 'শিশুকে নিজের নাম, শ্রেণি, রোল নম্বর আর বিদ্যালয়ের নাম জোরে বলতে দিন। খাতায় লিখতে সাহায্য করুন।',
    en: 'Let the child say their name, class, roll number and school name aloud, then help them write it in a notebook.',
  },
}

const L2: LessonContent = {
  steps: [{ kind: 'draw', title: { bn: 'এসো রং করি ও আঁকি', en: 'Let us colour and draw' }, pages: [2] }],
  quiz: [
    mcq(P(2), 'flag', { bn: 'ছবির পতাকাটি কোন দেশের?', en: 'Whose flag is in the picture?' }, ['বাংলাদেশ', 'ভারত', 'জাপান', 'নেপাল']),
    mcq(P(2), 'flag-green', { bn: 'আমাদের পতাকার বড় অংশটি কোন রঙের?', en: 'What colour is most of our flag?' }, ['সবুজ', 'লাল', 'হলুদ', 'নীল']),
    mcq(P(2), 'flag-red', { bn: 'পতাকার মাঝের গোল অংশটি কোন রঙের?', en: 'What colour is the circle on our flag?' }, ['লাল', 'সবুজ', 'সাদা', 'কালো']),
    whichCategory(P(2), 'shapla', ['shapla', 'kola', 'kak', 'ghori'], 0),
    {
      id: `${P(2)}:q-national-flower`,
      prompt: { bn: 'আমাদের জাতীয় ফুল কোনটি?', en: 'Which is our national flower?' },
      say: { text: 'আমাদের জাতীয় ফুল কোনটি?', lang: 'bn' },
      choices: [
        { text: 'শাপলা', pic: { emoji: '🪷' } },
        { text: 'গোলাপ', pic: { emoji: '🌹' } },
        { text: 'সূর্যমুখী', pic: { emoji: '🌻' } },
        { text: 'জবা', pic: { emoji: '🌺' } },
      ],
      answer: 0,
    },
  ],
  teacherNotes: {
    bn: 'পতাকায় সবুজ আর লাল রং করতে দিন, শাপলা ফুলের দাগের উপর আঁকতে দিন। "রং ঢালি" বেছে জায়গায় ছুঁয়ে দিলেই রং ভরে যায়।',
    en: 'Let the child colour the flag green and red, and trace the water lily. With "Fill" selected, tapping a space colours it.',
  },
}

const L3: LessonContent = {
  steps: [
    {
      kind: 'read',
      title: { bn: 'শুনি ও বলি', en: 'Listen and say' },
      lines: [
        'খুশি আপা: কেমন আছ সবাই?',
        'সবাই: ভালো আছি।',
        'খুশি আপা: বিদ্যালয় কেমন লাগছে তোমাদের?',
        'রাফি ও তুলি: খুব ভালো লাগছে, আপা।',
        'খুশি আপা: কত নতুন নতুন বন্ধু, তাই না? অনেক ভালো লাগবে। তোমার নাম কী?',
        'তপু: আমার নাম তপু।',
        'খুশি আপা: তোমার নাম বলো।',
        'তুলি: আপা, আমার নাম তুলি।',
        'খুশি আপা: এবার তোমরা একজন একজন করে নিজের নাম বলো।',
      ],
    },
  ],
  quiz: [
    mcq(P(3), 'teacher', { bn: 'শিক্ষকের নাম কী?', en: 'What is the teacher’s name?' }, ['খুশি আপা', 'তুলি', 'তপু', 'রাফি']),
    mcq(P(3), 'how-are-you', { bn: '"কেমন আছ?" শুনলে কী বলবে?', en: 'What do you say to "How are you?"' }, ['ভালো আছি।', 'আমার নাম তপু।', 'বাংলা বই।', 'খেলা করি।']),
    mcq(P(3), 'your-name', { bn: '"তোমার নাম কী?" শুনলে কী বলবে?', en: 'What do you say to "What is your name?"' }, ['আমার নাম ...', 'ভালো আছি।', 'হাত-মুখ ধুই।', 'প্রথম শ্রেণি।']),
    mcq(P(3), 'like-school', { bn: 'রাফি ও তুলির বিদ্যালয় কেমন লাগছে?', en: 'How do Rafi and Tuli like school?' }, ['খুব ভালো লাগছে', 'ভালো লাগছে না', 'ভয় লাগছে', 'ঘুম পাচ্ছে']),
    mcq(P(3), 'topu', { bn: 'কে বলল "আমার নাম তপু"?', en: 'Who said "My name is Topu"?' }, ['তপু', 'তুলি', 'রাফি', 'খুশি আপা']),
    mcq(P(3), 'friends', { bn: 'বিদ্যালয়ে কী পাওয়া যায়?', en: 'What do we find at school?' }, ['নতুন নতুন বন্ধু', 'শুধু খেলনা', 'নদী', 'গরু']),
  ],
}

const L4: LessonContent = {
  steps: [
    { kind: 'read', title: { bn: 'চলো পরিচিত হই', en: 'Let us meet' }, lines: ['আমার নাম তুলি।', 'আমার নাম রাফি।', 'আমার নাম মিলি।', 'আমার নাম অভি।'] },
    {
      kind: 'read',
      title: { bn: 'কথা বলি', en: 'Let us talk' },
      lines: ['তোমার নাম কী?', 'আমার নাম রাফি।', 'তোমার নাম কী?', 'আমার নাম তুলি।', 'তোমার হাতে কী বই?', 'আমার বাংলা বই।'],
    },
    {
      kind: 'read',
      title: { bn: 'শুনি ও বলি', en: 'Listen and say' },
      lines: [
        'মিলি: তোমার নাম কী?',
        'অভি: আমার নাম অভি।',
        'মিলি: আমরা একসাথে পড়ি।',
        'অভি: ওরাও আমাদের সাথে পড়ে?',
        'মিলি: হ্যাঁ। ওরা হলো তুলি আর রাফি।',
        'অভি: আমরা একসাথে খেলব।',
        'সবাই: ঠিক। ঠিক। আর একসাথে পড়ব।',
      ],
    },
  ],
  quiz: [
    mcq(P(4), 'book', { bn: 'তুলির হাতে কী বই?', en: 'Which book is Tuli holding?' }, ['বাংলা বই', 'গণিত বই', 'ছবির বই', 'গল্পের বই']),
    mcq(P(4), 'together', { bn: 'বন্ধুরা একসাথে কী করবে?', en: 'What will the friends do together?' }, ['খেলবে আর পড়বে', 'ঘুমাবে', 'রাগ করবে', 'বাড়ি যাবে']),
    mcq(P(4), 'friends', { bn: 'অভি আর মিলির সাথে আর কারা পড়ে?', en: 'Who else studies with Ovi and Mili?' }, ['তুলি আর রাফি', 'খুশি আপা', 'তপু আর রানা', 'কেউ না']),
    mcq(P(4), 'ask-name', { bn: 'নাম জানতে কী জিজ্ঞেস করি?', en: 'What do we ask to learn a name?' }, ['তোমার নাম কী?', 'তুমি কোথায়?', 'এটা কী?', 'কখন যাবে?']),
    mcq(P(4), 'ovi', { bn: 'মিলি যার নাম জানতে চাইল, তার নাম কী?', en: 'Whose name did Mili ask?' }, ['অভি', 'রাফি', 'তপু', 'তুলি']),
  ],
}

const picQ = (no: number, key: string, bn: string, en: string, right: string, wrong: string[]): QuizItem => ({
  id: `${P(no)}:q-${key}`,
  prompt: { bn, en },
  say: { text: bn, lang: 'bn' },
  choices: [right, ...wrong].map((emoji) => ({ pic: { emoji } })),
  answer: 0,
})

const L5: LessonContent = {
  steps: [{ kind: 'draw', title: { bn: 'দাগ দিই ও রং করি', en: 'Trace and colour' }, pages: [6, 7] }],
  quiz: [
    picQ(5, 'triangle', 'কোনটি ত্রিভুজ?', 'Which one is a triangle?', '🔺', ['🔵', '🟩']),
    picQ(5, 'circle', 'কোনটি বৃত্ত (গোল)?', 'Which one is a circle?', '🔵', ['🔺', '🟩']),
    picQ(5, 'square', 'কোনটি চতুর্ভুজ?', 'Which one is a square?', '🟩', ['🔵', '🔺']),
    picQ(5, 'round', 'কোন জিনিসটি গোল?', 'Which thing is round?', '⚽', ['📕', '🔺']),
    picQ(5, 'red', 'কোনটি লাল রঙের?', 'Which one is red?', '🍎', ['🍌', '🥦']),
    picQ(5, 'green', 'কোনটি সবুজ রঙের?', 'Which one is green?', '🥦', ['🍎', '🍌']),
  ],
  teacherNotes: {
    bn: 'আগে তুলি দিয়ে ফুটকি দাগের উপর আঁকতে দিন, তারপর "রং ঢালি" দিয়ে ভেতরে রং করুক। কোনটা ত্রিভুজ, কোনটা বৃত্ত, জিজ্ঞেস করুন।',
    en: 'First trace the dotted lines with the brush, then use Fill to colour inside. Ask which shape is a triangle and which is a circle.',
  },
}

const L6: LessonContent = {
  steps: [
    { kind: 'read', title: { bn: 'আমরা কী কী করি', en: 'What we do' }, lines: ['দাঁত মাজি', 'হাত-মুখ ধুই', 'গোসল করি', 'খাবার খাই', 'চুল আঁচড়াই', 'বই গোছাই', 'খেলনা গোছাই'] },
    {
      kind: 'read',
      title: { bn: 'শুনি ও বলি', en: 'Listen and say' },
      lines: ['সকালে উঠে আমরা কী কী করি?', 'আমরা কেন হাত মুখ ধুই?', 'আমরা কখন পড়তে বসি?', 'আমরা কখন খেলা করি?', 'আমরা কখন ঘুমাতে যাই?'],
    },
  ],
  quiz: [
    mcq(P(6), 'morning', { bn: 'সকালে উঠে প্রথমে কী করি?', en: 'What do we do first in the morning?' }, ['দাঁত মাজি', 'ঘুমাতে যাই', 'রাতের খাবার খাই', 'বই হারাই']),
    mcq(P(6), 'wash', { bn: 'খাবার আগে কী করি?', en: 'What do we do before eating?' }, ['হাত ধুই', 'খেলনা ছড়াই', 'ঘুমাই', 'দৌড়াই']),
    mcq(P(6), 'tidy', { bn: 'খেলা শেষে খেলনা দিয়ে কী করি?', en: 'What do we do with toys after playing?' }, ['খেলনা গোছাই', 'ফেলে রাখি', 'ভেঙে ফেলি', 'লুকিয়ে রাখি']),
    mcq(P(6), 'hair', { bn: 'চিরুনি দিয়ে কী করি?', en: 'What do we do with a comb?' }, ['চুল আঁচড়াই', 'দাঁত মাজি', 'বই গোছাই', 'গোসল করি']),
    mcq(P(6), 'why-wash', { bn: 'আমরা কেন হাত-মুখ ধুই?', en: 'Why do we wash our hands and face?' }, ['পরিষ্কার থাকতে', 'খেলতে', 'ঘুমাতে', 'দৌড়াতে']),
    mcq(P(6), 'night', { bn: 'রাতে খাবার পরে কী করি?', en: 'What do we do at night after dinner?' }, ['ঘুমাতে যাই', 'স্কুলে যাই', 'বাজারে যাই', 'গোসল করি']),
  ],
  explore: [
    {
      title: { bn: 'আমার দিনের রুটিন', en: 'My daily routine' },
      body: { bn: 'সকাল থেকে রাত পর্যন্ত তুমি কী কী করো, ছবি এঁকে সাজাও: ঘুম থেকে ওঠা, দাঁত মাজা, স্কুল, খেলা, পড়া, ঘুম।', en: 'Draw what you do from morning to night, in order: wake up, brush teeth, school, play, study, sleep.' },
    },
  ],
}

const L7: LessonContent = {
  steps: [{ kind: 'draw', title: { bn: 'আঁকাআঁকি', en: 'Drawing' }, pages: [9, 10] }],
  quiz: [
    mcq(P(7), 'straight', { bn: 'কোনটি সোজা দাগ?', en: 'Which one is a straight line?' }, ['────', '〰〰〰', '◯']),
    mcq(P(7), 'wavy', { bn: 'কোনটি ঢেউ দাগ?', en: 'Which one is a wavy line?' }, ['〰〰〰', '────', '│']),
    mcq(P(7), 'standing', { bn: 'কোনটি খাড়া দাগ?', en: 'Which one is a standing line?' }, ['│', '────', '〰〰〰']),
    mcq(P(7), 'round', { bn: 'কোনটি গোল?', en: 'Which one is round?' }, ['◯', '△', '□']),
    mcq(P(7), 'direction', { bn: 'দাগ টানি কোন দিক থেকে?', en: 'Which way do we draw a line?' }, ['বাঁ দিক থেকে ডান দিকে', 'ডান দিক থেকে বাঁ দিকে', 'যেকোনো দিকে']),
    picQ(7, 'pencil', 'আঁকতে কী লাগে?', 'What do we draw with?', '✏️', ['🍎', '⚽']),
  ],
  teacherNotes: {
    bn: 'দাগগুলো বাঁ দিক থেকে ডান দিকে টানতে বলুন। এতে হাতের লেখার প্রস্তুতি হয়।',
    en: 'Ask the child to draw the lines from left to right. This prepares the hand for writing.',
  },
}

const L8: LessonContent = {
  steps: [
    { kind: 'read', title: { bn: 'ছড়া', en: 'Rhyme' }, lines: ['আতা গাছে তোতা পাখি', 'ডালিম গাছে মউ।', 'এত ডাকি তবু কথা', 'কও না কেন বউ।'] },
    { kind: 'words', title: { bn: 'ছবি দেখি ও নাম বলি', en: 'Look and say the name' }, words: ['ata', 'togor', 'doyel'] },
  ],
  quiz: [
    fillWord(P(8), 'tota', 'আতা গাছে ___ পাখি', 'tota', ['tota', 'doyel', 'kak', 'kokil'], 0),
    mcq(P(8), 'dalim', { bn: 'ছড়ায় মউ কোন গাছে?', en: 'In the rhyme, which tree has the bees?' }, ['ডালিম গাছে', 'আতা গাছে', 'আম গাছে', 'কলা গাছে']),
    ...['ata', 'togor', 'doyel'].map((id, i) => pictureToWord(P(8), id, ['ata', 'togor', 'doyel', 'kola', 'kak'], i)),
    whichCategory(P(8), 'doyel', ['doyel', 'ata', 'togor', 'kola'], 0),
    whichCategory(P(8), 'togor', ['togor', 'ata', 'doyel', 'kak'], 1),
  ],
  explore: [
    { title: { bn: 'নিজের জানা ছড়া', en: 'A rhyme you know' }, body: { bn: 'নিজের জানা একটি ছড়া বলো। কোন কোন পাখি আর ফলের নাম আছে তাতে?', en: 'Say a rhyme you know. Which birds and fruits are in it?' } },
  ],
}

const L9: LessonContent = {
  steps: [
    {
      kind: 'read',
      title: { bn: 'বাঘ ও রাখাল', en: 'The tiger and the shepherd' },
      lines: [
        'এক দেশে ছিল এক রাখাল।',
        'সে মাঠে গরু চরাত।',
        'গরু চরাত আর বাঁশি বাজাত।',
        'তবু তার সময় কাটত না।',
        'একদিন সে মজা করল।',
        'সে গাছের আড়ালে লুকাল।',
        'তারপর বলল, বাঘ এসেছে, বাঘ এসেছে।',
        'গ্রামবাসীরা দৌড়ে এল।',
        'তাদের বোকা বানিয়ে সে খুব মজা পেল।',
        'এ রকম সে অনেক দিন করল।',
        'গ্রামবাসীরা খুব রাগ করল।',
        'একদিন সত্যিই বাঘ এল।',
        'রাখাল চিৎকার করল, বাঘ, বাঘ, বাঘ!',
        'এবার আর কেউ এল না।',
        'বাঘ রাখালকে ধরে নিয়ে গেল।',
        'রাখালকে আর খুঁজে পাওয়া গেল না।',
      ],
    },
  ],
  quiz: [
    mcq(P(9), 'cows', { bn: 'রাখাল মাঠে কী চরাত?', en: 'What did the shepherd graze in the field?' }, ['গরু', 'হাঁস', 'ছাগল', 'মুরগি']),
    mcq(P(9), 'flute', { bn: 'রাখাল কী বাজাত?', en: 'What did the shepherd play?' }, ['বাঁশি', 'ঢোল', 'একতারা', 'ঘণ্টা']),
    mcq(P(9), 'hid', { bn: 'রাখাল কোথায় লুকাল?', en: 'Where did the shepherd hide?' }, ['গাছের আড়ালে', 'ঘরের ভেতরে', 'নদীর পাড়ে', 'স্কুলে']),
    mcq(P(9), 'shout', { bn: 'রাখাল কী বলে চিৎকার করত?', en: 'What did the shepherd shout?' }, ['বাঘ এসেছে!', 'বৃষ্টি এসেছে!', 'চোর এসেছে!', 'ভাত খাব!']),
    mcq(P(9), 'angry', { bn: 'বারবার বোকা বানানোয় গ্রামবাসীরা কী করল?', en: 'How did the villagers feel after being fooled again and again?' }, ['খুব রাগ করল', 'খুব খুশি হলো', 'গান গাইল', 'ঘুমিয়ে পড়ল']),
    mcq(P(9), 'nobody', { bn: 'সত্যিই বাঘ এলে কী হলো?', en: 'What happened when the tiger really came?' }, ['কেউ এল না', 'সবাই দৌড়ে এল', 'বাঘ পালিয়ে গেল', 'রাখাল গান গাইল']),
    mcq(P(9), 'lesson', { bn: 'গল্প থেকে আমরা কী শিখি?', en: 'What does the story teach us?' }, ['মিথ্যা বলা উচিত নয়', 'বাঘ ভালো বন্ধু', 'গরু চরানো খারাপ', 'বাঁশি বাজানো ঠিক নয়']),
  ],
  teacherNotes: {
    bn: 'গল্প শেষে জিজ্ঞেস করুন: রাখাল কী ভুল করেছিল? কেউ কেন এল না? মিথ্যা বললে মানুষ কেন আর বিশ্বাস করে না?',
    en: 'After the story ask: what did the shepherd do wrong? Why did nobody come? Why do people stop believing someone who lies?',
  },
}

// ---- পাঠ ১০ থেকে ১৫: স্বরবর্ণ (বইয়ের ছবি ও বাক্য) ----
type V = { letter: string; word: string; id: string; sentence: string; fill: string }
function vowelLesson(no: number, items: V[], more: string[]): LessonContent {
  const ids = items.map((v) => v.id)
  const pool = [...ids, 'ashok', 'am', 'it', 'igol', 'ut', 'urmi', 'ektara', 'oirabot', 'olkopi', 'oushodh'].filter((x, i, a) => a.indexOf(x) === i)
  const letters = items.map((v) => v.letter)
  const lp = neighbours(letters, vowels)
  return {
    steps: [
      { kind: 'letters', title: { bn: 'শুনি ও বলি', en: 'Listen and say' }, letters: items.map((v) => ({ letter: v.letter, word: v.word, sentence: v.sentence })) },
      { kind: 'read', title: { bn: 'শুনি ও বলি', en: 'Listen and say' }, lines: more },
      { kind: 'trace', title: { bn: 'লিখি', en: 'Write' }, glyphs: letters },
    ],
    quiz: [
      ...letters.map((l, i) => hearLetter(P(no), l, lp, i)),
      ...ids.map((id, i) => pictureToWord(P(no), id, pool, i + no)),
      ...ids.map((id, i) => hearWord(P(no), id, pool, i + no)),
      ...ids.filter((id) => id !== 'ritu').map((id, i) => letterInWord(P(no), id, lp, i)),
      ...items.map((v, i) => fillWord(P(no), v.id, v.fill, v.id, pool, i + no)),
    ],
  }
}

const L10 = vowelLesson(10, [
  { letter: 'অ', word: 'অশোক', id: 'ashok', sentence: 'অশোক ফুল ফুটেছে ভাই।', fill: '___ ফুল ফুটেছে ভাই।' },
  { letter: 'আ', word: 'আম', id: 'am', sentence: 'আম খেয়েছি। আতা চাই।', fill: '___ খেয়েছি। আতা চাই।' },
], ['অশোক একটি ফুলের নাম।', 'আম একটি ফলের নাম।'])

const L11 = vowelLesson(11, [
  { letter: 'ই', word: 'ইট', id: 'it', sentence: 'ইট রয়েছে সবুজ ঘাসে।', fill: '___ রয়েছে সবুজ ঘাসে।' },
  { letter: 'ঈ', word: 'ঈগল', id: 'igol', sentence: 'ঈগল ওড়ে ওই আকাশে।', fill: '___ ওড়ে ওই আকাশে।' },
], ['ইট দিয়ে ঘর বানাই।', 'ঈগল পাখি অনেক বড়।'])

const L12 = vowelLesson(12, [
  { letter: 'উ', word: 'উট', id: 'ut', sentence: 'উট চলেছে দলে দলে।', fill: '___ চলেছে দলে দলে।' },
  { letter: 'ঊ', word: 'ঊর্মি', id: 'urmi', sentence: 'ঊর্মি দেখি সাগর জলে।', fill: '___ দেখি সাগর জলে।' },
], ['উট একটা পশুর নাম।', 'ঊর্মি মানে ঢেউ।'])

const L13: LessonContent = {
  ...vowelLesson(13, [{ letter: 'ঋ', word: 'ঋতু', id: 'ritu', sentence: 'ঋতু আসে ঋতু যায়।', fill: '___ আসে ___ যায়।' }], ['ঋতু আসে ঋতু যায়।', 'ফুল ফোটে পাখি গায়।', 'বাংলাদেশে ছয়টি ঋতু।']),
}
L13.quiz = [
  ...(L13.quiz ?? []).filter((q) => !q.id.includes('fill-')),
  mcq(P(13), 'six-seasons', { bn: 'বাংলাদেশে কয়টি ঋতু?', en: 'How many seasons does Bangladesh have?' }, ['ছয়টি', 'চারটি', 'দুটি', 'দশটি']),
  ...['ই', 'উ', 'অ', 'ঈ', 'আ', 'ঊ', 'ঋ'].map((l, i) => hearLetter(P(13), l, vowels.slice(0, 7), i + 3)).filter((q) => !q.id.endsWith('name-ঋ')),
]

const L14 = vowelLesson(14, [
  { letter: 'এ', word: 'একতারা', id: 'ektara', sentence: 'একতারা বাজে ওই।', fill: '___ বাজে ওই।' },
  { letter: 'ঐ', word: 'ঐরাবত', id: 'oirabot', sentence: 'ঐরাবত যায় কই?', fill: '___ যায় কই?' },
], ['বাউলেরা একতারা বাজায়।', 'ঐরাবত মানে হাতি।'])

const L15 = vowelLesson(15, [
  { letter: 'ও', word: 'ওলকপি', id: 'olkopi', sentence: 'ওলকপি খাও।', fill: '___ খাও।' },
  { letter: 'ঔ', word: 'ঔষধ', id: 'oushodh', sentence: 'ঔষধ দাও।', fill: '___ দাও।' },
], ['ওলকপি খেতে মজা।', 'অসুখ হলে ঔষধ খেতে হয়।'])

const L16: LessonContent = {
  steps: [{ kind: 'trace', title: { bn: 'পড়ি আর লিখি', en: 'Read and write' }, glyphs: vowels }],
  quiz: [
    ...vowels.map((l, i) => hearLetter(P(16), l, vowels, i)),
    wordWithLetter(P(16), 'ঐ', 'ঐরাবত', ['অরুণ', 'ঋতু', 'উট']),
    wordWithLetter(P(16), 'ঋ', 'ঋতু', ['অরুণ', 'উট', 'ঔষধ']),
    wordWithLetter(P(16), 'অ', 'অরুণ', ['ঐরাবত', 'ঋতু', 'ঔষধ']),
    wordWithLetter(P(16), 'উ', 'উট', ['অরুণ', 'ঐরাবত', 'ঋতু']),
    wordWithLetter(P(16), 'ঔ', 'ঔষধ', ['অরুণ', 'ঐরাবত', 'উট']),
    mcq(P(16), 'count', { bn: 'স্বরবর্ণ কয়টি?', en: 'How many vowels are there?' }, ['১১টি', '৫টি', '৩৯টি', '২০টি']),
  ],
}

const L17: LessonContent = {
  steps: [
    { kind: 'read', title: { bn: 'ইতল বিতল (সুফিয়া কামাল)', en: 'Itol Bitol (Sufia Kamal)' }, lines: ['ইতল বিতল গাছের পাতা', 'গাছের তলায় ব্যাঙের ছাতা', 'বিষ্টি পড়ে ভাঙে ছাতা', 'ডোবায় ডোবে ব্যাঙের মাথা।'] },
    { kind: 'words', title: { bn: 'ছবি দেখি ও শব্দ বলি', en: 'Look and say the word' }, words: ['pata', 'banger-chata', 'bang-itol'] },
  ],
  quiz: [
    fillWord(P(17), 'pata', 'ইতল বিতল গাছের ___', 'pata', ['pata', 'banger-chata', 'bang-itol', 'am'], 0),
    fillWord(P(17), 'chata', 'গাছের তলায় ___', 'banger-chata', ['pata', 'banger-chata', 'bang-itol', 'am'], 1),
    mcq(P(17), 'rain', { bn: 'বিষ্টি পড়লে কী ভাঙে?', en: 'What breaks when the rain falls?' }, ['ছাতা', 'গাছ', 'ঘর', 'ডাল']),
    ...['pata', 'banger-chata', 'bang-itol'].map((id, i) => pictureToWord(P(17), id, ['pata', 'banger-chata', 'bang-itol', 'am', 'ut'], i)),
  ],
  explore: [{ title: { bn: 'বৃষ্টির ছড়া', en: 'A rain rhyme' }, body: { bn: 'নিজের জানা একটি বৃষ্টির ছড়া বলো। "বৃষ্টি পড়ে টাপুর টুপুর" জানো?', en: 'Say a rain rhyme you know. Do you know "বৃষ্টি পড়ে টাপুর টুপুর"?' } }],
}

const kars: [string, string][] = [['আ', 'া'], ['ই', 'ি'], ['ঈ', 'ী'], ['উ', 'ু'], ['ঊ', 'ূ'], ['ঋ', 'ৃ'], ['এ', 'ে'], ['ঐ', 'ৈ'], ['ও', 'ো'], ['ঔ', 'ৌ']]
const dotted = (sign: string) => `◌${sign}`
const L18: LessonContent = {
  steps: [{ kind: 'read', title: { bn: 'কারচিহ্ন দেখি', en: 'Vowel signs' }, lines: kars.map(([v, k]) => `${v}  ${v}-কার  ${dotted(k)}`) }],
  quiz: kars.map(([v, k], i) => {
    const wrong = kars.filter(([x]) => x !== v).map(([, s]) => s)
    const pick3 = [0, 1, 2].map((j) => wrong[(i * 3 + j * 4) % wrong.length])
    return {
      id: `${P(18)}:kar-${v}`,
      prompt: { bn: `${v}-এর কারচিহ্ন কোনটি?`, en: `Which is the sign for ${v}?` },
      say: { text: `${v}-এর কারচিহ্ন কোনটি?`, lang: 'bn' as const },
      choices: [k, ...new Set(pick3)].map((s) => ({ text: dotted(s) })),
      answer: 0,
    }
  }),
}

export const c1BanglaLessons: Record<number, LessonContent> = {
  1: L1,
  2: L2,
  3: L3,
  4: L4,
  5: L5,
  6: L6,
  7: L7,
  8: L8,
  9: L9,
  10: L10,
  11: L11,
  12: L12,
  13: L13,
  14: L14,
  15: L15,
  16: L16,
  17: L17,
  18: L18,
  19: L19Content,
  39: {
    steps: [{ kind: 'trace', glyphs: consonants }],
    quiz: consonants.map((l, i) => hearLetter('c1-bangla:39', l, consonants, i)),
  },
}
