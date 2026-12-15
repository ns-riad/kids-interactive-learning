import type { Bi } from '../../lib/types'
import type { ClassNo, Subject } from './types'

/** How each subject looks on screen. */
export const subjectStyle: Record<Subject, { title: Bi; icon: string; bg: string; text: string }> = {
  bangla: { title: { bn: 'বাংলা', en: 'Bangla' }, icon: 'অ', bg: 'bg-tiger', text: 'text-tiger' },
  english: { title: { bn: 'ইংরেজি', en: 'English' }, icon: 'A', bg: 'bg-sky', text: 'text-sky' },
  math: { title: { bn: 'গণিত', en: 'Math' }, icon: '১২৩', bg: 'bg-leaf', text: 'text-leaf' },
}

export const classTitle = (n: ClassNo): Bi =>
  n === 0 ? { bn: 'প্রাক-প্রাথমিক', en: 'Pre-School' } : n === 1 ? { bn: 'প্রথম শ্রেণি', en: 'Class 1' } : { bn: 'দ্বিতীয় শ্রেণি', en: 'Class 2' }

/** Every class level, youngest first. */
export const classNos: ClassNo[] = [0, 1, 2]
