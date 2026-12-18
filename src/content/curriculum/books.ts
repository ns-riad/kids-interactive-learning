/**
 * The six NCTB textbooks (Class 1 and 2), with their full tables of contents.
 * Page numbers are the printed numbers in the book.
 * The page images live in public/books/<id>/ (made by `npm run pages`).
 */
import { generatedBooks } from '../generated'
import type { Book, TocEntry, Unit } from './types'

type Row = [start: number, bn: string, en?: string]

/** Numbered lessons from [start page, Bangla title, English title] rows. */
const lessons = (rows: Row[]): TocEntry[] => rows.map(([start, bn, en], i) => ({ no: i + 1, start, title: { bn, en: en ?? bn } }))

/** Lessons grouped in units: each unit is [unit title, rows]. Lessons are numbered through the whole book. */
function unitLessons(groups: [title: Row[1] | [string, string], rows: Row[]][]): { units: Unit[]; toc: TocEntry[] } {
  const units: Unit[] = []
  const toc: TocEntry[] = []
  groups.forEach(([title, rows], u) => {
    const [bn, en] = typeof title === 'string' ? [title, title] : title
    units.push({ no: u + 1, title: { bn, en } })
    rows.forEach(([start, rbn, ren], i) => toc.push({ no: toc.length + 1, start, unit: u + 1, unitLesson: i + 1, title: { bn: rbn, en: ren ?? rbn } }))
  })
  return { units, toc }
}

const c1Bangla: Book = {
  id: 'c1-bangla',
  classNo: 1,
  subject: 'bangla',
  lang: 'bn',
  title: { bn: 'আমার বাংলা বই', en: 'My Bangla Book' },
  pdfPageOffset: 9,
  pdfPages: 90,
  lastPage: 80,
  toc: lessons([
    [1, 'আমার পরিচয়', 'About me'],
    [2, 'এসো রং করি ও আঁকি', 'Let us colour and draw'],
    [3, 'আমি ও আমার বিদ্যালয়', 'Me and my school'],
    [4, 'আমি ও আমার সহপাঠীরা', 'Me and my classmates'],
    [6, 'আঁকাআঁকি', 'Drawing'],
    [8, 'আমরা কী কী করি', 'What we do'],
    [9, 'আঁকাআঁকি', 'Drawing'],
    [11, 'ছড়া', 'Rhyme'],
    [12, 'বাঘ ও রাখাল', 'The tiger and the shepherd'],
    [15, 'বর্ণ শিখি : অ আ', 'Letters: অ আ'],
    [16, 'বর্ণ শিখি : ই ঈ', 'Letters: ই ঈ'],
    [17, 'বর্ণ শিখি : উ ঊ', 'Letters: উ ঊ'],
    [18, 'বর্ণ শিখি : ঋ', 'Letter: ঋ'],
    [20, 'বর্ণ শিখি : এ ঐ', 'Letters: এ ঐ'],
    [21, 'বর্ণ শিখি : ও ঔ', 'Letters: ও ঔ'],
    [22, 'স্বরবর্ণ', 'Vowels'],
    [24, 'ইতল বিতল', 'Itol Bitol (rhyme)'],
    [25, 'কারচিহ্ন দেখি', 'Vowel signs'],
    [26, 'বর্ণ শিখি : ক খ গ ঘ ঙ', 'Letters: ক খ গ ঘ ঙ'],
    [28, 'বর্ণ শিখি : চ ছ জ ঝ ঞ', 'Letters: চ ছ জ ঝ ঞ'],
    [30, 'আ-কার শিখি', 'The আ-sign'],
    [31, 'ই-কার ঈ-কার শিখি', 'The ই and ঈ signs'],
    [32, 'বর্ণ শিখি : ট ঠ ড ঢ ণ', 'Letters: ট ঠ ড ঢ ণ'],
    [34, 'বর্ণ শিখি : ত থ দ ধ ন', 'Letters: ত থ দ ধ ন'],
    [36, 'ট্রেন', 'The train'],
    [37, 'বর্ণ শিখি : প ফ ব ভ ম', 'Letters: প ফ ব ভ ম'],
    [39, 'উ-কার ঊ-কার শিখি', 'The উ and ঊ signs'],
    [40, 'ঋ-কার শিখি', 'The ঋ-sign'],
    [41, 'এ-কার ঐ-কার শিখি', 'The এ and ঐ signs'],
    [42, 'বর্ণ শিখি : য র ল', 'Letters: য র ল'],
    [44, 'ও-কার ঔ-কার শিখি', 'The ও and ঔ signs'],
    [45, 'বর্ণ শিখি : শ ষ স হ', 'Letters: শ ষ স হ'],
    [47, 'বর্ণ শিখি : ড় ঢ় য় ৎ', 'Letters: ড় ঢ় য় ৎ'],
    [49, 'বর্ণ শিখি : ◌ং ◌ঃ ◌ঁ', 'Signs: ◌ং ◌ঃ ◌ঁ'],
    [51, 'ছবি দেখি শব্দ বানাই', 'Look at pictures, make words'],
    [52, 'এসো পড়ি ও লিখি', 'Read and write (1)'],
    [53, 'এসো পড়ি ও লিখি', 'Read and write (2)'],
    [54, 'এসো পড়ি ও লিখি', 'Read and write (3)'],
    [55, 'ব্যঞ্জনবর্ণ', 'Consonants'],
    [57, 'মামার বাড়ি', 'Uncle’s house (poem)'],
    [59, 'তুলির ঘর', 'Tuli’s room'],
    [60, 'ভোর হলো', 'Morning has come (poem)'],
    [61, 'পড়ি ও লিখি', 'Read and write'],
    [63, 'যেতে যেতে পড়ি', 'Read on the way'],
    [65, 'সাত দিনের কথা', 'The seven days'],
    [67, 'পিঁপড়া ও পায়রার গল্প', 'The ant and the dove'],
    [68, 'আজকের দিন', 'Today'],
    [70, 'ছুটি', 'Holiday (poem)'],
    [71, 'আমাদের দেশ', 'Our country'],
    [73, 'মাছের রাজা', 'King of fish'],
    [74, 'সংখ্যা শিখি', 'Learn numbers'],
    [77, 'আমাদের মুক্তিযুদ্ধ', 'Our Liberation War'],
    [79, 'শব্দ নিয়ে খেলা', 'Playing with words'],
    [80, 'আমার ঠিকানা', 'My address'],
  ]),
}

