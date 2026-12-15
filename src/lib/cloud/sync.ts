/**
 * Keeps the learners on this device and in the signed-in grown-up's account the same.
 *
 * The device stays the place the app reads from (so it works offline and without an account).
 * After a change, the changed learners are saved to the account a few seconds later (one write
 * per learner, so the free Firebase plan lasts); when the app opens or comes back to the front,
 * learners are read from the account and merged in.
 */
import type { KidProgress, Profile, ProgressStore } from '../progress/ProgressStore'
import type * as FB from './firebase'
import { fingerprint, mergeKid } from './merge'

const META_KEY = 'khelaghor.cloud.v1'
const PUSH_DELAY = 5000
const PULL_GAP = 60_000

/** What this device remembers about the account and each learner's copy in it. */
export type CloudMeta = {
  /** Set when a grown-up started signing in, so the next visit loads Firebase. */
  wanted: boolean
  uid: string | null
  /** Which account each learner belongs to on this device. */
  link: Record<string, string>
  owner: Record<string, string>
  classCodes: Record<string, string[]>
  /** Fingerprint of what was last saved to or read from the account. */
  synced: Record<string, string>
}

const emptyMeta = (): CloudMeta => ({ wanted: false, uid: null, link: {}, owner: {}, classCodes: {}, synced: {} })

export function loadMeta(): CloudMeta {
  try {
    const raw = localStorage.getItem(META_KEY)
    if (raw) return { ...emptyMeta(), ...(JSON.parse(raw) as Partial<CloudMeta>) }
  } catch {
    /* start fresh */
  }
  return emptyMeta()
}

export function saveMeta(m: CloudMeta) {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(m))
  } catch {
    /* storage blocked */
  }
}

/** Call before starting a sign-in, so a redirect back from Google reconnects. */
export function markWanted() {
  const m = loadMeta()
  m.wanted = true
  saveMeta(m)
}

export type SyncState = { phase: 'idle' | 'syncing' | 'error'; lastSync: number | null; error?: string }

const fp = (profile: Profile, progress: KidProgress) => fingerprint({ profile, progress })

