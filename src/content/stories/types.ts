/**
 * Story book types (docs/plans/storybooks.md). A shelf entry (`StoryBook`) is either a wish-list placeholder from
 * `catalogue/c<n>.ts`, or a built book whose `<id>.meta.json` the build wrote into `books/`. A built book's pages
 * are in `books/<id>.json` (`StoryData`), loaded only when the book is opened.
 */
import type { ClassNo } from '../curriculum/types'
import type { Bi } from '../../lib/types'

export type StoryCategory =
  | 'rhymes'
  | 'aesop'
  | 'bedtime'
  | 'folk'
  | 'fairy'
  | 'russian'
  | 'funny'
  | 'values'
  | 'nature'
  | 'fantasy'
  | 'adventure'
  | 'mythology'
  | 'travel'
  | 'mystery'
  | 'scifi'
  | 'ghost'
  | 'biography'
  | 'banglaStory'
  | 'banglaNovel'
  | (string & {})

/** The cover motif: a lucide icon name the cover component knows (see StoryCover). */
export type CoverMotif = 'lion' | 'rabbit' | 'bird' | 'moon' | 'star' | 'crown' | 'castle' | 'tree' | 'ship' | 'map' | 'globe' | 'search' | 'rocket' | 'ghost' | 'feather' | 'book' | 'flower' | 'fish' | 'house' | 'sun'

/**
 * How a book may be shown (the rights rule in docs/plans/storybooks.md):
 * public-domain, cc-by, cc-by-sa and own books are copied in and read in our reader with every tool;
 * ia-embed books open in Internet Archive's own viewer; link books open the source site.
 */
export type StoryRights = 'public-domain' | 'cc-by' | 'cc-by-sa' | 'own' | 'ia-embed' | 'link'

/** text: typeset pages (with pictures where the source has them); scan: page images of a printed book. */
export type StoryFormat = 'text' | 'scan' | 'pictures' | 'embed' | 'link'

/** Reading level: 0 a picture book with a line a page, up to 4 for chapter books. Not the same as class. */
export type StoryLevel = 0 | 1 | 2 | 3 | 4

export type StoryBook = {
  id: string
  title: Bi
  /** The writer, or the collection a traditional tale is from. */
  author: Bi
  category: StoryCategory
  /** The classes whose shelf shows it, in that category. */
  classes: ClassNo[]
  /** The language the book is read in. */
  lang: 'bn' | 'en'
  motif: CoverMotif
  /** Built and readable. */
  ready?: true
  rights?: StoryRights
  format?: StoryFormat
  level?: StoryLevel
  /** Where it came from, named on the credit page and under every page. */
  source?: { site: string; url: string }
  /** Printed cover thumbnail, relative to the site root (`stories/<id>/cover.webp`). */
  cover?: string
  pages?: number
  words?: number
}

/** One page of a built book. Coordinates of notes are fractions of this page, so the size never matters. */
export type StoryPage = {
  /** Page image, relative to the site root (`stories/<id>/p001.webp`). */
  img?: string
  /** Image width / height, so the layout is known before the image arrives. */
  ratio?: number
  /** Paragraphs of text (text books), set under the picture if there is one. */
  text?: string[]
  /** A heading at the top of the page (a chapter or poem title). */
  heading?: string
  words: number
}

export type StoryCredit = {
  /** Site name, for example "Bangla Wikisource" or "Internet Archive". */
  site: string
  url: string
  authors: Bi[]
  illustrators?: Bi[]
  translators?: Bi[]
  /** Licence as shown to readers, for example "Public domain" or "CC BY 4.0". */
  licence: string
  licenceUrl?: string
  /** What we changed: split into pages, a cropped picture, a different spelling. */
  changed?: string
  /** Edition or year of the source, when known. */
  edition?: string
}

/** A built book, as `story:build` writes it to `src/content/stories/books/<id>.json`. */
export type StoryData = {
  id: string
  format: StoryFormat
  lang: 'bn' | 'en'
  level: StoryLevel
  words: number
  pages: StoryPage[]
  credit: StoryCredit
  /** Internet Archive embed address (format embed). */
  embed?: string
  /** Source page to open (format link). */
  link?: string
}
