/**
 * Class 2 English (English for Today): a quiz for every lesson, with the book's own words,
 * dialogues, rhymes and stories.
 */
import { pickOthers } from '../build'
import { ask, countWord, digitWord, fill, firstLetter, hearNumber, hearPick, instruction, letterLesson, numberWords, reply, whatIsThis, type Word } from '../englishGen'
import type { Choice, LessonContent, QuizItem, Step } from '../types'

const P = (no: number) => `c2-english:${no}`
const e = (emoji: string): Choice => ({ pic: { emoji } })
const read = (lines: string[], title = { bn: 'শুনি ও বলি', en: 'Listen and say' }): Step => ({ kind: 'read', title, lines, lang: 'en' })

/** The book's words for the alphabet lessons. */
export const bookWords: Word[] = [
  ['ant', '🐜'], ['boat', '🛶'], ['crow', '🐦‍⬛'], ['deer', '🦌'], ['ear', '👂'],
  ['frog', '🐸'], ['garlic', '🧄'], ['honey', '🍯'], ['island', '🏝️'], ['jute'],
  ['kitten', '🐱'], ['ladder', '🪜'], ['monkey', '🐒'], ['nest', '🪺'], ['orange', '🍊'],
  ['pen', '🖊️'], ['quilt'], ['robot', '🤖'], ['star', '⭐'], ['telescope', '🔭'],
  ['uniform'], ['vase', '🏺'], ['whale', '🐋'], ['x-ray', '🩻'], ['yoke'], ['zebra', '🦓'],
]

function letters(no: number, names: string[]): LessonContent {
  const words = names.map((n) => bookWords.find((w) => w[0] === n)!)
  return {
    steps: [
      {
        kind: 'letters',
        title: { bn: 'শুনি ও বলি', en: 'Look, listen and say' },
        letters: words.map(([word, emoji]) => ({
          letter: `${word[0]}${word[0].toUpperCase()}`,
          word,
          pic: emoji ? { emoji } : undefined,
          sentence: `${word[0].toUpperCase()} is for ${word}.`,
        })),
      },
    ],
    quiz: letterLesson(P(no), names.map((n) => n[0]), words, bookWords),
  }
}

function numbers(no: number, from: number, to: number, emoji: string): LessonContent {
  const p = P(no)
  const quiz: QuizItem[] = []
  const lines: string[] = []
  for (let n = from; n <= to; n++) {
    lines.push(`${n}. ${numberWords[n]}`)
    quiz.push(digitWord(p, n), hearNumber(p, n))
  }
  if (to <= 10) quiz.push(countWord(p, emoji, to), countWord(p, emoji, from + 1))
  quiz.push(
    ask(p, 'after', { bn: `${to - 1} এর পরে কোন সংখ্যা?`, en: `What comes after ${to - 1}?` }, String(to), [String(to - 2), String(to + 1)]),
    ask(p, 'before', { bn: `${from + 1} এর আগে কোন সংখ্যা?`, en: `What comes before ${from + 1}?` }, String(from), [String(from + 2), String(from - 1 || 10)]),
  )
  return { steps: [read(lines)], quiz }
}

/** "Which colour?" with coloured emoji. */
const colourOf = (p: string, colour: string, emoji: string, wrong: string[]) =>
  ask(p, `colour-${colour}`, { bn: 'এটি কোন রং?', en: 'What colour is this?' }, colour, wrong, e(emoji))