const c2Bangla: Book = {
  id: 'c2-bangla',
  classNo: 2,
  subject: 'bangla',
  lang: 'bn',
  title: { bn: 'আমার বাংলা বই', en: 'My Bangla Book' },
  pdfPageOffset: 9,
  pdfPages: 74,
  lastPage: 64,
  toc: lessons([
    [1, 'আমার পরিচয়', 'About me'],
    [3, 'ফুলে কেমন লাগছে', 'How do the flowers look'],
    [6, 'আমার বাড়ি আমার কাজ', 'My home, my work'],
    [7, 'ডালিমকুমার ও কঙ্কাবতী', 'Dalimkumar and Kankabati'],
    [12, 'আবার পড়ি বর্ণমালা', 'The alphabet again'],
    [15, 'আয় দেখে যা নাচ', 'Come and see the dance'],
    [16, 'কারচিহ্ন দিয়ে শব্দ বানাই', 'Make words with vowel signs'],
    [18, 'সিংহ আর ইঁদুরের গল্প', 'The lion and the mouse'],
    [20, 'দেখে বুঝে কাজ করি', 'Look, understand, do'],
    [21, 'যুক্তবর্ণ শিখি', 'Joined letters'],
    [22, 'একুশের গান', 'Song of the 21st'],
    [23, 'ফলাচিহ্ন শিখি', 'Fola signs'],
    [27, 'রেফ চিনি', 'The ref sign'],
    [28, 'নানা রকম লেখা', 'Many kinds of writing'],
    [30, 'কাজের আনন্দ', 'The joy of work'],
    [33, 'বাক্য শিখি', 'Sentences'],
    [34, 'রাজুর আঁকা ছবি', 'Raju’s drawing'],
    [35, 'গ্রাম ও শহর', 'Village and town'],
    [38, 'প্রজাপতি', 'Butterfly'],
    [40, 'বিড়াল ছানা', 'Kitten'],
    [43, 'ছয় ঋতু', 'Six seasons'],
    [48, 'নববর্ষ', 'New Year'],
    [50, 'আমাদের ছোটো নদী', 'Our little river'],
    [52, 'নিজের মতো লিখি', 'Write in my own way'],
    [54, 'সবাই মিলে কাজ করি', 'Working together'],
    [56, 'মুক্তিসেনা', 'Freedom fighters'],
    [58, 'দুখু মিয়ার জীবন', 'The life of Dukhu Mia'],
    [60, 'স্কুলের মাঠে', 'On the school field'],
    [62, 'বাক্য নিয়ে খেলা', 'Playing with sentences'],
  ]),
}

const c1Math: Book = {
  id: 'c1-math',
  classNo: 1,
  subject: 'math',
  lang: 'bn',
  title: { bn: 'প্রাথমিক গণিত', en: 'Primary Mathematics' },
  pdfPageOffset: 7,
  pdfPages: 122,
  lastPage: 114,
  toc: lessons([
    [1, 'তুলনা করি', 'Compare'],
    [5, 'গণনা', 'Counting'],
    [9, 'সংখ্যা (১ থেকে ১০)', 'Numbers 1 to 10'],
    [29, 'যোগের ধারণা', 'The idea of adding'],
    [43, 'বিয়োগের ধারণা', 'The idea of taking away'],
    [54, 'সংখ্যা : ১১ থেকে ২০', 'Numbers 11 to 20'],
    [58, 'যোগ (১১ থেকে ২০)', 'Adding (11 to 20)'],
    [66, 'বিয়োগ (১১ থেকে ২০)', 'Taking away (11 to 20)'],
    [69, 'সংখ্যা (২১ থেকে ৪০)', 'Numbers 21 to 40'],
    [74, 'স্থানীয় মান', 'Place value'],
    [79, 'নিজে করি', 'Do it yourself'],
    [82, 'জ্যামিতি', 'Shapes'],
    [86, 'প্যাটার্ন', 'Patterns'],
    [92, 'সংখ্যা (৪১ থেকে ১০০)', 'Numbers 41 to 100'],
    [97, 'যোগ', 'Adding'],
    [101, 'বিয়োগ', 'Taking away'],
    [105, 'বাংলাদেশি মুদ্রা', 'Bangladeshi money'],
    [109, 'নিজে করি', 'Do it yourself'],
  ]),
}

