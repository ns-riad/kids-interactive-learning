import { now } from '../clock'
import { takeDevicePhotos } from './photo'
import { bumpStreak, review, starsFor, XP_AFTER_RETRY, XP_FIRST_TRY } from '../srs'
import { defaultSettings, emptyKid, emptyProgress, LIVE_LIMIT, type KidProgress, type ProgressData, type ProgressStore } from './ProgressStore'

const KEY = 'khelaghor.progress.v2'
const V1_KEY = 'khelaghor.progress.v1'
const LOG_LIMIT = 300

const newId = () => `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/** Version 1 kept one child's stars and settings. It becomes the first profile. */
type V1 = { stars?: Record<string, number>; completed?: Record<string, true>; settings?: Partial<ProgressData['settings']> }

export function migrateV1(v1: V1, at: number): ProgressData {
  const data = emptyProgress()
  data.settings = { ...defaultSettings(), ...v1.settings }
  const id = newId()
  data.profiles = [{ id, name: '', avatar: 'cat', color: '#ff8a3d', classNo: 1, createdAt: at }]
  data.activeId = id
  data.kids[id] = { ...emptyKid(), stars: v1.stars ?? {}, completed: v1.completed ?? {} }
  return data
}

function load(): ProgressData {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as ProgressData
      const kids: Record<string, KidProgress> = {}
      for (const p of parsed.profiles ?? []) kids[p.id] = { ...emptyKid(), ...parsed.kids?.[p.id] }
      const settings = { ...defaultSettings(), ...parsed.settings }
      // The 7 to 10 group was merged into 4 to 6.
      if ((settings.ageBand as string) === '7-10') settings.ageBand = '4-6'
      // Photos first kept on the device only now belong to the profile.
      const photos = takeDevicePhotos()
      const profiles = (parsed.profiles ?? []).map((p) => (photos[p.id] && !p.photo ? { ...p, photo: photos[p.id] } : p))
      return { ...emptyProgress(), ...parsed, profiles, kids, settings }
    }
    const old = localStorage.getItem(V1_KEY)
    if (old) return migrateV1(JSON.parse(old) as V1, now())
  } catch {
    /* unreadable: start fresh */
  }
  return emptyProgress()
}

export function createLocalStore(): ProgressStore {
  let data = load()
  const listeners = new Set<() => void>()

  const commit = (next: ProgressData) => {
    data = next
    try {
      localStorage.setItem(KEY, JSON.stringify(data))
    } catch {
      /* storage full or blocked (private mode): keep working in memory */
    }
    listeners.forEach((l) => l())
  }

  /** Change the active child's progress. Does nothing when no child is chosen. */
  const kid = (fn: (k: KidProgress) => KidProgress) => {
    const id = data.activeId
    if (!id || !data.kids[id]) return
    commit({ ...data, kids: { ...data.kids, [id]: fn(data.kids[id]) } })
  }

  // Keep several open tabs in step.
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      data = load()
      listeners.forEach((l) => l())
    }
  })

  return {
    get: () => data,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },

    addProfile(p) {
      const id = newId()
      commit({
        ...data,
        profiles: [...data.profiles, { ...p, id, createdAt: now() }],
        kids: { ...data.kids, [id]: emptyKid() },
        activeId: id,
      })
      return id
    },
    updateProfile(id, patch) {
      commit({ ...data, profiles: data.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
    },
    removeProfile(id) {
      const kids = { ...data.kids }
      delete kids[id]
      commit({
        ...data,
        profiles: data.profiles.filter((p) => p.id !== id),
        kids,
        activeId: data.activeId === id ? null : data.activeId,
      })
    },
    setActive(id) {
      commit({ ...data, activeId: id })
    },

    addStar(activityId, count = 1) {
      kid((k) => ({ ...k, stars: { ...k.stars, [activityId]: (k.stars[activityId] ?? 0) + count } }))
    },
    markCompleted(itemId) {
      kid((k) => (k.completed[itemId] ? k : { ...k, completed: { ...k.completed, [itemId]: true } }))
    },
    answer(itemId, correct, firstTry) {
      const t = now()
      kid((k) => ({
        ...k,
        cards: firstTry ? { ...k.cards, [itemId]: review(k.cards[itemId], correct, t) } : k.cards,
        xp: k.xp + (correct ? (firstTry ? XP_FIRST_TRY : XP_AFTER_RETRY) : 0),
        streak: correct ? bumpStreak(k.streak, t) : k.streak,
      }))
    },
    finishQuiz(lessonId, result) {
      const t = now()
      kid((k) => {
        const log = [...k.log, { at: t, lessonId, ...result }].slice(-LOG_LIMIT)
        if (!lessonId || result.asked === 0) return { ...k, log }
        const accuracy = result.firstTry / result.asked
        const prev = k.lessons[lessonId]
        return {
          ...k,
          log,
          lessons: {
            ...k.lessons,
            [lessonId]: {
              stars: Math.max(prev?.stars ?? 0, starsFor(accuracy)),
              best: Math.max(prev?.best ?? 0, accuracy),
              last: accuracy,
              attempts: (prev?.attempts ?? 0) + 1,
              doneAt: prev?.doneAt ?? t,
            },
          },
        }
      })
    },
    finishReading(lessonId) {
      const t = now()
      kid((k) =>
        k.lessons[lessonId]
          ? k
          : {
              ...k,
              streak: bumpStreak(k.streak, t),
              lessons: { ...k.lessons, [lessonId]: { stars: 1, best: 0, last: 0, attempts: 0, doneAt: t } },
            },
      )
    },
    science(id, patch) {
      kid((k) => {
        const prev = k.science?.[id] ?? {}
        const next = { ...prev, ...patch }
        if (patch.best !== undefined) next.best = Math.max(prev.best ?? 0, patch.best)
        return { ...k, science: { ...k.science, [id]: next } }
      })
    },
    playRound(activityId, firstTry) {
      const t = now()
      const xp = firstTry ? XP_FIRST_TRY : XP_AFTER_RETRY
      kid((k) => {
        const prev = k.play?.[activityId] ?? { rounds: 0, firstTry: 0, xp: 0, lastAt: 0 }
        return {
          ...k,
          xp: k.xp + xp,
          streak: bumpStreak(k.streak, t),
          play: { ...k.play, [activityId]: { rounds: prev.rounds + 1, firstTry: prev.firstTry + (firstTry ? 1 : 0), xp: prev.xp + xp, lastAt: t } },
        }
      })
    },
    addLiveResult(kidId, r) {
      const k = data.kids[kidId]
      if (!k || k.live?.some((x) => x.id === r.id)) return false
      const live = [...(k.live ?? []), r].sort((a, b) => a.at - b.at).slice(-LIVE_LIMIT)
      commit({ ...data, kids: { ...data.kids, [kidId]: { ...k, live } } })
      return true
    },
    setRating(kidId, r) {
      const k = data.kids[kidId]
      if (!k) return
      commit({ ...data, kids: { ...data.kids, [kidId]: { ...k, rating: r } } })
    },
    openedLesson(lessonId) {
      kid((k) => (k.lastLessonId === lessonId ? k : { ...k, lastLessonId: lessonId }))
    },

    applyCloud(upsert, remove) {
      if (upsert.length === 0 && remove.length === 0) return
      const gone = new Set(remove)
      const kids = { ...data.kids }
      for (const id of gone) delete kids[id]
      const profiles = data.profiles.filter((p) => !gone.has(p.id))
      for (const { profile, progress } of upsert) {
        const i = profiles.findIndex((p) => p.id === profile.id)
        if (i >= 0) profiles[i] = profile
        else profiles.push(profile)
        kids[profile.id] = { ...emptyKid(), ...progress }
      }
      commit({ ...data, profiles, kids, activeId: data.activeId && gone.has(data.activeId) ? null : data.activeId })
    },

    updateSettings(patch) {
      commit({ ...data, settings: { ...data.settings, ...patch } })
    },
    resetActive() {
      kid(() => ({ ...emptyKid(), resetAt: now() }))
    },
  }
}
