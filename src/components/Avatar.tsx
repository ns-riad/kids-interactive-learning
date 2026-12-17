import { avatarBackground, avatarEmoji } from '../content/avatars'
import type { Profile } from '../lib/progress/ProgressStore'
import { Emoji } from './Emoji'

/**
 * A child's picture: a sharp emoji animal on their colour, or the photo a grown-up added.
 * Leaderboards pass no photo, so they always show the animal.
 */
export function Avatar({ profile, size = 56, className = '' }: { profile: Pick<Profile, 'avatar' | 'color'> & { photo?: string }; size?: number; className?: string }) {
  if (profile.photo) {
    return (
      <img src={profile.photo} alt="" width={size} height={size} className={`inline-block shrink-0 rounded-full object-cover shadow ${className}`} style={{ width: size, height: size }} aria-hidden />
    )
  }
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full shadow ${className}`}
      style={{ width: size, height: size, background: avatarBackground(profile.color) }}
      aria-hidden
    >
      <Emoji char={avatarEmoji[profile.avatar] ?? avatarEmoji.cat} size={Math.round(size * 0.66)} />
    </span>
  )
}
