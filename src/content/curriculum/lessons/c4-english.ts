/** Class 4 English for Today, 2026 edition. Companion practice follows each unit in book order. */
import { ask } from '../englishGen'
import type { Bi } from '../../../lib/types'
import type { LessonContent, Step } from '../types'

type Question = [key: string, bn: string, en: string, right: string, wrong1: string, wrong2: string, wrong3?: string]
const read = (title: Bi, lines: string[]): Step => ({ kind: 'read', title, lines, lang: 'en' })

function lesson(no: number, lines: string[], practice: string[], questions: Question[], teacherNotes: Bi, extra: Step[] = []): LessonContent {
  return {
    steps: [read({ bn: 'শুনি ও বুঝি', en: 'Listen and understand' }, lines), read({ bn: 'নিজে বলি ও লিখি', en: 'Speak and write' }, practice), ...extra],
    quiz: questions.map(([key, bn, en, right, ...wrong]) => ask(`c4-english:${no}`, key, { bn, en }, right, wrong.filter((w): w is string => !!w))),
    teacherNotes,
  }
}

export const c4EnglishLessons: Record<number, LessonContent> = {
  // Unit 1: Introducing One Another (pages 1 to 3)
  1: lesson(
    1,
    [
      'Nasima Begum welcomes her Class 4 students with a polite morning greeting.',
      'Fariha lives in Safipur and likes to play with her friends; Shuvo is 9 years old and likes to make kites.',
      'When introducing a friend to others, we say: “Meet my friend ... He or she likes to ...”.',
    ],
    [
      'Introduce yourself using a nickname, your hobby, and what you like to do.',
      'Practise introducing a friend to the class in two short sentences.',
    ],
    [
      ['teacher-name', 'শিক্ষকের নাম কী ছিল?', 'What was the English teacher’s name?', 'Nasima Begum', 'Nasrin Ahmed', 'Razia Ahmed', 'Fariha'],
      ['fariha-hobby', 'ফারিহা কী করতে ভালোবাসে?', 'What does Fariha like to do?', 'play with her friends', 'make kites', 'grow vegetables', 'paint pictures'],
      ['shuvo-age', 'শুভের বয়স কত?', 'How old is Shuvo?', '9 years old', '7 years old', '11 years old', '6 years old'],
      ['shuvo-hobby', 'শুভ কী বানাতে পছন্দ করে?', 'What does Shuvo like to make?', 'kites', 'posters', 'cards', 'paper boats'],
      ['fariha-place', 'ফারিহা কোথায় থাকে?', 'Where does Fariha live?', 'Safipur', 'Rangpur', 'Chandpur', 'Gazipur'],
      ['intro-phrase', 'বন্ধুকে অন্যের সাথে পরিচয় করিয়ে দিতে কোন বাক্যটি ব্যবহার হয়?', 'Which phrase is used to introduce a friend to others?', 'Meet my friend ...', 'Goodbye, everyone.', 'What time is it?', 'Take the medicine.'],
    ],
    {
      bn: 'অভিনয় করে একে অপরের পরিচয় দেওয়ার অনুশীলন করান। শিশু যেন বন্ধুর পছন্দ বলতে পারে; আসল বাড়ির ঠিকানা বলার দরকার নেই।',
      en: 'Role-play introducing one another warmly. Using a nickname and a hobby is enough without sharing any real address.',
    },
  ),

  // Unit 2: Have a Great Day (pages 4 to 5)
  2: lesson(
    2,
    [
      'A teacher and her students sing a cheerful good morning song together in class.',
      'We use polite greetings and warm wishes such as “How are you today?”, “I’m fine”, and “I wish you a good day”.',
    ],
    [
      'Sing or read the Good Morning song aloud with a clear rhythm.',
      'Greet three people politely with “Good morning” and “Have a great day!”.',
    ],
    [
      ['song-type', 'ছাত্রছাত্রী ও শিক্ষিকা মিলে কোন গানটি গাইল?', 'Which song did the teacher and students sing together?', 'a good morning song', 'a lullaby', 'a rain rhyme', 'a birthday song'],
      ['answer-fine', '“How are you today?” প্রশ্নের সঠিক উত্তর কোনটি?', 'Which is a polite answer to “How are you today?”', 'I’m fine.', 'Goodbye.', 'Nine o’clock.', 'In Rangpur.'],
      ['wish-line', 'গানে ভালো দিনের শুভেচ্ছা জানাতে কোন লাইনটি আছে?', 'Which wish appears in the morning song?', 'I wish you a good day.', 'See you next year.', 'Don’t worry.', 'It was raining.'],
      ['excited-word', 'ছাত্রটি গান গাওয়ার প্রস্তাবে আনন্দে কী বলল?', 'What happy word did the student say before singing together?', 'Hurrah!', 'Sorry!', 'Ouch!', 'Hush!'],
      ['morning-greet', 'সকালবেলা দেখা হলে আমরা কী বলে শুভেচ্ছা জানাই?', 'Which greeting do we say in the morning?', 'Good morning!', 'Good night!', 'Good afternoon!', 'See you tonight!'],
      ['let-us', 'একসাথে গাওয়ার প্রস্তাব দিতে কোন বাক্যটি ব্যবহার হয়?', 'Which sentence invites the class to sing together?', 'Let’s sing together.', 'Wait outside.', 'Stop talking.', 'Close your book.'],
    ],
    {
      bn: 'সকালবেলা শুভকামনা জানানোর গানটি সুর করে পড়ান এবং প্রতিদিনের জীবনে “I wish you a good day” বলার অভ্যাস করান।',
      en: 'Sing the Good Morning lines together cheerfully and encourage polite daily greetings like “I wish you a good day.”',
    },
  ),

  // Unit 3: My School Assembly (pages 6 to 8)
  3: lesson(
    3,
    [
      'Razib studies in Class 4 at Azimia Government Primary School in Chandpur.',
      'Every morning starts with the school assembly in the school field, and each class leads it in turns for a week.',
      'At the assembly, students recite from the holy books, sing the national anthem, salute the national flag, repeat the oath, and do physical exercises.',
    ],
    [
      'Name four activities students do during morning school assembly.',
      'Use present continuous sentences like “The students are singing the national anthem.” to describe each picture on page 6.',
    ],
    [
      ['razib-school', 'রাজিব কোন জেলায় পড়াশোনা করে?', 'In which district is Razib’s school?', 'Chandpur', 'Rangpur', 'Dhaka', 'Gazipur'],
      ['assembly-time', 'রাজিবদের বিদ্যালয়ে সমাবেশ কখন হয়?', 'When does the school assembly take place?', 'in the morning', 'at midnight', 'in the evening', 'at 3.00 p.m.'],
      ['turn-length', 'প্রতিটি শ্রেণি কতদিন পরপর পালা করে সমাবেশ পরিচালনা করে?', 'For how long does each class lead the assembly in turns?', 'for a week', 'for a year', 'for one hour', 'for a month'],
      ['first-act', 'দৈনিক সমাবেশের শুরুতে শিক্ষার্থীরা কী করে?', 'What do students do at the beginning of the daily assembly?', 'recite from the holy books', 'play football', 'eat lunch', 'paint posters'],
      ['flag-act', 'জাতীয় পতাকার সামনে দাঁড়িয়ে শিক্ষার্থীরা কী করে?', 'What do students do before the national flag during assembly?', 'salute the national flag', 'sit down to sleep', 'water the plants', 'read a story'],
      ['last-act', 'সমাবেশের শেষে শিক্ষার্থীরা কী করে?', 'What do students do at the end of the assembly?', 'do physical exercises', 'go home', 'visit a museum', 'write a letter'],
    ],
    {
      bn: 'সমাবেশের ছবিগুলো (পৃষ্ঠা ৬) দেখে “are singing”, “are saluting”, “are exercising” এর মতো বাক্য মুখে মুখে তৈরি করতে বলুন।',
      en: 'Look at page 6 and practise present continuous sentences like “They are saluting the flag” and “They are doing exercises.”',
    },
  ),

  // Unit 4: Enjoying Annual Sports (pages 9 to 11)
  4: lesson(
    4,
    [
      'Schools hold annual sports events in the playground with races, long jump, and skipping.',
      'Rahat is excited to join the 100-metre race and long jump, while his friend Ripa will take part in skipping.',
      'Friends encourage each other with kind phrases: “Wish you good luck!” and “Wish you all the best.”',
    ],
    [
      'Say which sports events on page 9 you would enjoy watching or trying.',
      'Act out Rahat and Ripa’s dialogue on page 10 and practise wishing a friend good luck.',
    ],
    [
      ['rahat-events', 'রাহাত বার্ষিক ক্রীড়া প্রতিযোগিতার কোন দুটি খেলায় অংশ নিচ্ছে?', 'Which two events is Rahat joining?', '100-metre race and long jump', 'skipping and swimming', 'football and cricket', 'chess and cycling'],
      ['ripa-event', 'রিপা বার্ষিক ক্রীড়ার কোন খেলায় অংশ নেবে?', 'Which event will Ripa participate in?', 'skipping', 'high jump', 'shot put', '100-metre race'],
      ['good-luck', 'প্রতিযোগিতার আগে বন্ধুকে শুভকামনা জানাতে কোন বাক্যটি বলা যায়?', 'Which phrase wishes a friend luck before an event?', 'Wish you good luck!', 'What is the date?', 'I am late.', 'Take the bus.'],
      ['how-feel', 'বার্ষিক ক্রীড়া নিয়ে রাহাতের অনুভূতি কেমন ছিল?', 'How did Rahat feel about annual sports?', 'excited', 'angry', 'sleepy', 'afraid'],
      ['reply-wish', 'কেউ “Wish you good luck!” বললে আমরা উত্তরে কী বলি?', 'How do we respond politely when someone wishes us good luck?', 'Thank you so much.', 'Go away.', 'Wait a week.', 'Never mind.'],
      ['farewell', 'সংলাপের শেষে রাহাত রিপাকে কী বলে বিদায় জানাল?', 'How did Rahat end the conversation with Ripa?', 'Have a great day.', 'Happy birthday.', 'Good night.', 'Welcome home.'],
    ],
    {
      bn: 'খেলার মাঠের উৎসাহমূলক বাক্যগুলো ("Wish you all the best") চর্চা করান এবং হুইলচেয়ারে থাকা শিশুসহ সবার খেলায় অংশ নেওয়ার আনন্দের কথা বলুন।',
      en: 'Practise encouraging phrases and highlight on pages 1 and 9 how every student enjoys school events together.',
    },
  ),

  // Unit 5: The Little Doctor (pages 12 to 17)
  5: lesson(
    5,
    [
      'Aliya is a Class 4 student and serves as one of the little doctors at her school to look after students’ health.',
      'Little doctors measure height, weight, and temperature, help distribute deworming tablets and vitamin capsules, and keep health records.',
      'Aliya reminds classmates to take deworming tablets after a meal, drink safe water, and wash hands before eating, and helps with a first aid box when someone is hurt.',
    ],
    [
      'List three healthy habits Aliya reminds her classmates to follow every day.',
      'Role-play checking a classmate’s temperature or reminding them about safe water and handwashing.',
    ],
    [
      ['aliya-class', 'আলিয়া কোন শ্রেণিতে পড়ে?', 'Which class does Aliya study in?', 'Class four', 'Class two', 'Class five', 'Class one'],
      ['measure-what', 'ক্ষুদে ডাক্তার হিসেবে আলিয়া শিক্ষার্থীদের কী কী মাপে?', 'What does Aliya measure among students?', 'height, weight and temperature', 'books, pens and bags', 'tables and chairs', 'shoes and clothes'],
      ['deworming-when', 'কৃমিনাশক ট্যাবলেট কখন খেতে হয় বলে আলিয়া পরামর্শ দেয়?', 'When does Aliya suggest taking deworming tablets?', 'after a meal', 'before sleeping', 'while running', 'on an empty stomach'],
      ['hand-wash', 'আলিয়া শিক্ষার্থীদের কখন হাত ধুতে বলে?', 'When does Aliya ask students to wash their hands?', 'before taking food', 'once a week', 'only on Fridays', 'after going to bed'],
      ['water-advice', 'আলিয়া কেমন পানি পান করতে বলে?', 'What kind of water does Aliya advise students to drink?', 'safe water', 'muddy water', 'cold rain water', 'sea water'],
      ['sick-hurt', 'কেউ অসুস্থ হলে বা ব্যথা পেলে আলিয়া দ্রুত কী নিয়ে সাহায্য করে?', 'What does Aliya bring quickly when a student feels sick or gets hurt?', 'a first aid box', 'a cricket bat', 'a watering pot', 'a flower vase'],
    ],
    {
      bn: 'পরিষ্কার হাত, নিরাপদ পানি ও প্রাথমিক চিকিৎসার গুরুত্ব নিয়ে কথা বলুন। ছোট ডাক্তার দলে শিশুদের সহযোগিতার মনোভাব উৎসাহিত করুন।',
      en: 'Discuss handwashing, safe drinking water, and basic first aid, celebrating how students care for each other’s health.',
    },
  ),

  // Unit 6: Sounds and Numbers (pages 18 to 21)
  6: lesson(
    6,
    [
      'Two-syllable words break cleanly into two beats, such as FA-ther, STU-dent, TI-ger, TA-ble, MOR-ning, GAR-den, and POS-ter.',
      'Riad works honestly in a jute factory with 550 workers; in January he buys two exercise books for 120 taka, shoes for 1,000 taka, and fresh fruit for 400 taka.',
      'Numbers from 1 to 1,000 follow hyphenated tens words such as thirty-one, sixty-eight, eighty-six, and ninety-nine, up to one hundred and one thousand.',
    ],
    [
      'Clap twice as you say two-syllable words: FA-ther, TEA-cher, PEN-cil, GAR-den.',
      'Read the numbers 101 to 1,000 on page 20 aloud and spell numbers like thirty-seven, seventy-three, and ninety-one.',
    ],
    [
      ['syllable-count', '“father”, “student”, “tiger” ও “table” শব্দগুলোর প্রতিটিতে কয়টি সিলেবল আছে?', 'How many syllables are in father, student, tiger, and table?', 'two syllables', 'one syllable', 'four syllables', 'five syllables'],
      ['jute-workers', 'রিয়াদের পাটকলে মোট কতজন মানুষ কাজ করে?', 'How many people work in Riad’s jute factory?', '550 people', '120 people', '400 people', '1,000 people'],
      ['book-price', 'দুটি অনুশীলন খাতার দাম কত টাকা ছিল?', 'How much did two exercise books cost?', '120 taka', '400 taka', '550 taka', '1,000 taka'],
      ['shoes-price', 'রিয়াদ তার ছেলের জুতার জন্য কত টাকা পরিশোধ করল?', 'How much did Riad pay for a pair of shoes?', '1,000 taka', '120 taka', '400 taka', '500 taka'],
      ['perm-month', 'কততম মাসে রিয়াদের চাকরি স্থায়ী হলো?', 'In which month did Riad’s job become permanent?', 'the twelfth month', 'the second month', 'the first month', 'the fifth month'],
      ['spell-73', '৭৩ সংখ্যাটির সঠিক ইংরেজি বানান কোনটি?', 'Which spelling matches the number 73?', 'seventy-three', 'seventy three', 'thirty-seven', 'eighty-three'],
    ],
    {
      bn: 'শব্দের সিলেবল হাতে তালি দিয়ে ভাগ করে পড়ান (FA-ther, PEN-cil)। এরপর ১১ থেকে ১,০০০ পর্যন্ত সংখ্যা ও ৩১–১০০ বানান অনুশীলন করান।',
      en: 'Clap out two-syllable words together, then practise reading the banknote values and spelling two-digit numbers with hyphens.',
    },
  ),

  // Unit 7: Telling the Time (pages 22 to 26)
  7: lesson(
    7,
    [
      'Jerin tells Mitu about her school day: Bangla class at 9.00 a.m., Art and Craft at 10.00 a.m., and a Friday cleanliness campaign from 9.00 a.m. to 12.30 p.m.',
      'We use a.m. (ante meridiem) for time between midnight and noon (up to 11:59 at midday).',
      'We use p.m. (post meridiem) for time between 12 o’clock at noon and midnight.',
    ],
    [
      'Read each clock face on page 24 aloud in words, such as “half past six in the evening”.',
      'Say four times from your daily routine and whether each one takes a.m. or p.m.',
    ],
    [
      ['bangla-time', 'জেরিনের বাংলা ক্লাস কয়টায় ছিল?', 'What time did Jerin have Bangla class?', '9.00 a.m.', '10.00 a.m.', '12.30 p.m.', '6.30 p.m.'],
      ['art-time', 'জেরিন ও মিতুর পছন্দের আর্ট অ্যান্ড ক্রাফট ক্লাস কয়টায় ছিল?', 'When did Jerin attend Art and Craft class?', '10.00 a.m.', '9.00 a.m.', '1.00 p.m.', '10.00 p.m.'],
      ['clean-end', 'শুক্রবারের পরিচ্ছন্নতা অভিযান কয়টায় শেষ হবে?', 'When will the cleanliness campaign end?', '12.30 p.m.', '9.00 a.m.', '10.00 a.m.', '10.00 p.m.'],
      ['am-meaning', 'সময়ের ক্ষেত্রে a.m. কখন ব্যবহার করা হয়?', 'When do we use a.m.?', 'between midnight and noon', 'between noon and midnight', 'only in the evening', 'only at midnight'],
      ['pm-example', 'রাত দশটা বোঝাতে ইংরেজিতে কোনটি লিখতে হয়?', 'How do we write ten o’clock at night?', '10.00 p.m.', '10.00 a.m.', '6.30 p.m.', '1.00 p.m.'],
      ['evening-words', '“6.30 p.m.” সময়টিকে কথায় কীভাবে বলা হয়?', 'How do we say “6.30 p.m.” in words?', 'half past six in the evening', 'half past six in the morning', 'ten o’clock at night', 'one o’clock in the afternoon'],
    ],
    {
      bn: 'a.m. (সকাল/ভোর থেকে দুপুর ১২টার আগ পর্যন্ত) ও p.m. (দুপুর ১২টা থেকে রাত ১২টার আগ পর্যন্ত) পার্থক্য উদাহরণ দিয়ে বোঝান।',
      en: 'Clarify the boundary between a.m. and p.m. using morning school times and afternoon playtimes.',
    },
  ),

  // Unit 8: My Family (pages 27 to 33)
  8: lesson(
    8,
    [
      'Rahat (9, Class 4) and his sister Rita (7, Class 2) live in a village in Rangpur and attend Kazipara Government Primary School.',
      'Their father Mr. Rakib Ahmed (39) runs a grocery shop, their mother Mrs. Nasrin Ahmed (34) works at the Upazila Family Planning Centre, and their grandparents Mr. Amir Ahmed (70) and Mrs. Razia Ahmed (64) live with them.',
      'On page 28, there are many kinds of families shown, and a blank frame to draw a family.',
    ],
    [
      'Describe the people in Rahat’s family, their ages, and what they do.',
      'Draw a family picture in the blank frame on page 28 and write three sentences using “There are ...” or “He/She works ...”.',
    ],
    [
      ['rahat-live', 'রাহাত ও তার পরিবার বাংলাদেশের কোন অঞ্চলের গ্রামে থাকে?', 'In which area does Rahat’s family live?', 'Rangpur', 'Gazipur', 'Chandpur', 'Dhaka'],
      ['sister-class', 'রাহাতের ছোট বোন রিতার বয়স কত এবং সে কোন শ্রেণিতে পড়ে?', 'How old is Rahat’s sister Rita and which class is she in?', 'seven years old, in class two', 'nine years old, in class four', 'ten years old, in class five', 'six years old, in class one'],
      ['father-job', 'জনাব রাকিব আহমেদ কী কাজ করেন?', 'What work does Mr. Rakib Ahmed do?', 'He has a grocery shop.', 'He teaches English.', 'He drives a minibus.', 'He grows tomatoes.'],
      ['mother-job', 'মিসেস নাসরিন আহমেদ কোথায় কাজ করেন?', 'Where does Mrs. Nasrin Ahmed work?', 'at the Upazila Family Planning Centre', 'at the Safari Park', 'in a jute factory', 'at Kazipara Primary School'],
      ['grandpa-age', 'রাহাতের দাদা জনাব আমির আহমেদের বয়স কত?', 'How old is Rahat’s grandfather Mr. Amir Ahmed?', '70 years old', '64 years old', '39 years old', '34 years old'],
      ['visit-who', 'দাদা-দাদির সাথে রাহাত ও রিতা প্রায়ই কাদের বাড়িতে বেড়াতে যায়?', 'Whose house do Rahat and Rita often visit with their grandparents?', 'their uncle’s house', 'the book fair', 'Kathmandu', 'the jute factory'],
    ],
    {
      bn: 'পরিবারের নানা ধরন (পৃষ্ঠা ২৮) দেখিয়ে আলোচনা করুন: প্রতিটি পরিবার সমান হওয়ার দরকার নেই। শিশুকে নিজের বা কল্পিত একটি পরিবারের ছবি পৃষ্ঠা ২৮-এ আঁকতে দিন।',
      en: 'Discuss the different family pictures on page 28 without assuming every family looks the same. Use the blank frame on page 28 to draw a family.',
    },
    [{ kind: 'draw', title: { bn: 'আমার পরিবারের ছবি আঁকি', en: 'Draw a family picture' }, pages: [28] }],
  ),

  // Unit 9: Gardening (pages 34 to 40)
  9: lesson(
    9,
    [
      'Rina and her father planned a garden in front of their house; they dug the soil with a spade and prepared it with cow dung.',
      'They bought colourful flower plants, tubs, and a watering pot from a nearby nursery, and Rina watered the garden early every morning.',
      'Later, Rina helped her mother plant seeds for tomatoes, onions, and beans so the family could enjoy fresh vegetables from their own garden.',
    ],
    [
      'Name five tools and items needed for gardening from the pictures on page 35.',
      'Practise verbs like “dig”, “prepare”, “plant”, and “water” in simple past tense sentences.',
    ],
    [
      ['tool-dig', 'মাটি খুঁড়তে রিনা ও তার বাবা কোন যন্ত্রটি ব্যবহার করেছিলেন?', 'Which tool did Rina and her father use to dig the soil?', 'a spade', 'a hammer', 'a ruler', 'an axe'],
      ['soil-prep', 'মাটি প্রস্তুত করতে তারা কী মিশিয়েছিলেন?', 'What did they mix to prepare the soil?', 'cow dung', 'plastic', 'chalk', 'sand'],
      ['where-buy', 'ফুলের চারা, টব ও পানি দেওয়ার ঝারি কোথা থেকে কেনা হয়েছিল?', 'Where did they buy flower plants, tubs, and a watering pot?', 'from a nearby nursery', 'from a bookshop', 'from a grocery shop', 'from a hospital'],
      ['water-time', 'রিনা কখন গাছে পানি দিত?', 'When did Rina water the plants?', 'early in the morning', 'at midnight', 'only on Sundays', 'never'],
      ['veg-list', 'রিনা ও তার মা বাগানে কোন কোন সবজি চাষ করেছিলেন?', 'Which vegetables did Rina and her mother grow in the garden?', 'tomatoes, onions and beans', 'mangoes and litchis', 'potatoes and rice', 'apples and grapes'],
      ['pastime-word', 'বাগান করা রিনার পরিবারের কাছে কী হয়ে উঠেছিল?', 'What did gardening become for Rina’s family?', 'their favourite pastime', 'a boring duty', 'a noisy problem', 'an emergency'],
    ],
    {
      bn: '৩৫ পৃষ্ঠার ছবির যন্ত্রগুলো (spade, watering pot, seeds, tubs) ইংরেজিতে চিনিয়ে দিন এবং বাড়িতে ছোট টবে গাছ লাগানোর আনন্দ নিয়ে কথা বলুন।',
      en: 'Name the gardening items on page 35 in English and talk about growing simple herbs or vegetables at home.',
    },
  ),

  // Unit 10: A Letter to a Friend (pages 41 to 45)
  10: lesson(
    10,
    [
      'A personal letter has six clear parts: the sender’s address, the date, the salutation (“Dear Hasib,”), the body paragraphs, the closing (“Your friend,”), and the writer’s name or signature.',
      'In the model letter on page 42, Mamun writes to Hasib about spending his free time growing tomatoes, beans, and cucumbers in his vegetable garden.',
    ],
    [
      'Point to the six parts of the letter on page 42: address, date, salutation, body, closing, and signature.',
      'Imagine writing a short two-sentence letter to a friend about your favourite hobby.',
    ],
    [
      ['sender', '৪২ পৃষ্ঠার চিঠিটি কে লিখেছেন?', 'Who wrote the letter on page 42?', 'Mamun', 'Hasib', 'Tarek', 'Salma'],
      ['receiver', 'মামুন কাকে চিঠিটি লিখেছেন?', 'To whom is Mamun’s letter addressed?', 'Hasib', 'Biplob', 'Rajib', 'Zarin'],
      ['letter-date', 'চিঠিতে কোন তারিখ লেখা আছে?', 'What date is written at the top of Mamun’s letter?', '01 April, 2026', '18 May, 2026', '21 July, 2024', '09 December, 1932'],
      ['hobby-topic', 'চিঠিতে মামুন তার অবসর সময়ে কী করছে বলে জানিয়েছে?', 'How does Mamun spend his free time in the letter?', 'working in his vegetable garden', 'playing football', 'flying kites', 'visiting Nepal'],
      ['salutation-part', '“Dear Hasib,” অংশটিকে চিঠির কোন অংশ বলে?', 'What is “Dear Hasib,” called in a letter?', 'Salutation', 'Address', 'Closing', 'Signature'],
      ['closing-part', 'চিঠির শেষে স্বাক্ষরের আগে “Your friend,” অংশটি কী নামে পরিচিত?', 'What is “Your friend,” called at the end of a letter?', 'Closing', 'Date', 'Salutation', 'First Paragraph'],
    ],
    {
      bn: 'চিঠির ৬টি অংশ (ঠিকানা, তারিখ, সম্বোধন, মূল অংশ, বিদায় সম্ভাষণ ও স্বাক্ষর) আঙুল দিয়ে দেখিয়ে শেখান। অভ্যাস করার সময় নিজের আসল ঠিকানার বদলে কাল্পনিক ঠিকানা ব্যবহার করতে বলুন।',
      en: 'Show the six parts of an informal letter on page 42. When practising letter headings, use a made-up address rather than the child’s real address.',
    },
  ),

  // Unit 11: A Holiday Trip (pages 46 to 50)
  11: lesson(
    11,
    [
      'Tarek writes a letter to his friend Salma (from Lalbagh, Gazipur, dated 18 May, 2026) about visiting Gazipur Safari Park with his parents.',
      'From a fenced minibus, they saw lions relaxing on the grass, elephants spraying water with their trunks, and colourful birds.',
      'Language focus highlights the present perfect tense (have/has + past participle), such as “I have visited”, “I have drawn”, and “My father has printed”.',
    ],
    [
      'Tell a partner three animals or sights Tarek saw at the Safari Park.',
      'Make three sentences with “I have visited ...”, “I have written ...”, and “My friend has made ...”.',
    ],
    [
      ['where-trip', 'তারেক তার বাবা-মায়ের সাথে কোথায় বেড়াতে গিয়েছিল?', 'Where did Tarek visit with his parents?', 'the Safari Park in Gazipur', 'Mainamati Museum', 'Mount Everest', 'the Book Fair'],
      ['letter-to', 'তারেক তার ভ্রমণের গল্প জানিয়ে কাকে চিঠি লিখেছে?', 'To whom did Tarek write about his trip?', 'Salma', 'Hasib', 'Taposi', 'Biraj'],
      ['vehicle', 'পার্কে ঘুরে দেখার জন্য কর্তৃপক্ষ কিসের ব্যবস্থা করেছিল?', 'What vehicle did the park arrange to visit around?', 'a minibus with fence', 'a rowboat', 'an aeroplane', 'a rickshaw'],
      ['elephants', 'হাতিগুলো কী করছিল?', 'What were the elephants doing in the park?', 'spraying water with their trunks', 'climbing tall trees', 'sleeping in caves', 'hiding behind bushes'],
      ['father-album', 'ভ্রমণের ছবি তুলে সেগুলো প্রিন্ট করে তারেক কী তৈরি করল?', 'What did Tarek make with the pictures his father printed?', 'a photo album', 'a greeting card', 'a vegetable garden', 'a poster'],
      ['tense-focus', '“I have visited the Safari Park.” বাক্যে ক্রিয়াটির কাল কী?', 'Which tense is used in “I have visited the Safari Park”?', 'present perfect tense', 'past continuous tense', 'future tense', 'present continuous only'],
    ],
    {
      bn: 'have/has + মূল ক্রিয়ার past participle (visited, written, drawn, made) গঠনটি গল্পের চিঠি থেকে দেখিয়ে দিন।',
      en: 'Point out the bold present perfect verbs in Tarek’s letter (have visited, have drawn, has printed) and try one sentence together.',
    },
  ),

  // Unit 12: Making Friends (pages 51 to 56)
  12: lesson(
    12,
    [
      'Rubel and Rajib notice a new boy, Biplob, sitting alone in a corner of the playground because he recently moved to the area.',
      'Even though Biplob says he is not very good at football, Rubel and Rajib warmly invite him to join, offer to teach him tricks, and welcome him to a friendly match.',
    ],
    [
      'Act out the conversation between Rubel, Rajib, and Biplob on page 52.',
      'What polite invitation would you use if you saw a new student sitting alone at break time?',
    ],
    [
      ['new-boy', 'খেলার মাঠের কোণে একা বসে থাকা নতুন ছেলেটির নাম কী?', 'What was the name of the new boy sitting alone?', 'Biplob', 'Shuvo', 'Mamun', 'Tarek'],
      ['friends-invite', 'রুবেল ও রাজিব বিপ্লবকে কোন খেলায় যোগ দিতে ডাকল?', 'Which game did Rubel and Rajib invite Biplob to join?', 'football', 'chess', 'skipping', 'cricket'],
      ['why-alone', 'বিপ্লব কেন সেখানে একা বসে ছিল?', 'Why was Biplob sitting alone?', 'He had recently moved to the area.', 'He was looking for books.', 'He lost his bag.', 'He was watering plants.'],
      ['kind-offer', 'ফুটবলে ভালো না শুনে রাজিব বিপ্লবকে কী বলে আশ্বস্ত করল?', 'What kind offer did Rajib make when Biplob said he was not very good at football?', 'We can show you some tricks.', 'Sit on the bench and watch.', 'Go home and practise.', 'Wait until next year.'],
      ['match-when', 'রুবেল কখন একটি বন্ধুত্বপূর্ণ ম্যাচ খেলবে বলে জানাল?', 'When did Rubel say they would play a friendly match?', 'tomorrow', 'yesterday', 'next month', 'last Friday'],
      ['welcome-reply', 'কেউ “Thanks for being my friend” বললে উত্তরে কী বলা যায়?', 'What is a warm reply to “Thanks for being my friend”?', 'You are welcome.', 'Go away.', 'Never mind.', 'I don’t know.'],
    ],
    {
      bn: 'নতুন সহপাঠী একা থাকলে এগিয়ে গিয়ে কথা বলা ও খেলায় ডাকা কত সুন্দর আচরণ, তা নিয়ে আলোচনা করুন।',
      en: 'Talk about noticing someone sitting alone and using friendly invitations like “Would you like to join us?”.',
    },
  ),

  // Unit 13: Planning to Visit the Book Fair (pages 57 to 63)
  13: lesson(
    13,
    [
      'Joseph, Rajib, Taposi, and Biplob plan together to visit a book fair starting on Saturday.',
      'Many stalls display story books, comics, and magazines where children can pick new books they enjoy.',
      'Rajib explains their plan clearly in sequence using order words: First (meet at the park), Next (go to the fairground), Then (walk around the stalls), After that (eat snacks together), and Finally (leave in the evening).',
    ],
    [
      'Retell Rajib’s plan in order using the five sequence words: First, Next, Then, After that, Finally.',
      'Make your own five-step weekend plan using those same five words.',
    ],
    [
      ['friends-list', 'জোসেফ, রাজিব ও তাপসীর সাথে বইমেলায় যাওয়ার পরিকল্পনায় আর কে যোগ দিল?', 'Who else joined Joseph, Rajib, and Taposi’s plan?', 'Biplob', 'Fariha', 'Riad', 'Aliya'],
      ['which-day', 'বইমেলা কোন দিন শুরু হবে?', 'On which day does the book fair begin?', 'Saturday', 'Monday', 'Tuesday', 'Wednesday'],
      ['what-stalls', 'বইমেলার স্টলগুলোতে কী কী দেখানো হবে বলে রাজিব জানাল?', 'What will many stalls display at the book fair?', 'story books, comics and magazines', 'toys and bicycles', 'vegetables and rice', 'medicines and bandages'],
      ['step-first', 'পরিকল্পনা অনুযায়ী শনিবার সকালে সবার আগে (First) তারা কোথায় দেখা করবে?', 'Where will the friends meet “First” on Saturday morning?', 'at the park', 'at the river', 'at the train station', 'at the factory'],
      ['step-after', 'বই কেনার পর (After that) তারা সবাই মিলে কী করবে?', 'What will they do “After that” following walking around the stalls?', 'sit together and have some snacks', 'go to the hospital', 'plant flower seeds', 'swim in the pond'],
      ['sequence-last', 'কোন ক্রমবোধক শব্দটি পরিকল্পনার শেষ ধাপ বোঝাতে ব্যবহার হয়েছে?', 'Which sequence word introduces the last step of the plan?', 'Finally', 'First', 'Next', 'Yesterday'],
    ],
    {
      bn: 'ক্রমবোধক শব্দগুলো (First, Next, Then, After that, Finally) ব্যবহার করে প্রতিদিনের যেকোনো কাজ বা ভ্রমণের পরিকল্পনা সাজাতে বলুন।',
      en: 'Practise sequencing events with “First, Next, Then, After that, Finally” for any weekend outing.',
    },
  ),

  // Unit 14: Poem: Tears of the Earth (pages 64 to 66)
  14: lesson(
    14,
    [
      'Abdullah Al-Mamun’s poem “Tears of the Earth” contrasts a once clear and bright river with today’s dim sky, sore soil, smoky air, and ocean filled with waste.',
      'Even though nature suffers when we pollute it, a small effort from us can make land and sea safe and beautiful again.',
    ],
    [
      'Recite the three stanzas of “Tears of the Earth” clearly and find the rhyming pairs (bright/daylight, sore/before, fade/shade, pain/rain).',
      'Name two small actions you can take to love and protect our earth.',
    ],
    [
      ['poet', '“Tears of the Earth” কবিতাটি কে লিখেছেন?', 'Who wrote the poem “Tears of the Earth”?', 'Abdullah Al-Mamun', 'Kazi Nazrul Islam', 'Rabindranath Tagore', 'Sufia Kamal'],
      ['once-river', 'কবিতার শুরুতে একসময় নদীটি কেমন ছিল বলে বলা হয়েছে?', 'How is the river described in the past?', 'clear and bright', 'black and dry', 'frozen with ice', 'filled with plastic'],
      ['smoky-air', 'ভারী কালো ছায়াসহ ধোঁয়াটে বাতাসে কী হারিয়ে যাচ্ছে?', 'In smoky air with heavy dark shade, what happens to flowers?', 'the flowers fade', 'the trees dance', 'rivers turn silver', 'rain turns gold'],
      ['ocean-pain', 'বৃষ্টি না হয়ে কিসের কারণে সাগর কষ্টে কাঁদছে?', 'Because of what instead of rain does the ocean cry in pain?', 'a lot of waste', 'cool wind', 'bright sun', 'small boats'],
      ['small-effort', 'কবি মনে করেন পৃথিবীকে আবার সুন্দর করতে কী যথেষ্ট?', 'According to the poem, what can make the earth right again?', 'a small effort', 'heavy smoke', 'loud horns', 'more waste'],
      ['rhyme-word', 'কবিতায় “daylight” শব্দের সাথে কোন শব্দটির ছন্দ (rhyme) মিলেছে?', 'Which word rhymes with “daylight” in the first stanza?', 'bright', 'pain', 'fade', 'sea'],
    ],
    {
      bn: 'কবিতাটির ছন্দ ও পরিবেশ রক্ষার বার্তা শিশুকে বুঝিয়ে বলুন। ছোট একটি উদ্যোগও (যেমন ময়লা ডাস্টবিনে ফেলা) যে পৃথিবীকে বাঁচাতে পারে তা উৎসাহ দিন।',
      en: 'Enjoy the rhyming lines aloud and emphasize the hopeful message: a small caring effort helps keep both land and sea safe.',
    },
  ),

  // Unit 15: Environment Pollution (pages 67 to 70)
  15: lesson(
    15,
    [
      'Nusair and Samin attend Armanitola Government Primary School in old Dhaka and walk along the river Buriganga every morning.',
      'They notice three kinds of pollution on their way: trash and drain waste polluting river water, black vehicle smoke polluting the air, and loud honking horns causing sound pollution.',
      'Clean air and water keep us healthy, so Nusair and Samin promise to help keep the environment clean and peaceful.',
    ],
    [
      'Look at the four pictures on page 67 and identify water pollution, air pollution, and sound pollution.',
      'Say two things students can do so river water and neighbourhood air stay clean.',
    ],
    [
      ['river-name', 'নুসাইর ও সামিন প্রতিদিন সকালে কোন নদীর পাশ দিয়ে বিদ্যালয়ে যেত?', 'Along which river did Nusair and Samin walk to school?', 'the river Buriganga', 'the river Meghna', 'the river Rupsha', 'Phewa Lake'],
      ['school-place', 'তাদের আরমানিটোলা সরকারি প্রাথমিক বিদ্যালয় কোথায় অবস্থিত?', 'Where is Armanitola Government Primary School located?', 'old Dhaka', 'Rangpur', 'Chandpur', 'Pokhara'],
      ['water-dirty', 'নদীর পানি কালো ও দুর্গন্ধযুক্ত হয়ে যায় কেন?', 'Why did the river water look black and smell bad?', 'waste and dirty drain water flowed into it', 'heavy snow fell into it', 'boats sailed quietly on it', 'too many flowers bloomed there'],
      ['black-smoke', 'গাড়ি ও বাস থেকে বের হওয়া কালো ধোঁয়া কিসের দূষণ ঘটায়?', 'What pollution does black smoke from vehicles cause?', 'air pollution', 'sound pollution', 'water pollution', 'light pollution'],
      ['loud-horn', 'গাড়ি ও বাসের জোরে হর্ন বাজানো কিসের দূষণ ঘটায়?', 'What pollution do loud vehicle horns cause?', 'sound pollution', 'water pollution', 'air pollution', 'soil pollution'],
      ['their-promise', 'পাঠের শেষে নুসাইর ও সামিন একে অপরকে কী প্রতিজ্ঞা করল?', 'What promise did Nusair and Samin make to each other?', 'to keep their environment clean and peaceful', 'never to walk to school again', 'to throw trash into the drain', 'to honk louder'],
    ],
    {
      bn: 'জলদূষণ, বায়ুদূষণ ও শব্দদূষণ: এই তিনটি দূষণের কারণ (আবর্জনা, কালো ধোঁয়া, বিকট হর্ন) সহজ উদাহরণে বুঝিয়ে দিন।',
      en: 'Contrast water, air, and sound pollution using page 67-68, and talk about keeping rivers and streets clean and quiet.',
    },
  ),

  // Unit 16: Talking with a Nepalese Boy (pages 71 to 76)
  16: lesson(
    16,
    [
      'Zarin from Bangladesh visits Nepal with her parents and meets a local boy named Biraj Thapa at the airport.',
      'Zarin learnt from her teacher that Nepal has 1,310 mountains and its capital is Kathmandu; Biraj adds that Mount Everest is the highest mountain in the world.',
      'Biraj explains that Nepal’s favourite festival is Dashain, which lasts for 15 days with singing, dancing, kite flying, putting on tika, and visiting family.',
    ],
    [
      'Practise greeting a friend from another country and asking about their city or festival.',
      'Match the vocabulary words from page 72: climb (to go up), tourist (visitor), festival (celebration).',
    ],
    [
      ['where-meet', 'বাংলাদেশের মেয়ে জারিন কোথায় বিরাজ থাপার সাথে পরিচিত হলো?', 'Where did Zarin meet Biraj Thapa?', 'at the airport in Nepal', 'at a school assembly', 'at the book fair', 'in a jute factory'],
      ['nepal-capital', 'নেপালের রাজধানীর নাম কী?', 'What is the capital city of Nepal?', 'Kathmandu', 'Pokhara', 'Chitwan', 'Dhaka'],
      ['mountain-count', 'জারিনের শিক্ষকের কথা অনুযায়ী নেপালে কয়টি পর্বত রয়েছে?', 'How many mountains did Zarin’s teacher say Nepal has?', '1,310 mountains', '550 mountains', '120 mountains', '100 mountains'],
      ['highest-peak', 'পৃথিবীর সবচেয়ে উঁচু পর্বতের নাম কী?', 'Which is the highest mountain in the world?', 'Mount Everest', 'Lalmai Hills', 'Panchmura Hill', 'Chimbuk'],
      ['dashain-days', 'নেপালের জনপ্রিয় উৎসব ‘দশাইন’ (Dashain) কত দিন ধরে চলে?', 'How many days does the Dashain festival last?', '15 days', '2 days', '7 days', '30 days'],
      ['climb-meaning', '“to climb” কথাটির সঠিক অর্থ কী?', 'What does “to climb” mean on page 72?', 'to go up', 'to go below', 'to stay at home', 'to sleep well'],
    ],
    {
      bn: 'অন্য দেশের সংস্কৃতি ও উৎসব সম্পর্কে কৌতূহল ও শ্রদ্ধাশীল প্রশ্ন করার চর্চা করান। পৃষ্ঠা ৭২-এর শব্দার্থগুলো (tourist, festival, visit) মিলিয়ে পড়ান।',
      en: 'Encourage respectful curiosity about neighbouring countries like Nepal, and review the vocabulary meanings on page 72.',
    },
  ),

  // Unit 17: The Land of Mountains (pages 77 to 81)
  17: lesson(
    17,
    [
      'Nepal is known as the land of mountains, hills, lakes, forests, and temples, home to Mount Everest, Annapurna, Manaslu, and Daulagiri.',
      'In 1953, Sir Edmund Hillary and Tenzing Norgay were the first to reach the summit of Mount Everest.',
      'Visitors can row boats on Phewa Lake in Pokhara, see elephants, rhinos, and tigers in Chitwan National Park, and explore colourful palaces and temples in Kathmandu.',
    ],
    [
      'Fill in the Nepal fact table from page 78 orally: mountains, lakes (Phewa Lake), forest (Chitwan National Park), temples (Kathmandu).',
      'Compare one geographical feature of Bangladesh (plains and rivers) with Nepal (high mountains and lakes).',
    ],
    [
      ['everest-climbers', '১৯৫৩ সালে কে কে প্রথম মাউন্ট এভারেস্টের চূড়ায় পৌঁছেছিলেন?', 'Who first reached the summit of Mount Everest in 1953?', 'Sir Edmund Hillary and Tenzing Norgay', 'Zarin and Biraj', 'Nusair and Samin', 'Amal and Hasib'],
      ['everest-year', 'কোন সালে প্রথম মানুষ মাউন্ট এভারেস্ট জয় করে?', 'In which year did climbers first reach Everest’s summit?', '1953', '1875', '1971', '2026'],
      ['phewa-lake', 'পোখারার বিখ্যাত কোন হ্রদে পর্যটকেরা নৌকায় চড়তে পারে?', 'On which famous lake in Pokhara can visitors ride boats?', 'Phewa Lake', 'Buriganga', 'Meghna', 'Shamlai'],
      ['chitwan-park', 'চিতওয়ান ন্যাশনাল পার্কে কোন কোন বন্যপ্রাণী দেখা যায়?', 'Which animals can be seen in Chitwan National Park?', 'elephants, rhinos and tigers', 'penguins and seals', 'kangaroos and koalas', 'camels only'],
      ['pokhara-reflect', 'ফেওয়া লেকের স্বচ্ছ পানিতে কীসের প্রতিবিম্ব দেখা যায়?', 'What reflection in Phewa Lake’s clear water delights visitors?', 'the mountains', 'cars and buses', 'book stalls', 'plastic waste'],
      ['mountain-list', 'এভারেস্ট ছাড়া নেপালের আরেকটি বড়ো পর্বতের নাম কী?', 'Besides Everest, which other mountain in Nepal is named in the text?', 'Mount Annapurna', 'Mount K2', 'Mount Fuji', 'Lalmai Peak'],
    ],
    {
      bn: '৭৮ পৃষ্ঠার ছক অনুযায়ী নেপালের পর্বত, হ্রদ, বন ও শহরের নাম মিলিয়ে বলুন এবং এভারেস্ট জয়ের সাল (১৯৫৩) মনে রাখতে সাহায্য করুন।',
      en: 'Help the child complete the information table on page 78 orally: mountains, Phewa Lake, Chitwan National Park, and Kathmandu.',
    },
  ),

  // Unit 18: Caring for Others (pages 82 to 91)
  18: lesson(
    18,
    [
      'Abid and Neelima decide to collect food and clothes and make posters to help needy people in their neighbourhood.',
      'In the story “The Magic Jar”, a kind little girl walks through the dark forest at night to fetch spring water for her sick mother, and gives some water first to a thirsty dog and then to an old woman.',
      'Each act of kindness transforms the jar from tin/clay to silver, then gold, and finally a diamond jar shining in the night; grammar focus explains the past continuous tense (was/were + verb-ing).',
    ],
    [
      'Retell how the magic jar changed from silver to gold and then to diamond in “The Magic Jar”.',
      'Practise past continuous sentences from page 91: “was helping”, “were reading”, “was studying”.',
    ],
    [
      ['abid-plan', 'অসহায় মানুষদের সাহায্য করতে আবিদ ও নীলিমা কী করার পরিকল্পনা করল?', 'What did Abid and Neelima plan to do for people in need?', 'collect food and clothes and make posters', 'visit the safari park', 'buy new bicycles', 'sail a boat'],
      ['first-helped', '“The Magic Jar” গল্পে ছোট্ট মেয়েটি প্রথমে কাকে পানি পান করিয়েছিল?', 'Who did the little girl help first in the forest?', 'a thirsty dog', 'a farmer', 'a peddler', 'a bird'],
      ['jar-silver', 'তৃষ্ণার্ত কুকুরকে পানি দেওয়ায় কলসিটি কিসে বদলে গেল?', 'What did the jar turn into after she gave water to the dog?', 'a silver jar', 'a wooden box', 'a glass bottle', 'a plastic cup'],
      ['jar-gold', 'বৃদ্ধ মহিলাকে পানি খাওয়ানোর পর জাদুর কলসিটি কিসে পরিণত হলো?', 'What did the jar become when she helped the old woman?', 'a gold jar', 'an iron pot', 'a clay cup', 'a paper bag'],
      ['final-jar', 'অসুস্থ মাকে পানি খাওয়ানোর পর সোনার কলসিটি কিসে রূপ নিল?', 'What happened to the gold jar after her mother drank the water?', 'It turned into a diamond jar full of gems.', 'It vanished into air.', 'It fell into a lake.', 'It broke into pieces.'],
      ['past-cont', '“She ____ at the library yesterday.” বাক্যে Past Continuous Tense-এ সঠিক রূপ কোনটি?', 'Which form completes “She ____ at the library” in the past continuous tense?', 'was studying', 'studied', 'studies', 'were study'],
    ],
    {
      bn: 'গল্পের মাধ্যমে নিঃস্বার্থ দয়া ও মা-বাবার প্রতি ভালোবাসার শিক্ষা দিন। শেষে ৯০-৯১ পৃষ্ঠার Past Continuous Tense (was/were + verb+ing) উদাহরণসহ অনুশীলন করান।',
      en: 'Reflect on how selfless kindness was rewarded in the story, then practise past continuous sentences (was/were + verb-ing) from pages 90-91.',
    },
  ),
}