export function createSync(store: ProgressStore, fb: typeof FB, uid: string, onState: (s: SyncState) => void) {
  let meta = loadMeta()
  meta.uid = uid
  meta.wanted = true
  saveMeta(meta)

  let state: SyncState = { phase: 'idle', lastSync: null }
  const setState = (s: Partial<SyncState>) => {
    state = { ...state, ...s }
    onState(state)
  }

  let chain: Promise<void> = Promise.resolve()
  /** Runs sync jobs one after another, never two at once. */
  const queue = (job: () => Promise<void>) => {
    chain = chain.then(async () => {
      if (stopped) return
      setState({ phase: 'syncing' })
      try {
        await job()
        setState({ phase: 'idle', lastSync: Date.now(), error: undefined })
      } catch (e) {
        setState({ phase: 'error', error: e instanceof Error ? e.message : String(e) })
      }
    })
    return chain
  }

  const mine = (id: string) => !meta.link[id] || meta.link[id] === uid

  /** Saves every learner of this account whose data changed since the last sync. */
  async function push() {
    const data = store.get()
    for (const p of data.profiles) {
      if (!mine(p.id)) continue
      const progress = data.kids[p.id]
      if (!progress || meta.synced[p.id] === fp(p, progress)) continue
      let saved: FB.ChildDoc
      try {
        saved = await fb.pushChild(p, progress)
      } catch (e) {
        if ((e as { code?: string }).code === 'permission-denied') {
          // Belongs to an account this grown-up cannot see: keep it on this device only.
          meta.link[p.id] = 'other'
          saveMeta(meta)
          continue
        }
        throw e
      }
      remember(saved)
      // The child may have answered more while saving: keep both.
      const now = store.get()
      const cur = now.kids[p.id]
      const curProfile = now.profiles.find((x) => x.id === p.id)
      if (cur && curProfile) {
        const merged = mergeKid(cur, saved.progress)
        if (fingerprint(merged) !== fingerprint(cur)) store.applyCloud([{ profile: curProfile, progress: merged }], [])
      }
    }
  }

  function remember(c: FB.ChildDoc) {
    const id = c.profile.id
    meta.link[id] = uid
    meta.owner[id] = c.ownerUid
    meta.classCodes[id] = c.classCodes
    meta.synced[id] = fp(c.profile, c.progress)
    saveMeta(meta)
  }

  function forget(id: string) {
    delete meta.link[id]
    delete meta.owner[id]
    delete meta.classCodes[id]
    delete meta.synced[id]
  }

  let lastPull = 0
  /** Reads the account, merges it into this device, then saves what is newer here. */
  async function pull() {
    lastPull = Date.now()
    const remote = await fb.listChildren()
    const data = store.get()
    const upsert: { profile: Profile; progress: KidProgress }[] = []
    const remoteIds = new Set<string>()
    for (const r of remote) {
      const id = r.profile.id
      remoteIds.add(id)
      const local = data.profiles.find((p) => p.id === id)
      const localKid = data.kids[id]
      const changedHere = local && localKid && meta.synced[id] !== undefined && meta.synced[id] !== fp(local, localKid)
      remember(r)
      // A name or picture changed here wins; otherwise the account's copy does.
      const profile = changedHere ? local : r.profile
      const progress = localKid ? mergeKid(localKid, r.progress) : r.progress
      if (!local || !localKid || fp(profile, progress) !== fp(local, localKid)) upsert.push({ profile, progress })
    }
    // Learners this account had before but no longer has were deleted on another device.
    const remove = data.profiles.filter((p) => meta.link[p.id] === uid && !remoteIds.has(p.id)).map((p) => p.id)
    remove.forEach(forget)
    saveMeta(meta)
    known = new Set(data.profiles.filter((p) => !remove.includes(p.id)).map((p) => p.id))
    upsert.forEach((u) => known.add(u.profile.id))
    store.applyCloud(upsert, remove)
    await push()
  }

  // ---- watch the device ----
  let timer: number | undefined
  let known = new Set(store.get().profiles.map((p) => p.id))
  let stopped = false

  const unsubscribe = store.subscribe(() => {
    const ids = new Set(store.get().profiles.map((p) => p.id))
    for (const id of known) {
      if (!ids.has(id) && meta.link[id] === uid) {
        const owner = meta.owner[id] ?? uid
        forget(id)
        saveMeta(meta)
        void queue(() => fb.removeChild(id, owner))
      }
    }
    known = ids
    window.clearTimeout(timer)
    timer = window.setTimeout(() => void queue(push), PUSH_DELAY)
  })

  const onVisible = () => {
    if (document.visibilityState === 'hidden') {
      window.clearTimeout(timer)
      void queue(push)
    } else if (Date.now() - lastPull > PULL_GAP) void queue(pull)
  }
  document.addEventListener('visibilitychange', onVisible)

  void queue(pull)

  return {
    get state() {
      return state
    },
    syncNow: () => queue(pull),
    /** Saves pending changes now (before signing out). */
    flush: () => {
      window.clearTimeout(timer)
      return queue(push)
    },
    meta: () => meta,
    /** After a class change the account knows best: read it again. */
    refresh: () => queue(pull),
    stop() {
      stopped = true
      window.clearTimeout(timer)
      unsubscribe()
      document.removeEventListener('visibilitychange', onVisible)
    },
  }
}

export type SyncEngine = ReturnType<typeof createSync>

/**
 * After signing out: students of other families always leave this device; the grown-up's own
 * children stay unless they asked to remove them too.
 */
export function afterSignOut(store: ProgressStore, uid: string, removeOwn: boolean) {
  const meta = loadMeta()
  const data = store.get()
  const remove = data.profiles
    .filter((p) => meta.link[p.id] === uid && (removeOwn || meta.owner[p.id] !== uid))
    .map((p) => p.id)
  for (const id of remove) {
    delete meta.link[id]
    delete meta.owner[id]
    delete meta.classCodes[id]
    delete meta.synced[id]
  }
  meta.uid = null
  meta.wanted = false
  saveMeta(meta)
  store.applyCloud([], remove)
}
