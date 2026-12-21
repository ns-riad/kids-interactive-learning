/**
 * The magnet simulator: which things a magnet pulls, how the pull fades with distance, and what two magnets do.
 * Pull = strength / distance squared; a thing slides to the magnet when the pull beats the table's grip (1).
 */
import type { Bi } from '../../lib/types'

export type Material = { id: string; name: Bi; magnetic: boolean; color: string }

export const MATERIALS: Material[] = [
  { id: 'nail', name: { bn: 'লোহার পেরেক', en: 'Iron nail' }, magnetic: true, color: '#6b7280' },
  { id: 'clip', name: { bn: 'আলপিন', en: 'Paper clip' }, magnetic: true, color: '#94a3b8' },
  { id: 'screw', name: { bn: 'লোহার স্ক্রু', en: 'Iron screw' }, magnetic: true, color: '#78716c' },
  { id: 'can', name: { bn: 'অ্যালুমিনিয়াম ক্যান', en: 'Aluminium can' }, magnetic: false, color: '#cbd5e1' },
  { id: 'button', name: { bn: 'প্লাস্টিকের বোতাম', en: 'Plastic button' }, magnetic: false, color: '#f472b6' },
  { id: 'pencil', name: { bn: 'কাঠের পেনসিল', en: 'Wooden pencil' }, magnetic: false, color: '#f59e0b' },
  { id: 'eraser', name: { bn: 'রাবার', en: 'Eraser' }, magnetic: false, color: '#fb7185' },
  { id: 'marble', name: { bn: 'কাচের মার্বেল', en: 'Glass marble' }, magnetic: false, color: '#5eead4' },
]

export const MAGNETS = { small: 4, big: 16 } as const
export type MagnetSize = keyof typeof MAGNETS
export const GRIP = 1

/** The pull at a distance in centimetres (1 to 10). */
export const pull = (m: Material, size: MagnetSize, cm: number) => (m.magnetic ? MAGNETS[size] / Math.max(1, cm) ** 2 : 0)

export const moves = (m: Material, size: MagnetSize, cm: number) => pull(m, size, cm) > GRIP

/** The farthest whole distance (cm) at which a magnet still pulls a magnetic thing across the table. */
export const reach = (size: MagnetSize) => Math.floor(Math.sqrt(MAGNETS[size] / GRIP) - 1e-9)

/**
 * Two bar magnets in a line. The left one shows its N pole to the right. The right one shows its N pole to the left,
 * or its S pole when flipped. Like poles repel; unlike poles attract.
 */
export const facing = (flipped: boolean): 'repel' | 'attract' => (flipped ? 'attract' : 'repel')
