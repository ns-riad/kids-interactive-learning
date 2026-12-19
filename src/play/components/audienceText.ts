/** Names and icons for slides (Phase 8), kept apart from the components. */
import { BookOpen, Info, ListOrdered, MessagesSquare, type LucideIcon } from 'lucide-react'
import type { SlideKind } from '../engine/types'

export const SLIDE_ART: Record<SlideKind, LucideIcon> = { info: Info, story: BookOpen, example: ListOrdered, discussion: MessagesSquare }

export function slideKindName(L: (bn: string, en: string) => string, k: SlideKind) {
  return { info: L('তথ্য', 'Information'), story: L('গল্প', 'Story'), example: L('করে দেখানো উদাহরণ', 'Worked example'), discussion: L('আলোচনা', 'Discussion') }[k]
}
