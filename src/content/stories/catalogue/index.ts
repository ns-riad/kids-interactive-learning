/**
 * Every shelf entry: the wish lists of the six classes, then the built books. A built book's `<id>.meta.json`
 * (written by `npm run story:build`) replaces a wish-list entry with the same id, or adds a new book.
 * Each class has its own wish-list file so the content streams never edit the same file.
 */
import type { StoryBook } from '../types'

export { wishlist } from './wishlist'

/** Built books, from their `<id>.meta.json`. */
export const builtBooks: StoryBook[] = Object.values(import.meta.glob<StoryBook>('../books/*.meta.json', { eager: true, import: 'default' }))

/** Built books first, then the wish-list entries no built book replaces. */
export function mergeCatalogue(wish: StoryBook[], ready: StoryBook[]): StoryBook[] {
  const readyIds = new Set(ready.map((b) => b.id))
  return [...ready, ...wish.filter((b) => !readyIds.has(b.id))]
}
