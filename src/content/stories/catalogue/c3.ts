/**
 * Class 3 wish list: books planned for this class's shelf, shown as "Coming soon" until built.
 * Owned by content stream c3 (docs/plans/storybooks.md, "Content workstreams"; progress in docs/plans/stories/c3.md).
 * A book listed here may also name higher classes. A built book needs no entry here: its own
 * books/<id>.meta.json puts it on the shelf, and replaces an entry here with the same id.
 */
import type { StoryBook } from '../types'
import { thakurmar, grimm, afanasyev, sukumar } from './authors'

export const wishlist: StoryBook[] = [
  { id: 'folk-kalaboti', title: { bn: 'কলাবতী রাজকন্যা', en: 'Princess Kalaboti' }, author: thakurmar, category: 'folk', classes: [3], lang: 'bn', motif: 'castle' },
  { id: 'folk-saat-bhai', title: { bn: 'সাত ভাই চম্পা', en: 'Seven Brothers Champa' }, author: thakurmar, category: 'folk', classes: [3], lang: 'bn', motif: 'tree' },
  { id: 'fairy-hansel-gretel', title: { bn: 'হ্যানসেল আর গ্রেটেল', en: 'Hansel and Gretel' }, author: grimm, category: 'fairy', classes: [3], lang: 'bn', motif: 'tree' },
  { id: 'ru-frog-princess', title: { bn: 'ব্যাঙ রাজকন্যা', en: 'The Frog Princess' }, author: afanasyev, category: 'russian', classes: [3], lang: 'bn', motif: 'crown' },
  { id: 'ru-vasilisa', title: { bn: 'সুন্দরী ভাসিলিসা', en: 'Vasilisa the Beautiful' }, author: afanasyev, category: 'russian', classes: [3], lang: 'en', motif: 'castle' },
  { id: 'fun-pagla-dashu', title: { bn: 'পাগলা দাশু', en: 'Pagla Dashu' }, author: sukumar, category: 'funny', classes: [3], lang: 'bn', motif: 'book' },
  {
    id: 'fan-goopy-bagha',
    title: { bn: 'গুপী গাইন বাঘা বাইন', en: 'Goopy Gyne Bagha Byne' },
    author: { bn: 'উপেন্দ্রকিশোর রায়চৌধুরী', en: 'Upendrakishore Ray Chowdhury' },
    category: 'fantasy',
    classes: [3],
    lang: 'bn',
    motif: 'star',
  },
  {
    id: 'fan-alice',
    title: { bn: 'আজব দেশে অ্যালিস', en: 'Alice’s Adventures in Wonderland' },
    author: { bn: 'লুইস ক্যারল', en: 'Lewis Carroll' },
    category: 'fantasy',
    classes: [3],
    lang: 'en',
    motif: 'rabbit',
  },
  { id: 'adv-jungle-book', title: { bn: 'জঙ্গল বুক', en: 'The Jungle Book' }, author: { bn: 'রুডইয়ার্ড কিপলিং', en: 'Rudyard Kipling' }, category: 'adventure', classes: [3], lang: 'en', motif: 'tree' },
  { id: 'adv-robinson', title: { bn: 'রবিনসন ক্রুসো', en: 'Robinson Crusoe' }, author: { bn: 'ড্যানিয়েল ডিফো', en: 'Daniel Defoe' }, category: 'adventure', classes: [3], lang: 'bn', motif: 'ship' },
  {
    id: 'c3-sw-oporer-prithibi',
    title: { bn: 'ওপরের পৃথিবী, নীচের পৃথিবী', en: 'The World Above, the World Below' },
    author: { bn: 'সংঘমিত্রা ঘোষ', en: 'Sanghamitra Ghosh' },
    category: 'nature',
    classes: [3],
    lang: 'bn',
    motif: 'globe',
    source: { site: 'StoryWeaver', url: 'https://storyweaver.org.in/en/stories/5246-oporer-prithibi-neecher-prithibi' },
    rights: 'cc-by',
  },
  {
    id: 'c3-sw-biman',
    title: { bn: 'বিমান কী করে ওড়ে?', en: 'How Does a Plane Fly?' },
    author: { bn: 'জ্যোৎস্না মজুমদার', en: 'Jyotsna Majumdar' },
    category: 'nature',
    classes: [3],
    lang: 'bn',
    motif: 'rocket',
    source: { site: 'StoryWeaver', url: 'https://storyweaver.org.in/en/stories/4353-biman-ki-kore-ude' },
    rights: 'cc-by',
  },
  {
    id: 'c3-chheleder-ramayan',
    title: { bn: 'ছেলেদের রামায়ণ', en: 'The Ramayana for Children' },
    author: { bn: 'উপেন্দ্রকিশোর রায়চৌধুরী', en: 'Upendrakishore Ray Chowdhury' },
    category: 'mythology',
    classes: [3],
    lang: 'bn',
    motif: 'crown',
    rights: 'public-domain',
  },
  {
    id: 'c3-chheleder-mahabharat',
    title: { bn: 'ছেলেদের মহাভারত', en: 'The Mahabharata for Children' },
    author: { bn: 'উপেন্দ্রকিশোর রায়চৌধুরী', en: 'Upendrakishore Ray Chowdhury' },
    category: 'mythology',
    classes: [3],
    lang: 'bn',
    motif: 'castle',
    rights: 'public-domain',
  },
]