const c2MathToc = unitLessons([
  [
    ['সংখ্যা ও স্থানীয় মান', 'Numbers and place value'],
    [
      [1, 'সংখ্যা পড়ি ও কথায় লিখি (২১ থেকে ১০০)', 'Read numbers and write them in words (21 to 100)'],
      [8, 'গণনা', 'Counting'],
      [14, 'সংখ্যার তুলনা', 'Comparing numbers'],
      [17, 'স্থানীয় মান', 'Place value'],
      [22, 'সংখ্যার তুলনা (স্থানীয় মানের সাহায্যে)', 'Comparing numbers with place value'],
      [25, 'জোড়-বিজোড় সংখ্যা ও সংখ্যা প্যাটার্ন', 'Even and odd numbers, number patterns'],
      [34, 'ক্রমবাচক সংখ্যা', 'Ordinal numbers'],
    ],
  ],
  [
    ['যোগ ও বিয়োগ', 'Adding and taking away'],
    [
      [40, 'যোগ (১)', 'Adding (1)'],
      [46, 'বিয়োগ (১)', 'Taking away (1)'],
      [53, 'গাণিতিক সম্পর্ক (যোগ ও বিয়োগ)', 'How adding and taking away are linked'],
      [55, 'যোগ (২)', 'Adding (2)'],
      [64, 'বিয়োগ (২)', 'Taking away (2)'],
      [69, 'যোগ ও বিয়োগ সংক্রান্ত সমস্যা', 'Word problems'],
    ],
  ],
  [['গুণ', 'Multiplication'], [[73, 'গুণের ধারণা', 'The idea of multiplying']]],
  [
    ['জ্যামিতিক আকৃতি ও প্যাটার্ন', 'Shapes and patterns'],
    [
      [102, 'জ্যামিতিক আকৃতি', 'Shapes'],
      [105, 'প্যাটার্ন', 'Patterns'],
    ],
  ],
  [
    ['পরিমাপ', 'Measuring'],
    [
      [107, 'দৈর্ঘ্য পরিমাপ', 'Length'],
      [111, 'ওজন পরিমাপ', 'Weight'],
      [114, 'তরলের আয়তন পরিমাপ', 'Liquid volume'],
      [117, 'সময় পরিমাপ', 'Time'],
    ],
  ],
  [['মুদ্রা', 'Money'], [[121, 'বাংলাদেশি মুদ্রা', 'Bangladeshi money']]],
  [['উপাত্ত', 'Data'], [[125, 'উপাত্ত সংগ্রহ এবং সাজানো', 'Collecting and sorting data']]],
])

const c2Math: Book = {
  id: 'c2-math',
  classNo: 2,
  subject: 'math',
  lang: 'bn',
  title: { bn: 'প্রাথমিক গণিত', en: 'Primary Mathematics' },
  pdfPageOffset: 9,
  pdfPages: 137,
  lastPage: 127,
  ...c2MathToc,
}

const e = (start: number, title: string): Row => [start, title, title]

const c1EnglishToc = unitLessons([
  ['Greetings and Farewells', [e(2, 'Good Morning (1)'), e(4, 'Good Morning (2)'), e(5, 'How Are You? (1)'), e(7, 'How Are You? (2)'), e(8, 'Goodbye'), e(9, 'A Rhyme: Two Little Blackbirds')]],
  [
    'Alphabet and Numbers',
    [
      e(12, 'The Alphabet Song'),
      e(14, 'aA-bB'),
      e(17, 'cC-dD'),
      e(20, 'Numbers 1-2'),
      e(22, 'Two Little Hands'),
      e(23, 'eE-fF'),
      e(26, 'Numbers 3-4'),
      e(28, 'Counting cats'),
      e(29, 'gG-hH'),
      e(32, 'Numbers 5-6'),
      e(34, 'iI-jJ'),
      e(37, 'Numbers 7-8'),
      e(39, 'kK-lL'),
      e(42, 'mM-nN'),
      e(45, 'Numbers 9-10'),
      e(48, 'oO-pP'),
      e(51, 'qQ-rR'),
      e(54, 'sS-tT'),
      e(57, 'uU-wW'),
      e(60, 'xX-zZ'),
      e(63, 'Review of aA-zZ'),
    ],
  ],
  ['Classroom Instructions', [e(65, 'Classroom Instructions 1'), e(67, 'Classroom Instructions 2'), e(70, 'Classroom Instructions 3')]],
  ['Questions and Answers', [e(75, 'Self-introduction'), e(76, 'In the Village'), e(78, 'In the City'), e(80, 'At Village Home'), e(82, 'In the Classroom'), e(84, 'Review Lesson')]],
  ['Rhymes and Sounds', [e(86, 'Animal Sounds'), e(89, 'Where Do You Live?'), e(92, 'A Family Tree')]],
])

