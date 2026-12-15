/**
 * Class 1 English (English for Today): a quiz for every lesson, with the book's own words,
 * dialogues and rhymes. Letter lessons also get letter cards.
 */
import {
  ABC,
  ask,
  bigOf,
  countWord,
  digitWord,
  fill,
  hearLetter,
  hearNumber,
  hearPick,
  instruction,
  letterAfter,
  letterLesson,
  reply,
  smallOf,
  whatIsThis,
  type Word,
} from '../englishGen'
import { pickOthers } from '../build'
import type { LessonContent, QuizItem, Step } from '../types'

const P = (no: number) => `c1-english:${no}`

/** The book's words, two per letter (unit 2). */
export const bookWords: Word[] = [
  ['ant', '🐜'], ['apple', '🍎'], ['bat'], ['ball', '⚽'], ['cat', '🐈'], ['cow', '🐄'], ['dog', '🐕'], ['duck', '🦆'],
  ['egg', '🥚'], ['eagle', '🦅'], ['fish', '🐟'], ['frog', '🐸'], ['goat', '🐐'], ['girl', '👧'], ['hen', '🐔'], ['home', '🏠'],
  ['insects', '🐞'], ['ice', '🧊'], ['jug'], ['jeep', '🚙'], ['kite', '🪁'], ['kingfisher'], ['lotus', '🪷'], ['leaf', '🍃'],
  ['moon', '🌙'], ['mango', '🥭'], ['net'], ['nest', '🪺'], ['ox', '🐂'], ['oil'], ['pen', '🖊️'], ['pot'],
  ['quilt'], ['queen', '👸'], ['ruler', '📏'], ['rat', '🐀'], ['sun', '☀️'], ['sky'], ['tomato', '🍅'], ['turtle', '🐢'],
  ['umbrella', '☂️'], ['van'], ['water', '💧'], ['x-ray', '🩻'], ['yoke'], ['zebra', '🦓'],
]
const W = (...names: string[]) => names.map((n) => bookWords.find((w) => w[0] === n)!)

/** Letter cards for a letter lesson. */
const cards = (words: Word[]): Step => ({
  kind: 'letters',
  title: { bn: 'শুনি ও বলি', en: 'Look, listen and say' },
  letters: words.map(([word, emoji]) => ({
    letter: `${word[0]}${word[0].toUpperCase()}`,
    word,
    pic: emoji ? { emoji } : undefined,
    sentence: `${word[0].toUpperCase()} is for ${word}.`,
  })),
})

function letters(no: number, ls: string[], names: string[]): LessonContent {
  const words = W(...names)
  // One card per letter on the cards step (the first word), all words in the quiz.
  const first = ls.map((l) => words.find((w) => w[0].startsWith(l))!)
  return {
    steps: [cards(first), { kind: 'trace', title: { bn: 'লিখি', en: 'Write' }, glyphs: ls.flatMap((l) => [l.toUpperCase(), l]) }],
    quiz: letterLesson(P(no), ls, words, bookWords),
  }
}

const say = (lines: string[]): Step => ({ kind: 'read', title: { bn: 'শুনি ও বলি', en: 'Listen and say' }, lines, lang: 'en' })

function numbers(no: number, things: [string, number][]): LessonContent {
  const p = P(no)
  const quiz: QuizItem[] = []
  for (const [emoji, n] of things) {
    quiz.push(countWord(p, emoji, n), digitWord(p, n), hearNumber(p, n))
  }
  const top = Math.max(...things.map(([, n]) => n))
  if (top > 2) quiz.push(ask(p, 'next', { bn: `${top - 1} এর পরে কোন সংখ্যা?`, en: `What comes after ${top - 1}?` }, String(top), [String(top - 2), String(top + 1)]))
  return { steps: [say(things.map(([, n]) => `${n}. ${['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n]}`))], quiz }
}

const greetings = ['Good morning.', 'Goodbye.', 'Thank you.', 'I am fine.', 'Hello.']

