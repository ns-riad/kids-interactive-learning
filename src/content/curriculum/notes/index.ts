/** Teacher and parent notes per lesson, by book. A note written inside a lesson file wins over these. */
import type { Bi } from '../../../lib/types'
import type { BookId } from '../types'
import { c1BanglaNotes } from './c1-bangla'
import { c1EnglishNotes } from './c1-english'
import { c2BanglaNotes } from './c2-bangla'
import { c2EnglishNotes } from './c2-english'

export const teacherNotes: Partial<Record<BookId, Record<number, Bi>>> = {
  'c1-bangla': c1BanglaNotes,
  'c1-english': c1EnglishNotes,
  'c2-bangla': c2BanglaNotes,
  'c2-english': c2EnglishNotes,
}