const c1English: Book = {
  id: 'c1-english',
  classNo: 1,
  subject: 'english',
  lang: 'en',
  title: { bn: 'English for Today', en: 'English for Today' },
  pdfPageOffset: 5,
  pdfPages: 98,
  lastPage: 92,
  ...c1EnglishToc,
}

const c2EnglishToc = unitLessons([
  ['Greetings, Introductions and Farewells', [e(1, 'Greetings'), e(3, 'Introductions'), e(4, 'Farewells')]],
  [
    'The Alphabet, Words and Numbers',
    [
      e(6, 'Words with aA-eE'),
      e(9, 'Numbers 1-5'),
      e(11, 'Words for fF-jJ'),
      e(14, 'Numbers 6-10'),
      e(16, 'Rhyme: Little seed'),
      e(17, 'Words for kK-oO'),
      e(20, 'Numbers 11-15'),
      e(21, 'Words for pP-tT'),
      e(24, 'Numbers 16-20'),
      e(25, 'Words for uU-zZ'),
      e(28, 'Numbers 21-25'),
      e(29, 'Eating vegetables'),
      e(30, 'Numbers 26-30'),
    ],
  ],
  ['Commands, Instructions and Requests', [e(31, 'Classroom commands'), e(33, 'Instructions'), e(35, 'Making requests')]],
  ['Asking and Answering Questions', [e(36, 'Good and bad habits 1'), e(38, 'What do you like? 1'), e(39, 'What do you like? 2'), e(40, 'Good and bad habits 2'), e(41, 'Living place')]],
  ['Days of the Week', [e(42, 'Days'), e(44, 'Seven days in a week'), e(46, 'What day is today?'), e(48, 'Rima and the seed'), e(49, 'How does a plant grow?'), e(52, 'Two little birds')]],
  ['Let’s Play with Sounds', [e(55, 'Say the beginning sounds 1'), e(57, 'Say the beginning sounds 2'), e(59, 'Say the end sounds 1'), e(61, 'Say the end sounds 2')]],
  ['Colours, Shapes and Signs', [e(63, 'Colours'), e(65, 'Rainbow'), e(67, 'Shapes and sizes'), e(69, 'More about shapes'), e(70, 'Sizes'), e(72, 'Road signs')]],
  ['My Family, Friends and I', [e(75, 'Myself'), e(77, 'My mother'), e(79, 'My father'), e(81, 'My brother'), e(83, 'A rhyme: Family')]],
  ['Animals and Birds', [e(84, 'Their living places'), e(87, 'Their food'), e(89, 'Domestic animals and birds'), e(91, 'A rhyme')]],
  ['Story Time', [e(93, 'The crow and the jar'), e(96, 'The boys and the frog')]],
])

const c2English: Book = {
  id: 'c2-english',
  classNo: 2,
  subject: 'english',
  lang: 'en',
  title: { bn: 'English for Today', en: 'English for Today' },
  pdfPageOffset: 6,
  pdfPages: 106,
  lastPage: 99,
  ...c2EnglishToc,
}

/** Class 3 Bangla, 2026: nine front-matter pages; glossary follows lesson 29. */
const c3Bangla: Book = {
  id: 'c3-bangla',
  classNo: 3,
  subject: 'bangla',
  lang: 'bn',
  title: { bn: 'আমার বাংলা বই', en: 'My Bangla Book' },
  pdfPageOffset: 9,
  pdfPages: 110,
  lastPage: 100,
  toc: lessons([
    [1, 'আমাদের কথা', 'About us'],
    [3, 'আমাদের পরিবার ও আমাদের প্রতিবেশী', 'Our family and neighbours'],
    [6, 'ময়লার বাকসো', 'The rubbish bin'],
    [12, 'আবার পড়ি কারচিহ্ন', 'Revisiting vowel signs'],
    [15, 'আবার পড়ি ফলাচিহ্ন', 'Revisiting consonant forms'],
    [19, 'দেখে বুঝে কাজ করি', 'Look, understand and act'],
    [20, 'ঘাসফড়িং আর পিঁপড়ার গল্প', 'The grasshopper and the ant'],
    [23, 'আমি হব', 'What I will be'],
    [26, 'ব্যাঙের সাজা', 'The frog’s punishment'],
    [31, 'বাক্য পড়ি ও লিখি', 'Read and write sentences'],
    [32, 'আনন্দের দিন', 'A joyful day'],
    [37, 'বালুচরে একদিন', 'A day on the river sandbank'],
    [42, 'আমাদের গ্রাম', 'Our village'],
    [45, 'নদীর দেশ', 'Land of rivers'],
    [49, 'হার-জিতের গল্প', 'A story of winning and losing'],
    [55, 'হাসি', 'Laughter'],
    [58, 'আমাদের উৎসব', 'Our festivals'],
    [62, 'রাষ্ট্রভাষা বাংলা চাই', 'We want Bangla as a state language'],
    [65, 'আজিকার শিশু', 'Children of today'],
    [69, 'ঢাকাই মসলিন', 'Dhakai muslin'],
    [72, 'হজরত আবু বকর (রা)', 'Hazrat Abu Bakr (Ra)'],
    [76, 'আমার পণ', 'My pledge'],
    [80, 'মানব জয়ের গল্প', 'The story of Nicholas'],
    [83, 'তালগাছ', 'The palm tree'],
    [86, 'রবীন্দ্রনাথ ঠাকুরের ছেলেবেলা', 'Rabindranath Tagore’s childhood'],
    [89, 'আদর্শ ছেলে', 'The ideal child'],
    [92, 'মুক্তিযুদ্ধে রাজারবাগ', 'Rajarbagh in the Liberation War'],
    [95, 'নিজের মতো লিখি', 'Write in our own way'],
    [97, 'প্রতিযোগিতায় নাম লিখি', 'Sign up for a competition'],
  ]),
}

