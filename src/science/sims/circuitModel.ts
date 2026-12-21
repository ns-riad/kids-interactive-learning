/**
 * The circuit simulator's physics, simplified for Class 5: cells of 1.5 volts in series, bulbs of 3 ohms in series,
 * and one test object in a gap of the circuit. Current I = V / R; a bulb's brightness is its power compared with one
 * bulb on one cell (P = I squared times R).
 */
import type { Bi } from '../../lib/types'

export const CELL_VOLTS = 1.5
export const BULB_OHMS = 3

export type TestItem = { id: string; name: Bi; ohms: number; color: string }

/** Things to put in the gap. Infinity: it does not let electricity through (an insulator). */
export const ITEMS: TestItem[] = [
  { id: 'wire', name: { bn: 'তার', en: 'Wire' }, ohms: 0, color: '#c2410c' },
  { id: 'spoon', name: { bn: 'স্টিলের চামচ', en: 'Steel spoon' }, ohms: 0.1, color: '#b9c4ce' },
  { id: 'foil', name: { bn: 'অ্যালুমিনিয়াম ফয়েল', en: 'Foil' }, ohms: 0.05, color: '#d9dee3' },
  { id: 'lead', name: { bn: 'পেনসিলের সিস', en: 'Pencil lead' }, ohms: 3, color: '#3a3a3a' },
  { id: 'eraser', name: { bn: 'রাবার', en: 'Eraser' }, ohms: Infinity, color: '#f28aa8' },
  { id: 'ruler', name: { bn: 'প্লাস্টিকের স্কেল', en: 'Plastic ruler' }, ohms: Infinity, color: '#7ecbd9' },
  { id: 'wood', name: { bn: 'কাঠের কাঠি', en: 'Wooden stick' }, ohms: Infinity, color: '#c08a52' },
  { id: 'glass', name: { bn: 'কাচের মার্বেল', en: 'Glass marble' }, ohms: Infinity, color: '#9fd8c8' },
]

export const conducts = (item: TestItem) => Number.isFinite(item.ohms)

/** The current in amperes; 0 when the switch is open or an insulator is in the gap. */
export function current(cells: number, bulbs: number, item: TestItem, closed: boolean) {
  if (!closed || !conducts(item)) return 0
  return (cells * CELL_VOLTS) / (bulbs * BULB_OHMS + item.ohms)
}

const REF = (CELL_VOLTS / BULB_OHMS) ** 2 * BULB_OHMS

/** Each bulb's brightness: 1 is one bulb on one cell, capped at 2. */
export const brightness = (amps: number) => Math.min(2, (amps * amps * BULB_OHMS) / REF)

/** Words for a brightness. */
export const glowLevel = (b: number): 'off' | 'dim' | 'bright' | 'very' => (b < 0.01 ? 'off' : b < 0.5 ? 'dim' : b < 1.5 ? 'bright' : 'very')
