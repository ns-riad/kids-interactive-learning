import { usePhoto } from '../lib/progress/photos'
import type { AvatarId, Profile } from '../lib/progress/ProgressStore'

/** Each picture is a colour emoji, the same kind of art as the stickers. */
export const avatarEmoji: Record<AvatarId, string> = {
  cat: '🐱',
  dog: '🐶',
  rabbit: '🐰',
  bird: '🐦',
  fish: '🐠',
  turtle: '🐢',
  squirrel: '🐿️',
  snail: '🐌',
  tiger: '🐯',
  lion: '🦁',
  panda: '🐼',
  fox: '🦊',
  koala: '🐨',
  bear: '🐻',
  unicorn: '🦄',
  frog: '🐸',
  monkey: '🐵',
  penguin: '🐧',
  owl: '🦉',
  octopus: '🐙',
  dolphin: '🐬',
  butterfly: '🦋',
  elephant: '🐘',
  peacock: '🦚',
}

/** The circle behind a picture: the learner's colour, lighter at the top so the picture stands out. */
export const avatarBackground = (color: string) => `radial-gradient(circle at 32% 26%, color-mix(in srgb, ${color} 30%, white) 0%, color-mix(in srgb, ${color} 70%, white) 55%, ${color} 100%)`

/**
 * A child's picture: an emoji animal on their colour, or, on this device only, the photo a grown-up chose.
 * Leaderboards and the admin pass no id, so they always show the cartoon.
 */
export function Avatar({ profile, size = 56, className = '' }: { profile: Pick<Profile, 'avatar' | 'color'> & { id?: string }; size?: number; className?: string }) {
  const photo = usePhoto(profile.id)
  if (photo) {
    return <img src={photo} alt="" width={size} height={size} className={`inline-block shrink-0 rounded-full object-cover shadow ${className}`} style={{ width: size, height: size }} aria-hidden />
  }
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full shadow ${className}`}
      style={{ width: size, height: size, background: avatarBackground(profile.color) }}
      aria-hidden
    >
      <span className="emoji select-none" style={{ fontSize: size * 0.6, lineHeight: 1, transform: 'translateY(4%)' }}>
        {avatarEmoji[profile.avatar] ?? avatarEmoji.cat}
      </span>
    </span>
  )
}