export const c1EnglishLessons: Record<number, LessonContent> = {
  // Unit 1: Greetings and Farewells
  1: {
    steps: [say(['Good morning, good morning.', 'How are you? How are you?', 'I am fine.', 'Thank you.'])],
    quiz: [
      reply(P(1), 'gm', 'Good morning.', 'Good morning.', ['Goodbye.', 'Good night.']),
      reply(P(1), 'how', 'How are you?', 'I am fine. Thank you.', ['Good morning.', 'Goodbye.']),
      ask(P(1), 'when-gm', { bn: 'সকালে দেখা হলে কী বলি?', en: 'What do we say in the morning?' }, 'Good morning.', ['Goodbye.', 'Good night.']),
      fill(P(1), 'fine', 'I am ___.', 'fine', ['morning', 'bye']),
      fill(P(1), 'thank', '___ you.', 'Thank', ['Good', 'How']),
      ask(P(1), 'sun', { bn: 'এখন সকাল। কোন ছবিটি সকালের?', en: 'Which picture shows morning?' }, { pic: { emoji: '🌅' } }, [{ pic: { emoji: '🌙' } }, { pic: { emoji: '🌃' } }]),
    ],
  },
  2: {
    steps: [say(['Good morning, students.', 'Good morning, teacher.'])],
    quiz: [
      reply(P(2), 'students', 'Good morning, students.', 'Good morning, teacher.', ['Goodbye, teacher.', 'Hello, Rafi.']),
      reply(P(2), 'tuly', 'Good morning, Tuly.', 'Good morning, Rafi.', ['Goodbye, Rafi.', 'I am Tuly.']),
      fill(P(2), 'teacher', 'Good morning, ___.', 'teacher', ['fine', 'thank']),
      ask(P(2), 'who', { bn: '"Good morning, students." কে বলেন?', en: 'Who says "Good morning, students."?' }, 'the teacher', ['the students', 'a cat']),
      ask(P(2), 'greet', { bn: 'এটি একটি শুভেচ্ছা। কোনটি?', en: 'Which one is a greeting?' }, 'Good morning.', ['Sit down.', 'Open your book.']),
    ],
  },
  3: {
    steps: [say(['Hello, Raju.', 'Hello, Sheela.', 'How are you, Alam?', 'Fine, thanks.', 'I am fine. Thank you. And you?'])],
    quiz: [
      reply(P(3), 'hello', 'Hello, Raju.', 'Hello, Sheela.', ['Goodbye, Sheela.', 'Thank you.']),
      reply(P(3), 'how-alam', 'How are you, Alam?', 'Fine, thanks.', ['Hello.', 'Goodbye.']),
      reply(P(3), 'and-you', 'I am fine. Thank you. And you?', 'I am fine too. Thanks.', ['Good morning.', 'Goodbye.']),
      fill(P(3), 'how', '___ are you?', 'How', ['Who', 'Thank']),
      fill(P(3), 'thanks', 'Fine, ___.', 'thanks', ['hello', 'morning']),
    ],
  },
  4: {
    steps: [say(['How are you, Rita?', 'I am fine. Thank you. And you?', 'I am fine too. Thanks.'])],
    quiz: [
      reply(P(4), 'rita', 'How are you, Rita?', 'I am fine. Thank you. And you?', ['Goodbye, Rita.', 'Good morning, students.']),
      reply(P(4), 'too', 'I am fine. And you?', 'I am fine too. Thanks.', ['How are you?', 'Bye bye.']),
      fill(P(4), 'too', 'I am fine ___. Thanks.', 'too', ['you', 'how']),
      ask(P(4), 'fine', { bn: '"I am fine." মানে কী?', en: 'What does "I am fine." mean?' }, 'আমি ভালো আছি।', ['শুভ সকাল।', 'বিদায়।']),
      ask(P(4), 'thanks', { bn: '"Thank you" মানে কী?', en: 'What does "Thank you" mean?' }, 'ধন্যবাদ', ['বিদায়', 'শুভ সকাল']),
    ],
  },
  5: {
    steps: [say(["Goodbye, students. It's time to go.", 'Goodbye, teacher.', 'Bye, Ranu.', 'Bye bye, Robi.'])],
    quiz: [
      reply(P(5), 'students', "Goodbye, students. It's time to go.", 'Goodbye, teacher.', ['Good morning, teacher.', 'I am fine.']),
      reply(P(5), 'ranu', 'Bye, Ranu.', 'Bye bye, Robi.', ['Hello, Robi.', 'How are you?']),
      ask(P(5), 'when', { bn: 'বাড়ি যাওয়ার সময় কী বলি?', en: 'What do we say when we go home?' }, 'Goodbye.', ['Good morning.', 'How are you?']),
      ask(P(5), 'mean', { bn: '"Goodbye" মানে কী?', en: 'What does "Goodbye" mean?' }, 'বিদায়', ['ধন্যবাদ', 'শুভ সকাল']),
      fill(P(5), 'time', "It's time to ___.", 'go', ['fine', 'morning']),
      ask(P(5), 'which', { bn: 'কোনটি বিদায়ের কথা?', en: 'Which one do we say when we leave?' }, 'Bye bye.', greetings.filter((g) => g !== 'Goodbye.').slice(0, 2)),
    ],
  },
  6: {
    steps: [say(['Two little blackbirds', 'Sitting on a wall.', 'One called Peter,', 'One called Paul.', 'Fly away, Peter.', 'Fly away, Paul.', 'Goodbye, Peter,', 'Goodbye, Paul.'])],
    quiz: [
      fill(P(6), 'two', '___ little blackbirds', 'Two', ['Three', 'One']),
      fill(P(6), 'wall', 'Sitting on a ___.', 'wall', ['tree', 'chair']),
      fill(P(6), 'peter', 'One called ___,', 'Peter', ['Rafi', 'Tuly']),
      fill(P(6), 'paul', 'One called Peter, one called ___.', 'Paul', ['Peter', 'Ranu']),
      fill(P(6), 'fly', '___ away, Peter.', 'Fly', ['Sit', 'Come']),
      ask(P(6), 'birds', { bn: 'ছড়ায় কয়টি পাখি?', en: 'How many birds are in the rhyme?' }, 'two', ['one', 'three']),
      ask(P(6), 'colour', { bn: 'পাখিগুলো কোন রঙের?', en: 'What colour are the birds?' }, 'black', ['white', 'red']),
    ],
  },

  // Unit 2: Alphabet and Numbers
  7: {
    steps: [say(['a b c d e f g', 'h i j k l m n o p', 'q r s t u v', 'w x y z', 'Oh, dear me!', 'When shall I learn my a b c?'])],
    quiz: [
      ...['b', 'e', 'h', 'm', 'r', 'w'].map((l, i) => letterAfter(P(7), String.fromCharCode(l.charCodeAt(0) - 1), i)),
      ask(P(7), 'first', { bn: 'প্রথম বর্ণ কোনটি?', en: 'Which is the first letter?' }, 'a', ['z', 'm']),
      ask(P(7), 'last', { bn: 'শেষ বর্ণ কোনটি?', en: 'Which is the last letter?' }, 'z', ['a', 'y']),
      fill(P(7), 'abc', 'When shall I learn my a b ___?', 'c', ['d', 'z']),
      ask(P(7), 'how-many', { bn: 'ইংরেজিতে কয়টি বর্ণ?', en: 'How many letters are there in English?' }, '26', ['20', '30']),
    ],
  },
  8: letters(8, ['a', 'b'], ['ant', 'apple', 'bat', 'ball']),
  9: letters(9, ['c', 'd'], ['cat', 'cow', 'dog', 'duck']),
  10: numbers(10, [['⚽', 1], ['🐦', 2]]),
  11: {
    steps: [say(['Two little hands to', 'Clap, clap, clap.', 'Two little legs go', 'Tap, tap, tap.', 'Two little eyes are', 'Open wide.', 'One little head goes', 'Side to side.'])],
    quiz: [
      fill(P(11), 'clap', 'Two little hands to clap, clap, ___.', 'clap', ['tap', 'side']),
      fill(P(11), 'tap', 'Two little legs go tap, tap, ___.', 'tap', ['clap', 'wide']),
      fill(P(11), 'wide', 'Two little eyes are open ___.', 'wide', ['side', 'tap']),
      fill(P(11), 'head', 'One little ___ goes side to side.', 'head', ['hand', 'leg']),
      ask(P(11), 'hands', { bn: 'আমাদের কয়টি হাত?', en: 'How many hands do we have?' }, 'two', ['one', 'three']),
      ask(P(11), 'head-n', { bn: 'আমাদের কয়টি মাথা?', en: 'How many heads do we have?' }, 'one', ['two', 'three']),
      ask(P(11), 'clap-pic', { bn: 'কোন ছবিতে হাততালি?', en: 'Which picture shows "clap"?' }, { pic: { emoji: '👏' } }, [{ pic: { emoji: '👀' } }, { pic: { emoji: '🦵' } }]),
      ask(P(11), 'eyes-pic', { bn: '"eyes" কোনটি?', en: 'Which one is "eyes"?' }, { pic: { emoji: '👀' } }, [{ pic: { emoji: '✋' } }, { pic: { emoji: '🦵' } }]),
    ],
  },
  12: letters(12, ['e', 'f'], ['egg', 'eagle', 'fish', 'frog']),
  13: numbers(13, [['🇧🇩', 3], ['🪷', 4]]),
  14: {
    steps: [say(['1 cat, 2 cats.', 'Brown cat, white cat.', '3 cats, 4 cats.', 'Black cat, red cat.'])],
    quiz: [
      countWord(P(14), '🐈', 1),
      countWord(P(14), '🐈', 2),
      countWord(P(14), '🐈', 3),
      countWord(P(14), '🐈', 4),
      fill(P(14), 'brown', 'Brown cat, ___ cat.', 'white', ['black', 'blue']),
      fill(P(14), 'black', '___ cat, red cat.', 'Black', ['Green', 'Pink']),
      ask(P(14), 'cats', { bn: '"cats" মানে কী?', en: 'What does "cats" mean?' }, 'অনেকগুলো বিড়াল', ['একটি কুকুর', 'একটি বিড়াল']),
    ],
  },
  15: letters(15, ['g', 'h'], ['goat', 'girl', 'hen', 'home']),
  16: numbers(16, [['🐦', 5], ['🚃', 6]]),
  17: letters(17, ['i', 'j'], ['insects', 'ice', 'jug', 'jeep']),
  18: numbers(18, [['🌳', 7], ['🌼', 8]]),
  19: letters(19, ['k', 'l'], ['kite', 'kingfisher', 'lotus', 'leaf']),
  20: letters(20, ['m', 'n'], ['moon', 'mango', 'net', 'nest']),
  21: numbers(21, [['🍎', 9], ['⭐', 10]]),
  22: letters(22, ['o', 'p'], ['ox', 'oil', 'pen', 'pot']),
  23: letters(23, ['q', 'r'], ['quilt', 'queen', 'ruler', 'rat']),
  24: letters(24, ['s', 't'], ['sun', 'sky', 'tomato', 'turtle']),
  25: letters(25, ['u', 'v', 'w'], ['umbrella', 'van', 'water']),
  26: letters(26, ['x', 'y', 'z'], ['x-ray', 'yoke', 'zebra']),
  27: {
    steps: [{ kind: 'trace', title: { bn: 'a থেকে z লিখি', en: 'Write a to z' }, glyphs: ABC }],
    quiz: [
      ...['d', 'g', 'k', 'q', 'u', 'y'].map((l, i) => bigOf(P(27), l, i)),
      ...['b', 'h', 'n', 't'].map((l, i) => smallOf(P(27), l, i + 2)),
      ...['f', 'j', 'p', 'v'].map((l, i) => hearLetter(P(27), l, i + 4)),
      ...['c', 'l', 's', 'x'].map((l, i) => letterAfter(P(27), l, i)),
      ...W('apple', 'goat', 'moon', 'zebra').map((w, i) =>
        hearPick(P(27), w, pickOthers(bookWords.filter((x) => x[1]), [w], 3, i + 1)),
      ),
    ],
  },

  // Unit 3: Classroom Instructions
  28: {
    steps: [say(['Good morning, students.', 'Good morning, teacher.', 'Sit down, please.', 'Thank you.', 'Mouri, stand up, please. Now, come here.', 'Sure, teacher.'])],
    quiz: [
      instruction(P(28), 'sit', '🪑', 'Sit down, please.', ['Stand up, please.', 'Come in, please.']),
      instruction(P(28), 'stand', '🧍', 'Stand up, please.', ['Sit down, please.', 'Listen, please.']),
      instruction(P(28), 'listen', '👂', 'Listen, please.', ['Come here, please.', 'Sit down, please.']),
      instruction(P(28), 'come-in', '🚪', 'Come in, please.', ['Stand up, please.', 'Listen, please.']),
      reply(P(28), 'mouri', 'Mouri, stand up, please. Now, come here.', 'Sure, teacher.', ['Good morning.', 'Goodbye, teacher.']),
      reply(P(28), 'sit', 'Sit down, please.', 'Thank you.', ['Hello.', 'Bye bye.']),
    ],
  },
  29: {
    steps: [say(['Come here.', 'Go to your seat.', 'Thank you.', 'Show me your book, please.', 'Open your book, please.', 'Open your bag, please.', 'Go to the door, please.'])],
    quiz: [
      instruction(P(29), 'book', '📖', 'Open your book, please.', ['Open your bag, please.', 'Go to the door, please.']),
      instruction(P(29), 'bag', '🎒', 'Open your bag, please.', ['Open your book, please.', 'Go to your seat, please.']),
      instruction(P(29), 'door', '🚪', 'Go to the door, please.', ['Show me your book, please.', 'Sit down, please.']),
      reply(P(29), 'show', 'Show me your book, please.', 'Sure, teacher.', ['Goodbye.', 'Good morning.']),
      ask(P(29), 'simon', { bn: '"Simon says" খেলায় কখন কাজটি করবে?', en: 'In "Simon says", when do you do it?' }, 'When I hear "Simon says"', ['Every time', 'Never']),
      fill(P(29), 'seat', 'Go to your ___, please.', 'seat', ['book', 'morning']),
    ],
  },
  30: {
    steps: [
      say(['Look at the board.', 'Look at the picture.', "Say 'A' with me.", "Write 'A', please.", 'Look at the number.', 'Listen, please.']),
      say(['Head, shoulders, knees and toes,', 'Knees and toes.', 'Head, shoulders, knees and toes,', 'Knees and toes.', 'And eyes and ears', 'And mouth and nose.', 'Head, shoulders, knees and toes,', 'Knees and toes.']),
    ],
    quiz: [
      instruction(P(30), 'write', '✍️', "Write 'A', please.", ['Look at the picture.', 'Listen, please.']),
      instruction(P(30), 'board', '🧑‍🏫', 'Look at the board.', ['Open your bag, please.', 'Go to the door, please.']),
      ask(P(30), 'nose', { bn: '"nose" কোনটি?', en: 'Which one is the nose?' }, { pic: { emoji: '👃' } }, [{ pic: { emoji: '👂' } }, { pic: { emoji: '👁️' } }, { pic: { emoji: '👄' } }]),
      ask(P(30), 'ear', { bn: '"ear" কোনটি?', en: 'Which one is the ear?' }, { pic: { emoji: '👂' } }, [{ pic: { emoji: '👃' } }, { pic: { emoji: '🦶' } }, { pic: { emoji: '✋' } }]),
      ask(P(30), 'hand', { bn: '"hand" কোনটি?', en: 'Which one is the hand?' }, { pic: { emoji: '✋' } }, [{ pic: { emoji: '🦶' } }, { pic: { emoji: '👂' } }, { pic: { emoji: '👄' } }]),
      ask(P(30), 'leg', { bn: '"leg" কোনটি?', en: 'Which one is the leg?' }, { pic: { emoji: '🦵' } }, [{ pic: { emoji: '💪' } }, { pic: { emoji: '👃' } }, { pic: { emoji: '👁️' } }]),
      fill(P(30), 'song', 'Head, shoulders, knees and ___.', 'toes', ['nose', 'eyes']),
      fill(P(30), 'mouth', 'And mouth and ___.', 'nose', ['toes', 'hair']),
    ],
  },

  // Unit 4: Questions and Answers
  31: {
    steps: [say(["Hi! I'm your English teacher. What's your name?", "Hi, I'm Rita.", "Hi! I'm Nue Ching. What's your name?", "Hi, Nue Ching. I'm Nafis."])],
    quiz: [
      reply(P(31), 'name', "What's your name?", "I'm Rita.", ['I am fine.', 'Goodbye.']),
      reply(P(31), 'nue', "Hi! I'm Nue Ching. What's your name?", "Hi, Nue Ching. I'm Nafis.", ['Good morning, teacher.', 'Sit down, please.']),
      fill(P(31), 'whats', "What's your ___?", 'name', ['book', 'fine']),
      fill(P(31), 'im', "Hi, ___ Rita.", "I'm", ['you', 'how']),
      ask(P(31), 'mean', { bn: '"What\'s your name?" মানে কী?', en: 'What does "What\'s your name?" mean?' }, 'তোমার নাম কী?', ['তুমি কেমন আছ?', 'বিদায়।']),
    ],
  },
  32: {
    steps: [say(["What's this?", 'a river', 'a house', 'a boat', 'a net', 'a field'])],
    quiz: [
      whatIsThis(P(32), ['a river', '🏞️'], ['a house', 'a boat']),
      whatIsThis(P(32), ['a house', '🏠'], ['a boat', 'a kite']),
      whatIsThis(P(32), ['a boat', '⛵'], ['a river', 'a house']),
      whatIsThis(P(32), ['a kite', '🪁'], ['a boat', 'a tree']),
      whatIsThis(P(32), ['a tree', '🌳'], ['a river', 'a kite']),
      hearPick(P(32), ['a boat', '⛵'], [['a house', '🏠'], ['a tree', '🌳']]),
    ],
  },
  33: {
    steps: [say(["What's this?", 'a zebra crossing', 'a footpath', 'a bus', 'a car', 'a building'])],
    quiz: [
      whatIsThis(P(33), ['a bus', '🚌'], ['a car', 'a boat']),
      whatIsThis(P(33), ['a car', '🚗'], ['a bus', 'a house']),
      whatIsThis(P(33), ['a building', '🏢'], ['a bus', 'a river']),
      ask(P(33), 'zebra', { bn: 'রাস্তা পার হই কোথা দিয়ে?', en: 'Where do we cross the road?' }, 'a zebra crossing', ['a river', 'a roof']),
      ask(P(33), 'footpath', { bn: 'হাঁটার পথকে কী বলে?', en: 'Where do we walk beside the road?' }, 'a footpath', ['a bus', 'a pond']),
      hearPick(P(33), ['a bus', '🚌'], [['a car', '🚗'], ['a boat', '⛵']]),
    ],
  },
  34: {
    steps: [say(["What's this?", 'a mat', 'a hen', 'a goat', 'a tube well', 'a cow'])],
    quiz: [
      whatIsThis(P(34), ['a hen', '🐔'], ['a goat', 'a cow']),
      whatIsThis(P(34), ['a goat', '🐐'], ['a hen', 'a duck']),
      whatIsThis(P(34), ['a cow', '🐄'], ['a goat', 'a cat']),
      whatIsThis(P(34), ['a duck', '🦆'], ['a hen', 'a cow']),
      hearPick(P(34), ['a goat', '🐐'], [['a cow', '🐄'], ['a hen', '🐔']]),
      ask(P(34), 'mat', { bn: 'বসার জন্য মেঝেতে বিছাই কী?', en: 'What do we sit on, on the floor?' }, 'a mat', ['a hen', 'a pond']),
    ],
  },
  35: {
    steps: [say(["What's this?", 'a table', 'a duster', 'a clock', 'a board', 'a pen', 'a book'])],
    quiz: [
      whatIsThis(P(35), ['a book', '📕'], ['a pen', 'a table']),
      whatIsThis(P(35), ['a pen', '🖊️'], ['a book', 'a clock']),
      whatIsThis(P(35), ['a clock', '🕒'], ['a table', 'a pen']),
      whatIsThis(P(35), ['a chair', '🪑'], ['a table', 'a book']),
      hearPick(P(35), ['a clock', '🕒'], [['a book', '📕'], ['a pen', '🖊️']]),
      ask(P(35), 'board', { bn: 'শিক্ষক কোথায় লেখেন?', en: 'Where does the teacher write?' }, 'on the board', ['on the floor', 'on the fan']),
    ],
  },
  36: {
    steps: [say(["Hi, I'm Rafi. What's your name?", "What's this?", 'a cow', 'a bus'])],
    quiz: [
      whatIsThis(P(36), ['a cow', '🐄'], ['a bus', 'a book']),
      whatIsThis(P(36), ['a bus', '🚌'], ['a cow', 'a boat']),
      whatIsThis(P(36), ['a boat', '⛵'], ['a bus', 'a hen']),
      whatIsThis(P(36), ['a book', '📕'], ['a boat', 'a clock']),
      reply(P(36), 'name', "Hi, I'm Rafi. What's your name?", "I'm Mina.", ['It is a cow.', 'Goodbye.']),
      reply(P(36), 'this', "What's this?", 'a hen', ['I am fine.', 'Thank you.'], ),
    ].map((q, i) => (i === 5 ? { ...q, show: { pic: { emoji: '🐔' }, text: "What's this?" } } : q)),
  },

  // Unit 5: Rhymes and Sounds
  37: {
    steps: [say(['The dog says woof, woof, woof, woof.', 'The cat says meow, meow, meow, meow.', 'The duck says quack, quack, quack, quack.', 'The hen says cluck, cluck, cluck, cluck.', 'The mouse says squeak, squeak, squeak, squeak.', 'The cow says moo, moo, moo, moo.'])],
    quiz: (
      [
        ['dog', '🐕', 'woof'],
        ['cat', '🐈', 'meow'],
        ['duck', '🦆', 'quack'],
        ['hen', '🐔', 'cluck'],
        ['mouse', '🐁', 'squeak'],
        ['cow', '🐄', 'moo'],
      ] as const
    ).map(([animal, emoji, sound], i, all) =>
      ask(P(37), `sound-${animal}`, { bn: `${animal} কী বলে?`, en: `What does the ${animal} say?` }, `${sound}, ${sound}`, pickOthers(all.map((a) => `${a[2]}, ${a[2]}`), [`${sound}, ${sound}`], 2, i), { pic: { emoji }, text: animal }),
    ),
  },
  38: {
    steps: [say(['Father Rabbit, Father Rabbit, where are you?', 'Here I am. Where do you live?', 'I live in a burrow.', 'Mummy Cow, Mummy Cow, where are you?', 'I live in a cowshed.', 'Brother Lion, I live in a den.', 'Sister Parrot, I live in a nest.', 'Baby Spider, I live in my web.', 'Dear Friend, I live in our house.'])],
    quiz: (
      [
        ['rabbit', '🐇', 'a burrow'],
        ['cow', '🐄', 'a cowshed'],
        ['lion', '🦁', 'a den'],
        ['parrot', '🦜', 'a nest'],
        ['spider', '🕷️', 'a web'],
      ] as const
    ).map(([animal, emoji, home], i, all) =>
      ask(P(38), `home-${animal}`, { bn: `${animal} কোথায় থাকে?`, en: `Where does the ${animal} live?` }, home, pickOthers(all.map((a) => a[2] as string), [home], 2, i), { pic: { emoji }, text: animal }),
    ).concat([
      hearPick(P(38), ['a monkey', '🐒'], [['a lion', '🦁'], ['a rabbit', '🐇']]),
      hearPick(P(38), ['a spider', '🕷️'], [['a cow', '🐄'], ['a monkey', '🐒']]),
    ]),
  },
  39: {
    steps: [say(['Grandmother', 'Grandfather', 'Father', 'Mother', 'Brother', 'Sister'])],
    quiz: [
      ask(P(39), 'mother', { bn: '"Mother" মানে কে?', en: 'Who is "Mother"?' }, 'মা', ['বাবা', 'বোন']),
      ask(P(39), 'father', { bn: '"Father" মানে কে?', en: 'Who is "Father"?' }, 'বাবা', ['মা', 'ভাই']),
      ask(P(39), 'brother', { bn: '"Brother" মানে কে?', en: 'Who is "Brother"?' }, 'ভাই', ['বোন', 'দাদা']),
      ask(P(39), 'sister', { bn: '"Sister" মানে কে?', en: 'Who is "Sister"?' }, 'বোন', ['ভাই', 'মা']),
      ask(P(39), 'grandmother', { bn: '"Grandmother" কোনটি?', en: 'Which one is Grandmother?' }, { pic: { emoji: '👵' } }, [{ pic: { emoji: '👧' } }, { pic: { emoji: '👨' } }]),
      ask(P(39), 'grandfather', { bn: '"Grandfather" কোনটি?', en: 'Which one is Grandfather?' }, { pic: { emoji: '👴' } }, [{ pic: { emoji: '👦' } }, { pic: { emoji: '👩' } }]),
      reply(P(39), 'who', 'Who is this?', 'Father', ['a cow', 'Good morning.']),
    ].map((q) => (q.id.endsWith('reply-who') ? { ...q, show: { pic: { emoji: '👨' }, text: 'Who is this?' } } : q)),
  },
}
