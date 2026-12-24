/**
 * Story books (গল্পসল্প): the categories each class sees, and every book on the shelf (docs/plans/storybooks.md).
 * Classes hold categories; a category holds books. The books are the class wish lists in `catalogue/` plus every
 * built book in `books/`; a built book (`ready: true`) opens in the reader, the others show "Coming soon".
 */
import type { ClassNo } from '../curriculum/types'
import type { Bi } from '../../lib/types'
import generatedCategories from './categories.generated.json'
import { builtBooks, mergeCatalogue, wishlist } from './catalogue'
import type { StoryBook, StoryCategory } from './types'

export type { CoverMotif, StoryBook, StoryCategory, StoryData, StoryFormat, StoryLevel, StoryPage, StoryRights } from './types'

type CategoryMeta = { title: Bi; from: string; to: string }

const PALETTE: [string, string][] = [
  ['#f59e0b', '#b45309'],
  ['#6366f1', '#312e81'],
  ['#14b8a6', '#115e59'],
  ['#ec4899', '#9d174d'],
  ['#84cc16', '#3f6212'],
  ['#3b82f6', '#0f172a'],
]

function fallbackCategory(id: string): CategoryMeta {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  const [from, to] = PALETTE[hash % PALETTE.length]
  const label = id.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  return { title: { bn: label, en: label }, from, to }
}

/** Category names and the colours of their covers (two gradient stops). */
const builtInCategories: Record<string, CategoryMeta> = {
  rhymes: { title: { bn: 'ছড়া ও কবিতা', en: 'Rhymes and poems' }, from: '#f97316', to: '#9a3412' },
  aesop: { title: { bn: 'ঈশপের গল্প', en: 'Aesop’s fables' }, from: '#f59e0b', to: '#b45309' },
  bedtime: { title: { bn: 'ঘুমপাড়ানি গল্প', en: 'Bedtime stories' }, from: '#6366f1', to: '#312e81' },
  folk: { title: { bn: 'লোককাহিনি', en: 'Folk tales' }, from: '#ef4444', to: '#9f1239' },
  fairy: { title: { bn: 'রূপকথা', en: 'Fairy tales' }, from: '#ec4899', to: '#9d174d' },
  russian: { title: { bn: 'রুশ রূপকথা', en: 'Russian fairy tales' }, from: '#0ea5e9', to: '#1e3a8a' },
  funny: { title: { bn: 'মজার গল্প', en: 'Funny stories' }, from: '#84cc16', to: '#3f6212' },
  values: { title: { bn: 'ভালো অভ্যাস ও বন্ধুত্ব', en: 'Kindness and good habits' }, from: '#22c55e', to: '#166534' },
  nature: { title: { bn: 'প্রকৃতি ও বিজ্ঞান', en: 'Nature and science' }, from: '#10b981', to: '#065f46' },
  fantasy: { title: { bn: 'কল্পকাহিনি', en: 'Fantasy' }, from: '#a855f7', to: '#581c87' },
  adventure: { title: { bn: 'অভিযান', en: 'Adventure' }, from: '#14b8a6', to: '#115e59' },
  mythology: { title: { bn: 'পুরাণের গল্প', en: 'Myths and epics' }, from: '#eab308', to: '#854d0e' },
  travel: { title: { bn: 'ভ্রমণ', en: 'Travel' }, from: '#06b6d4', to: '#155e75' },
  mystery: { title: { bn: 'রহস্য', en: 'Mystery' }, from: '#64748b', to: '#1e293b' },
  scifi: { title: { bn: 'বিজ্ঞান কল্পকাহিনি', en: 'Science fiction' }, from: '#3b82f6', to: '#0f172a' },
  ghost: { title: { bn: 'ভূতের গল্প', en: 'Ghost stories' }, from: '#475569', to: '#0f172a' },
  biography: { title: { bn: 'জীবনী', en: 'Life stories' }, from: '#8b5cf6', to: '#3b0764' },
  banglaStory: { title: { bn: 'বাংলা গল্প', en: 'Bangla short stories' }, from: '#16a34a', to: '#14532d' },
  banglaNovel: { title: { bn: 'বাংলা উপন্যাস', en: 'Bangla novels' }, from: '#b91c1c', to: '#450a0a' },
}

const mergedCategories: Record<string, CategoryMeta> = {
  ...(generatedCategories as Record<string, CategoryMeta>),
  ...builtInCategories,
}

export const storyCategories: Record<string, CategoryMeta> = new Proxy(mergedCategories, {
  get(target, prop) {
    if (typeof prop !== 'string') return Reflect.get(target, prop)
    return target[prop] ?? fallbackCategory(prop)
  },
})

/** Which categories each class sees, in shelf order: rhymes and fables first for the youngest, novels for Class 5. */
export const classCategories: Record<ClassNo, StoryCategory[]> = {
  0: ['rhymes', 'aesop', 'bedtime', 'folk', 'values', 'nature', 'funny'],
  1: ['rhymes', 'aesop', 'bedtime', 'folk', 'fairy', 'values', 'nature'],
  2: ['rhymes', 'aesop', 'folk', 'fairy', 'russian', 'funny', 'values', 'nature'],
  3: ['rhymes', 'folk', 'fairy', 'russian', 'funny', 'fantasy', 'adventure', 'mythology', 'nature'],
  4: ['fantasy', 'adventure', 'mythology', 'travel', 'mystery', 'scifi', 'banglaStory', 'biography', 'nature'],
  5: ['adventure', 'fantasy', 'mythology', 'travel', 'mystery', 'scifi', 'ghost', 'banglaStory', 'banglaNovel', 'biography', 'nature'],
}

export const storyBooks: StoryBook[] = mergeCatalogue(wishlist, builtBooks)

function orderFor(classNo: ClassNo): StoryCategory[] {
  const base = classCategories[classNo]
  const extra = storyBooks
    .filter((b) => b.ready && b.classes.includes(classNo) && !base.includes(b.category))
    .map((b) => b.category)
  return extra.length ? [...base, ...new Set(extra)] : base
}

/**
 * The books a class sees on its shelf, optionally of one category, in the class's category order: only live
 * (built) books. Wish-list titles are candidates for review (docs/plans/stories/progress.md), not shown.
 */
export function booksFor(classNo: ClassNo, category?: StoryCategory): StoryBook[] {
  const order = orderFor(classNo)
  return storyBooks
    .filter((b) => b.ready && b.classes.includes(classNo) && (!category || b.category === category))
    .sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category) || Number(a.format === 'link') - Number(b.format === 'link'))
}

/** The class's categories that have at least one book, in shelf order. */
export function shelfCategories(classNo: ClassNo): StoryCategory[] {
  return orderFor(classNo).filter((c) => booksFor(classNo, c).length > 0)
}

export const storyById = (id: string): StoryBook | undefined => storyBooks.find((b) => b.id === id)
