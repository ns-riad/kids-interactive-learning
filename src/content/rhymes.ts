/**
 * Rhymes: EDIT HERE. Use only traditional / public-domain rhymes, or ones you have permission for.
 * To use a recorded performance, add public/audio/<lang>/rhyme-<id>-<lineNumber>.mp3
 * (line numbers start at 1), e.g. public/audio/bn/rhyme-chand-mama-1.mp3.
 */
import type { Lang } from '../lib/types'

/**
 * `say`: how a line should be spoken where the printed spelling would be read wrong (the voice reads "দেব" as
 * "deb"; in the rhyme it is "debo"). Same index as `lines`; a missing entry means "as printed".
 */
export type Rhyme = { id: string; lang: Lang; title: string; credit: string; lines: string[]; say?: (string | undefined)[] }

export const rhymes: Rhyme[] = [
  {
    id: 'chand-mama',
    lang: 'bn',
    title: 'আয় আয় চাঁদ মামা',
    credit: 'লোকছড়া (traditional)',
    lines: [
      'আয় আয় চাঁদ মামা টিপ দিয়ে যা,',
      'চাঁদের কপালে চাঁদ টিপ দিয়ে যা।',
      'ধান ভানলে কুঁড়ো দেব, মাছ কাটলে মুড়ো দেব,',
      'কালো গাইয়ের দুধ দেব, দুধ খাবার বাটি দেব,',
      'চাঁদের কপালে চাঁদ টিপ দিয়ে যা।',
    ],
  },
  {
    id: 'choto-nodi',
    lang: 'bn',
    title: 'আমাদের ছোটো নদী',
    credit: 'রবীন্দ্রনাথ ঠাকুর',
    lines: [
      'আমাদের ছোটো নদী চলে বাঁকে বাঁকে,',
      'বৈশাখ মাসে তার হাঁটু জল থাকে।',
      'পার হয়ে যায় গরু, পার হয় গাড়ি,',
      'দুই ধার উঁচু তার, ঢালু তার পাড়ি।',
    ],
  },
  {
    id: 'noton-noton',
    lang: 'bn',
    title: 'নোটন নোটন পায়রাগুলি',
    credit: 'লোকছড়া (traditional)',
    lines: [
      'নোটন নোটন পায়রাগুলি ঝোটন বেঁধেছে,',
      'ওপারেতে ছেলেমেয়ে নাইতে নেমেছে।',
      'দুই ধারে দুই রুই কাতলা ভেসে উঠেছে,',
      'কে দেখেছে কে দেখেছে দাদা দেখেছে।',
    ],
  },
  {
    id: 'khoka-ghumalo',
    lang: 'bn',
    title: 'খোকা ঘুমালো',
    credit: 'লোকছড়া (traditional)',
    lines: [
      'খোকা ঘুমালো পাড়া জুড়ালো বর্গি এল দেশে,',
      'বুলবুলিতে ধান খেয়েছে খাজনা দেব কিসে?',
      'ধান ফুরালো পান ফুরালো খাজনার উপায় কী?',
      'আর কটা দিন সবুর করো রসুন বুনেছি।',
    ],
    say: [undefined, 'বুলবুলিতে ধান খেয়েছে খাজনা দেবো কিসে?'],
  },
  {
    id: 'twinkle',
    lang: 'en',
    title: 'Twinkle, Twinkle, Little Star',
    credit: 'Traditional',
    lines: [
      'Twinkle, twinkle, little star,',
      'How I wonder what you are!',
      'Up above the world so high,',
      'Like a diamond in the sky.',
      'Twinkle, twinkle, little star,',
      'How I wonder what you are!',
    ],
  },
  {
    id: 'baa-baa',
    lang: 'en',
    title: 'Baa, Baa, Black Sheep',
    credit: 'Traditional',
    lines: [
      'Baa, baa, black sheep, have you any wool?',
      'Yes sir, yes sir, three bags full!',
      'One for the master, one for the dame,',
      'And one for the little boy who lives down the lane.',
    ],
  },
  {
    id: 'humpty',
    lang: 'en',
    title: 'Humpty Dumpty',
    credit: 'Traditional',
    lines: [
      'Humpty Dumpty sat on a wall,',
      'Humpty Dumpty had a great fall.',
      "All the king's horses and all the king's men",
      "Couldn't put Humpty together again.",
    ],
  },
  {
    id: 'rain-rain',
    lang: 'en',
    title: 'Rain, Rain, Go Away',
    credit: 'Traditional',
    lines: ['Rain, rain, go away,', 'Come again another day.', 'Little children want to play,', 'Rain, rain, go away.'],
  },
]