/** Class 3 English, 2026: six front-matter pages and 123 teaching pages. */
const c3English: Book = {
  id: 'c3-english',
  classNo: 3,
  subject: 'english',
  lang: 'en',
  title: { bn: 'English for Today', en: 'English for Today' },
  pdfPageOffset: 6,
  pdfPages: 130,
  lastPage: 123,
  ...unitLessons([
    [
      'Greetings, Farewells, Introductions and Numbers',
      [
        e(1, 'Hello'),
        e(3, 'Talking about myself'),
        e(6, 'Greetings'),
        e(8, 'Goodbye 1'),
        e(10, 'Goodbye 2'),
        e(12, 'Numbers 1-30'),
        e(15, 'Introducing myself'),
        e(17, 'Introducing someone'),
        e(19, 'Numbers 11-20 in words'),
      ],
    ],
    ['My Friends, Family and Numbers', [e(21, 'Talking with friends'), e(23, 'Numbers 31-50'), e(26, 'My family'), e(28, 'Rhyme: It’s a Happy House'), e(29, 'My friend'), e(31, 'Numbers 51-70')]],
    [
      'Commands, Instructions, Requests and Numbers',
      [
        e(34, 'Simple commands'),
        e(38, 'Following and giving instructions'),
        e(40, 'Rhyme: Hello Hello'),
        e(42, 'Following and giving instructions'),
        e(44, 'Making requests and responding properly'),
        e(46, 'Numbers 71-90'),
      ],
    ],
    [
      'Let’s Play with Sounds and Numbers',
      [
        e(48, 'Say the middle sounds /æ/ and /e/'),
        e(52, 'Say the middle sounds /ɪ/ and /i:/'),
        e(54, 'Rhyme: Row, Row, Row Your Boat'),
        e(56, 'Say the middle sounds /ɑː/ and /ʌ/'),
        e(59, 'Numbers 91-100'),
        e(61, 'Ordinal numbers'),
      ],
    ],
    ['Their Days', [e(65, 'Joyful school time 1'), e(68, 'Joyful school time 2'), e(72, 'Osman’s village life'), e(76, 'Oyshi’s city life'), e(81, 'Rhyme: Rain Rain Go Away')]],
    ['Cleanliness', [e(83, 'Good habits'), e(89, 'Steps of washing hands'), e(93, 'When to wash our hands')]],
    ['Save Our Water', [e(97, 'Water pollution'), e(101, 'Uses of water'), e(104, 'Saving water'), e(107, 'Rhyme: Sing a Rainbow')]],
    ['Facts and Fables', [e(109, 'The Ant and the Grasshopper'), e(115, 'Enjoying a hill festival')]],
  ]),
}

/** Class 3 Math, 2026: six front-matter pages and 155 teaching pages across 13 chapters. */
const c3Math: Book = {
  id: 'c3-math',
  classNo: 3,
  subject: 'math',
  lang: 'bn',
  title: { bn: 'প্রাথমিক গণিত', en: 'Primary Mathematics' },
  pdfPageOffset: 6,
  pdfPages: 162,
  lastPage: 155,
  toc: lessons([
    [1, 'সংখ্যা', 'Numbers'],
    [21, 'যোগ', 'Adding'],
    [31, 'বিয়োগ', 'Taking away'],
    [37, 'যোগ ও বিয়োগের সম্পর্ক', 'How adding and taking away are linked'],
    [42, 'গুণ', 'Multiplication'],
    [63, 'ভাগ', 'Division'],
    [78, 'গুণ ও ভাগের সম্পর্ক', 'How multiplying and dividing are linked'],
    [84, 'যোগ, বিয়োগ, গুণ ও ভাগসংক্রান্ত সমস্যা', 'Mixed word problems'],
    [91, 'ভগ্নাংশ', 'Fractions'],
    [107, 'বাংলাদেশি মুদ্রা', 'Bangladeshi money'],
    [118, 'পরিমাপ', 'Measuring'],
    [133, 'জ্যামিতি', 'Geometry'],
    [149, 'উপাত্ত সংগ্রহ ও বিন্যস্তকরণ', 'Collecting and sorting data'],
  ]),
}

