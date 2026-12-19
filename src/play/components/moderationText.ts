/** Words for the public library: review states, check flags and report reasons, in both languages. */
import type { ModFlag } from '../engine/moderation'
import type { PublicStatus, ReportReason } from '../firebase/publicLibrary'

type Lx = (bn: string, en: string) => string

export const statusText = (s: PublicStatus, L: Lx) =>
  ({
    pending: L('পর্যালোচনার অপেক্ষায়', 'Waiting for review'),
    approved: L('সবার জন্য দেখানো হচ্ছে', 'Shown to everyone'),
    rejected: L('ফেরত দেওয়া হয়েছে', 'Sent back'),
    removed: L('সরিয়ে নেওয়া হয়েছে', 'Taken down'),
  })[s]

export const statusTone: Record<PublicStatus, string> = {
  pending: 'bg-sun/40 text-ink',
  approved: 'bg-leaf/20 text-leaf-deep',
  rejected: 'bg-berry/15 text-berry-deep',
  removed: 'bg-ink/10 text-ink/70',
}

export const flagText = (f: ModFlag, L: Lx) =>
  ({
    words: L('অশোভন শব্দ থাকতে পারে', 'May contain unsuitable words'),
    link: L('ওয়েব ঠিকানা আছে', 'Contains a web link'),
    email: L('ইমেইল ঠিকানা আছে', 'Contains an email address'),
    phone: L('ফোন নম্বরের মতো সংখ্যা আছে', 'Contains what looks like a phone number'),
    short: L('৩টির কম প্রশ্ন', 'Fewer than 3 questions'),
  })[f]

export const reasonText = (r: ReportReason, L: Lx) =>
  ({
    wrong: L('ভুল উত্তর বা তথ্য', 'Wrong answers or facts'),
    unsuitable: L('অনুপযুক্ত বিষয়', 'Unsuitable content'),
    copyright: L('অন্যের লেখা নকল', 'Copied from someone else'),
    spam: L('বিজ্ঞাপন বা স্প্যাম', 'Advert or spam'),
    other: L('অন্য কারণ', 'Something else'),
  })[r]
