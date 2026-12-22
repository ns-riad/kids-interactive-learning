/**
 * Story books (গল্পসল্প): the shelf as it is planned, shown now as a preview with "Coming soon" on every book
 * (docs/plans/storybooks.md). Classes hold categories; a category holds books. Every title here is in the public
 * domain (authors who died long ago, or traditional tales), so the finished books can be made without permission.
 * When a book is ready it gets a `ready: true` and its pages; until then the shelf only shows its cover.
 */
import type { ClassNo } from '../curriculum/types'
import type { Bi } from '../../lib/types'

export type StoryCategory =
  | 'aesop'
  | 'bedtime'
  | 'folk'
  | 'fairy'
  | 'russian'
  | 'funny'
  | 'fantasy'
  | 'adventure'
  | 'travel'
  | 'mystery'
  | 'scifi'
  | 'ghost'
  | 'magical'
  | 'banglaStory'
  | 'banglaNovel'

/** Category names and the colours of their covers (two gradient stops). */
export const storyCategories: Record<StoryCategory, { title: Bi; from: string; to: string }> = {
  aesop: { title: { bn: 'ঈশপের গল্প', en: 'Aesop’s fables' }, from: '#f59e0b', to: '#b45309' },
  bedtime: { title: { bn: 'ঘুমপাড়ানি গল্প', en: 'Bedtime stories' }, from: '#6366f1', to: '#312e81' },
  folk: { title: { bn: 'লোককাহিনি', en: 'Folk tales' }, from: '#ef4444', to: '#9f1239' },
  fairy: { title: { bn: 'রূপকথা', en: 'Fairy tales' }, from: '#ec4899', to: '#9d174d' },
  russian: { title: { bn: 'রুশ রূপকথা', en: 'Russian fairy tales' }, from: '#0ea5e9', to: '#1e3a8a' },
  funny: { title: { bn: 'মজার গল্প', en: 'Funny stories' }, from: '#84cc16', to: '#3f6212' },
  fantasy: { title: { bn: 'কল্পকাহিনি', en: 'Fantasy' }, from: '#a855f7', to: '#581c87' },
  adventure: { title: { bn: 'অভিযান', en: 'Adventure' }, from: '#14b8a6', to: '#115e59' },
  travel: { title: { bn: 'ভ্রমণ', en: 'Travel' }, from: '#06b6d4', to: '#155e75' },
  mystery: { title: { bn: 'রহস্য', en: 'Mystery' }, from: '#64748b', to: '#1e293b' },
  scifi: { title: { bn: 'বিজ্ঞান কল্পকাহিনি', en: 'Science fiction' }, from: '#3b82f6', to: '#0f172a' },
  ghost: { title: { bn: 'ভূতের গল্প', en: 'Ghost stories' }, from: '#475569', to: '#0f172a' },
  magical: { title: { bn: 'জাদুবাস্তবতা', en: 'Magical realism' }, from: '#d946ef', to: '#4c1d95' },
  banglaStory: { title: { bn: 'বাংলা গল্প', en: 'Bangla short stories' }, from: '#16a34a', to: '#14532d' },
  banglaNovel: { title: { bn: 'বাংলা উপন্যাস', en: 'Bangla novels' }, from: '#b91c1c', to: '#450a0a' },
}

/** Which categories each class sees, in shelf order: picture fables first for the youngest, novels for Class 5. */
export const classCategories: Record<ClassNo, StoryCategory[]> = {
  0: ['aesop', 'bedtime', 'folk'],
  1: ['aesop', 'bedtime', 'folk', 'fairy'],
  2: ['aesop', 'folk', 'fairy', 'russian', 'funny'],
  3: ['folk', 'fairy', 'russian', 'funny', 'fantasy', 'adventure'],
  4: ['fantasy', 'adventure', 'travel', 'mystery', 'scifi', 'banglaStory'],
  5: ['adventure', 'travel', 'mystery', 'scifi', 'ghost', 'magical', 'banglaNovel'],
}

