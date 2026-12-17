/** Class 3 English, 2026 edition. Original companion practice follows the book's unit order. */
import { ask } from '../englishGen'
import type { Bi } from '../../../lib/types'
import type { LessonContent, QuizItem, Step } from '../types'

type Question = [key: string, bn: string, en: string, right: string, wrong1: string, wrong2: string]
const read = (title: Bi, lines: string[]): Step => ({ kind: 'read', title, lines, lang: 'en' })
function lesson(no: number, lines: string[], practice: string[], questions: Question[], teacherNotes: Bi, extra: Step[] = []): LessonContent {
  return {
    steps: [read({ bn: 'শুনি ও বুঝি', en: 'Listen and understand' }, lines), read({ bn: 'নিজে বলি ও লিখি', en: 'Speak and write' }, practice), ...extra],
    quiz: questions.map(([key, bn, en, right, ...wrong]) => ask(`c3-english:${no}`, key, { bn, en }, right, wrong)),
    teacherNotes,
  }
}

const small = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
]
const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
function numberWord(n: number): string {
  if (n < 20) return small[n]
  if (n === 100) return 'one hundred'
  return tens[Math.floor(n / 10)] + (n % 10 ? `-${small[n % 10]}` : '')
}
function numbers(no: number, from: number, to: number): LessonContent {
  const values = Array.from({ length: to - from + 1 }, (_, i) => from + i)
  const quiz: QuizItem[] = values.flatMap((n) => {
    const others = [(n % 100) + 1, ((n + 8) % 100) + 1]
    return [
      ask(`c3-english:${no}`, `word-${n}`, { bn: `${n} সংখ্যাটি ইংরেজিতে কোনটি?`, en: `Which word names ${n}?` }, numberWord(n), others.map(numberWord)),
      ask(`c3-english:${no}`, `digit-${n}`, { bn: `“${numberWord(n)}” কোন সংখ্যা?`, en: `Which number is “${numberWord(n)}”?` }, String(n), others.map(String)),
    ]
  })
  return {
    steps: [
      ...Array.from({ length: Math.ceil(values.length / 10) }, (_, i) =>
        read(
          { bn: 'সংখ্যা শুনি ও পড়ি', en: 'Listen and read numbers' },
          values.slice(i * 10, i * 10 + 10).map((n) => `${n}: ${numberWord(n)}`),
        ),
      ),
      read({ bn: 'নিজে বলি ও লিখি', en: 'Speak and write' }, [
        'Choose five numbers from this lesson. Say their names.',
        'Write each number in digits and in words. Cover one side and check yourself.',
      ]),
    ],
    quiz,
    teacherNotes: {
      bn: `${from} থেকে ${to} পর্যন্ত সংখ্যা নিয়ে কার্ড বানান। আগে সংখ্যার নাম বলতে দিন, পরে অঙ্ক ও শব্দ মেলান। একবারে পাঁচটি করে নিন; ভুল হওয়া জোড়া আবার অনুশীলন করুন।`,
      en: `Make cards for ${from} to ${to}. Say each name, then match digits to words. Work with five at a time and revisit confused pairs. Pay attention to spellings such as forty and the hyphen in compound numbers.`,
    },
  }
}

