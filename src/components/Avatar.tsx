import { Bird, Cat, Dog, Fish, Rabbit, Snail, Squirrel, Turtle, type LucideIcon } from 'lucide-react'
import type { AvatarId, Profile } from '../lib/progress/ProgressStore'

export const avatarIcons: Record<AvatarId, LucideIcon> = {
  cat: Cat,
  dog: Dog,
  rabbit: Rabbit,
  bird: Bird,
  fish: Fish,
  turtle: Turtle,
  squirrel: Squirrel,
  snail: Snail,
}

/** A child's picture: an animal on their colour. */
export function Avatar({ profile, size = 56, className = '' }: { profile: Pick<Profile, 'avatar' | 'color'>; size?: number; className?: string }) {
  const Icon = avatarIcons[profile.avatar] ?? Cat
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full text-white shadow ${className}`}
      style={{ width: size, height: size, background: profile.color }}
      aria-hidden
    >
      <Icon size={size * 0.56} strokeWidth={2.2} />
    </span>
  )
}
