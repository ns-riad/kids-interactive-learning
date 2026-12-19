/** The name of each question type, in Bangla and English (the editor, the dashboard). */
import type { QType } from '../engine/types'

export const TYPE_LABELS: Record<QType, [string, string]> = {
  quiz: ['কুইজ (একটি সঠিক)', 'Quiz (one answer)'],
  multi: ['একাধিক সঠিক', 'Multi-select'],
  truefalse: ['সত্য না মিথ্যা', 'True or false'],
  type: ['লিখে উত্তর', 'Type answer'],
  slider: ['স্লাইডার (সংখ্যা)', 'Slider (number)'],
  order: ['ক্রমে সাজাও', 'Put in order'],
  poll: ['মতামত (পোল)', 'Poll'],
  wordcloud: ['শব্দমেঘ', 'Word cloud'],
  blanks: ['শূন্যস্থান পূরণ', 'Fill in the blanks'],
  number: ['সংখ্যায় উত্তর', 'Number answer'],
  match: ['মিল করো (জোড়া)', 'Match the pairs'],
  classify: ['দলে ভাগ করো', 'Sort into groups'],
  pin: ['ছবিতে পিন বসাও', 'Pin on a picture'],
  audio: ['শুনে উত্তর দাও', 'Listen and answer'],
  open: ['বড় উত্তর (আপনি নম্বর দেবেন)', 'Long answer (you mark it)'],
  expr: ['গাণিতিক উত্তর (রাশি)', 'Maths answer (expression)'],
  truth: ['সত্যক সারণি (ডিজিটাল লজিক)', 'Truth table (digital logic)'],
  numline: ['সংখ্যারেখা', 'Number line'],
  code: ['কোড (আউটপুট বা হারানো লাইন)', 'Code (output or missing line)'],
  slide: ['স্লাইড (পড়ানোর জন্য)', 'Slide (to teach)'],
  rating: ['রেটিং স্কেল', 'Rating scale'],
  likert: ['একমত না দ্বিমত', 'Agree or disagree'],
  brainstorm: ['ভাবনার ঝড় (আইডিয়া)', 'Brainstorm ideas'],
}
