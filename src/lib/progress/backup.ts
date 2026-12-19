/**
 * A child's progress as a file: a backup that needs no account. Importing merges the file
 * with what is on the device (the same merge the account sync uses), so nothing learned is lost.
 * Drawings are not part of the file.
 */
import { mergeKid } from '../cloud/merge'
import { avatarIds, emptyKid, type KidProgress, type Profile } from './ProgressStore'
import { isPhoto } from './photo'

export type Backup = { app: 'khelaghor'; kind: 'child-progress'; version: 1; exportedAt: number; profile: Profile; progress: KidProgress }

export function makeBackup(profile: Profile, progress: KidProgress, at: number): Backup {
  return { app: 'khelaghor', kind: 'child-progress', version: 1, exportedAt: at, profile, progress }
}

export function backupFileName(b: Backup) {
  const day = new Date(b.exportedAt).toISOString().slice(0, 10)
  const name = b.profile.name.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'learner'
  return `khelaghor-${name}-${day}.json`
}

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)

/** Reads a backup file's text; throws when it is not one. Only known fields are kept. */
export function parseBackup(text: string): Backup {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new Error('not-json')
  }
  if (!isObj(raw) || raw.app !== 'khelaghor' || raw.kind !== 'child-progress') throw new Error('not-backup')
  if (raw.version !== 1) throw new Error('newer-version')
  const p = raw.profile
  const g = raw.progress
  if (!isObj(p) || !isObj(g) || typeof p.id !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(p.id)) throw new Error('not-backup')
  const profile: Profile = {
    id: p.id,
    // A nickname only, as everywhere in the app.
    name: typeof p.name === 'string' ? p.name.slice(0, 40) : '',
    avatar: avatarIds.includes(p.avatar as Profile['avatar']) ? (p.avatar as Profile['avatar']) : 'cat',
    color: typeof p.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(p.color) ? p.color : '#ff8a3d',
    classNo: typeof p.classNo === 'number' && Number.isInteger(p.classNo) && p.classNo >= 0 && p.classNo <= 5 ? (p.classNo as Profile['classNo']) : 1,
    createdAt: typeof p.createdAt === 'number' ? p.createdAt : 0,
    ...(typeof p.age === 'number' && Number.isInteger(p.age) && p.age >= 1 && p.age <= 18 ? { age: p.age } : {}),
    ...(typeof p.country === 'string' && /^[A-Z]{2}$|^OTHER$/.test(p.country) ? { country: p.country } : {}),
    ...(typeof p.district === 'string' && p.district.length <= 40 ? { district: p.district } : {}),
    ...(p.hideFromBoards === true ? { hideFromBoards: true } : {}),
    ...(p.saveLive === true ? { saveLive: true } : {}),
    ...(isPhoto(p.photo) ? { photo: p.photo } : {}),
  }
  const base = emptyKid()
  const progress: KidProgress = {
    stars: isObj(g.stars) ? (g.stars as KidProgress['stars']) : base.stars,
    completed: isObj(g.completed) ? (g.completed as KidProgress['completed']) : base.completed,
    xp: typeof g.xp === 'number' ? g.xp : 0,
    streak: isObj(g.streak) ? (g.streak as KidProgress['streak']) : base.streak,
    lessons: isObj(g.lessons) ? (g.lessons as KidProgress['lessons']) : base.lessons,
    cards: isObj(g.cards) ? (g.cards as KidProgress['cards']) : base.cards,
    log: Array.isArray(g.log) ? (g.log as KidProgress['log']) : base.log,
    ...(isObj(g.play) ? { play: g.play as KidProgress['play'] } : {}),
    ...(Array.isArray(g.live) ? { live: (g.live as KidProgress['live'])!.filter((x) => isObj(x) && typeof x.id === 'string' && typeof x.at === 'number') } : {}),
    ...(typeof g.lastLessonId === 'string' ? { lastLessonId: g.lastLessonId } : {}),
    ...(typeof g.resetAt === 'number' ? { resetAt: g.resetAt } : {}),
  }
  return { app: 'khelaghor', kind: 'child-progress', version: 1, exportedAt: typeof raw.exportedAt === 'number' ? raw.exportedAt : 0, profile, progress }
}

/**
 * What importing does: a learner already on the device keeps their name and picture and
 * gets the two progress copies merged; a new learner is added as they were.
 */
export function importBackup(b: Backup, local: { profile: Profile; progress: KidProgress } | undefined): { profile: Profile; progress: KidProgress } {
  if (!local) return { profile: b.profile, progress: b.progress }
  return { profile: local.profile, progress: mergeKid(local.progress, b.progress) }
}
