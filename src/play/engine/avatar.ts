/**
 * Participant avatars: an icon, a colour and a frame, stored with the player as "icon.colour.frame" (for example
 * "fox.2.0"). Frames are unlocked by the badge-collecting mission (engine/collection.ts). A player without an
 * avatar gets one picked from their id, so every row on a leaderboard has a picture.
 */

export const AVATAR_ICONS = ['cat', 'dog', 'bird', 'fish', 'rabbit', 'turtle', 'squirrel', 'snail', 'bug', 'rocket', 'bot', 'ghost', 'star', 'leaf', 'flower', 'origami'] as const
export type AvatarIcon = (typeof AVATAR_ICONS)[number]

/** Background colours (theme colours first). */
export const AVATAR_COLORS = ['#ff8a3d', '#4aa8ff', '#3bb273', '#e0526b', '#8e6cf0', '#e0a800', '#14a3a3', '#5b6472'] as const

/** Frame ring colours: none, then bronze, silver, gold, platinum, diamond (the site's medal metals). */
export const FRAME_COLORS = ['', '#c98447', '#9aa7b4', '#f2c21b', '#5fc7bd', '#8f73f0'] as const

export type Avatar = { icon: AvatarIcon; color: number; frame: number }

/** The shape the security rules accept too. */
export const AVATAR_RE = /^[a-z]{2,12}\.[0-7]\.[0-5]$/

export const formatAvatar = (a: Avatar) => `${a.icon}.${a.color}.${a.frame}`

/** A stable small number from an id. */
function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/** The avatar picked from an id, for players who did not choose one. */
export function defaultAvatar(uid: string): Avatar {
  const h = hash(uid)
  return { icon: AVATAR_ICONS[h % AVATAR_ICONS.length], color: (h >>> 8) % AVATAR_COLORS.length, frame: 0 }
}

/** Reads a stored avatar; anything unreadable falls back to the one picked from the id. */
export function parseAvatar(s: string | undefined, uid: string): Avatar {
  if (s && AVATAR_RE.test(s)) {
    const [icon, color, frame] = s.split('.')
    if ((AVATAR_ICONS as readonly string[]).includes(icon)) return { icon: icon as AvatarIcon, color: Number(color), frame: Number(frame) }
  }
  return defaultAvatar(uid)
}

const KEY = 'khelaghor.play.avatar'

/** The avatar last chosen on this device, if any. */
export function savedAvatar(): string | undefined {
  try {
    const s = localStorage.getItem(KEY) ?? undefined
    return s && AVATAR_RE.test(s) ? s : undefined
  } catch {
    return undefined
  }
}

export function saveAvatar(s: string) {
  try {
    localStorage.setItem(KEY, s)
  } catch {
    // Not kept: the player picks again next time.
  }
}
