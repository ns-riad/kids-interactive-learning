/**
 * The story reader's tools and the state every page needs (shared through context, since each page is drawn
 * into the page-flip book through a portal).
 */
import { createContext, useContext } from 'react'
import type { Mark, ShapeKind, StoryNotes } from '../../../lib/stories/notes'

export type Tool = 'read' | 'select' | 'highlight' | 'pen' | 'shape' | 'text' | 'note' | 'sticker' | 'eraser'
export type EraseMode = 'rub' | 'whole'
export type Paper = 'white' | 'sepia' | 'night'

/** Highlighter colours: light enough to read through. */
export const HIGHLIGHTS = ['#ffe45c', '#9be38a', '#8fd3ff', '#ffadd2', '#ffbe76']
/** Pen, shape and text colours (the drawing palette of PageDrawing). */
export const INKS = ['#e53935', '#ff8a3d', '#ffcf4a', '#3bb273', '#1b5e20', '#4aa8ff', '#1e3a8a', '#8e6cf0', '#f06292', '#8d5524', '#9e9e9e', '#212121']
/** Pen widths, as fractions of the page width. */
export const PEN_SIZES = [0.004, 0.008, 0.016]
export const SHAPES: ShapeKind[] = ['rect', 'ellipse', 'line', 'arrow', 'star', 'tick', 'cross']
export const STICKERS = ['🌟', '❤️', '👍', '😀', '😮', '🤔', '🦋', '🐯', '🌈', '🌻', '🎈', '👑', '🏆', '✅', '❓', '💡']

export type ToolOptions = {
  hlColor: string
  inkColor: string
  penSize: number
  shape: ShapeKind
  shapeFill: boolean
  eraseMode: EraseMode
  sticker: string
}

export const defaultOptions: ToolOptions = {
  hlColor: HIGHLIGHTS[0],
  inkColor: INKS[0],
  penSize: PEN_SIZES[1],
  shape: 'rect',
  shapeFill: false,
  eraseMode: 'whole',
  sticker: STICKERS[0],
}

export type ReaderCtx = {
  tool: Tool
  opts: ToolOptions
  notes: StoryNotes
  lang: 'bn' | 'en'
  paper: Paper
  /** Text size chosen by the reader (1 = as designed). */
  textScale: number
  /** The selected mark, by page. */
  selected: { page: number; id: string } | null
  select: (s: { page: number; id: string } | null) => void
  /** Replaces a page's marks (one undo step). */
  setMarks: (page: number, marks: Mark[]) => void
  /** Note or text box being edited. */
  editing: { page: number; id: string } | null
  setEditing: (e: { page: number; id: string } | null) => void
  /** Paragraph being read aloud: page and paragraph index. */
  speaking: { page: number; para: number } | null
  sayWord: (word: string) => void
}

export const ReaderContext = createContext<ReaderCtx | null>(null)

export function useReader(): ReaderCtx {
  const c = useContext(ReaderContext)
  if (!c) throw new Error('useReader outside the story reader')
  return c
}

/** A ref for buttons and fields on a page: page-flip listens to native mouse and touch, so stop them here. */
export function stopFlip(el: HTMLElement | null) {
  if (!el || el.dataset.stopFlip) return
  el.dataset.stopFlip = '1'
  const stop = (e: Event) => e.stopPropagation()
  el.addEventListener('mousedown', stop)
  el.addEventListener('touchstart', stop, { passive: true })
}
