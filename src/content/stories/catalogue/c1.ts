/**
 * Class 1 wish list: books planned for this class's shelf, shown as "Coming soon" until built.
 * Owned by content stream c1 (docs/plans/storybooks.md, "Content workstreams"; progress in docs/plans/stories/c1.md).
 * A book listed here may also name higher classes. A built book needs no entry here: its own
 * books/<id>.meta.json puts it on the shelf, and replaces an entry here with the same id.
 */
import type { StoryBook } from '../types'
import { aesop, tuntuni, andersen, grimm } from './authors'

export const wishlist: StoryBook[] = [
  { id: 'aesop-fox-grapes', title: { bn: 'শিয়াল আর আঙুর', en: 'The Fox and the Grapes' }, author: aesop, category: 'aesop', classes: [1], lang: 'en', motif: 'tree' },
  { id: 'folk-tuntuni-napit', title: { bn: 'টুনটুনি আর নাপিতের কথা', en: 'The Tailorbird and the Barber' }, author: tuntuni, category: 'folk', classes: [1], lang: 'bn', motif: 'bird' },
  { id: 'folk-tuntuni-biral', title: { bn: 'টুনটুনি আর বিড়ালের কথা', en: 'The Tailorbird and the Cat' }, author: tuntuni, category: 'folk', classes: [1], lang: 'bn', motif: 'bird' },
  { id: 'fairy-ugly-duckling', title: { bn: 'কুৎসিত হাঁসের ছানা', en: 'The Ugly Duckling' }, author: andersen, category: 'fairy', classes: [1], lang: 'en', motif: 'bird' },
  { id: 'fairy-elves-shoemaker', title: { bn: 'মুচি আর বামনেরা', en: 'The Elves and the Shoemaker' }, author: grimm, category: 'fairy', classes: [1], lang: 'bn', motif: 'house' },
  {
    id: 'c1-sw-aaloo-maaloo',
    title: { bn: 'আলু মালু কালু', en: 'Aaloo Maaloo Kaaloo' },
    author: { bn: 'কণিকা বন্দ্যোপাধ্যায়', en: 'Kanika Bandopadhyay' },
    category: 'nature',
    classes: [1],
    lang: 'bn',
    motif: 'tree',
    source: { site: 'StoryWeaver', url: 'https://storyweaver.org.in/en/stories/281-aaloo-maaloo-kaaloo' },
    rights: 'cc-by',
  },
]
