import type { Bi } from '../../lib/types'
import type { ClassNo, Subject } from './types'

/** How each subject looks on screen. */
export const subjectStyle: Record<Subject, { title: Bi; icon: string; bg: string; text: string }> = {
  bangla: { title: { bn: 'বাংলা', en: 'Bangla' }, icon: 'অ', bg: 'bg-tiger', text: 'text-tiger' },
  english: { title: { bn: 'ইংরেজি', en: 'English' }, icon: 'A', bg: 'bg-sky', text: 'text-sky' },
  math: { title: { bn: 'গণিত', en: 'Math' }, icon: '১২৩', bg: 'bg-leaf', text: 'text-leaf' },
  science: { title: { bn: 'বিজ্ঞান', en: 'Science' }, icon: 'বি', bg: 'bg-grape', text: 'text-grape' },
  bgs: { title: { bn: 'বিশ্বপরিচয়', en: 'Global Studies' }, icon: 'বিশ্ব', bg: 'bg-berry', text: 'text-berry' },
  religion: { title: { bn: 'ধর্ম', en: 'Religion' }, icon: 'ধর্ম', bg: 'bg-sun', text: 'text-[#b07b00]' },
}

const classTitles: Record<ClassNo, Bi> = {
  0: { bn: 'প্রাক-প্রাথমিক', en: 'Pre-School' },
  1: { bn: 'প্রথম শ্রেণি', en: 'Class 1' },
  2: { bn: 'দ্বিতীয় শ্রেণি', en: 'Class 2' },
  3: { bn: 'তৃতীয় শ্রেণি', en: 'Class 3' },
  4: { bn: 'চতুর্থ শ্রেণি', en: 'Class 4' },
  5: { bn: 'পঞ্চম শ্রেণি', en: 'Class 5' },
}

export const classTitle = (n: ClassNo): Bi => classTitles[n] ?? classTitles[1]

/** Every class level, youngest first. Classes 3 to 5 can be chosen now; their books are added later. */
export const classNos: ClassNo[] = [0, 1, 2, 3, 4, 5]