/** Class 3 Science, 2026: six front-matter pages and 147 teaching pages across 11 chapters (glossary follows chapter 11). */
const c3Science: Book = {
  id: 'c3-science',
  classNo: 3,
  subject: 'science',
  lang: 'bn',
  title: { bn: 'প্রাথমিক বিজ্ঞান', en: 'Primary Science' },
  pdfPageOffset: 6,
  pdfPages: 154,
  lastPage: 147,
  toc: lessons([
    [1, 'উদ্ভিদ পরিচিতি', 'Plants'],
    [11, 'প্রাণী পরিচিতি', 'Animals'],
    [23, 'সুস্বাস্থ্যের জন্য খাদ্য', 'Food for good health'],
    [39, 'পদার্থ', 'Matter'],
    [59, 'শক্তি', 'Energy'],
    [69, 'বস্তুর উপর বলের প্রভাব', 'Effects of force on objects'],
    [80, 'পানি', 'Water'],
    [95, 'মাটি', 'Soil'],
    [111, 'জীবনের জন্য সূর্য', 'The sun for life'],
    [122, 'প্রযুক্তির সঙ্গে পরিচয়', 'Introduction to technology'],
    [133, 'তথ্য ও যোগাযোগ', 'Information and communication'],
  ]),
}

/** Class 3 Bangladesh and Global Studies, 2026: five front-matter pages and 112 teaching pages across 12 chapters (glossary on p. 112). */
const c3Bgs: Book = {
  id: 'c3-bgs',
  classNo: 3,
  subject: 'bgs',
  lang: 'bn',
  title: { bn: 'বাংলাদেশ ও বিশ্বপরিচয়', en: 'Bangladesh and Global Studies' },
  pdfPageOffset: 5,
  pdfPages: 118,
  lastPage: 112,
  toc: lessons([
    [1, 'আমাদের পরিবেশ', 'Our environment'],
    [12, 'আমরা সবাই মানুষ', 'We are all human'],
    [21, 'আমাদের ইতিহাস', 'Our history'],
    [35, 'আমাদের সংস্কৃতি', 'Our culture'],
    [42, 'মহাদেশ ও মহাসাগর', 'Continents and oceans'],
    [53, 'পরিবার ও বিদ্যালয়ে শিশুর ভূমিকা', 'Our role in family and school'],
    [62, 'শিশু অধিকার ও নিরাপত্তা', 'Child rights and safety'],
    [72, 'নৈতিক ও মানবিক গুণ', 'Moral and human qualities'],
    [78, 'আমাদের দেশ', 'Our country'],
    [90, 'বিভিন্ন পেশা', 'Different occupations'],
    [100, 'টাকার ব্যবহার', 'Using money'],
    [105, 'জরুরি পরিস্থিতি মোকাবিলা', 'Handling emergencies'],
  ]),
}

/** Class 3 Islam Education (ইসলাম শিক্ষা), 2026: five front-matter pages and 68 teaching pages across 5 chapters. */
const c3Religion: Book = {
  id: 'c3-religion',
  classNo: 3,
  subject: 'religion',
  lang: 'bn',
  title: { bn: 'ইসলাম শিক্ষা', en: 'Islam Education' },
  pdfPageOffset: 5,
  pdfPages: 74,
  lastPage: 68,
  toc: lessons([
    [1, 'স্রষ্টা ও সৃষ্টি', 'The Creator and Creation'],
    [30, 'রাসুল (স.) ও তাঁর সাহাবিগণের জীবনচরিত অনুসরণ', 'Following the Messenger and His Companions'],
    [40, 'নৈতিক ও মানবিক গুণাবলি অর্জন', 'Acquiring Moral and Human Qualities'],
    [50, 'ধর্মীয় সম্প্রীতি', 'Religious Harmony'],
    [60, 'জীবজগৎ ও প্রকৃতির প্রতি ভালোবাসা', 'Love for Living Beings and Nature'],
  ]),
}

/** Class 4 Amar Bangla Boi (আমার বাংলা বই, চতুর্থ শ্রেণি), 2026: nine front-matter pages and 123 teaching pages plus closing review page across 23 lessons. */
const c4Bangla: Book = {
  id: 'c4-bangla',
  classNo: 4,
  subject: 'bangla',
  lang: 'bn',
  title: { bn: 'আমার বাংলা বই', en: 'My Bangla Book' },
  pdfPageOffset: 9,
  pdfPages: 134,
  lastPage: 124,
  toc: lessons([
    [1, 'রূপময় বাংলাদেশ', 'Colorful Bangladesh'],
    [7, 'কেমন বড়াই', 'What Bragging'],
    [11, 'শুভেচ্ছা জানাই', 'Wishing Well'],
    [16, 'ভাষার খেলা', 'Language Games'],
    [22, 'জন্মেছি এই দেশে', 'Born in This Land'],
    [27, 'দোয়েল পাখি', 'The Magpie-Robin'],
    [34, 'একুশের কবিতা', 'Poem of Ekushey'],
    [38, 'চিল ও বিড়াল', 'The Kite and the Cat'],
    [44, 'বৃষ্টির ছড়া', 'Rhyme of Rain'],
    [48, 'ময়নামতি', 'Mainamati'],
    [56, 'বাঘখেকো শিয়ালের ছানা', 'The Tiger-Eating Fox Cubs'],
    [63, 'কাজলা দিদি', 'Kajla Didi'],
    [68, 'দানবীর মুহসিন', 'Philanthropist Muhsin'],
    [73, 'অমল ও দইওয়ালা', 'Amal and the Curd-Seller'],
    [79, 'প্রিয় স্বাধীনতা', 'Dear Independence'],
    [83, 'সোনার থালা', 'The Golden Plate'],
    [89, 'লিচু-চোর', 'The Litchi Thief'],
    [94, 'মহীয়সী নারী', 'The Noble Woman'],
    [99, 'লাল জামা', 'The Red Shirt'],
    [104, 'চারদিকে দেখি', 'Looking Around'],
    [109, 'ভয় পেয়ো না', 'Do Not Be Afraid'],
    [113, 'খলিফা উমর (রা)', 'Caliph Umar (RA)'],
    [120, 'পাঠাগারের সদস্য হই', 'Joining the Library'],
  ]),
}