export const c3EnglishLessons: Record<number, LessonContent> = {
  1: lesson(
    1,
    ['Fatiha and Sanjoy greet each other in the morning.', 'They ask each other their names and how they are.', 'Hello! How are you? I am fine, thank you.'],
    ['Greet a partner. Ask, “What is your name?”', 'Use a nickname in your answer. Then ask, “How are you?”'],
    [
      ['name', 'নাম জানতে কোন প্রশ্ন করি?', 'Which question asks a person’s name?', 'What is your name?', 'How are you?', 'Where is your book?'],
      ['morning', 'সকালে কোন শুভেচ্ছা জানাই?', 'Which greeting do we use in the morning?', 'Good morning.', 'Good night.', 'Goodbye.'],
      ['reply', 'How are you? প্রশ্নের উত্তর কোনটি?', 'Which answer fits “How are you?”', 'I am fine, thank you.', 'My name is Sanjoy.', 'It is a pen.'],
      ['sanjoy', 'ফাতিহা কার সঙ্গে কথা বলে?', 'Who does Fatiha talk to in activity A?', 'Sanjoy', 'Osman', 'Nusair'],
      ['thanks', 'I am good, ___। কোন শব্দটি বসবে?', 'Complete: I am good, ___.', 'thanks', 'name', 'book'],
    ],
    {
      bn: 'আগে পুরো কথোপকথন শোনান, তারপর পালা বদলে বলুন। মুখস্থ নামের বদলে ডাকনাম ব্যবহার করতে দিন। উত্তর দেওয়ার সময় দিন, উচ্চারণে ছোট ভুলে কথার প্রবাহ থামাবেন না।',
      en: 'Model the whole exchange, then swap roles. Use nicknames. Give time to respond and avoid interrupting the conversation for every small pronunciation error.',
    },
  ),
  2: lesson(
    2,
    ['Zahid likes cricket. Sakiba likes football.', 'English is Sakiba’s favourite subject. Zahid likes English too.', 'Favourite means most liked.'],
    ['Say your favourite game, colour and flower.', 'Ask a partner about a favourite subject. Notice one thing you both like.'],
    [
      ['favourite', 'Favourite শব্দের অর্থ কী?', 'What does favourite mean?', 'Most liked', 'Disliked', 'Forgotten'],
      ['zahid', 'জাহিদের প্রিয় খেলা কোনটি?', 'What is Zahid’s favourite game?', 'Cricket', 'Football', 'Chess'],
      ['sakiba', 'সাকিবা কোন খেলা পছন্দ করে?', 'Which game does Sakiba like?', 'Football', 'Cricket', 'Tennis'],
      ['subject', 'সাকিবার প্রিয় বিষয় কী?', 'What is Sakiba’s favourite subject?', 'English', 'Math', 'Science'],
      ['colour', 'পছন্দের রং জানাতে কোনটি বলব?', 'Which sentence tells a favourite colour?', 'Red is my favourite colour.', 'Football is my game.', 'Rose is my flower.'],
    ],
    {
      bn: 'নাম, খেলা, রং ও ফুল নিয়ে পালা করে নিজের বাক্য বলুন। শিশুর পছন্দ বইয়ের চরিত্রের মতো হওয়া জরুরি নয়। “And yours?” বলে প্রশ্ন ফিরিয়ে দিতে শেখান।',
      en: 'Take turns giving a name, game, colour and flower. The child’s preferences need not match the book. Practise returning a question with “And yours?”',
    },
  ),
  3: lesson(
    3,
    ['We can say good morning, good afternoon or good evening.', 'Faria introduces her cousin Rita to her friend Rahat.', 'Nice to meet you. Nice meeting you, too.'],
    ['Choose a greeting for morning, afternoon and evening.', 'Introduce two toy characters to each other.'],
    [
      ['afternoon', 'বিকেলে শিক্ষককে কী বলব?', 'How can we greet a teacher in the afternoon?', 'Good afternoon.', 'Good night.', 'Goodbye forever.'],
      ['evening', 'সন্ধ্যায় কোন শুভেচ্ছাটি মানায়?', 'Which greeting fits the evening?', 'Good evening.', 'Good morning.', 'Good night, see you tomorrow.'],
      ['rita', 'রিতা ফারিয়ার কে?', 'Who is Rita to Faria?', 'Her cousin', 'Her teacher', 'Her mother'],
      ['meet', 'Nice to meet you-এর উপযুক্ত উত্তর কী?', 'Which reply fits “Nice to meet you”?', 'Nice meeting you, too.', 'It is a table.', 'I have a red bag.'],
      ['introduce', 'অন্য কারও পরিচয় দিতে কোনটি বলব?', 'Which sentence introduces someone?', 'She is my cousin, Rita.', 'Good afternoon.', 'I am fine.'],
    ],
    {
      bn: 'দিনের তিনটি সময়ের ছবি বা অভিনয় ব্যবহার করে শুভেচ্ছা বেছে নিতে দিন। দুটি খেলনার পরিচয় করিয়ে পুরো ছোট কথোপকথন বলুন।',
      en: 'Use pictures or gestures for three times of day and choose greetings. Introduce two toys and practise the full short exchange.',
    },
  ),
  4: lesson(
    4,
    ['At the end of class, the teacher and students say goodbye.', 'Namira tells Rahat that she is going to buy medicines.', 'See you later is a friendly farewell.'],
    ['Act out leaving a classroom with a friend.', 'Say a greeting first and a farewell at the end.'],
    [
      ['leaving', 'বিদায়ের সময় কী বলি?', 'What do we say when leaving?', 'Goodbye.', 'Good morning.', 'Welcome.'],
      ['namira', 'নামিরা কী কিনতে যাচ্ছে?', 'What is Namira going to buy?', 'Medicines', 'Flowers', 'Books'],
      ['where', 'কোথায় যাচ্ছে জানতে কোন প্রশ্ন করি?', 'Which question asks where someone is going?', 'Where are you going?', 'What is your name?', 'How old are you?'],
      ['later', 'See you ___। বিদায়ের বাক্যটি পূরণ করো।', 'Complete the farewell: See you ___.', 'later', 'name', 'colour'],
      ['teacher', 'শিক্ষক Goodbye বললে কী উত্তর দেব?', 'How can students reply when the teacher says goodbye?', 'Goodbye, teacher.', 'My name is Rahat.', 'I like English.'],
    ],
    {
      bn: 'শ্রেণিকক্ষ ছাড়ার কথোপকথন অভিনয় করুন। ওষুধ কেনার ঘটনাটি গল্পের তথ্য হিসেবে রাখুন; শিশুকে একা ওষুধ কিনতে পাঠানোর অনুশীলন নয়।',
      en: 'Role-play leaving class. Treat the medicine purchase as a story detail, not an activity for a child to carry out alone.',
    },
  ),
  5: lesson(
    5,
    ['We say good night when saying goodbye at night.', 'Tomorrow means the day after today.', 'The song in the book is about going home after having fun.'],
    ['Make a short farewell for the end of a school day.', 'Say what you would say before going to bed.'],
    [
      ['night', 'রাতে বিদায় নিতে কোনটি বলি?', 'Which farewell fits bedtime?', 'Good night.', 'Good morning.', 'Good afternoon.'],
      ['tomorrow', 'Tomorrow মানে কী?', 'What does tomorrow mean?', 'The day after today', 'The day before today', 'This morning'],
      ['home', 'বইয়ের গানে কোথায় যাওয়ার সময় হয়েছে?', 'In the song, where is it time to go?', 'Home', 'To the market', 'To the river'],
      ['again', 'See you ___। আবার দেখা হওয়ার কথা বোঝাতে কী বসবে?', 'Complete: See you ___, meaning we will meet another time.', 'again', 'name', 'door'],
      ['fun', 'We had fun কথাটির অর্থ কী?', 'What does “We had fun” mean?', 'We enjoyed ourselves.', 'We lost our names.', 'We were asleep.'],
    ],
    {
      bn: 'বইয়ের গান শুনে বিদায়ের শব্দ খুঁজতে বলুন। দিনের শেষ ও ঘুমানোর আগের শুভেচ্ছার পার্থক্য নিয়ে ছোট অভিনয় করুন।',
      en: 'Find the farewell words in the song. Act out the difference between leaving at the end of the school day and saying goodbye at bedtime.',
    },
  ),
  6: numbers(6, 1, 30),
  7: lesson(
    7,
    ['Jerin is eight years old. She is in class three.', 'She goes to Mohonpur Government Primary School.', 'She lives with her family in Mohonpur.'],
    ['Find Jerin’s age, class and school in the book.', 'Introduce a pretend character using a nickname, age and class.'],
    [
      ['name', 'পাঠের মেয়েটির নাম কী?', 'What is the girl’s name?', 'Jerin', 'Faria', 'Anika'],
      ['age', 'জেরিনের বয়স কত?', 'How old is Jerin?', 'Eight', 'Six', 'Ten'],
      ['class', 'জেরিন কোন শ্রেণিতে পড়ে?', 'Which class is Jerin in?', 'Class three', 'Class one', 'Class five'],
      ['place', 'জেরিন কোথায় থাকে?', 'Where does Jerin live?', 'Mohonpur', 'Kushtia', 'Dhaka'],
      ['family', 'জেরিন কার সঙ্গে থাকে?', 'Who does Jerin live with?', 'Her family', 'Her teacher', 'Her classmates'],
    ],
    {
      bn: 'পাঠের তথ্য খুঁজে একটি ছোট ছক পূরণ করুন। নিজের তথ্যের বদলে কাল্পনিক চরিত্র ব্যবহার করুন; ঠিকানা বা বিদ্যালয়ের নাম অনলাইনে লিখতে হবে না।',
      en: 'Find the details in the text and fill in a small table. Use a fictional character for practice; do not enter a real address or school name online.',
    },
  ),
  8: lesson(
    8,
    ['Zabed introduces his friend Mahmud Hasan to Sabiha.', 'When we meet someone, we can greet them politely.', 'This is my friend. Nice to meet you.'],
    ['Introduce two toys using “This is”.', 'Swap roles and reply politely to the introduction.'],
    [
      ['introducer', 'মাহমুদের পরিচয় কে দেয়?', 'Who introduces Mahmud?', 'Zabed', 'Osman', 'Rahat'],
      ['friend', 'জাবেদের বন্ধুর নাম কী?', 'What is Zabed’s friend’s name?', 'Mahmud Hasan', 'Sanjoy', 'Sunil'],
      ['sabiha', 'মাহমুদকে কার সঙ্গে পরিচয় করানো হয়?', 'Who is Mahmud introduced to?', 'Sabiha', 'Jerin', 'Oyshi'],
      ['this', '___ is my friend। কোনটি বসবে?', 'Complete: ___ is my friend.', 'This', 'These', 'Those'],
      ['reply', 'নতুন পরিচয়ের পরে কোন কথাটি ভদ্র?', 'Which is polite after an introduction?', 'Nice to meet you.', 'Go away.', 'Give me your bag.'],
    ],
    {
      bn: 'তিনটি চরিত্র নিয়ে পরিচয় দেওয়ার অভিনয় করুন। একজন পরিচয় করাবে, অন্য দুজন শুভেচ্ছা জানাবে। পরে ভূমিকা বদলান।',
      en: 'Use three characters: one introduces the other two, who exchange greetings. Then rotate the roles.',
    },
  ),
  9: numbers(9, 11, 20),
  10: lesson(
    10,
    ['Rishat greets Sujana and asks her to play.', 'Sujana accepts the invitation and thanks him.', 'Would you like to play with me? Yes, I would like that.'],
    ['Invite a partner to draw or play together.', 'Practise both accepting and politely declining an invitation.'],
    [
      ['inviter', 'সুজনাকে খেলতে কে ডাকে?', 'Who invites Sujana to play?', 'Rishat', 'Zabed', 'Nusair'],
      ['invite', 'কোন বাক্যটি আমন্ত্রণ?', 'Which sentence is an invitation?', 'Would you like to play with me?', 'My name is Rishat.', 'The book is blue.'],
      ['accept', 'আমন্ত্রণ গ্রহণ করতে কোনটি বলব?', 'Which reply accepts an invitation?', 'Yes, I would like that, thank you.', 'No, thank you.', 'I cannot play now.'],
      ['decline', 'এখন খেলতে না চাইলে ভদ্রভাবে কী বলব?', 'How can you politely decline if you cannot play now?', 'Sorry, I cannot play now.', 'Go away!', 'You are bad.'],
      ['thanks', 'কৃতজ্ঞতা জানাতে কোনটি বলি?', 'Which words express thanks?', 'Thank you.', 'Stand up.', 'Go home.'],
    ],
    {
      bn: 'আমন্ত্রণ দেওয়া ও গ্রহণ করার পালা বদলান। ভদ্রভাবে না বলার অধিকারও আছে, তা বোঝান। পরে অন্য একটি খেলার প্রস্তাব দিতে বলুন।',
      en: 'Take turns inviting and accepting. Make room for a polite refusal too, then suggest another activity.',
    },
  ),
  11: numbers(11, 31, 50),
  12: lesson(
    12,
    ['Sabiha is a class three student. Her family has four members.', 'Her father is a teacher and her mother is a banker.', 'Her brother is one year old.'],
    ['Find the names of two jobs in the text.', 'Describe a pretend family in three sentences.'],
    [
      ['members', 'সাবিহার পরিবারে কতজন সদস্য?', 'How many members are in Sabiha’s family?', 'Four', 'Three', 'Six'],
      ['father', 'সাবিহার বাবা কী কাজ করেন?', 'What does Sabiha’s father do?', 'He is a teacher.', 'He is a farmer.', 'He is a doctor.'],
      ['mother', 'সাবিহার মা কী কাজ করেন?', 'What does Sabiha’s mother do?', 'She is a banker.', 'She is a nurse.', 'She is a teacher.'],
      ['brother', 'সাবিহার ভাইয়ের বয়স কত?', 'How old is Sabiha’s brother?', 'One year', 'Three years', 'Eight years'],
      ['student', 'সাবিহা সম্পর্কে কোনটি সত্য?', 'Which statement is true about Sabiha?', 'She is a student.', 'She is a banker.', 'She is a teacher.'],
    ],
    {
      bn: 'বইয়ের পরিবার ও শিশুর নিজের পরিবার আলাদা হতে পারে। আত্মীয়তার শব্দ ও পেশার শব্দ নিয়ে কথা বলুন। নিজের পরিবারের তথ্য বলতে না চাইলে কাল্পনিক পরিবার ব্যবহার করুন।',
      en: 'Families can differ from the one in the book. Practise family and occupation words. Use an imagined family if the child prefers not to describe their own.',
    },
  ),
  13: lesson(
    13,
    ['The rhyme names a window, a door, a roof and a floor.', 'A roof is at the top of a house. A floor is the surface we walk on.', 'It’s means it is. Here’s means here is.'],
    ['Draw a house on paper and label four parts.', 'Point to each part and say, “Here is a door” or “Here is a window”.'],
    [
      ['roof', 'ঘরের ওপরের অংশের ইংরেজি কী?', 'Which word names the top covering of a house?', 'Roof', 'Floor', 'Door'],
      ['floor', 'ঘরের কোন অংশের ওপর হাঁটি?', 'Which part of a room do we walk on?', 'Floor', 'Roof', 'Window'],
      ['door', 'ঘরে ঢুকতে সাধারণত কোনটি ব্যবহার করি?', 'What do we usually open to enter a house?', 'Door', 'Roof', 'Floor'],
      ['its', 'It’s-এর পূর্ণ রূপ কী?', 'What does “It’s” mean?', 'It is', 'It has been', 'They are'],
      ['heres', 'Here’s-এর পূর্ণ রূপ কী?', 'What does “Here’s” mean?', 'Here is', 'Here are', 'There is'],
    ],
    {
      bn: 'বাড়ির ছবি আঁকিয়ে অংশগুলো বলতে দিন। জানালা ও দরজার দিকে নিরাপদ দূরত্ব থেকে দেখান। পূর্ণ রূপ ও সংক্ষিপ্ত রূপ পালা করে বলুন।',
      en: 'Draw a house and name its parts. Point to a window and door from a safe place. Alternate full forms with contractions.',
    },
  ),
  14: lesson(
    14,
    ['Sunil and his best friend Rahat are both eight.', 'Rahat lives near Sunil’s house. They go to the same school.', 'Rahat is good at English. They play football in the afternoon.'],
    ['Describe a friend using two kind sentences.', 'Compare Sunil and Rahat: what do they have in common?'],
    [
      ['age', 'সুনীলের বয়স কত?', 'How old is Sunil?', 'Eight', 'Six', 'Ten'],
      ['friend', 'সুনীলের সবচেয়ে ভালো বন্ধু কে?', 'Who is Sunil’s best friend?', 'Rahat', 'Zabed', 'Rishat'],
      ['near', 'রাহাত কোথায় থাকে?', 'Where does Rahat live?', 'Near Sunil’s house', 'Inside the school', 'Far from Sunil’s house'],
      ['subject', 'রাহাত কোন বিষয়ে ভালো?', 'Which subject is Rahat good at?', 'English', 'Science', 'Math'],
      ['game', 'বিকেলে তারা কী খেলে?', 'What do they play in the afternoon?', 'Football', 'Cricket', 'Chess'],
    ],
    {
      bn: 'বই থেকে তথ্য খুঁজে উত্তর দিতে বলুন। বন্ধুর চেহারার বদলে পছন্দ, ভালো কাজ ও একসঙ্গে করা কাজ নিয়ে বর্ণনা করতে উৎসাহ দিন।',
      en: 'Find evidence for answers in the text. Encourage descriptions of interests, kindness and shared activities rather than appearance.',
    },
  ),
  15: numbers(15, 51, 70),
  16: lesson(
    16,
    ['Commands tell us what to do.', 'Keep your head upright. Look to the front. Keep your arms down.', 'Listen carefully and follow one instruction at a time.'],
    ['Give a partner two simple movement instructions.', 'Swap roles. Only make movements that feel comfortable.'],
    [
      ['head', 'Head upright মানে কী?', 'What does “Keep your head upright” mean?', 'Hold your head straight up.', 'Hide your head.', 'Lower your head.'],
      ['front', 'Look to the front বললে কোথায় তাকাব?', 'Where do you look when told “Look to the front”?', 'Ahead', 'Behind', 'At the floor'],
      ['down', 'Arms down-এর বিপরীত কোনটি?', 'Which is the opposite of “arms down”?', 'Arms up', 'Hands closed', 'Feet together'],
      ['heels', 'Heels শরীরের কোন অংশের সঙ্গে সম্পর্কিত?', 'Which body part has heels?', 'Feet', 'Hands', 'Head'],
      ['command', 'কোন বাক্যটি নির্দেশ?', 'Which sentence is a command?', 'Keep your body straight.', 'My name is Sunil.', 'This is my friend.'],
    ],
    {
      bn: 'নির্দেশ দিয়ে নিরাপদ ছোট নড়াচড়ার খেলা করুন। বসেও অংশ নেওয়া যাবে। কষ্ট বা মাথা ঘোরা হলে থামুন; শ্বাস ধরে রাখার খেলা করবেন না।',
      en: 'Use gentle movements, allowing seated participation. Stop if a movement is uncomfortable. Do not turn the breathing words into a breath-holding contest.',
    },
  ),
  17: lesson(
    17,
    ['The lesson gives instructions for making a paper kite.', 'First fold the paper. Later add a tail and attach the string.', 'Words such as first, next and finally help us explain an order.'],
    ['Tell a partner the steps in the book in the correct order.', 'Draw a kite and label the paper, tail and string.'],
    [
      ['object', 'এই পাঠে কী বানানোর নির্দেশ আছে?', 'What do the instructions explain how to make?', 'A kite', 'A boat', 'A box'],
      ['first', 'কাগজ দিয়ে প্রথমে কী করতে হয়?', 'What is the first step with the paper?', 'Fold it in half.', 'Throw it away.', 'Tie it to a tree.'],
      ['tail', 'ঘুড়িতে কোন অংশ যোগ করতে বলা হয়েছে?', 'Which part is added to the kite?', 'A tail', 'A wheel', 'A handle'],
      ['string', 'ছিদ্র দিয়ে কী পরানো হয়?', 'What goes through the hole?', 'String', 'A leaf', 'A book'],
      ['order', 'কাজের শেষ ধাপ বোঝাতে কোন শব্দটি মানায়?', 'Which word introduces the last step?', 'Finally', 'First', 'Before'],
    ],
    {
      bn: 'শিশু ধাপ বলবে, বড়রা কাগজ ভাঁজ করবেন। স্ট্যাপলার বা ছিদ্র করার যন্ত্র বড়রা ব্যবহার করবেন। ঘরের ভেতরে কাগজের মডেল দেখুন; ছাদ বা বিদ্যুতের তারের কাছে ঘুড়ি ওড়াবেন না।',
      en: 'Let the child explain the steps while an adult helps with folding and handles the stapler and hole punch. Use a paper model indoors, away from roofs and power lines.',
    },
  ),
  18: lesson(
    18,
    ['The rhyme uses action words: clap, stretch, touch, turn and stamp.', 'We clap with our hands and stamp with our feet.', 'Can you clap your hands? Yes, I can.'],
    ['Choose two actions from the rhyme and name them.', 'Ask a partner “Can you ...?” and wait for an answer.'],
    [
      ['clap', 'Clap করতে কোনটি ব্যবহার করি?', 'What do we use to clap?', 'Hands', 'Eyes', 'Nose'],
      ['stamp', 'Stamp করতে কোনটি ব্যবহার করি?', 'What do we use to stamp?', 'Feet', 'Ears', 'Fingers'],
      ['toes', 'Toes কোথায় থাকে?', 'Where are your toes?', 'On your feet', 'On your hands', 'On your head'],
      ['reply', 'Can you clap your hands? প্রশ্নের উত্তর কোনটি?', 'Which answer fits “Can you clap your hands?”', 'Yes, I can.', 'It is a red bag.', 'My name is Jerin.'],
      ['greeting', 'ছড়ার নামের কোন শব্দটি শুভেচ্ছা?', 'Which greeting is in the rhyme’s title?', 'Hello', 'Goodbye', 'Good night'],
    ],
    {
      bn: 'বইয়ের ছড়ার সঙ্গে আরামদায়ক অঙ্গভঙ্গি করুন। দাঁড়ানো বা পায়ের আঙুল ছোঁয়া বাধ্যতামূলক নয়; শিশুর জন্য উপযোগী নড়াচড়া বেছে নিন।',
      en: 'Use comfortable gestures with the rhyme. Standing and touching toes are optional; adapt the actions to the child.',
    },
  ),
  19: lesson(
    19,
    ['A thermometer is used to measure temperature.', 'This lesson practises instruction words such as put, hold, remove and record.', 'Use a paper model to talk about the book’s sequence.'],
    ['Point to the thermometer in the book and name it.', 'Practise “hold”, “remove” and “record” with a paper model and a pretend reading.'],
    [
      ['instrument', 'পাঠের যন্ত্রটির নাম কী?', 'What instrument is described in the lesson?', 'Thermometer', 'Ruler', 'Clock'],
      ['measure', 'Thermometer কী মাপে?', 'What does a thermometer measure?', 'Temperature', 'Length', 'Time'],
      ['hold', 'Hold শব্দের অর্থ কী?', 'What does hold mean?', 'Keep in your hand or in place', 'Throw away', 'Write down'],
      ['remove', 'Remove শব্দের অর্থ কী?', 'What does remove mean?', 'Take away', 'Put in', 'Write down'],
      ['record', 'Record the temperature মানে কী?', 'What does “record the temperature” mean?', 'Write the reading down', 'Draw a kite', 'Hide the instrument'],
    ],
    {
      bn: 'এটি নির্দেশ বোঝার ভাষা-অনুশীলন। বইয়ের পুরোনো কাচের থার্মোমিটারের ধাপ বাস্তবে অনুকরণ না করে কাগজের মডেল ব্যবহার করুন। বাস্তব যন্ত্র ব্যবহার বড়দের কাজ; যন্ত্রের নিজস্ব নির্দেশ মানতে হবে।',
      en: 'Treat this as language practice for understanding instructions. Use a paper model rather than copying the book’s older glass-thermometer procedure. An adult should handle a real device according to its own instructions.',
    },
  ),
  20: lesson(
    20,
    [
      'Please helps us make a polite request.',
      'We can accept with “Sure” or “Of course”. We can also politely say no.',
      'The book gives examples of asking for juice, a pencil, a book and directions.',
    ],
    ['Ask to borrow a pencil, using “please”.', 'Practise one helpful reply and one polite refusal.'],
    [
      ['please', 'অনুরোধ ভদ্র করতে কোন শব্দ যোগ করি?', 'Which word makes a request polite?', 'Please', 'Never', 'Hurry'],
      ['pencil', 'পেন্সিল ধার চাইতে কোনটি বলব?', 'How can you ask to borrow a pencil?', 'Can I borrow your pencil, please?', 'Give it now!', 'This pencil is mine.'],
      ['accept', 'অনুরোধে রাজি হলে কোনটি বলব?', 'Which reply accepts a request?', 'Of course.', 'Sorry, I cannot.', 'No, thank you.'],
      ['refuse', 'ধার দেওয়া যাবে না, ভদ্রভাবে কী বলব?', 'Which is a polite refusal?', 'Sorry, this book is not for borrowing.', 'Take it away!', 'Do not talk to me!'],
      ['directions', 'পথ জানতে কোন অনুরোধটি করব?', 'Which request asks for directions?', 'Can you tell me the way to the park, please?', 'Can I have some juice?', 'Can I borrow your pencil?'],
    ],
    {
      bn: 'দোকান, পাঠাগার ও শ্রেণিকক্ষের ছোট অভিনয় করুন। ভদ্র অনুরোধ করলেও সব সময় হ্যাঁ উত্তর নাও আসতে পারে, তা বোঝান। অপরিচিতের কাছে বাস্তবে পথ জিজ্ঞাসার কাজ দেবেন না।',
      en: 'Role-play a shop, library and classroom. Explain that a polite request may still receive a polite refusal. Keep asking directions as a role-play with a trusted adult.',
    },
  ),
  21: numbers(21, 71, 90),
  22: lesson(
    22,
    ['Say: bag, mat, hat, cat. Listen to the middle sound.', 'Say: pen, hen, red, net. Listen to the different middle sound.', 'Say the whole word again after listening.'],
    ['Read “a cat on a mat”. Find the words with the same middle sound.', 'Make two groups of word cards: bag and pen. Put matching words in each group.'],
    [
      ['cat', 'Cat-এর মাঝের ধ্বনির সঙ্গে কোনটি মেলে?', 'Which word has the same middle sound as cat?', 'Mat', 'Pen', 'Red'],
      ['pen', 'Pen-এর মাঝের ধ্বনির সঙ্গে কোনটি মেলে?', 'Which word has the same middle sound as pen?', 'Hen', 'Hat', 'Bag'],
      ['bag', 'কোন জোড়ার মাঝের ধ্বনি এক?', 'Which pair has the same middle sound?', 'Bag and mat', 'Pen and pan', 'Bed and cat'],
      ['different', 'কোন জোড়ার মাঝের ধ্বনি আলাদা?', 'Which pair has different middle sounds?', 'Man and men', 'Pen and ten', 'Bag and hat'],
      ['letter', 'Net শব্দের মাঝের বর্ণ কী?', 'What is the middle letter in net?', 'e', 'a', 'i'],
    ],
    {
      bn: 'আগে শব্দ শুনিয়ে মুখে বলতে দিন, পরে বানান দেখান। /æ/ ও /e/ ধ্বনি বোঝাতে cat ও pen ব্যবহার করুন। যন্ত্রের কণ্ঠ অস্পষ্ট হলে নিজে পড়ে শোনান।',
      en: 'Listen and repeat before showing the spelling. Use cat and pen as anchors for the two vowel sounds. Model the words yourself if the device voice is unclear.',
    },
  ),
  23: lesson(
    23,
    ['Say: tin, pin, hill, pill.', 'Now say: bean, sleep, sheep, feed.', 'Listen carefully to ship and sheep, then slip and sleep.'],
    ['Read a word pair slowly, then at a natural speed.', 'Ask a partner to point to the word you say. Swap roles.'],
    [
      ['tin', 'Tin-এর মাঝের ধ্বনির সঙ্গে কোনটি মেলে?', 'Which word has the same middle sound as tin?', 'Pin', 'Sheep', 'Feed'],
      ['sheep', 'Sheep-এর মাঝের ধ্বনির সঙ্গে কোনটি মেলে?', 'Which word has the same middle sound as sheep?', 'Sleep', 'Ship', 'Hill'],
      ['same', 'কোন জোড়ার মাঝের ধ্বনি এক?', 'Which pair has the same middle sound?', 'Bin and fin', 'Ship and sheep', 'Slip and sleep'],
      ['different', 'কোন জোড়ার মাঝের ধ্বনি আলাদা?', 'Which pair has different middle sounds?', 'Hit and heat', 'Tin and pin', 'Bean and feed'],
      ['long', 'Feed-এর মতো দীর্ঘ স্বরধ্বনি কোন শব্দে আছে?', 'Which word has the long vowel sound heard in feed?', 'Bean', 'Pill', 'Tin'],
    ],
    {
      bn: 'Ship/sheep ও slip/sleep জোড়া শুনিয়ে শব্দের কার্ড দেখাতে বলুন। বর্ণের নাম নয়, শব্দের ধ্বনি শুনতে সাহায্য করুন। উচ্চারণের আঞ্চলিক পার্থক্য নিয়ে বিদ্রূপ নয়।',
      en: 'Read ship/sheep and slip/sleep and let the child point to word cards. Focus on sounds rather than letter names, without mocking accent differences.',
    },
  ),
  24: lesson(
    24,
    ['The rhyme is about rowing a boat.', 'The book names a polar bear, a lion and a crocodile.', 'We can listen for animal names and clap when we hear them.'],
    ['Find and name the three animals on the book page.', 'Pretend to row while sitting safely. Say “boat”, “row” and “stream”.'],
    [
      ['boat', 'ছড়ায় কী বাওয়ার কথা আছে?', 'What do we row in the rhyme?', 'A boat', 'A car', 'A bicycle'],
      ['animal', 'বইয়ের ছবিতে কোন প্রাণীটি আছে?', 'Which animal is named on the book page?', 'Polar bear', 'Giraffe', 'Rabbit'],
      ['crocodile', 'কুমিরের ইংরেজি কোনটি?', 'Which word means কুমির?', 'Crocodile', 'Lion', 'Polar bear'],
      ['lion', 'সিংহের ইংরেজি কোনটি?', 'Which word means সিংহ?', 'Lion', 'Crocodile', 'Polar bear'],
      ['rhyme', 'Stream-এর সঙ্গে কোন শব্দটির মিল আছে?', 'Which word rhymes with stream?', 'Dream', 'Boat', 'Row'],
    ],
    {
      bn: 'ছড়া বই থেকেই পড়ুন এবং প্রাণীর নাম শুনলে তালি দিতে বলুন। নৌকা চালানোর অভিনয় বসে করুন; পানি বা বন্য প্রাণীর কাছে যাওয়ার কার্যক্রম নয়।',
      en: 'Read the rhyme from the book and clap on animal names. Pretend to row while seated; this is not an activity near water or wild animals.',
    },
  ),
  25: lesson(
    25,
    ['Say: cart, heart, bard, card.', 'Now say: cut, hut, bud, hush.', 'Compare cart and cut. Listen to the vowel sound, then say the whole word.'],
    ['Sort heart, card, hut and bud by their vowel sounds.', 'Use “card” and “hut” in two short sentences.'],
    [
      ['cart', 'Cart-এর স্বরধ্বনির সঙ্গে কোনটি মেলে?', 'Which word has the vowel sound heard in cart?', 'Heart', 'Cut', 'Hut'],
      ['cut', 'Cut-এর স্বরধ্বনির সঙ্গে কোনটি মেলে?', 'Which word has the vowel sound heard in cut?', 'Hut', 'Card', 'Bard'],
      ['pair', 'কোন জোড়ার স্বরধ্বনি আলাদা?', 'Which pair has different vowel sounds?', 'Cart and cut', 'Heart and card', 'Cut and hut'],
      ['bud', 'Bud-এর মতো স্বরধ্বনি কোন শব্দে আছে?', 'Which word has the vowel sound heard in bud?', 'Hush', 'Heart', 'Card'],
      ['sentence', 'They live in a ___। কোন শব্দটি মানায়?', 'Complete: They live in a ___.', 'hut', 'cut', 'bud'],
    ],
    {
      bn: 'বইয়ের উদাহরণগুলো ধীরে উচ্চারণ করুন। Cart/cut জোড়া শুনে পার্থক্য ধরতে দিন। ধ্বনিচিহ্ন মুখস্থ না করিয়ে পুরো শব্দ ও অর্থের সঙ্গে অনুশীলন করুন।',
      en: 'Say the book’s examples slowly and contrast cart/cut. Practise whole words and meanings rather than requiring memorisation of phonetic symbols.',
    },
  ),
  26: numbers(26, 91, 100),
  27: lesson(
    27,
    ['Ordinal numbers tell us a position: first, second, third.', 'January is the first month. December is the twelfth month.', 'Month names begin with capital letters.'],
    ['Put five books in a row. Name the first, third and fifth books.', 'Write three month names and say their positions in the year.'],
    [
      ['first', 'বছরের প্রথম মাস কোনটি?', 'Which is the first month of the year?', 'January', 'March', 'December'],
      ['third', 'March কততম মাস?', 'Which position does March have in the year?', 'Third', 'Second', 'Fourth'],
      ['fifth', 'Fifth-এর সংক্ষিপ্ত রূপ কোনটি?', 'Which is the short form of fifth?', '5th', '5st', '5nd'],
      ['last', 'বছরের দ্বাদশ মাস কোনটি?', 'Which is the twelfth month?', 'December', 'October', 'November'],
      ['capital', 'মাসের নাম কোনটিতে ঠিকভাবে লেখা?', 'Which month name is correctly capitalised?', 'February', 'february', 'februarY'],
    ],
    {
      bn: 'জিনিসের সারি দিয়ে সংখ্যা ও অবস্থানের পার্থক্য বোঝান। বারো মাসের কার্ড সাজিয়ে প্রথম, তৃতীয় ও দ্বাদশ দেখান। নির্দিষ্ট বছরের বার মুখস্থ করানো দরকার নেই।',
      en: 'Use a row of objects to distinguish quantity from position. Arrange month cards and find the first, third and twelfth. There is no need to memorise weekdays from the printed calendar.',
    },
  ),
  28: lesson(
    28,
    ['Porshi lives in Kushtia and studies in class three.', 'Student groups take turns cleaning the school on Thursdays.', 'Teachers lead the groups, and students help one another.'],
    ['Read the cleaning table and find the job of each group.', 'Plan one safe classroom job that friends can do together.'],
    [
      ['place', 'পর্শি কোথায় থাকে?', 'Where does Porshi live?', 'Kushtia', 'Mohonpur', 'Dhaka'],
      ['day', 'কোন দিনে দলগুলো বিদ্যালয় পরিষ্কার করে?', 'On which day do the groups clean the school?', 'Thursday', 'Sunday', 'Tuesday'],
      ['leader', 'প্রতিটি দলকে কে নেতৃত্ব দেন?', 'Who leads each student group?', 'A teacher', 'A shopkeeper', 'A driver'],
      ['padma', 'প্রথম সপ্তাহে পদ্মা দল কী পরিষ্কার করে?', 'What does Padma group clean in the first week?', 'The classroom', 'The garden', 'The wash block'],
      ['surma', 'সুরমা দল কততম সপ্তাহে বাগান পরিষ্কার করে?', 'In which week does Surma group clean the garden?', 'Fourth', 'First', 'Second'],
    ],
    {
      bn: 'পাঠের ছক থেকে তথ্য পড়তে সাহায্য করুন। শিশুদের জন্য নিরাপদ কাজ যেমন বই গুছানো বেছে নিন; নোংরা বর্জ্য বা পরিষ্কারের রাসায়নিক ধরার কাজ নয়।',
      en: 'Practise reading the table. Choose a safe task such as arranging books, not handling dirty waste or cleaning chemicals.',
    },
  ),
  29: lesson(
    29,
    [
      'Rani and Porshi go to school together. They enjoy learning with their friends.',
      'Rani uses a wheelchair to join lessons outside the classroom.',
      'The students borrow storybooks from the school library on Thursdays.',
    ],
    ['Find a noun, a pronoun and a verb in the text.', 'Suggest a way to help everyone take part in a group activity.'],
    [
      ['friend', 'রানি কার সঙ্গে বিদ্যালয়ে যায়?', 'Who goes to school with Rani?', 'Porshi', 'Anika', 'Savana'],
      ['library', 'শিক্ষার্থীরা গল্পের বই কোথা থেকে ধার করে?', 'Where do the students borrow storybooks?', 'The school library', 'A clothes shop', 'The playground'],
      ['day', 'গল্পের বই কোন দিনে ধার করে?', 'On which day do they borrow storybooks?', 'Thursday', 'Monday', 'Saturday'],
      ['pronoun', 'কোনটি pronoun?', 'Which word is a pronoun?', 'She', 'Rani', 'Goes'],
      ['verb', 'Rani enjoys school বাক্যে verb কোনটি?', 'Which is the verb in “Rani enjoys school”?', 'Enjoys', 'Rani', 'School'],
    ],
    {
      bn: 'রানির অংশগ্রহণ ও পছন্দ নিয়ে কথা বলুন, শুধু প্রতিবন্ধকতা নিয়ে নয়। Noun, pronoun ও verb আলাদা করতে ছোট বাক্য ব্যবহার করুন।',
      en: 'Focus on Rani’s participation and interests rather than only her disability. Use short sentences to distinguish nouns, pronouns and verbs.',
    },
  ),
  30: lesson(
    30,
    ['Osman lives in a village and gets up early.', 'He studies, plays with friends and sometimes goes fishing with his father.', 'On Fridays he borrows storybooks from the village library.'],
    ['Put three of Osman’s daily activities in order.', 'Describe a morning using first, then and after.'],
    [
      ['home', 'ওসমান কোথায় থাকে?', 'Where does Osman live?', 'In a village', 'In a city', 'On a ship'],
      ['library', 'ওসমান বই কোথা থেকে ধার করে?', 'Where does Osman borrow storybooks?', 'The village library', 'A hospital', 'A toy shop'],
      ['friday', 'ওসমান কোন দিনে বই ধার করে?', 'On which day does Osman borrow books?', 'Friday', 'Wednesday', 'Sunday'],
      ['father', 'ওসমান কার সঙ্গে মাছ ধরতে যায়?', 'Who goes fishing with Osman?', 'His father', 'His teacher', 'His cousin'],
      ['breakfast', 'Breakfast মানে কী?', 'What does breakfast mean?', 'The morning meal', 'The evening meal', 'A bedtime story'],
    ],
    {
      bn: 'ঘটনার ক্রম নিয়ে কথা বলুন। শিশুকে নিজের বা কাল্পনিক সকালের গল্প বলতে দিন। নদীর কাজকে পাঠের তথ্য হিসেবে রাখুন, একা মাছ ধরার অনুশীলন নয়।',
      en: 'Discuss the order of events and describe a real or imagined morning. Treat the river activity as a story detail, not an invitation to go fishing alone.',
    },
  ),
  31: lesson(
    31,
    [
      'Oyshi lives in a city. She goes to school with her father and returns with her mother.',
      'She helps in the rooftop garden and attends art classes.',
      'She borrows storybooks from a mobile library on Wednesdays.',
    ],
    ['Compare one activity in Oyshi’s life with one in Osman’s life.', 'Write two sentences about making a city greener.'],
    [
      ['school', 'ঐশী কার সঙ্গে বিদ্যালয়ে যায়?', 'Who takes Oyshi to school?', 'Her father', 'Her brother', 'Her cousin'],
      ['garden', 'ঐশীদের বাগান কোথায়?', 'Where is Oyshi’s family garden?', 'On the rooftop', 'Inside the library', 'In the river'],
      ['art', 'সপ্তাহে কয় দিন ঐশী ছবি আঁকার ক্লাসে যায়?', 'How many days a week does Oyshi attend art class?', 'Two', 'One', 'Five'],
      ['library', 'ঐশী কোন দিনে ভ্রাম্যমাণ পাঠাগার থেকে বই ধার করে?', 'When does Oyshi borrow books from the mobile library?', 'Wednesday', 'Friday', 'Monday'],
      ['green', 'Green city-তে কোনটি বেশি থাকে?', 'What would we find more of in a green city?', 'Trees', 'Rubbish', 'Smoke'],
    ],
    {
      bn: 'শহর ও গ্রামের কোনোটিকে ছোট না করে দুই জীবনের মিল-অমিল বলুন। গাছের ছবি আঁকুন; ছাদ বা রাস্তার কার্যক্রম শুধু বড়দের তত্ত্বাবধানে।',
      en: 'Compare city and village life without ranking one above the other. Draw plants; rooftop and street activities require adult supervision.',
    },
  ),
  32: lesson(
    32,
    ['The rhyme asks the rain to come again another day.', 'It mentions family members who want to play.', 'Rain, day and play are useful words to say and read.'],
    ['Listen to the rhyme in the book and find the family words.', 'Make a rhyming pair with day. Say what you enjoy on a rainy day.'],
    [
      ['weather', 'ছড়ায় কোন আবহাওয়ার কথা বলা হয়েছে?', 'Which weather is addressed in the rhyme?', 'Rain', 'Snow', 'Fog'],
      ['return', 'বৃষ্টিকে আবার কখন আসতে বলা হয়েছে?', 'When is the rain asked to come again?', 'Another day', 'Only at midnight', 'Never again'],
      ['play', 'পরিবারের সদস্যরা কী করতে চায়?', 'What do the family members want to do?', 'Play', 'Sleep', 'Travel'],
      ['rhyme', 'Day-এর সঙ্গে কোন শব্দের মিল আছে?', 'Which word rhymes with day?', 'Play', 'Rain', 'House'],
      ['family', 'ছড়ার কোন শব্দটি পরিবারের সদস্য বোঝায়?', 'Which word from the rhyme names a family member?', 'Brother', 'Rain', 'Day'],
    ],
    {
      bn: 'বইয়ের ছড়া পড়ে পরিবারের শব্দে তালি দিন। পরিবার নিয়ে কথা বলতে শিশুর স্বাচ্ছন্দ্যকে গুরুত্ব দিন। বৃষ্টির দিনে ঘরে করা যায় এমন একটি খেলা ভাবতে বলুন।',
      en: 'Clap for family words while reading the book’s rhyme. Respect the child’s comfort with family discussion. Think of an indoor game for a rainy day.',
    },
  ),
  33: lesson(
    33,
    [
      'Nusair likes playing with his friends in the field.',
      'His mother notices dirt under his fingernails and teaches him to wash his hands.',
      'The lesson also practises words for more than one thing, such as hands and shoes.',
    ],
    ['Retell what Nusair learns in three sentences.', 'Write the plural forms of book, box and baby.'],
    [
      ['boy', 'পাঠে ছেলেটির নাম কী?', 'What is the boy’s name?', 'Nusair', 'Osman', 'Sunil'],
      ['dirt', 'নুসাইরের মা কোথায় ময়লা দেখেন?', 'Where does Nusair’s mother notice dirt?', 'Under his fingernails', 'On a book', 'Inside a bag'],
      ['wash', 'মা হাত ধোয়ার জন্য কী ব্যবহার দেখান?', 'What does his mother show him to use for handwashing?', 'Soap and water', 'Paint and glue', 'Sand and oil'],
      ['boxes', 'Box-এর plural কোনটি?', 'What is the plural of box?', 'Boxes', 'Boxs', 'Boxies'],
      ['babies', 'Baby-এর plural কোনটি?', 'What is the plural of baby?', 'Babies', 'Babys', 'Babyes'],
    ],
    {
      bn: 'গল্পের ঘটনা ও ভালো অভ্যাস নিয়ে আলোচনা করুন। Box/boxes ও baby/babies অনুশীলন করুন; সব y-শেষ শব্দে একই নিয়ম নয়, toy/toys দিয়ে পার্থক্য দেখাতে পারেন।',
      en: 'Discuss the story and its good habit. Practise box/boxes and baby/babies. Avoid saying that every word ending in y changes the same way; compare toy/toys.',
    },
  ),
  34: lesson(
    34,
    [
      'The book puts handwashing actions in order: wet, apply soap, rub, rinse and dry.',
      'Rinse means wash off with clean water. Wipe means dry with a cloth or towel.',
      'We turn off the tap when water is not needed.',
    ],
    ['Put cards for wet, soap, rub, rinse and dry in order.', 'Say the instructions aloud using first, next and finally.'],
    [
      ['first', 'বইয়ের ধাপ অনুযায়ী প্রথমে কী করি?', 'According to the book, what comes first?', 'Wet the hands with clean water.', 'Dry the hands.', 'Put on shoes.'],
      ['soap', 'হাত ভেজানোর পরে কোনটি ব্যবহার করি?', 'What is applied after wetting the hands?', 'Soap', 'Paint', 'Glue'],
      ['rinse', 'Rinse মানে কী?', 'What does rinse mean?', 'Wash off with clean water', 'Draw a picture', 'Fold a towel'],
      ['towel', 'বইয়ে হাত মোছার জন্য কী বলা হয়েছে?', 'What does the book use for drying hands?', 'A clean towel', 'A dirty shirt', 'A schoolbag'],
      ['tap', 'পানি দরকার না হলে কলের কী করি?', 'What do we do with the tap when water is not needed?', 'Turn it off.', 'Leave it running.', 'Open it wider.'],
    ],
    {
      bn: 'শব্দের কার্ড সাজিয়ে আগে ধাপ বলতে দিন। Wet, rub, rinse ও wipe-এর অর্থ অঙ্গভঙ্গিতে বোঝান। ধাপের ক্রম ও নির্দেশের ভাষা বুঝতে পারছে কি না দেখুন।',
      en: 'Arrange action-word cards before saying the sequence. Use gestures for wet, rub, rinse and wipe. Check understanding of the order and instruction words.',
    },
  ),
  35: lesson(
    35,
    [
      'The lesson uses before and after to describe when to wash hands.',
      'It includes before eating and after using the toilet, playing outside or touching garbage.',
      'Before means earlier than an event. After means later than an event.',
    ],
    ['Make a before column and an after column for the book’s examples.', 'Tell a partner two sentences using before and after.'],
    [
      ['eating', 'খাওয়া শুরুর আগে কোন কাজটি পাঠে বলা হয়েছে?', 'What does the lesson say to do before eating?', 'Wash hands.', 'Touch garbage.', 'Play in dirt.'],
      ['toilet', 'শৌচাগার ব্যবহারের পরে কোন কাজটি পাঠে বলা হয়েছে?', 'What does the lesson say to do after using the toilet?', 'Wash hands.', 'Eat without washing.', 'Wipe hands on dirty clothes.'],
      ['before', 'Before মানে কী?', 'What does before mean?', 'Earlier than', 'Later than', 'At the same time as'],
      ['after', 'After মানে কী?', 'What does after mean?', 'Later than', 'Earlier than', 'Never'],
      ['outside', 'বাইরে খেলার পরে কোনটি পাঠের নির্দেশ?', 'Which instruction follows playing outside in the lesson?', 'Wash your hands.', 'Put dirt in your bag.', 'Touch your food with dirty hands.'],
    ],
    {
      bn: 'ঘটনার ছবি সাজিয়ে before ও after বোঝান। নোংরা জিনিস ছোঁয়ার অভিনয় করার জন্য পরিষ্কার ছবি বা কার্ড ব্যবহার করুন।',
      en: 'Use picture sequences to explain before and after. Use clean cards instead of handling dirty objects to act out the examples.',
    },
  ),
  36: lesson(
    36,
    ['Shihab and Kaniz walk to school beside a river.', 'They see rubbish, plastic bottles and polythene bags in the water.', 'They talk about keeping the river clean and share the story at school.'],
    ['Find three things in the story that pollute the river.', 'Write one polite message asking people to keep water clean.'],
    [
      ['friends', 'কোন দুজন নদীর পাশ দিয়ে যায়?', 'Who are walking beside the river?', 'Shihab and Kaniz', 'Sunil and Rahat', 'Rani and Porshi'],
      ['destination', 'তারা কোথায় যাচ্ছিল?', 'Where were they going?', 'To school', 'To the market', 'To an art class'],
      ['rubbish', 'লোকটি নদীতে কী ফেলে?', 'What does the man throw into the river?', 'Rubbish', 'Fish food', 'Flowers for a festival'],
      ['fish', 'পলিথিনের ব্যাগ মাছের কী বিপদ ঘটায়?', 'What danger do polythene bags pose to fish in the story?', 'Fish can get caught in them.', 'Fish can fly away.', 'Fish become birds.'],
      [
        'message',
        'নদী পরিষ্কার রাখার বার্তা কোনটি?',
        'Which message helps protect the river?',
        'Please do not throw rubbish into the river.',
        'Throw more plastic into the water.',
        'Leave all rubbish by the river.',
      ],
    ],
    {
      bn: 'শিশুকে গল্পের সমস্যা ও সমাধান নিজের ভাষায় বলতে দিন। কাগজে একটি পোস্টার বানান। নদীতে নামা বা অপরিচিতকে মুখোমুখি বাধা দেওয়ার কাজ নয়।',
      en: 'Explain the problem and possible solutions in the child’s own words. Make a paper poster, without entering a river or confronting strangers.',
    },
  ),
  37: lesson(
    37,
    ['People, animals and plants need water.', 'We use water for drinking, cooking, washing and growing crops.', 'Plants take water from the soil. Keeping water sources clean matters to everyone.'],
    ['List three uses of water from the book.', 'Draw a plant and say where it gets water.'],
    [
      ['need', 'পাঠ অনুযায়ী কাদের পানি দরকার?', 'Who needs water, according to the text?', 'People, animals and plants', 'Only people', 'Only fish'],
      ['source', 'কোনটি পানির উৎস হিসেবে পাঠে আছে?', 'Which water source is named in the text?', 'Rain', 'Smoke', 'Sand'],
      ['plants', 'গাছ কোথা থেকে পানি নেয়?', 'Where do plants take water from?', 'The soil', 'A bookshelf', 'A road sign'],
      ['farmer', 'কৃষক ফসল ফলাতে কী ব্যবহার করেন?', 'What do farmers use to grow crops?', 'Water', 'Plastic rubbish', 'Smoke'],
      ['use', 'কোন কাজটিতে পানি ব্যবহার করি?', 'Which activity uses water?', 'Cooking', 'Reading a dry book', 'Drawing with a pencil'],
    ],
    {
      bn: 'মানুষ, প্রাণী ও গাছের ছবি দিয়ে পানির ব্যবহার সাজান। পানির উৎস আর পান করার উপযোগী পানি একই জিনিস নয়, তা সহজ করে বোঝান।',
      en: 'Sort water uses under people, animals and plants. Explain simply that a source of water is not necessarily safe drinking water.',
    },
  ),
  38: lesson(
    38,
    ['The lesson asks us to save clean water.', 'We can turn off a tap when it is not needed and use water carefully in the garden.', 'Saving means avoiding waste.'],
    ['Find two water-saving ideas on the book page.', 'Write a short reminder for a tap at home or school.'],
    [
      ['brush', 'দাঁত মাজার সময় কল সম্পর্কে বইয়ে কী বলা আছে?', 'What does the book suggest doing with the tap while brushing teeth?', 'Turn it off.', 'Keep it running.', 'Open it wider.'],
      ['garden', 'বাগানে পানি কীভাবে ব্যবহার করব?', 'How should we use water in the garden?', 'Carefully, without wasting it', 'Leave the tap running all day', 'Pour water everywhere'],
      ['save', 'Save water মানে কী?', 'What does save water mean?', 'Avoid wasting water', 'Pollute water', 'Use more than needed'],
      ['after', 'মুখ ধোয়া শেষ হলে কলের কী করব?', 'What should we do with the tap after washing the face?', 'Turn it off.', 'Leave it open.', 'Turn it on again.'],
      ['why', 'পরিষ্কার পানি কেন বাঁচিয়ে রাখব?', 'Why should we save clean water?', 'So there is enough for our needs', 'So rivers fill with rubbish', 'So plants get no water'],
    ],
    {
      bn: 'শিশুকে একটি বাস্তবসম্মত পানি বাঁচানোর অভ্যাস বেছে নিতে দিন। পানি অপচয় এড়ানো শেখান, প্রয়োজনীয় পানীয় পানি বা হাত ধোয়ার পানি কমিয়ে নয়।',
      en: 'Choose one practical habit. Teach avoiding waste without reducing needed drinking water or proper handwashing.',
    },
  ),
  39: lesson(
    39,
    [
      'The rhyme names seven colours: red, yellow, indigo, green, violet, orange and blue.',
      'We can find colour words in the text and use them to describe a picture.',
      'The song’s list is not the order of colours in a rainbow.',
    ],
    ['Find each colour word on the page.', 'Draw coloured bands and describe two of them in English.'],
    [
      ['count', 'ছড়ায় কয়টি রঙের নাম আছে?', 'How many different colours are named in the rhyme?', 'Seven', 'Five', 'Nine'],
      ['red', 'লাল রঙের ইংরেজি কী?', 'Which word means লাল?', 'Red', 'Blue', 'Green'],
      ['green', 'সবুজ রঙের ইংরেজি কী?', 'Which word means সবুজ?', 'Green', 'Orange', 'Violet'],
      ['colour', 'ছড়ায় কোন রঙের নাম আছে?', 'Which colour is named in the rhyme?', 'Indigo', 'Black', 'White'],
      ['blue', 'নীল রঙের ইংরেজি কী?', 'Which word means নীল?', 'Blue', 'Yellow', 'Orange'],
    ],
    {
      bn: 'রঙের কার্ড দিয়ে নাম মেলান। ছড়ায় রঙের তালিকা ও প্রকৃত রংধনুর ক্রম এক নয়, তাই ছড়ার তালিকাকে বৈজ্ঞানিক ক্রম হিসেবে শেখাবেন না। রং চেনায় অসুবিধা হলে লেখা নামের সাহায্য দিন।',
      en: 'Match colour cards with names. Do not teach the song’s list as the scientific order of a rainbow. Offer written labels if distinguishing colours is difficult.',
    },
  ),
  40: lesson(
    40,
    [
      'The ant stores food while the grasshopper sings and dances in summer.',
      'The ant carries corn home and prepares for winter.',
      'In winter the ant has food, but the grasshopper cannot find enough to eat.',
    ],
    ['Compare the ant and grasshopper in summer and winter.', 'Plan one small task for tomorrow, leaving time for play too.'],
    [
      ['home', 'পিঁপড়া ও ঘাসফড়িং কোথায় থাকে?', 'Where do the ant and grasshopper live?', 'In a grassy field', 'In a city library', 'On a boat'],
      ['food', 'পিঁপড়া কী বাড়িতে নিয়ে যায়?', 'What does the ant carry home?', 'An ear of corn', 'A book', 'A flowerpot'],
      ['season', 'পিঁপড়া কোন ঋতুর জন্য খাবার জমায়?', 'Which season is the ant preparing for?', 'Winter', 'Summer', 'Spring'],
      ['summer', 'গ্রীষ্মে ঘাসফড়িং কী করে?', 'What does the grasshopper do in summer?', 'Sings and dances', 'Stores corn', 'Builds a library'],
      ['winter', 'শীতে ঘাসফড়িংয়ের কী সমস্যা হয়?', 'What problem does the grasshopper have in winter?', 'He cannot find food.', 'He has too much corn.', 'He loses his boat.'],
    ],
    {
      bn: 'গল্পের দুই চরিত্রের কাজ তুলনা করুন। পরিকল্পনা, কাজ ও খেলার ভারসাম্য নিয়ে কথা বলুন। বিপদে থাকা কাউকে উপহাস না করে সাহায্য করার নতুন সমাপ্তি বানাতে দিন।',
      en: 'Compare the two characters. Discuss preparation and balancing work with play. Invent an ending that helps someone in difficulty without mocking them.',
    },
  ),
  41: lesson(
    41,
    [
      'Anika visits her friend Savana in the hills.',
      'Savana welcomes her, and the family shares food in a decorated house.',
      'The story describes Phool Biju, Mulbiju and the new year’s day, Gajjya Pajjya.',
    ],
    ['Find how the family welcomes Anika.', 'Describe a festival you know, or invent a welcoming celebration for a story.'],
    [
      ['anika', 'আনিকা কোথায় থাকে?', 'Where does Anika live?', 'In the plain land', 'On a boat', 'In the hill house'],
      ['friend', 'পাহাড়ে আনিকার বন্ধুর নাম কী?', 'Who is Anika’s friend in the hills?', 'Savana', 'Sabiha', 'Jerin'],
      ['decorate', 'বাড়িটি কী দিয়ে সাজানো?', 'What is the house decorated with?', 'Colours and flowers', 'Rubbish and plastic', 'Books and shoes'],
      ['flowers', 'Phool Biju-তে ফুল ভাসিয়ে কী কামনা করা হয়?', 'What do the floating flowers wish for on Phool Biju in the story?', 'A happy new year', 'A long winter', 'A rainy school day'],
      ['newyear', 'পাঠে নববর্ষের দিনটিকে কী বলা হয়েছে?', 'What is the new year’s day called in the text?', 'Gajjya Pajjya', 'Mulbiju', 'Phool Biju'],
    ],
    {
      bn: 'পাঠের পরিবারের উৎসবকে সম্মানের সঙ্গে পরিচয় করান। সব পাহাড়ি জনগোষ্ঠীর রীতি একই, এমন ধারণা দেবেন না। শিশুকে কাগজে উৎসবের ছবি আঁকতে ও নতুন শব্দ বলতে দিন।',
      en: 'Introduce the family’s celebration respectfully without implying that all hill communities share identical customs. Draw a festival on paper and name the new words.',
    },
    [{ kind: 'draw', title: { bn: 'উৎসবের ছবি রং করি', en: 'Colour the festival picture' }, pages: [115] }],
  ),
}
