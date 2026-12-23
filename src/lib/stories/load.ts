/**
 * Loads a built story book's pages (src/content/stories/books/<id>.json) only when it is opened, so the site's
 * own code stays small however many books there are.
 */
import type { StoryData } from '../../content/stories/types'

const files = import.meta.glob<StoryData>(['../../content/stories/books/*.json', '!../../content/stories/books/*.meta.json'], { import: 'default' })

export function hasStory(id: string): boolean {
  return `../../content/stories/books/${id}.json` in files
}

export async function loadStory(id: string): Promise<StoryData | null> {
  const load = files[`../../content/stories/books/${id}.json`]
  return load ? load() : null
}

export { storyAsset } from './asset'
