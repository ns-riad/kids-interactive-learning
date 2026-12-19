/** Themes (worlds) for the class journey map. */
import type { LucideIcon } from 'lucide-react'
import {
  Anchor,
  Bike,
  Building2,
  Bus,
  Castle,
  Coffee,
  Compass,
  Earth,
  Fish,
  Flower2,
  Landmark,
  LifeBuoy,
  Moon,
  Mountain,
  Orbit,
  Rocket,
  Sailboat,
  Satellite,
  Shell,
  Ship,
  Sparkles,
  Store,
  Sun,
  Telescope,
  Tent,
  TrainFront,
  TramFront,
  TreePalm,
  TreePine,
  Turtle,
  Waves,
} from 'lucide-react'
import type { JourneyWorld } from '../engine/types'

/** The look of each world: the badge in the title, the landmarks along the way, the rest stop, the goal and the ground. */
export const WORLDS: Record<JourneyWorld, { badge: LucideIcon; marks: LucideIcon[]; rest: LucideIcon; goal: LucideIcon; ground: string }> = {
  meadow: { badge: Compass, marks: [TreePine, Mountain, Waves, TreePalm, Flower2, Compass], rest: Tent, goal: Castle, ground: '#ffffff' },
  ocean: { badge: Anchor, marks: [Fish, Shell, Waves, Turtle, Sailboat, Anchor], rest: LifeBuoy, goal: Ship, ground: '#eaf6ff' },
  space: { badge: Rocket, marks: [Satellite, Moon, Orbit, Sparkles, Telescope, Sun], rest: Rocket, goal: Earth, ground: '#efedff' },
  city: { badge: Building2, marks: [Building2, TrainFront, Bus, Bike, Store, TramFront], rest: Coffee, goal: Landmark, ground: '#f6f3ee' },
}