/** Class 4 English for Today, 2026: six front-matter pages and 91 teaching pages across 18 units. */
const c4English: Book = {
  id: 'c4-english',
  classNo: 4,
  subject: 'english',
  lang: 'en',
  title: { bn: 'English for Today', en: 'English for Today' },
  pdfPageOffset: 6,
  pdfPages: 98,
  lastPage: 91,
  toc: lessons([
    [1, 'পরিচিতি', 'Introducing One Another'],
    [4, 'শুভ দিন', 'Have a Great Day'],
    [6, 'বিদ্যালয় সমাবেশ', 'My School Assembly'],
    [9, 'বার্ষিক ক্রীড়া', 'Enjoying Annual Sports'],
    [12, 'ক্ষুদে ডাক্তার', 'The Little Doctor'],
    [18, 'ধ্বনি ও সংখ্যা', 'Sounds and Numbers'],
    [22, 'সময় বলা', 'Telling the Time'],
    [27, 'আমার পরিবার', 'My Family'],
    [34, 'বাগান করা', 'Gardening'],
    [41, 'বন্ধুকে চিঠি', 'A Letter to a Friend'],
    [46, 'ছুটির ভ্রমণ', 'A Holiday Trip'],
    [51, 'বন্ধুত্ব গড়া', 'Making Friends'],
    [57, 'বইমেলায় যাওয়ার পরিকল্পনা', 'Planning to Visit the Book Fair'],
    [64, 'কবিতা: পৃথিবীর অশ্রু', 'Poem: Tears of the Earth'],
    [67, 'পরিবেশ দূষণ', 'Environment Pollution'],
    [71, 'নেপালি বন্ধুর সাথে কথা', 'Talking with a Nepalese Boy'],
    [77, 'পাহাড়ের দেশ', 'The Land of Mountains'],
    [82, 'অন্যদের যত্ন নেওয়া', 'Caring for Others'],
  ]),
}

/** Class 4 Primary Mathematics (প্রাথমিক গণিত, চতুর্থ শ্রেণি), 2026: seven front-matter pages and 174 teaching pages across 11 chapters. */
const c4Math: Book = {
  id: 'c4-math',
  classNo: 4,
  subject: 'math',
  lang: 'bn',
  title: { bn: 'প্রাথমিক গণিত', en: 'Primary Mathematics' },
  pdfPageOffset: 7,
  pdfPages: 182,
  lastPage: 174,
  toc: lessons([
    [1, 'সংখ্যা ও স্থানীয় মান', 'Numbers and Place Value'],
    [23, 'যোগ ও বিয়োগ', 'Addition and Subtraction'],
    [41, 'গুণ', 'Multiplication'],
    [49, 'ভাগ', 'Division'],
    [67, 'গাণিতিক বাক্য', 'Mathematical Sentences'],
    [81, 'গুণিতক ও গুণনীয়ক', 'Multiples and Factors'],
    [97, 'সাধারণ ভগ্নাংশ', 'Common Fractions'],
    [111, 'দশমিক ভগ্নাংশ', 'Decimal Fractions'],
    [121, 'পরিমাপ', 'Measurement'],
    [143, 'জ্যামিতি', 'Geometry'],
    [169, 'উপাত্ত সংগ্রহ ও বিন্যস্তকরণ', 'Data Collection and Organization'],
  ]),
}

