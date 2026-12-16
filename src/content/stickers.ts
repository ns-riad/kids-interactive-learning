import type { Bi } from '../lib/types'

/**
 * Sticker book: themed albums of 15 stickers, unlocked one by one with stars.
 * The first two albums are the original 30 stickers at 5 stars each, so nothing a child
 * already collected moves or disappears. Each later album asks a little more per sticker.
 */
export type Album = { id: string; title: Bi; cost: number; stickers: string[] }

export const albums: Album[] = [
  { id: 'starter', title: { bn: 'প্রথম বন্ধুরা', en: 'First friends' }, cost: 5, stickers: ['🐯', '🦚', '🐘', '🦋', '🌈', '🚀', '🦄', '🐬', '🌻', '🍉', '🐢', '🦁', '🎈', '🏆', '🐙'] },
  { id: 'adventure', title: { bn: 'অভিযান', en: 'Adventure' }, cost: 5, stickers: ['🌟', '🦜', '🚂', '🐼', '🎨', '🐝', '🍭', '🦒', '⛵', '🐠', '🌙', '🦉', '🎠', '🐧', '👑'] },
  { id: 'farm', title: { bn: 'খামারের পশুপাখি', en: 'On the farm' }, cost: 6, stickers: ['🐄', '🐖', '🐑', '🐐', '🐓', '🐤', '🐎', '🐇', '🦆', '🐕', '🐈', '🦃', '🐁', '🐂', '🦙'] },
  { id: 'wild', title: { bn: 'বনের প্রাণী', en: 'In the wild' }, cost: 7, stickers: ['🐅', '🦓', '🦏', '🦛', '🐊', '🦍', '🐒', '🦘', '🐆', '🦌', '🐻', '🦊', '🐺', '🦔', '🦥'] },
  { id: 'sea', title: { bn: 'সাগরের দেশে', en: 'Under the sea' }, cost: 8, stickers: ['🐳', '🐋', '🦈', '🐡', '🐟', '🦀', '🦞', '🦐', '🦑', '🐚', '🦭', '🌊', '🏝️', '⚓', '🐸'] },
  { id: 'wings', title: { bn: 'পাখি ও পোকা', en: 'Wings and legs' }, cost: 9, stickers: ['🦅', '🕊️', '🦢', '🦩', '🐦', '🐥', '🐣', '🐞', '🐜', '🐛', '🦗', '🐌', '🦇', '🐿️', '🦡'] },
  { id: 'fruits', title: { bn: 'মজার ফল', en: 'Fruit basket' }, cost: 10, stickers: ['🍎', '🍊', '🍋', '🍌', '🍇', '🍓', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍐', '🍈', '🥑'] },
  { id: 'food', title: { bn: 'মজার খাবার', en: 'Yummy food' }, cost: 11, stickers: ['🍞', '🧀', '🥚', '🍕', '🍔', '🍟', '🌽', '🥕', '🍚', '🍜', '🍦', '🍩', '🍪', '🎂', '🧁'] },
  { id: 'travel', title: { bn: 'চলো ঘুরে আসি', en: 'On the move' }, cost: 12, stickers: ['🚗', '🚕', '🚌', '🚑', '🚒', '🚓', '🚜', '🚲', '🛵', '🚁', '✈️', '🚤', '🛶', '🚠', '🛸'] },
  { id: 'sky', title: { bn: 'আকাশ ও আবহাওয়া', en: 'Sky and weather' }, cost: 13, stickers: ['☀️', '🌍', '🪐', '☄️', '🌠', '🌌', '🌛', '⭐', '🌤️', '⛅', '🌧️', '⚡', '❄️', '☃️', '🌪️'] },
  { id: 'garden', title: { bn: 'ফুলের বাগান', en: 'In the garden' }, cost: 14, stickers: ['🌷', '🌹', '🌺', '🌸', '🌼', '🍀', '🌵', '🌴', '🌲', '🍁', '🍄', '🌱', '🌾', '💐', '🌳'] },
  { id: 'play', title: { bn: 'খেলা ও গান', en: 'Play and music' }, cost: 15, stickers: ['⚽', '🏀', '🏏', '🎾', '🏓', '🪁', '🧸', '🎲', '🧩', '🎹', '🥁', '🎸', '🎺', '🎻', '🪀'] },
]

/** Every sticker in order, with the total stars at which it unlocks. */
export const stickerPath: { sticker: string; album: number; at: number }[] = (() => {
  let at = 0
  return albums.flatMap((a, album) =>
    a.stickers.map((sticker) => {
      at += a.cost
      return { sticker, album, at }
    }),
  )
})()

export const STICKER_COUNT = stickerPath.length

/** How many stickers this many stars unlock. */
export const stickersUnlocked = (stars: number) => stickerPath.filter((s) => s.at <= stars).length

/** Stars still needed for the next sticker, or null when the book is full. */
export function starsToNext(stars: number) {
  const next = stickerPath.find((s) => s.at > stars)
  return next ? next.at - stars : null
}
