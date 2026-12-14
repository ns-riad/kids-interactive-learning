import type { BadgeIcon } from '../content/activities'

/** Renders an activity/module badge: a line icon, or short text such as "অ". */
export function Badge({ icon, size, className = '' }: { icon: BadgeIcon; size: number; className?: string }) {
  if (typeof icon === 'string') return <span className={`font-extrabold ${className}`}>{icon}</span>
  const Icon = icon
  return <Icon size={size} strokeWidth={2.4} className={className} aria-hidden />
}
