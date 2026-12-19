/** Names, pictures and descriptions for live-quiz rewards (avatars, badges, missions), in both languages. */
import type { LucideIcon } from 'lucide-react'
import {
  Bird,
  Bot,
  Bug,
  Cat,
  CheckCheck,
  Dog,
  Fish,
  Flag,
  Flame,
  Flower2,
  Footprints,
  Gem,
  Ghost,
  Leaf,
  Origami,
  Rabbit,
  Rocket,
  Snail,
  Squirrel,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Turtle,
  Users,
  Zap,
} from 'lucide-react'
import type { AvatarIcon } from '../engine/avatar'
import type { Badge, BadgeId } from '../engine/badges'
import type { MissionId } from '../engine/collection'

export const AVATAR_ART: Record<AvatarIcon, LucideIcon> = {
  cat: Cat,
  dog: Dog,
  bird: Bird,
  fish: Fish,
  rabbit: Rabbit,
  turtle: Turtle,
  squirrel: Squirrel,
  snail: Snail,
  bug: Bug,
  rocket: Rocket,
  bot: Bot,
  ghost: Ghost,
  star: Star,
  leaf: Leaf,
  flower: Flower2,
  origami: Origami,
}

export const AVATAR_NAMES: Record<AvatarIcon, [string, string]> = {
  cat: ['বিড়াল', 'Cat'],
  dog: ['কুকুর', 'Dog'],
  bird: ['পাখি', 'Bird'],
  fish: ['মাছ', 'Fish'],
  rabbit: ['খরগোশ', 'Rabbit'],
  turtle: ['কচ্ছপ', 'Turtle'],
  squirrel: ['কাঠবিড়ালি', 'Squirrel'],
  snail: ['শামুক', 'Snail'],
  bug: ['পোকা', 'Bug'],
  rocket: ['রকেট', 'Rocket'],
  bot: ['রোবট', 'Robot'],
  ghost: ['ভূত', 'Ghost'],
  star: ['তারা', 'Star'],
  leaf: ['পাতা', 'Leaf'],
  flower: ['ফুল', 'Flower'],
  origami: ['কাগজের পাখি', 'Paper bird'],
}

export const BADGE_ART: Record<BadgeId, LucideIcon> = {
  podium: Trophy,
  perfect: Gem,
  streak: Flame,
  quickest: Zap,
  climber: TrendingUp,
  finish: Flag,
  steady: Footprints,
  team: Users,
  goal: Target,
}

type Lx = (bn: string, en: string) => string

type Nx = (n: number) => string

/** A badge's name, in the interface language. */
export function badgeName(L: Lx, N: Nx, b: Pick<Badge, 'id' | 'n'>): string {
  switch (b.id) {
    case 'podium':
      return [L('প্রথম', 'First place'), L('দ্বিতীয়', 'Second place'), L('তৃতীয়', 'Third place')][b.n - 1] ?? L('সেরা তিন', 'Top three')
    case 'perfect':
      return L('সব ঠিক', 'Perfect game')
    case 'streak':
      return L(`টানা ${N(b.n)}টি ঠিক`, `${b.n} in a row`)
    case 'quickest':
      return b.n > 1 ? L(`সবার আগে ঠিক × ${N(b.n)}`, `Quickest right × ${b.n}`) : L('সবার আগে ঠিক', 'Quickest right')
    case 'climber':
      return L(`${N(b.n)} ধাপ উপরে`, `Climbed ${b.n} places`)
    case 'finish':
      return L('দারুণ শেষ', 'Strong finish')
    case 'steady':
      return L('সব প্রশ্নের উত্তর', 'Answered every question')
    case 'team':
      return L('জয়ী দল', 'Winning team')
    case 'goal':
      return L('ক্লাসের লক্ষ্য পূরণ', 'Class goal reached')
  }
}

/** How a badge is earned, for the collection page. */
export function badgeHow(L: Lx, id: BadgeId): string {
  switch (id) {
    case 'podium':
      return L('খেলায় প্রথম, দ্বিতীয় বা তৃতীয় হও।', 'Finish a game first, second or third.')
    case 'perfect':
      return L('অন্তত ৩টি প্রশ্নের খেলায় সব ঠিক করো।', 'Get every question right in a game of 3 or more.')
    case 'streak':
      return L('টানা ৩, ৫ বা ১০টি ঠিক উত্তর দাও।', 'Get 3, 5 or 10 right in a row.')
    case 'quickest':
      return L('কোনো প্রশ্নে সবার আগে ঠিক উত্তর দাও।', 'Be the quickest to answer a question right.')
    case 'climber':
      return L('খেলার মাঝামাঝি থেকে শেষে অন্তত ২ ধাপ উপরে ওঠো।', 'Climb 2 or more places from halfway to the end.')
    case 'finish':
      return L('শেষ ৩টি প্রশ্ন ঠিক করো।', 'Get the last 3 questions right.')
    case 'steady':
      return L('কোনো প্রশ্ন বাদ না দিয়ে সবগুলোর উত্তর দাও।', 'Answer every question, missing none.')
    case 'team':
      return L('দলের খেলায় জয়ী দলে থাকো।', 'Be on the winning team in a team game.')
    case 'goal':
      return L('সবাই মিলে ক্লাসের লক্ষ্যে পৌঁছাও।', 'Reach the class goal together.')
  }
}

/** A badge kind's general name (without a number), for the collection. */
export function badgeKind(L: Lx, id: BadgeId): string {
  switch (id) {
    case 'podium':
      return L('সেরা তিন', 'Top three')
    case 'streak':
      return L('টানা ঠিক', 'Hot streak')
    case 'quickest':
      return L('সবার আগে ঠিক', 'Quickest right')
    case 'climber':
      return L('উপরে ওঠা', 'Climber')
    default:
      return badgeName(L, String, { id, n: 0 })
  }
}

/** A mission's name and what it counts. */
export function missionName(L: Lx, id: MissionId): string {
  switch (id) {
    case 'games':
      return L('খেলায় অংশ নাও', 'Games played')
    case 'right':
      return L('ঠিক উত্তর', 'Right answers')
    case 'badges':
      return L('ব্যাজ জমাও', 'Badges collected')
    case 'podiums':
      return L('সেরা তিনে থাকো', 'Top-three finishes')
    case 'perfect':
      return L('সব ঠিক খেলা', 'Perfect games')
    case 'kinds':
      return L('নানা রকম ব্যাজ', 'Different badges')
  }
}

export const MISSION_ART: Record<MissionId, LucideIcon> = { games: Footprints, right: CheckCheck, badges: Star, podiums: Trophy, perfect: Gem, kinds: Flower2 }