/** The cover motif: a lucide icon name the cover component knows (see StoryCover). */
export type CoverMotif = 'lion' | 'rabbit' | 'bird' | 'moon' | 'star' | 'crown' | 'castle' | 'tree' | 'ship' | 'map' | 'globe' | 'search' | 'rocket' | 'ghost' | 'feather' | 'book' | 'flower' | 'fish' | 'house' | 'sun'

export type StoryBook = {
  id: string
  title: Bi
  /** The writer, or the collection a traditional tale is from. */
  author: Bi
  category: StoryCategory
  /** The classes whose shelf shows it, in that category. */
  classes: ClassNo[]
  /** The language the finished book will be read in. */
  lang: 'bn' | 'en'
  motif: CoverMotif
  ready?: true
}

const aesop: Bi = { bn: 'ঈশপ', en: 'Aesop' }
const tuntuni: Bi = { bn: 'উপেন্দ্রকিশোর রায়চৌধুরী (টুনটুনির বই)', en: 'Upendrakishore Ray Chowdhury (Tuntunir Boi)' }
const thakurmar: Bi = { bn: 'দক্ষিণারঞ্জন মিত্র মজুমদার (ঠাকুরমার ঝুলি)', en: 'Dakshinaranjan Mitra Majumder (Thakurmar Jhuli)' }
const folkTale: Bi = { bn: 'প্রচলিত লোককাহিনি', en: 'Traditional tale' }
const andersen: Bi = { bn: 'হ্যান্স ক্রিশ্চিয়ান অ্যান্ডারসেন', en: 'Hans Christian Andersen' }
const grimm: Bi = { bn: 'গ্রিম ভাইয়েরা', en: 'The Brothers Grimm' }
const afanasyev: Bi = { bn: 'আলেক্সান্দর আফানাসিয়েভ (রুশ লোককথা)', en: 'Alexander Afanasyev (Russian folk tales)' }
const sukumar: Bi = { bn: 'সুকুমার রায়', en: 'Sukumar Ray' }
const verne: Bi = { bn: 'জুল ভার্ন', en: 'Jules Verne' }
const doyle: Bi = { bn: 'আর্থার কোনান ডয়েল', en: 'Arthur Conan Doyle' }
const tagore: Bi = { bn: 'রবীন্দ্রনাথ ঠাকুর', en: 'Rabindranath Tagore' }
const wilde: Bi = { bn: 'অস্কার ওয়াইল্ড', en: 'Oscar Wilde' }
const irving: Bi = { bn: 'ওয়াশিংটন আরভিং', en: 'Washington Irving' }