/** Class 4 Primary Science (প্রাথমিক বিজ্ঞান, চতুর্থ শ্রেণি), 2026: six front-matter pages and 151 teaching and glossary pages across 11 chapters. */
const c4Science: Book = {
  id: 'c4-science',
  classNo: 4,
  subject: 'science',
  lang: 'bn',
  title: { bn: 'প্রাথমিক বিজ্ঞান', en: 'Primary Science' },
  pdfPageOffset: 6,
  pdfPages: 158,
  lastPage: 151,
  toc: lessons([
    [1, 'জীবের বৃদ্ধি ও প্রজনন', 'Growth and Reproduction of Living Things'],
    [12, 'স্বাস্থ্য সুরক্ষা', 'Health Care'],
    [26, 'দুর্ঘটনা ও প্রাথমিক চিকিৎসা', 'Accidents and First Aid'],
    [37, 'পদার্থ', 'Matter'],
    [53, 'শক্তি', 'Energy'],
    [67, 'গতি ও বল', 'Motion and Force'],
    [72, 'প্রাকৃতিক সম্পদ', 'Natural Resources'],
    [90, 'মহাবিশ্ব', 'The Universe'],
    [109, 'আবহাওয়া', 'Weather'],
    [126, 'তথ্য ও প্রযুক্তি', 'Information and Technology'],
    [139, 'সমস্যা সমাধানে তথ্য ও যোগাযোগ প্রযুক্তি', 'ICT in Problem Solving'],
  ]),
}

/** Class 4 Bangladesh and Global Studies (বাংলাদেশ ও বিশ্বপরিচয়, চতুর্থ শ্রেণি), 2026: five front-matter pages and 116 teaching and glossary pages across 14 chapters. */
const c4Bgs: Book = {
  id: 'c4-bgs',
  classNo: 4,
  subject: 'bgs',
  lang: 'bn',
  title: { bn: 'বাংলাদেশ ও বিশ্বপরিচয়', en: 'Bangladesh and Global Studies' },
  pdfPageOffset: 5,
  pdfPages: 122,
  lastPage: 116,
  toc: lessons([
    [1, 'প্রাকৃতিক ও সামাজিক পরিবেশ', 'Natural and Social Environment'],
    [9, 'ধর্মীয় সম্প্রীতি', 'Religious Harmony'],
    [18, 'ছেলে-মেয়ে সমতা', 'Gender Equality'],
    [25, 'বাংলাদেশের ক্ষুদ্র নৃগোষ্ঠী', 'Ethnic Groups of Bangladesh'],
    [35, 'বাংলাদেশের মুক্তিযুদ্ধের পটভূমি', 'Background of the Liberation War'],
    [42, 'বাংলাদেশের চিরায়ত সাংস্কৃতিক উৎসব', 'Traditional Cultural Festivals'],
    [49, 'এশিয়ার ভৌগোলিক ও সাংস্কৃতিক বৈচিত্র্য', 'Geographical and Cultural Diversity of Asia'],
    [59, 'সামাজিক দায়িত্ব ও নাগরিক অধিকার', 'Social Responsibility and Civic Rights'],
    [71, 'নৈতিক ও মানবিক গুণাবলি', 'Moral and Human Qualities'],
    [77, 'আমাদের দেশ', 'Our Country'],
    [89, 'বাংলাদেশের জনসংখ্যা', 'Population of Bangladesh'],
    [95, 'শ্রম ও পেশা', 'Labour and Occupations'],
    [102, 'অর্থ ও সম্পদ', 'Money and Resources'],
    [108, 'জরুরি পরিস্থিতি মোকাবিলা', 'Handling Emergencies'],
  ]),
}

/** Class 4 Islam Education (ইসলাম শিক্ষা, চতুর্থ শ্রেণি), 2026: five front-matter pages and 76 teaching pages across 5 chapters. */
const c4Religion: Book = {
  id: 'c4-religion',
  classNo: 4,
  subject: 'religion',
  lang: 'bn',
  title: { bn: 'ইসলাম শিক্ষা', en: 'Islam Education' },
  pdfPageOffset: 5,
  pdfPages: 82,
  lastPage: 76,
  toc: lessons([
    [1, 'আকাইদ ও ইবাদত', 'Beliefs and Worship'],
    [28, 'নবি, রাসুল ও মহানবি (স.)-এর সাহাবিগণের জীবনচরিত', 'Lives of Prophets and Companions'],
    [47, 'নৈতিক ও মানবিক গুণাবলি অর্জন', 'Acquiring Moral and Human Qualities'],
    [61, 'ধর্মীয় সম্প্রীতি', 'Religious Harmony'],
    [69, 'জীবজগৎ ও প্রকৃতির প্রতি ভালোবাসা', 'Love for Living Beings and Nature'],
  ]),
}

const handBooks: Book[] = [
  c1Bangla,
  c1English,
  c1Math,
  c2Bangla,
  c2English,
  c2Math,
  c3Bangla,
  c3English,
  c3Math,
  c3Science,
  c3Bgs,
  c3Religion,
  c4Bangla,
  c4English,
  c4Math,
  c4Science,
  c4Bgs,
  c4Religion,
]

/**
 * Every book on the site. A book made by `npm run book:build` (src/content/generated/) takes the place of a
 * hand-written book with the same id (the script only allows that with --replace), and new ones come after.
 */
const generatedIds = new Set(generatedBooks.map((g) => g.book.id))
export const books: Book[] = [
  ...handBooks.map((b) => generatedBooks.find((g) => g.book.id === b.id)?.book ?? b),
  ...generatedBooks.map((g) => g.book).filter((b) => !handBooks.some((h) => h.id === b.id)),
]
/** Ids of books whose content is generated rather than written by hand. */
export const isGeneratedBook = (id: string) => generatedIds.has(id as Book['id'])