export const c2EnglishLessons: Record<number, LessonContent> = {
  // Unit 1: Greetings, Introductions and Farewells
  1: {
    steps: [read(["Good morning. What's your name, please?", "Good morning. My name's Ashim.", 'Thank you. Where do you live, Ashim?', 'I live near the Town Hall. How about you?', 'I live in Ukilpara.', "Oh, that's quite far away."])],
    quiz: [
      reply(P(1), 'name', "What's your name, please?", "My name's Ashim.", ['I live in Ukilpara.', 'I am eight.']),
      reply(P(1), 'live', 'Where do you live?', 'I live near the Town Hall.', ["My name's Ashim.", 'I am fine.']),
      reply(P(1), 'gm', 'Good morning.', 'Good morning.', ['Good night.', 'Goodbye.']),
      fill(P(1), 'name', "What's your ___, please?", 'name', ['live', 'far']),
      fill(P(1), 'far', "Oh, that's quite ___ away.", 'far', ['near', 'good']),
      ask(P(1), 'where', { bn: 'ফাতিহা কোথায় থাকে?', en: 'Where does Fatiha live?' }, 'in Ukilpara', ['near the Town Hall', 'in a city']),
    ],
  },
  2: {
    steps: [read(['Hello, Ashim. How are you today?', 'Hi, Fatiha. I am good. And you?', 'I am fine. Thank you.', "That's great!", 'How old are you?', 'I am eight. How about you?', 'I am seven.'])],
    quiz: [
      reply(P(2), 'how', 'How are you today?', 'I am good. And you?', ['I am eight.', 'Goodbye.']),
      reply(P(2), 'old', 'How old are you?', 'I am seven.', ['I am fine.', 'I live in Ukilpara.']),
      reply(P(2), 'fine', 'I am fine. Thank you.', "That's great!", ['How old are you?', 'Bye.']),
      ask(P(2), 'ashim-age', { bn: 'আশিমের বয়স কত?', en: 'How old is Ashim?' }, 'eight', ['seven', 'ten']),
      ask(P(2), 'fatiha-age', { bn: 'ফাতিহার বয়স কত?', en: 'How old is Fatiha?' }, 'seven', ['eight', 'six']),
      fill(P(2), 'old', 'How ___ are you?', 'old', ['far', 'good']),
    ],
  },
  3: {
    steps: [read(['Hello Hridi. How are you?', 'I am good. And you?', 'I am okay. But I have a class now.', 'Really!', 'Yes. I think I have to go now.', 'Goodbye, Ahona.', 'Goodbye, Hridi.', 'See you again. Bye.'])],
    quiz: [
      reply(P(3), 'go', 'I think I have to go now.', 'Goodbye, Ahona.', ['Good morning.', 'How old are you?']),
      reply(P(3), 'bye', 'Goodbye, Hridi.', 'See you again. Bye.', ['Hello. How are you?', 'I am seven.']),
      fill(P(3), 'see', '___ you again.', 'See', ['Go', 'Have']),
      ask(P(3), 'why', { bn: 'আহনা কেন চলে যায়?', en: 'Why does Ahona go?' }, 'She has a class now.', ['She is hungry.', 'She is sleepy.']),
      ask(P(3), 'farewell', { bn: 'কোনটি বিদায়ের কথা?', en: 'Which one do we say when we leave?' }, 'See you again.', ['How are you?', 'Good morning.']),
    ],
  },

  // Unit 2: The Alphabet, Words and Numbers
  4: letters(4, ['ant', 'boat', 'crow', 'deer', 'ear']),
  5: numbers(5, 1, 5, '🪁'),
  6: letters(6, ['frog', 'garlic', 'honey', 'island', 'jute']),
  7: numbers(7, 6, 10, '🍆'),
  8: {
    steps: [read(['I plant a little seed', 'In the ground.', 'Out comes the sun,', 'Big and round.', 'Down come the rain drops,', 'Soft and slow.', 'Up comes a flower,', 'Grow, grow, grow!'], { bn: 'ছড়া: Little Seed', en: 'Rhyme: Little Seed' })],
    quiz: [
      fill(P(8), 'seed', 'I plant a little ___', 'seed', ['sun', 'flower']),
      fill(P(8), 'ground', 'In the ___.', 'ground', ['sky', 'pot']),
      fill(P(8), 'round', 'Out comes the sun, big and ___.', 'round', ['slow', 'grow']),
      fill(P(8), 'slow', 'Down come the rain drops, soft and ___.', 'slow', ['round', 'big']),
      fill(P(8), 'grow', 'Up comes a flower, grow, grow, ___!', 'grow', ['go', 'slow']),
      ask(P(8), 'need', { bn: 'গাছ বড় হতে কী লাগে?', en: 'What does a plant need to grow?' }, 'sun and rain', ['toys and books', 'a bus']),
      ask(P(8), 'rain', { bn: '"rain" কোনটি?', en: 'Which one is rain?' }, e('🌧️'), [e('☀️'), e('🌸')]),
    ],
  },
  9: letters(9, ['kitten', 'ladder', 'monkey', 'nest', 'orange']),
  10: numbers(10, 11, 15, '⭐'),
  11: letters(11, ['pen', 'quilt', 'robot', 'star', 'telescope']),
  12: numbers(12, 16, 20, '⭐'),
  13: letters(13, ['uniform', 'vase', 'whale', 'x-ray', 'yoke', 'zebra']),
  14: numbers(14, 21, 25, '🦋'),
  15: {
    steps: [read(['Tomatoes and carrots', 'Cabbage and peas', 'Look so yummy', 'All red and green.', 'So little children', 'Eat them everyday', 'To make you grow', 'Strong and smart.'], { bn: 'ছড়া: Vegetables', en: 'Rhyme: Vegetables' })],
    quiz: [
      hearPick(P(15), ['carrot', '🥕'], [['tomato', '🍅'], ['potato', '🥔'], ['cabbage', '🥬']]),
      hearPick(P(15), ['tomato', '🍅'], [['carrot', '🥕'], ['peas', '🫛'], ['pumpkin', '🎃']]),
      whatIsThis(P(15), ['cabbage', '🥬'], ['carrot', 'peas']),
      whatIsThis(P(15), ['peas', '🫛'], ['tomato', 'cabbage']),
      whatIsThis(P(15), ['pumpkin', '🎃'], ['potato', 'carrot']),
      fill(P(15), 'carrots', 'Tomatoes and ___', 'carrots', ['apples', 'cakes']),
      fill(P(15), 'strong', 'To make you grow strong and ___.', 'smart', ['slow', 'small']),
      ask(P(15), 'why', { bn: 'সবজি খেলে কী হয়?', en: 'Why do we eat vegetables?' }, 'to grow strong', ['to feel sleepy', 'to get sick']),
    ],
  },
  16: numbers(16, 26, 30, '🎈'),

  // Unit 3: Commands, Instructions and Requests
  17: {
    steps: [read(['Raise your hand.', 'Sit down.', 'Stand up.', 'Clean the board.', 'Be quiet.', 'Close your book.', 'Come here.', 'Write your name.', 'Clap your hands.', 'Open your book.'])],
    quiz: [
      instruction(P(17), 'raise', '🙋', 'Raise your hand.', ['Clap your hands.', 'Sit down.']),
      instruction(P(17), 'clap', '👏', 'Clap your hands.', ['Raise your hand.', 'Be quiet.']),
      instruction(P(17), 'quiet', '🤫', 'Be quiet.', ['Come here.', 'Stand up.']),
      instruction(P(17), 'write', '✍️', 'Write your name.', ['Close your book.', 'Clap your hands.']),
      instruction(P(17), 'open', '📖', 'Open your book.', ['Clean the board.', 'Be quiet.']),
      instruction(P(17), 'sit', '🪑', 'Sit down.', ['Stand up.', 'Come here.']),
    ],
  },
  18: {
    steps: [read(['Draw a straight line.', 'Draw an arrow below the line.', 'Draw a circle.', 'Draw a flower. Colour it green and red.'])],
    quiz: [
      ask(P(18), 'circle', { bn: '"Draw a circle." কোনটি?', en: 'Which one is a circle?' }, e('⚪'), [e('🟥'), e('🔺')]),
      ask(P(18), 'arrow', { bn: '"arrow" কোনটি?', en: 'Which one is an arrow?' }, e('➡️'), [e('➖'), e('⭕')]),
      ask(P(18), 'line', { bn: '"a straight line" কোনটি?', en: 'Which one is a straight line?' }, e('➖'), [e('〰️'), e('⭕')]),
      ask(P(18), 'flower', { bn: '"a flower" কোনটি?', en: 'Which one is a flower?' }, e('🌷'), [e('🌳'), e('⭐')]),
      fill(P(18), 'below', 'Draw an arrow ___ the line.', 'below', ['circle', 'green']),
      fill(P(18), 'colour', '___ it green and red.', 'Colour', ['Draw', 'Close']),
    ],
  },
  19: {
    steps: [read(['Excuse me Rita.', 'Can I borrow your eraser, please?', 'Oh, yes. Why not? Here it is.', 'Thank you so much.', 'My pleasure.', 'Please show your ticket.', 'No littering, please.', 'Please turn off your phone here.', 'Please wash your hands clean.'])],
    quiz: [
      reply(P(19), 'borrow', 'Can I borrow your eraser, please?', 'Oh, yes. Why not? Here it is.', ['Goodbye.', 'I am seven.']),
      reply(P(19), 'thanks', 'Thank you so much.', 'My pleasure.', ['Excuse me.', 'Be quiet.']),
      ask(P(19), 'polite', { bn: 'কোনটি ভদ্রভাবে চাওয়া?', en: 'Which one is a polite request?' }, 'Can I borrow your pen, please?', ['Give me your pen!', 'Pen!']),
      ask(P(19), 'litter', { bn: 'ময়লা কোথায় ফেলব?', en: 'Where do we put rubbish?' }, e('🗑️'), [e('🛣️'), e('🏞️')]),
      ask(P(19), 'wash', { bn: '"Please wash your hands." কোনটি?', en: 'Which picture shows washing hands?' }, e('🧼'), [e('📵'), e('🎫')]),
      ask(P(19), 'phone', { bn: '"Please turn off your phone." কোনটি?', en: 'Which sign means "turn off your phone"?' }, e('📵'), [e('🧼'), e('🗑️')]),
    ],
  },

  // Unit 4: Asking and Answering Questions
  20: {
    steps: [read(['get up', 'brush teeth', 'have breakfast', 'go to school', 'play football', 'read book', 'go to bed'])],
    quiz: [
      ask(P(20), 'first', { bn: 'সকালে প্রথমে কী করি?', en: 'What do we do first in the morning?' }, 'get up', ['go to bed', 'play football']),
      ask(P(20), 'last', { bn: 'রাতে শেষে কী করি?', en: 'What do we do last at night?' }, 'go to bed', ['get up', 'have breakfast']),
      ask(P(20), 'brush', { bn: '"brush teeth" কোনটি?', en: 'Which picture shows "brush teeth"?' }, e('🪥'), [e('⚽'), e('🛏️')]),
      ask(P(20), 'football', { bn: '"play football" কোনটি?', en: 'Which picture shows "play football"?' }, e('⚽'), [e('📚'), e('🪥')]),
      ask(P(20), 'bed', { bn: '"go to bed" কোনটি?', en: 'Which picture shows "go to bed"?' }, e('🛏️'), [e('🏫'), e('🍳')]),
      ask(P(20), 'after-teeth', { bn: 'দাঁত মাজার পরে কী করি?', en: 'What do we do after brushing teeth?' }, 'have breakfast', ['go to bed', 'get up']),
    ],
  },
  21: {
    steps: [read(['a guava', 'a banana', 'an orange', 'a papaya', 'Do you like guavas?', "Yes, I do. Or, No, I don't. I like mangoes."])],
    quiz: [
      whatIsThis(P(21), ['a banana', '🍌'], ['a guava', 'a papaya']),
      whatIsThis(P(21), ['an orange', '🍊'], ['a banana', 'a guava']),
      whatIsThis(P(21), ['a mango', '🥭'], ['an orange', 'a papaya']),
      reply(P(21), 'like', 'Do you like bananas?', 'Yes, I do.', ['I am seven.', 'Goodbye.']),
      fill(P(21), 'an', 'This is ___ orange.', 'an', ['a', 'the two']),
      fill(P(21), 'dont', "No, I ___. I like mangoes.", "don't", ['do', 'am']),
    ],
  },
  22: {
    steps: [read(['Do you like kabadi?', "Yes, I do. Or, No, I don't.", 'Do you like cricket?', "Yes, I do. Or No, I don't. I like football.", 'Do you like to go on a picnic?', 'Do you like dancing?'])],
    quiz: [
      reply(P(22), 'cricket', 'Do you like cricket?', "Yes, I do.", ['I live in a village.', 'It is red.']),
      ask(P(22), 'cricket-pic', { bn: '"cricket" কোনটি?', en: 'Which one is cricket?' }, e('🏏'), [e('⚽'), e('💃')]),
      ask(P(22), 'football-pic', { bn: '"football" কোনটি?', en: 'Which one is football?' }, e('⚽'), [e('🏏'), e('🚌')]),
      ask(P(22), 'dance-pic', { bn: '"dancing" কোনটি?', en: 'Which one is dancing?' }, e('💃'), [e('🎤'), e('⚽')]),
      ask(P(22), 'sing-pic', { bn: '"singing" কোনটি?', en: 'Which one is singing?' }, e('🎤'), [e('💃'), e('🏏')]),
      fill(P(22), 'like', 'Do you ___ dancing?', 'like', ['live', 'do']),
    ],
  },
  23: {
    steps: [read(['What do you do in the morning?', 'I have breakfast in the morning.', 'How do you cross a road?', 'I cross a road using the foot over-bridge.', 'How do you cut your nails?', 'I cut my nails by a nail cutter.', 'What do you do in the evening?', 'I study in the evening.'])],
    quiz: [
      reply(P(23), 'morning', 'What do you do in the morning?', 'I have breakfast in the morning.', ['I go to bed in the morning.', 'I am fine.']),
      reply(P(23), 'road', 'How do you cross a road?', 'I cross a road using the foot over-bridge.', ['I cut my nails.', 'I run fast.']),
      reply(P(23), 'nails', 'How do you cut your nails?', 'I cut my nails by a nail cutter.', ['I bite my nails.', 'I study.']),
      reply(P(23), 'evening', 'What do you do in the evening?', 'I study in the evening.', ['I have breakfast.', 'I get up.']),
      ask(P(23), 'good', { bn: 'কোনটি ভালো অভ্যাস?', en: 'Which one is a good habit?' }, 'brushing teeth', ['biting nails', 'too much TV']),
      ask(P(23), 'bad', { bn: 'কোনটি খারাপ অভ্যাস?', en: 'Which one is a bad habit?' }, 'biting nails', ['washing hands', 'reading books']),
    ],
  },
  24: {
    steps: [read(['a village', 'a city', 'a small town', 'Where do you live?', 'I live in a village.', 'I live in a small town.', 'I live in Kushtia town.'])],
    quiz: [
      reply(P(24), 'where', 'Where do you live?', 'I live in a village.', ['I like football.', 'I am seven.']),
      ask(P(24), 'village', { bn: '"a village" কোনটি?', en: 'Which one is a village?' }, e('🏡'), [e('🏙️'), e('🏢')]),
      ask(P(24), 'city', { bn: '"a city" কোনটি?', en: 'Which one is a city?' }, e('🏙️'), [e('🏡'), e('🌾')]),
      fill(P(24), 'live', 'I ___ in a city.', 'live', ['like', 'love']),
      fill(P(24), 'where', '___ do you live?', 'Where', ['What', 'How']),
    ],
  },

  // Unit 5: Days of the Week
  25: {
    steps: [read(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'])],
    quiz: dayQuiz(25),
  },
  26: {
    steps: [read(['I look at my calendar and what do I see?', 'There are seven days in a row for me.', 'Sunday, Monday, Tuesday too', 'Wednesday, Thursday is next true.', 'Friday, Saturday come and then', 'Sunday comes around again.'])],
    quiz: [
      fill(P(26), 'seven', 'There are ___ days in a row for me.', 'seven', ['five', 'ten']),
      fill(P(26), 'tuesday', 'Sunday, Monday, ___ too', 'Tuesday', ['Friday', 'Saturday']),
      fill(P(26), 'again', 'Sunday comes around ___.', 'again', ['today', 'slow']),
      ask(P(26), 'calendar', { bn: 'দিন-তারিখ দেখি কোথায়?', en: 'Where do we look to see the days?' }, e('📅'), [e('🕰️'), e('📖')]),
      ask(P(26), 'after-sat', { bn: 'Saturday এর পরে কোন দিন?', en: 'Which day comes after Saturday?' }, 'Sunday', ['Friday', 'Monday']),
      ask(P(26), 'after-wed', { bn: 'Wednesday এর পরে কোন দিন?', en: 'Which day comes after Wednesday?' }, 'Thursday', ['Tuesday', 'Friday']),
    ],
  },
  27: {
    steps: [read(['How many days are there in a week?', '7 days.', 'What are they?', 'What day is today?', "It's Monday."])],
    quiz: [
      reply(P(27), 'how-many', 'How many days are there in a week?', '7 days.', ['5 days.', '10 days.']),
      reply(P(27), 'today', 'What day is today?', "It's Monday.", ["It's red.", "It's a cat."]),
      ask(P(27), 'tomorrow', { bn: 'আজ Monday হলে কাল কী?', en: 'If today is Monday, what is tomorrow?' }, 'Tuesday', ['Sunday', 'Friday']),
      ask(P(27), 'yesterday', { bn: 'আজ Friday হলে গতকাল কী ছিল?', en: 'If today is Friday, what was yesterday?' }, 'Thursday', ['Saturday', 'Monday']),
      ask(P(27), 'weekend', { bn: 'বাংলাদেশে সাপ্তাহিক ছুটি কোন দিন?', en: 'Which day is the weekly holiday in Bangladesh?' }, 'Friday', ['Monday', 'Wednesday']),
    ],
  },
  28: {
    steps: [read(['a seed', 'a flower pot', 'the sun', 'a water can', 'a plant'])],
    quiz: [
      whatIsThis(P(28), ['a plant', '🌱'], ['a seed', 'the sun']),
      whatIsThis(P(28), ['the sun', '☀️'], ['a plant', 'a flower pot']),
      whatIsThis(P(28), ['a flower pot', '🪴'], ['a water can', 'the sun']),
      ask(P(28), 'first', { bn: 'প্রথমে কী লাগে?', en: 'What do we need first?' }, 'a seed', ['a flower', 'a fruit']),
      ask(P(28), 'water', { bn: 'গাছে পানি দিই কী দিয়ে?', en: 'What do we use to water a plant?' }, 'a water can', ['a pen', 'a ball']),
    ],
  },
  29: {
    steps: [read(["On Sunday, Rima's father gives her a seed.", 'On Monday, Rima puts soil in a pot.', 'She then puts the seed into the soil.', 'Rima waters the seed on Tuesday.'])],
    quiz: [
      ask(P(29), 'sunday', { bn: 'রবিবারে রিমা কী পায়?', en: 'What does Rima get on Sunday?' }, 'a seed', ['a pot', 'a flower']),
      ask(P(29), 'who', { bn: 'রিমাকে বীজ কে দেন?', en: 'Who gives Rima a seed?' }, 'her father', ['her teacher', 'her brother']),
      ask(P(29), 'monday', { bn: 'সোমবারে রিমা কী করে?', en: 'What does Rima do on Monday?' }, 'She puts soil in a pot.', ['She waters the seed.', 'She goes to bed.']),
      ask(P(29), 'tuesday', { bn: 'রিমা কবে বীজে পানি দেয়?', en: 'When does Rima water the seed?' }, 'on Tuesday', ['on Sunday', 'on Friday']),
      fill(P(29), 'soil', 'She puts the seed into the ___.', 'soil', ['water', 'sun']),
    ],
  },
  30: {
    steps: [read(['On Sunday, I saw two eggs in the nest.', 'On Monday, there were two little birds instead.', 'On Tuesday, as the day began', 'the little birds twittered and sang.'])],
    quiz: [
      ask(P(30), 'eggs', { bn: 'রবিবারে বাসায় কয়টি ডিম ছিল?', en: 'How many eggs were in the nest on Sunday?' }, 'two', ['one', 'three']),
      ask(P(30), 'monday', { bn: 'সোমবারে বাসায় কী ছিল?', en: 'What was in the nest on Monday?' }, 'two little birds', ['two eggs', 'a cat']),
      ask(P(30), 'nest', { bn: '"nest" কোনটি?', en: 'Which one is a nest?' }, e('🪺'), [e('🌳'), e('🥚')]),
      fill(P(30), 'sang', 'The little birds twittered and ___.', 'sang', ['ran', 'slept']),
      ask(P(30), 'egg', { bn: '"egg" কোনটি?', en: 'Which one is an egg?' }, e('🥚'), [e('🐦'), e('🪺')]),
    ],
  },

  // Unit 6: Let's Play with Sounds
  31: soundLesson(31, 'first', [['ant', '🐜'], ['apple', '🍎'], ['mat'], ['man', '👨']], [['milk', '🥛'], ['ash']]),
  32: soundLesson(32, 'first', [['bag', '🎒'], ['fan', '🪭'], ['top'], ['cake', '🎂']], [['cot'], ['bed', '🛏️']], [
    ask(P(32), 'same-1', { bn: '"cot" আর "cat": প্রথম ধ্বনি এক?', en: 'Do "cot" and "cat" start with the same sound?' }, 'same', ['different']),
    ask(P(32), 'same-2', { bn: '"fan" আর "apple": প্রথম ধ্বনি এক?', en: 'Do "fan" and "apple" start with the same sound?' }, 'different', ['same']),
    ask(P(32), 'same-3', { bn: '"man" আর "men": প্রথম ধ্বনি এক?', en: 'Do "man" and "men" start with the same sound?' }, 'same', ['different']),
  ]),
  33: soundLesson(33, 'last', [['cat', '🐈'], ['bat', '🏏'], ['fan', '🪭'], ['van', '🚐']], []),
  34: soundLesson(34, 'last', [['red', '🔴'], ['ball', '⚽'], ['dog', '🐕'], ['bus', '🚌']], []),

  // Unit 7: Colours, Shapes and Signs
  35: {
    steps: [read(['Red, red, red. The rose is red.', 'Green, green, green. The parrot is green.', 'Blue, blue, blue. The sky is blue.', 'Violet, violet, violet. The balloon is violet.', 'Orange, orange, orange. The carrot is orange.', 'Yellow, yellow, yellow. The banana is yellow.', 'Indigo, indigo, indigo. The kite is indigo.'])],
    quiz: [
      colourOf(P(35), 'red', '🌹', ['green', 'blue']),
      colourOf(P(35), 'green', '🦜', ['red', 'yellow']),
      colourOf(P(35), 'yellow', '🍌', ['orange', 'blue']),
      colourOf(P(35), 'orange', '🥕', ['yellow', 'green']),
      colourOf(P(35), 'blue', '🟦', ['red', 'green']),
      colourOf(P(35), 'violet', '🟪', ['blue', 'red']),
      fill(P(35), 'sky', 'The sky is ___.', 'blue', ['red', 'yellow']),
    ],
  },
  36: {
    steps: [read(['Do you know? Do you know?', 'Seven colours make a rainbow?', 'Red, orange and yellow,', 'Green and blue,', 'Violet, indigo too!', 'Raindrops and sunlight', 'Make the colours look so bright!'])],
    quiz: [
      ask(P(36), 'how-many', { bn: 'রংধনুতে কয়টি রং?', en: 'How many colours make a rainbow?' }, 'seven', ['five', 'three']),
      ask(P(36), 'rainbow', { bn: '"rainbow" কোনটি?', en: 'Which one is a rainbow?' }, e('🌈'), [e('☀️'), e('☁️')]),
      fill(P(36), 'yellow', 'Red, orange and ___,', 'yellow', ['pink', 'black']),
      fill(P(36), 'indigo', 'Violet, ___ too!', 'indigo', ['white', 'brown']),
      ask(P(36), 'make', { bn: 'রংধনু তৈরি হয় কী দিয়ে?', en: 'What makes a rainbow?' }, 'raindrops and sunlight', ['wind and sand', 'the moon']),
      ask(P(36), 'not', { bn: 'কোন রংটি রংধনুতে নেই?', en: 'Which colour is not in the rainbow?' }, 'black', ['red', 'green']),
    ],
  },
  37: {
    steps: [read(['circle', 'square', 'triangle', 'rectangle'])],
    quiz: [
      ask(P(37), 'circle', { bn: 'কোনটি circle?', en: 'Which one is a circle?' }, e('🔴'), [e('🟦'), e('🔺')]),
      ask(P(37), 'square', { bn: 'কোনটি square?', en: 'Which one is a square?' }, e('🟦'), [e('🔴'), e('🔺')]),
      ask(P(37), 'triangle', { bn: 'কোনটি triangle?', en: 'Which one is a triangle?' }, e('🔺'), [e('🟦'), e('🔴')]),
      ask(P(37), 'name-tri', { bn: 'এই আকারের নাম কী?', en: 'What is this shape?' }, 'triangle', ['circle', 'square'], e('🔺')),
      ask(P(37), 'name-circle', { bn: 'এই আকারের নাম কী?', en: 'What is this shape?' }, 'circle', ['rectangle', 'triangle'], e('🟠')),
      ask(P(37), 'clock', { bn: 'ঘড়ির মুখ কোন আকারের?', en: 'What shape is the clock face?' }, 'circle', ['triangle', 'square'], e('🕒')),
    ],
  },
  38: {
    steps: [read(['I am Mr. Shape, look at me.', 'I have circles, squares, triangles and rectangles', 'As many as there could be.', 'My eyes are round and so is my face,', "My body is square if you haven't noticed, in case.", 'My arms are rectangles and so are my legs.', 'My hands are circles and my feet are triangles, you see.'], { bn: 'ছড়া: Mr. Shape', en: 'Rhyme: Mr. Shape' })],
    quiz: [
      ask(P(38), 'face', { bn: 'মিস্টার শেপের মুখ কেমন?', en: "What shape is Mr. Shape's face?" }, 'round', ['square', 'triangle']),
      ask(P(38), 'body', { bn: 'মিস্টার শেপের শরীর কোন আকারের?', en: "What shape is Mr. Shape's body?" }, 'square', ['circle', 'triangle']),
      ask(P(38), 'arms', { bn: 'হাত-পা কোন আকারের?', en: 'What shape are his arms and legs?' }, 'rectangles', ['circles', 'triangles']),
      ask(P(38), 'feet', { bn: 'পায়ের পাতা কোন আকারের?', en: 'What shape are his feet?' }, 'triangles', ['squares', 'circles']),
      ask(P(38), 'hands', { bn: 'হাতের পাতা কোন আকারের?', en: 'What shape are his hands?' }, 'circles', ['rectangles', 'triangles']),
    ],
  },
  39: {
    steps: [read(['tall', 'short', 'big', 'small', 'fat', 'thin', 'a tall man', 'a short man', 'a big pot', 'a small pot', 'a fat cow', 'a thin cow'])],
    quiz: [
      ask(P(39), 'big', { bn: 'কোনটি big?', en: 'Which one is big?' }, e('🐘'), [e('🐁'), e('🐜')]),
      ask(P(39), 'small', { bn: 'কোনটি small?', en: 'Which one is small?' }, e('🐜'), [e('🐘'), e('🐄')]),
      ask(P(39), 'tall', { bn: 'কোনটি tall?', en: 'Which one is tall?' }, e('🦒'), [e('🐕'), e('🐢')]),
      ask(P(39), 'opp-big', { bn: '"big" এর উল্টো কী?', en: 'What is the opposite of "big"?' }, 'small', ['tall', 'fat']),
      ask(P(39), 'opp-tall', { bn: '"tall" এর উল্টো কী?', en: 'What is the opposite of "tall"?' }, 'short', ['thin', 'big']),
      ask(P(39), 'opp-fat', { bn: '"fat" এর উল্টো কী?', en: 'What is the opposite of "fat"?' }, 'thin', ['small', 'short']),
    ],
  },
  40: {
    steps: [read(['Red light, red light,', 'What do you say?', 'I say stop, and stop right away.', 'Yellow light, yellow light,', 'What do you mean?', 'I mean wait, till the light is green.', 'Green light, green light,', 'What do you say?', 'I say go, go right away.'])],
    quiz: [
      ask(P(40), 'red', { bn: 'লাল বাতি মানে কী?', en: 'What does the red light say?' }, 'stop', ['go', 'wait'], e('🔴')),
      ask(P(40), 'yellow', { bn: 'হলুদ বাতি মানে কী?', en: 'What does the yellow light mean?' }, 'wait', ['go', 'stop'], e('🟡')),
      ask(P(40), 'green', { bn: 'সবুজ বাতি মানে কী?', en: 'What does the green light say?' }, 'go', ['stop', 'wait'], e('🟢')),
      ask(P(40), 'cross', { bn: 'রাস্তা পার হই কোথা দিয়ে?', en: 'Where do we cross the road?' }, 'at the zebra crossing', ['in the middle of the road', 'between cars']),
      ask(P(40), 'traffic', { bn: '"traffic light" কোনটি?', en: 'Which one is a traffic light?' }, e('🚦'), [e('🚗'), e('🚸')]),
    ],
  },

  // Unit 8: My Family, Friends and I
  41: {
    steps: [read(['My name is Mita. I am seven years old.', 'I am a student. I am in class 2.', 'I go to school everyday.', 'I do my homework in the evening.', 'I like to draw pictures and colour them.', 'I have a brother. I love to play with him.'], { bn: 'পড়ি: Myself', en: 'Read: Myself' })],
    quiz: [
      ask(P(41), 'name', { bn: 'মেয়েটির নাম কী?', en: "What is the girl's name?" }, 'Mita', ['Rima', 'Rita']),
      ask(P(41), 'age', { bn: 'মিতার বয়স কত?', en: 'How old is Mita?' }, 'seven', ['six', 'ten']),
      ask(P(41), 'class', { bn: 'মিতা কোন শ্রেণিতে পড়ে?', en: 'Which class is Mita in?' }, 'class 2', ['class 1', 'class 5']),
      ask(P(41), 'homework', { bn: 'মিতা কখন বাড়ির কাজ করে?', en: 'When does Mita do her homework?' }, 'in the evening', ['in the morning', 'at night']),
      ask(P(41), 'likes', { bn: 'মিতা কী করতে ভালোবাসে?', en: 'What does Mita like to do?' }, 'draw pictures', ['sing songs', 'play cricket']),
      reply(P(41), 'who', 'Hello, I am Mita. I am 7 years old. Who are you?', 'Hello, I am Rafi. I am 6 years old.', ['It is a cat.', 'Goodbye.']),
    ],
  },
  42: {
    steps: [read(["My mother's name is Rahela Khatun.", 'She is a health worker.', 'She rides a motorbike.', 'She goes from one house to another to monitor the health of the women in the village.', 'She takes care of our family.', 'She is a very good person. I love my mother.'], { bn: 'পড়ি: My mother', en: 'Read: My mother' })],
    quiz: [
      ask(P(42), 'name', { bn: 'মায়ের নাম কী?', en: "What is the mother's name?" }, 'Rahela Khatun', ['Mita', 'Rima Akter']),
      ask(P(42), 'job', { bn: 'মা কী কাজ করেন?', en: 'What is she?' }, 'a health worker', ['a farmer', 'a teacher']),
      ask(P(42), 'ride', { bn: 'মা কিসে চড়েন?', en: 'What does she ride?' }, e('🛵'), [e('🚲'), e('🚌')]),
      ask(P(42), 'good', { bn: 'মা কেমন মানুষ?', en: 'What kind of person is she?' }, 'a very good person', ['a lazy person', 'an angry person']),
      fill(P(42), 'love', 'I ___ my mother.', 'love', ['ride', 'go']),
    ],
  },
  43: {
    steps: [read(["My father's name is Akbar Ali.", 'He is a farmer.', "He has no land to cultivate. He works on others' land.", 'He helps my mother at household chores.', 'He takes care of all the family members.', 'He looks after our animals too.'], { bn: 'পড়ি: My Father', en: 'Read: My Father' })],
    quiz: [
      ask(P(43), 'name', { bn: 'বাবার নাম কী?', en: "What's the name of Mita's father?" }, 'Akbar Ali', ['Kamal', 'Ashim']),
      ask(P(43), 'job', { bn: 'বাবা কী করেন?', en: 'What does he do?' }, 'He is a farmer.', ['He is a doctor.', 'He is a driver.']),
      ask(P(43), 'where', { bn: 'বাবা কোথায় কাজ করেন?', en: 'Where does he work?' }, "on others' land", ['in a shop', 'in a school']),
      ask(P(43), 'help', { bn: 'বাবা মাকে কীভাবে সাহায্য করেন?', en: 'How does he help her mother?' }, 'at household chores', ['by singing', 'by sleeping']),
      ask(P(43), 'farmer', { bn: '"farmer" কোনটি?', en: 'Which one is a farmer?' }, e('🧑‍🌾'), [e('🧑‍🏫'), e('🧑‍🍳')]),
    ],
  },
  44: {
    steps: [read(['This is my brother Kamal.', 'He is ten years old.', 'He is in class five.', 'He helps me with my homework.', 'He loves to play. We play together.', 'My brother helps our parents.', 'Our parents love us very much. We are a happy family.'], { bn: 'পড়ি: My brother', en: 'Read: My brother' })],
    quiz: [
      ask(P(44), 'name', { bn: 'ভাইয়ের নাম কী?', en: "What is the brother's name?" }, 'Kamal', ['Akbar', 'Nafis']),
      fill(P(44), 'old', 'Kamal is ___ years old.', 'ten', ['seven', 'five']),
      fill(P(44), 'class', 'He is in class ___.', 'five', ['two', 'ten']),
      fill(P(44), 'homework', 'He helps Mita with her ___.', 'homework', ['cooking', 'cows']),
      ask(P(44), 'family', { bn: 'তারা কেমন পরিবার?', en: 'What kind of family are they?' }, 'a happy family', ['a sad family', 'a big school']),
    ],
  },
  45: {
    steps: [read(['Come with me, and meet my family', 'Mother, father, sister, brother and me.', 'There are some more members I tell you', 'Grandpa, grandma, uncle, aunt and cousins too', 'We spend time together', 'And help one another.', 'I love them, and they love me', 'We are all a happy family.'], { bn: 'ছড়া: Family', en: 'Rhyme: Family' })],
    quiz: [
      fill(P(45), 'meet', 'Come with me, and meet my ___', 'family', ['school', 'garden']),
      fill(P(45), 'grandpa', '___, grandma, uncle, aunt and cousins too', 'Grandpa', ['Teacher', 'Doctor']),
      fill(P(45), 'help', 'And help one ___.', 'another', ['day', 'family']),
      ask(P(45), 'grandma', { bn: '"grandma" কে?', en: 'Who is "grandma"?' }, e('👵'), [e('👧'), e('👨')]),
      ask(P(45), 'uncle', { bn: '"uncle" মানে কে?', en: 'Who is "uncle"?' }, 'চাচা / মামা', ['বোন', 'দাদি']),
      ask(P(45), 'happy', { bn: 'আমরা কেমন পরিবার?', en: 'What kind of family are we?' }, 'a happy family', ['a sad family', 'a lonely family']),
    ],
  },

  // Unit 9: Animals and Birds
  46: {
    steps: [read(['tiger', 'dog', 'monkey', 'cow', 'deer', 'parrot', 'crow'])],
    quiz: [
      hearPick(P(46), ['tiger', '🐅'], [['dog', '🐕'], ['deer', '🦌'], ['cow', '🐄']]),
      hearPick(P(46), ['parrot', '🦜'], [['crow', '🐦‍⬛'], ['monkey', '🐒'], ['dog', '🐕']]),
      whatIsThis(P(46), ['monkey', '🐒'], ['tiger', 'deer']),
      whatIsThis(P(46), ['deer', '🦌'], ['cow', 'dog']),
      whatIsThis(P(46), ['crow', '🐦‍⬛'], ['parrot', 'monkey']),
      ask(P(46), 'bird', { bn: 'কোনটি পাখি?', en: 'Which one is a bird?' }, 'parrot', ['tiger', 'cow']),
    ],
  },
  47: {
    steps: [read(['A dog eats meat.', 'A cow eats grass.', 'A monkey eats fruits, nuts, etc.', 'A parrot eats fruits.', 'A tiger eats meat.', 'A crow eats grains, insects, etc.', 'A deer eats grass, leaves, etc.'])],
    quiz: (
      [
        ['cow', '🐄', 'grass'],
        ['tiger', '🐅', 'meat'],
        ['parrot', '🦜', 'fruits'],
        ['crow', '🐦‍⬛', 'grains and insects'],
        ['monkey', '🐒', 'fruits and nuts'],
        ['deer', '🦌', 'grass and leaves'],
      ] as const
    ).map(([animal, emoji, food], i, all) =>
      ask(P(47), `food-${animal}`, { bn: `${animal} কী খায়?`, en: `What does a ${animal} eat?` }, food, pickOthers(all.map((a) => a[2] as string).filter((f) => !f.split(' ').some((t) => t !== 'and' && food.split(' ').includes(t))), [], 2, i), { pic: { emoji }, text: animal }),
    ),
  },
  48: {
    steps: [read(['A cow is a domestic animal.', 'A hen is a domestic bird.', 'We keep them in our houses.', 'The cow gives us milk. We drink milk.', 'The hen lays eggs for us. We eat eggs.'])],
    quiz: [
      ask(P(48), 'cow-gives', { bn: 'গরু আমাদের কী দেয়?', en: 'What does the cow give us?' }, e('🥛'), [e('🥚'), e('🍯')]),
      ask(P(48), 'hen-gives', { bn: 'মুরগি আমাদের কী দেয়?', en: 'What does the hen give us?' }, e('🥚'), [e('🥛'), e('🍎')]),
      fill(P(48), 'animal', 'A hen is a domestic ___.', 'bird', ['animal', 'fish']),
      fill(P(48), 'lays', 'It ___ eggs.', 'lays', ['lives', 'eats']),
      ask(P(48), 'domestic', { bn: 'কোনটি গৃহপালিত প্রাণী?', en: 'Which one is a domestic animal?' }, e('🐄'), [e('🐅'), e('🦁')]),
      ask(P(48), 'kind', { bn: 'গরু কোন ধরনের প্রাণী?', en: 'What kind of animal is the cow?' }, 'a domestic animal', ['a wild animal', 'a bird']),
    ],
  },
  49: {
    steps: [read(['Hey diddle, diddle', 'The cat, and the fiddle,', 'The cow jumped over the moon.', 'The little dog laughed to see such sport,', 'And the dish ran away with the spoon.'], { bn: 'ছড়া: Hey Diddle, Diddle', en: 'Rhyme: Hey Diddle, Diddle' })],
    quiz: [
      fill(P(49), 'fiddle', 'The cat, and the ___,', 'fiddle', ['spoon', 'moon']),
      fill(P(49), 'moon', 'The cow jumped over the ___.', 'moon', ['sun', 'tree']),
      fill(P(49), 'dog', 'The little ___ laughed to see such sport,', 'dog', ['cat', 'cow']),
      fill(P(49), 'spoon', 'And the dish ran away with the ___.', 'spoon', ['fiddle', 'dog']),
      ask(P(49), 'who-jumped', { bn: 'চাঁদের উপর দিয়ে কে লাফ দিল?', en: 'Who jumped over the moon?' }, e('🐄'), [e('🐈'), e('🐕')]),
      ask(P(49), 'laughed', { bn: 'কে হাসল?', en: 'Who laughed?' }, 'the little dog', ['the cow', 'the dish']),
    ],
  },

  // Unit 10: Story Time
  50: {
    steps: [read(['It is a hot summer day.', 'A crow is sitting on a branch of a tree. It is tired and thirsty.', 'It flies here and there. It is looking for water.', 'The crow suddenly sees a jar. It is under a nearby tree.', 'The crow flies to it quickly.', 'There is a little water in the jar. The crow drops pebbles into the jar.', 'The water comes up. The crow drinks and flies away.'], { bn: 'গল্প: The crow and the jar', en: 'Story: The crow and the jar' })],
    quiz: [
      ask(P(50), 'day', { bn: 'দিনটি কেমন ছিল?', en: 'What kind of day is it?' }, 'a hot summer day', ['a cold winter day', 'a rainy night']),
      ask(P(50), 'thirsty', { bn: 'কাকটির কী হয়েছিল?', en: 'How is the crow?' }, 'tired and thirsty', ['happy and full', 'sleepy']),
      ask(P(50), 'looking', { bn: 'কাক কী খুঁজছিল?', en: 'What is the crow looking for?' }, 'water', ['food', 'a nest']),
      ask(P(50), 'sees', { bn: 'কাক কী দেখতে পেল?', en: 'What does the crow see?' }, e('🏺'), [e('🍎'), e('🪺')]),
      ask(P(50), 'pebbles', { bn: 'কাক কলসিতে কী ফেলল?', en: 'What does the crow drop into the jar?' }, 'pebbles', ['leaves', 'seeds']),
      ask(P(50), 'lesson', { bn: 'গল্প থেকে কী শিখি?', en: 'What does the story teach us?' }, 'Think and you will find a way.', ['Always sleep.', 'Never drink water.']),
    ],
  },
  51: {
    steps: [read(['There is a pond in a village.', 'Some frogs are playing in the water.', 'The boys find some stones near the road.', 'They begin to throw them at the frogs.', 'But their cruel play kills one of the frogs.', 'A brave frog cries out, "Stop! Stop!"', '"Look at the dead frog. What is play to you is death to us."', 'The boys become very sad. "Sorry, dear Frog. We will never do it again."'], { bn: 'গল্প: The boys and the frogs', en: 'Story: The boys and the frogs' })],
    quiz: [
      ask(P(51), 'where', { bn: 'ব্যাঙগুলো কোথায় খেলছিল?', en: 'Where are the frogs playing?' }, 'in a pond', ['on a tree', 'in a house']),
      ask(P(51), 'throw', { bn: 'ছেলেরা কী ছুড়ছিল?', en: 'What do the boys throw?' }, 'stones', ['flowers', 'balls']),
      ask(P(51), 'brave', { bn: 'সাহসী ব্যাঙ কী বলল?', en: 'What does the brave frog cry out?' }, '"Stop! Stop!"', ['"Come here!"', '"Good morning!"']),
      ask(P(51), 'feel', { bn: 'শেষে ছেলেরা কেমন অনুভব করল?', en: 'How do the boys feel at the end?' }, 'very sad', ['very happy', 'hungry']),
      ask(P(51), 'say', { bn: 'ছেলেরা কী বলল?', en: 'What do the boys say?' }, '"Sorry, dear Frog."', ['"Let\'s play more."', '"Goodbye, pond."']),
      ask(P(51), 'moral', { bn: 'গল্পের শিক্ষা কী?', en: 'What is the moral of the story?' }, 'What is play to one can be death to other.', ['Frogs cannot swim.', 'Stones are fun.']),
    ],
  },
}

/** Days of the week. */
function dayQuiz(no: number): QuizItem[] {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const p = P(no)
  return [
    ask(p, 'count', { bn: 'সপ্তাহে কয়টি দিন?', en: 'How many days are there in a week?' }, 'seven', ['five', 'ten']),
    ask(p, 'first', { bn: 'তালিকার প্রথম দিন কোনটি?', en: 'Which day is first in the list?' }, 'Sunday', ['Monday', 'Friday']),
    ...[0, 2, 4].map((i) =>
      ask(p, `after-${days[i].toLowerCase()}`, { bn: `${days[i]} এর পরে কোন দিন?`, en: `Which day comes after ${days[i]}?` }, days[i + 1], pickOthers(days, [days[i + 1], days[i]], 2, i)),
    ),
    ask(p, 'shukrobar', { bn: 'শুক্রবারকে ইংরেজিতে কী বলে?', en: 'What is শুক্রবার in English?' }, 'Friday', ['Sunday', 'Saturday']),
    ask(p, 'robibar', { bn: 'রবিবারকে ইংরেজিতে কী বলে?', en: 'What is রবিবার in English?' }, 'Sunday', ['Monday', 'Tuesday']),
  ]
}

/** Beginning or end sounds. */
function soundLesson(no: number, where: 'first' | 'last', words: Word[], extra: Word[], more: QuizItem[] = []): LessonContent {
  const p = P(no)
  const all = [...words, ...extra]
  const sound = (w: string) => (where === 'first' ? w[0] : w[w.length - 1])
  const quiz: QuizItem[] = all.map((w, i) =>
    where === 'first'
      ? firstLetter(p, w, i)
      : ask(p, `end-${w[0]}`, { bn: `"${w[0]}" এর শেষ ধ্বনি কোনটি?`, en: `What is the end sound of "${w[0]}"?` }, sound(w[0]), pickOthers(['t', 'n', 'd', 'l', 'g', 's', 'm', 'p'], [sound(w[0])], 2, i), { pic: w[1] ? { emoji: w[1] } : undefined, text: w[0] }),
  )
  const withPic = words.filter((w) => w[1])
  withPic.slice(0, 2).forEach((w) => quiz.push(hearPick(p, w, withPic.filter((x) => x !== w))))
  return {
    steps: [read(all.map((w) => `${sound(w[0])}, ${w[0]}`), { bn: where === 'first' ? 'প্রথম ধ্বনি' : 'শেষ ধ্বনি', en: where === 'first' ? 'Beginning sounds' : 'End sounds' })],
    quiz: [...quiz, ...more],
  }
}