export const storyBooks: StoryBook[] = [
  // Aesop's fables: a picture on every page with a short line under it.
  { id: 'aesop-lion-mouse', title: { bn: 'সিংহ আর ইঁদুর', en: 'The Lion and the Mouse' }, author: aesop, category: 'aesop', classes: [0, 1], lang: 'bn', motif: 'lion' },
  { id: 'aesop-hare-tortoise', title: { bn: 'খরগোশ আর কচ্ছপ', en: 'The Hare and the Tortoise' }, author: aesop, category: 'aesop', classes: [0, 1], lang: 'bn', motif: 'rabbit' },
  { id: 'aesop-thirsty-crow', title: { bn: 'তৃষ্ণার্ত কাক', en: 'The Crow and the Pitcher' }, author: aesop, category: 'aesop', classes: [0, 2], lang: 'bn', motif: 'bird' },
  { id: 'aesop-fox-grapes', title: { bn: 'শিয়াল আর আঙুর', en: 'The Fox and the Grapes' }, author: aesop, category: 'aesop', classes: [1, 2], lang: 'en', motif: 'tree' },
  { id: 'aesop-ant-grasshopper', title: { bn: 'পিঁপড়ে আর ঘাসফড়িং', en: 'The Ant and the Grasshopper' }, author: aesop, category: 'aesop', classes: [2], lang: 'en', motif: 'sun' },

  // Bedtime stories.
  { id: 'bed-chander-buri', title: { bn: 'চাঁদের বুড়ি', en: 'The Old Woman in the Moon' }, author: folkTale, category: 'bedtime', classes: [0, 1], lang: 'bn', motif: 'moon' },
  { id: 'bed-goldilocks', title: { bn: 'সোনালি চুলের মেয়ে আর তিন ভালুক', en: 'Goldilocks and the Three Bears' }, author: folkTale, category: 'bedtime', classes: [0, 1], lang: 'en', motif: 'house' },
  { id: 'bed-red-hen', title: { bn: 'ছোট্ট লাল মুরগি', en: 'The Little Red Hen' }, author: folkTale, category: 'bedtime', classes: [0], lang: 'en', motif: 'bird' },

  // Folk tales: Tuntunir Boi for the youngest, Thakurmar Jhuli from Class 2.
  { id: 'folk-tuntuni-napit', title: { bn: 'টুনটুনি আর নাপিতের কথা', en: 'The Tailorbird and the Barber' }, author: tuntuni, category: 'folk', classes: [0, 1], lang: 'bn', motif: 'bird' },
  { id: 'folk-boka-kumir', title: { bn: 'বোকা কুমিরের কথা', en: 'The Foolish Crocodile' }, author: tuntuni, category: 'folk', classes: [0, 1, 2], lang: 'bn', motif: 'fish' },
  { id: 'folk-tuntuni-biral', title: { bn: 'টুনটুনি আর বিড়ালের কথা', en: 'The Tailorbird and the Cat' }, author: tuntuni, category: 'folk', classes: [1, 2], lang: 'bn', motif: 'bird' },
  { id: 'folk-lalkamal', title: { bn: 'লালকমল আর নীলকমল', en: 'Lalkamal and Neelkamal' }, author: thakurmar, category: 'folk', classes: [2, 3], lang: 'bn', motif: 'crown' },
  { id: 'folk-kalaboti', title: { bn: 'কলাবতী রাজকন্যা', en: 'Princess Kalaboti' }, author: thakurmar, category: 'folk', classes: [3], lang: 'bn', motif: 'castle' },
  { id: 'folk-saat-bhai', title: { bn: 'সাত ভাই চম্পা', en: 'Seven Brothers Champa' }, author: thakurmar, category: 'folk', classes: [3], lang: 'bn', motif: 'tree' },

  // Fairy tales.
  { id: 'fairy-ugly-duckling', title: { bn: 'কুৎসিত হাঁসের ছানা', en: 'The Ugly Duckling' }, author: andersen, category: 'fairy', classes: [1, 2], lang: 'en', motif: 'bird' },
  { id: 'fairy-elves-shoemaker', title: { bn: 'মুচি আর বামনেরা', en: 'The Elves and the Shoemaker' }, author: grimm, category: 'fairy', classes: [1, 2], lang: 'bn', motif: 'house' },
  { id: 'fairy-thumbelina', title: { bn: 'থাম্বেলিনা', en: 'Thumbelina' }, author: andersen, category: 'fairy', classes: [2, 3], lang: 'en', motif: 'flower' },
  { id: 'fairy-hansel-gretel', title: { bn: 'হ্যানসেল আর গ্রেটেল', en: 'Hansel and Gretel' }, author: grimm, category: 'fairy', classes: [3], lang: 'bn', motif: 'tree' },

  // Russian fairy tales.
  { id: 'ru-giant-turnip', title: { bn: 'মস্ত বড় শালগম', en: 'The Giant Turnip' }, author: afanasyev, category: 'russian', classes: [2], lang: 'bn', motif: 'sun' },
  { id: 'ru-kolobok', title: { bn: 'গোল রুটি কলোবক', en: 'Kolobok, the Round Bun' }, author: afanasyev, category: 'russian', classes: [2, 3], lang: 'bn', motif: 'rabbit' },
  { id: 'ru-frog-princess', title: { bn: 'ব্যাঙ রাজকন্যা', en: 'The Frog Princess' }, author: afanasyev, category: 'russian', classes: [3], lang: 'bn', motif: 'crown' },
  { id: 'ru-vasilisa', title: { bn: 'সুন্দরী ভাসিলিসা', en: 'Vasilisa the Beautiful' }, author: afanasyev, category: 'russian', classes: [3], lang: 'en', motif: 'castle' },

  // Funny stories.
  { id: 'fun-tuntuni-raja', title: { bn: 'টুনটুনি আর রাজার কথা', en: 'The Tailorbird and the King' }, author: tuntuni, category: 'funny', classes: [2], lang: 'bn', motif: 'crown' },
  { id: 'fun-ha-ja-ba-ra-la', title: { bn: 'হ-য-ব-র-ল', en: 'Ha-Ja-Ba-Ra-La' }, author: sukumar, category: 'funny', classes: [2, 3], lang: 'bn', motif: 'feather' },
  { id: 'fun-pagla-dashu', title: { bn: 'পাগলা দাশু', en: 'Pagla Dashu' }, author: sukumar, category: 'funny', classes: [3], lang: 'bn', motif: 'book' },

  // Fantasy.
  { id: 'fan-goopy-bagha', title: { bn: 'গুপী গাইন বাঘা বাইন', en: 'Goopy Gyne Bagha Byne' }, author: { bn: 'উপেন্দ্রকিশোর রায়চৌধুরী', en: 'Upendrakishore Ray Chowdhury' }, category: 'fantasy', classes: [3, 4], lang: 'bn', motif: 'star' },
  { id: 'fan-alice', title: { bn: 'আজব দেশে অ্যালিস', en: 'Alice’s Adventures in Wonderland' }, author: { bn: 'লুইস ক্যারল', en: 'Lewis Carroll' }, category: 'fantasy', classes: [3, 4], lang: 'en', motif: 'rabbit' },
  { id: 'fan-oz', title: { bn: 'ওজের আশ্চর্য জাদুকর', en: 'The Wonderful Wizard of Oz' }, author: { bn: 'এল. ফ্র্যাংক বাউম', en: 'L. Frank Baum' }, category: 'fantasy', classes: [4], lang: 'en', motif: 'castle' },

  // Adventure.
  { id: 'adv-jungle-book', title: { bn: 'জঙ্গল বুক', en: 'The Jungle Book' }, author: { bn: 'রুডইয়ার্ড কিপলিং', en: 'Rudyard Kipling' }, category: 'adventure', classes: [3, 4], lang: 'en', motif: 'tree' },
  { id: 'adv-robinson', title: { bn: 'রবিনসন ক্রুসো', en: 'Robinson Crusoe' }, author: { bn: 'ড্যানিয়েল ডিফো', en: 'Daniel Defoe' }, category: 'adventure', classes: [3, 4, 5], lang: 'bn', motif: 'ship' },
  { id: 'adv-treasure-island', title: { bn: 'গুপ্তধনের দ্বীপ', en: 'Treasure Island' }, author: { bn: 'রবার্ট লুই স্টিভেনসন', en: 'Robert Louis Stevenson' }, category: 'adventure', classes: [4, 5], lang: 'en', motif: 'map' },

  // Travel.
  { id: 'trv-eighty-days', title: { bn: 'আশি দিনে বিশ্বভ্রমণ', en: 'Around the World in Eighty Days' }, author: verne, category: 'travel', classes: [4, 5], lang: 'bn', motif: 'globe' },
  { id: 'trv-gulliver', title: { bn: 'গালিভারের ভ্রমণ', en: 'Gulliver’s Travels' }, author: { bn: 'জোনাথন সুইফট', en: 'Jonathan Swift' }, category: 'travel', classes: [4, 5], lang: 'en', motif: 'ship' },

  // Mystery.
  { id: 'mys-red-headed', title: { bn: 'লাল চুলের সংঘ', en: 'The Red-Headed League' }, author: doyle, category: 'mystery', classes: [4, 5], lang: 'en', motif: 'search' },
  { id: 'mys-speckled-band', title: { bn: 'ছোপ ছোপ ফিতে', en: 'The Speckled Band' }, author: doyle, category: 'mystery', classes: [5], lang: 'bn', motif: 'search' },
  { id: 'mys-blue-carbuncle', title: { bn: 'নীল রত্নের রহস্য', en: 'The Blue Carbuncle' }, author: doyle, category: 'mystery', classes: [4], lang: 'bn', motif: 'star' },

  // Science fiction.
  { id: 'sf-sultanas-dream', title: { bn: 'সুলতানার স্বপ্ন', en: 'Sultana’s Dream' }, author: { bn: 'বেগম রোকেয়া', en: 'Begum Rokeya' }, category: 'scifi', classes: [4, 5], lang: 'bn', motif: 'rocket' },
  { id: 'sf-twenty-thousand', title: { bn: 'সাগরতলে বিশ হাজার লিগ', en: 'Twenty Thousand Leagues Under the Sea' }, author: verne, category: 'scifi', classes: [4, 5], lang: 'bn', motif: 'fish' },
  { id: 'sf-time-machine', title: { bn: 'টাইম মেশিন', en: 'The Time Machine' }, author: { bn: 'এইচ. জি. ওয়েলস', en: 'H. G. Wells' }, category: 'scifi', classes: [5], lang: 'en', motif: 'rocket' },

  // Ghost stories, gentle ones.
  { id: 'gh-canterville', title: { bn: 'ক্যান্টারভিলের ভূত', en: 'The Canterville Ghost' }, author: wilde, category: 'ghost', classes: [5], lang: 'en', motif: 'ghost' },
  { id: 'gh-sleepy-hollow', title: { bn: 'স্লিপি হলোর কিংবদন্তি', en: 'The Legend of Sleepy Hollow' }, author: irving, category: 'ghost', classes: [5], lang: 'en', motif: 'moon' },

  // Magical realism.
  { id: 'mag-rip-van-winkle', title: { bn: 'রিপ ভ্যান উইঙ্কল', en: 'Rip Van Winkle' }, author: irving, category: 'magical', classes: [5], lang: 'bn', motif: 'moon' },
  { id: 'mag-selfish-giant', title: { bn: 'স্বার্থপর দৈত্য', en: 'The Selfish Giant' }, author: wilde, category: 'magical', classes: [5], lang: 'bn', motif: 'tree' },

  // Bangla short stories and novels.
  { id: 'bs-chhuti', title: { bn: 'ছুটি', en: 'Chhuti (The Holiday)' }, author: tagore, category: 'banglaStory', classes: [4], lang: 'bn', motif: 'house' },
  { id: 'bs-kabuliwala', title: { bn: 'কাবুলিওয়ালা', en: 'Kabuliwala' }, author: tagore, category: 'banglaStory', classes: [4], lang: 'bn', motif: 'map' },
  { id: 'bs-postmaster', title: { bn: 'পোস্টমাস্টার', en: 'The Postmaster' }, author: tagore, category: 'banglaStory', classes: [4], lang: 'bn', motif: 'feather' },
  { id: 'bn-ramer-sumati', title: { bn: 'রামের সুমতি', en: 'Ramer Sumati' }, author: { bn: 'শরৎচন্দ্র চট্টোপাধ্যায়', en: 'Sarat Chandra Chattopadhyay' }, category: 'banglaNovel', classes: [5], lang: 'bn', motif: 'book' },
  { id: 'bn-rajarshi', title: { bn: 'রাজর্ষি', en: 'Rajarshi' }, author: tagore, category: 'banglaNovel', classes: [5], lang: 'bn', motif: 'crown' },
]

/** The books a class sees, optionally of one category, in the class's category order. */
export function booksFor(classNo: ClassNo, category?: StoryCategory): StoryBook[] {
  const order = classCategories[classNo]
  return storyBooks
    .filter((b) => b.classes.includes(classNo) && order.includes(b.category) && (!category || b.category === category))
    .sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category))
}
