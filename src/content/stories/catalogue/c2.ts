/**
 * Class 2 wish list: books planned for this class's shelf, shown as "Coming soon" until built.
 * Owned by content stream c2 (docs/plans/storybooks.md, "Content workstreams"; progress in docs/plans/stories/c2.md).
 * A book listed here may also name higher classes. A built book needs no entry here: its own
 * books/<id>.meta.json puts it on the shelf, and replaces an entry here with the same id.
 */
import type { StoryBook } from '../types'
import { aesop, tuntuni, thakurmar, andersen, afanasyev, sukumar } from './authors'

export const wishlist: StoryBook[] = [
  { id: 'aesop-ant-grasshopper', title: { bn: 'পিঁপড়ে আর ঘাসফড়িং', en: 'The Ant and the Grasshopper' }, author: aesop, category: 'aesop', classes: [2], lang: 'en', motif: 'sun' },
  { id: 'folk-lalkamal', title: { bn: 'লালকমল আর নীলকমল', en: 'Lalkamal and Neelkamal' }, author: thakurmar, category: 'folk', classes: [2], lang: 'bn', motif: 'crown' },
  { id: 'fairy-thumbelina', title: { bn: 'থাম্বেলিনা', en: 'Thumbelina' }, author: andersen, category: 'fairy', classes: [2], lang: 'en', motif: 'flower' },
  { id: 'ru-giant-turnip', title: { bn: 'মস্ত বড় শালগম', en: 'The Giant Turnip' }, author: afanasyev, category: 'russian', classes: [2], lang: 'bn', motif: 'sun' },
  { id: 'ru-kolobok', title: { bn: 'গোল রুটি কলোবক', en: 'Kolobok, the Round Bun' }, author: afanasyev, category: 'russian', classes: [2], lang: 'bn', motif: 'rabbit' },
  { id: 'fun-tuntuni-raja', title: { bn: 'টুনটুনি আর রাজার কথা', en: 'The Tailorbird and the King' }, author: tuntuni, category: 'funny', classes: [2], lang: 'bn', motif: 'crown' },
  { id: 'fun-ha-ja-ba-ra-la', title: { bn: 'হ-য-ব-র-ল', en: 'Ha-Ja-Ba-Ra-La' }, author: sukumar, category: 'funny', classes: [2], lang: 'bn', motif: 'feather' },
  {
    id: 'c2-sw-chakchake-natun',
    title: { bn: 'সব চকচকে নতুন', en: 'All Shiny and New' },
    author: { bn: 'স্বাগতা সেন পিল্লাই', en: 'Swagata Sen Pillai' },
    category: 'nature',
    classes: [2],
    lang: 'bn',
    motif: 'star',
    source: { site: 'StoryWeaver', url: 'https://storyweaver.org.in/en/stories/75-shob-chak-chake-natun' },
    rights: 'cc-by',
  },
  {
    id: 'c2-sw-lobhi-indur',
    title: { bn: 'লোভী ইঁদুর', en: 'The Greedy Mouse' },
    author: { bn: 'কণিকা বন্দ্যোপাধ্যায়', en: 'Kanika Bandopadhyay' },
    category: 'values',
    classes: [2],
    lang: 'bn',
    motif: 'rabbit',
    source: { site: 'StoryWeaver', url: 'https://storyweaver.org.in/en/stories/17876-lobhi-indur' },
    rights: 'cc-by',
  },
]
