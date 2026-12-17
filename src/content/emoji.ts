/**
 * Stickers and learner pictures are drawn from bundled Noto Color Emoji SVG files (public/emoji), so they are
 * sharp at any size and look the same on every phone and computer. `npm run emoji` downloads any missing ones.
 */
export const emojiFile = (e: string) =>
  [...e]
    .map((c) => c.codePointAt(0)!.toString(16))
    .filter((h) => h !== 'fe0f')
    .join('_')

export const emojiUrl = (e: string) => `${import.meta.env.BASE_URL}emoji/${emojiFile(e)}.svg`
