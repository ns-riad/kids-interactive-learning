/**
 * Keeps the learners on this device and in the signed-in grown-up's account the same.
 *
 * The device stays the place the app reads from (so it works offline and without an account).
 * After a change, the changed learners are saved to the account a few seconds later (one write
 * per learner, so the free Firebase plan lasts); when the app opens or comes back to the front,
 * learners are read from the account and merged in.
 */
import { DRAWING_CHANGED, DRAWINGS_ARRIVED, drawingMeta, forgetKidDrawings, listDrawings, loadDrawing, markSynced, takeFromCloud } from '../drawings'
import { forgetKidNotes, listNotes, loadNotes, markNotesSynced, notesMeta, STORY_NOTES_ARRIVED, STORY_NOTES_CHANGED, takeNotesFromCloud, type StoryNotes } from '../stories/notes'
import { simplify } from '../stories/geometry'
import { clearCards, loadCards, storeCards, type CustomCard } from '../customCards'
import type { KidProgress, Profile, ProgressStore } from '../progress/ProgressStore'
import type * as FB from './firebase'
import { fingerprint, mergeKid } from './merge'

const META_KEY = 'khelaghor.cloud.v1'
const PUSH_DELAY = 5000
/** Drawings wait until the child has stopped colouring for a while: one write per page. */
const DRAWING_DELAY = 8000
/** Firestore documents hold at most 1 MiB; a drawing bigger than this is shrunk for the account. */
const MAX_DRAWING_BYTES = 700_000
const PULL_GAP = 60_000
/** Word cards from teachers change rarely: read them at most this often (or when a child is linked to someone new). */
const CARDS_GAP = 10 * 60_000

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
  /** Server time of the newest drawing read from the account, per learner. */
  drawingsSeen: Record<string, number>
  /** The same for story book notes. */
  notesSeen: Record<string, number>
  /** Word cards: the child through which this grown-up may read each other grown-up's cards. */
  cardLinks: Record<string, string>
}

const emptyMeta = (): CloudMeta => ({ wanted: false, uid: null, link: {}, owner: {}, classCodes: {}, synced: {}, drawingsSeen: {}, notesSeen: {}, cardLinks: {} })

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
  if (meta.uid !== uid) meta.cardLinks = {}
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
    delete meta.drawingsSeen[id]
    delete meta.notesSeen[id]
  }

  /** Brings story book notes from the account, then saves the ones changed on this device (as syncDrawings). */
  async function syncNotes() {
    const kids = store
      .get()
      .profiles.map((p) => p.id)
      .filter((id) => meta.link[id] === uid)
    let arrived = false
    for (const kid of kids) {
      const local = notesMeta()
      const remote = await fb.storyNotesSince(kid, meta.notesSeen[kid] ?? 0)
      let seen = meta.notesSeen[kid] ?? 0
      for (const r of remote) {
        const key = `${kid}:${r.bookId}`
        if ((local[key]?.at ?? 0) < r.at) {
          let notes: StoryNotes | null = null
          try {
            notes = r.data ? (JSON.parse(r.data) as StoryNotes) : null
          } catch {
            continue
          }
          await takeNotesFromCloud(key, notes, r.at)
          arrived = true
        }
        seen = Math.max(seen, r.saved)
      }
      meta.notesSeen[kid] = seen
      saveMeta(meta)

      const after = notesMeta()
      const keys = new Set(Object.keys(after).filter((k) => k.startsWith(kid + ':')))
      for (const n of await listNotes(kid)) if (!after[n.key]) keys.add(n.key)
      for (const key of keys) {
        const e = after[key] ?? { at: 1 }
        if (e.synced === e.at) continue
        const bookId = key.slice(kid.length + 1)
        const notes = e.gone ? null : await loadNotes(key)
        await fb.putStoryNotes(kid, bookId, e.at, notes ? notesForCloud(notes) : null)
        if (!after[key]) await takeNotesFromCloud(key, notes, e.at)
        else markNotesSynced(key, e.at)
      }
    }
    if (arrived) window.dispatchEvent(new Event(STORY_NOTES_ARRIVED))
  }

  /** Brings drawings from the account, then saves the ones changed on this device. */
  async function syncDrawings() {
    const kids = store
      .get()
      .profiles.map((p) => p.id)
      .filter((id) => meta.link[id] === uid)
    let arrived = false
    for (const kid of kids) {
      const local = drawingMeta()
      const remote = await fb.drawingsSince(kid, meta.drawingsSeen[kid] ?? 0)
      let seen = meta.drawingsSeen[kid] ?? 0
      for (const r of remote) {
        const key = `${kid}:${r.bookId}:${r.page}`
        if ((local[key]?.at ?? 0) < r.at) {
          await takeFromCloud(key, r.png ? new Blob([r.png as BlobPart], { type: 'image/png' }) : null, r.at)
          arrived = true
        }
        seen = Math.max(seen, r.saved)
      }
      meta.drawingsSeen[kid] = seen
      saveMeta(meta)

      // Drawings made before syncing existed have no record yet: send them too.
      const after = drawingMeta()
      const keys = new Set(Object.keys(after).filter((k) => k.startsWith(kid + ':')))
      for (const d of await listDrawings(kid)) if (!after[d.key]) keys.add(d.key)
      for (const key of keys) {
        const e = after[key] ?? { at: 1 }
        if (e.synced === e.at) continue
        const [, bookId, page] = key.split(':')
        const png = e.gone ? undefined : await loadDrawing(key)
        await fb.putDrawing(kid, bookId, Number(page), e.at, png ? await forCloud(png) : null)
        if (!after[key]) await takeFromCloud(key, png ?? null, e.at)
        else markSynced(key, e.at)
      }
    }
    if (arrived) window.dispatchEvent(new Event(DRAWINGS_ARRIVED))
  }

  /**
   * Reads the word cards of every grown-up linked to a child on this device (their own and
   * the teachers'), one query per grown-up, and keeps them on the device for offline use.
   */
  async function syncCards(remote: FB.ChildDoc[]) {
    const owners: Record<string, string[]> = {}
    for (const r of remote) owners[r.profile.id] = r.memberUids
    const prev = loadCards()
    if (fingerprint(prev.owners) === fingerprint(owners) && Date.now() - prev.at < CARDS_GAP) return
    const fetched: Record<string, CustomCard[]> = {}
    for (const o of new Set(Object.values(owners).flat())) {
      try {
        if (o !== uid) {
          const child = remote.find((r) => r.memberUids.includes(o) && r.memberUids.includes(uid))
          if (!child) continue
          if (meta.cardLinks[o] !== child.profile.id) {
            await fb.linkCards(o, child.profile.id)
            meta.cardLinks[o] = child.profile.id
            saveMeta(meta)
          }
        }
        fetched[o] = await fb.cardsOf(o)
      } catch (e) {
        if ((e as { code?: string }).code !== 'permission-denied') throw e
        // The link went stale (a class was left): make it again next time.
        delete meta.cardLinks[o]
        saveMeta(meta)
        fetched[o] = []
      }
    }
    storeCards(owners, fetched)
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
    await syncDrawings()
    await syncNotes()
    await syncCards(remote)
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
      if (drawingTimer !== undefined) {
        window.clearTimeout(drawingTimer)
        drawingTimer = undefined
        void queue(syncDrawings)
      }
      if (notesTimer !== undefined) {
        window.clearTimeout(notesTimer)
        notesTimer = undefined
        void queue(syncNotes)
      }
    } else if (Date.now() - lastPull > PULL_GAP) void queue(pull)
  }
  document.addEventListener('visibilitychange', onVisible)

  let drawingTimer: number | undefined
  const onDrawing = () => {
    window.clearTimeout(drawingTimer)
    drawingTimer = window.setTimeout(() => {
      drawingTimer = undefined
      void queue(syncDrawings)
    }, DRAWING_DELAY)
  }
  window.addEventListener(DRAWING_CHANGED, onDrawing)

  let notesTimer: number | undefined
  const onNotes = () => {
    window.clearTimeout(notesTimer)
    notesTimer = window.setTimeout(() => {
      notesTimer = undefined
      void queue(syncNotes)
    }, DRAWING_DELAY)
  }
  window.addEventListener(STORY_NOTES_CHANGED, onNotes)

  void queue(pull)

  return {
    get state() {
      return state
    },
    syncNow: () => queue(pull),
    /** Saves pending changes now (before signing out). */
    flush: () => {
      window.clearTimeout(timer)
      window.clearTimeout(drawingTimer)
      window.clearTimeout(notesTimer)
      return queue(async () => {
        await push()
        await syncDrawings()
        await syncNotes()
      })
    },
    meta: () => meta,
    /** After a class change the account knows best: read it again. */
    refresh: () => queue(pull),
    stop() {
      stopped = true
      window.clearTimeout(timer)
      window.clearTimeout(drawingTimer)
      unsubscribe()
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener(DRAWING_CHANGED, onDrawing)
      window.clearTimeout(notesTimer)
      window.removeEventListener(STORY_NOTES_CHANGED, onNotes)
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
  const remove = data.profiles.filter((p) => meta.link[p.id] === uid && (removeOwn || meta.owner[p.id] !== uid)).map((p) => p.id)
  for (const id of remove) {
    delete meta.link[id]
    delete meta.owner[id]
    delete meta.classCodes[id]
    delete meta.synced[id]
    delete meta.drawingsSeen[id]
    delete meta.notesSeen[id]
    void forgetKidDrawings(id)
    void forgetKidNotes(id)
  }
  meta.uid = null
  meta.wanted = false
  meta.cardLinks = {}
  saveMeta(meta)
  clearCards()
  store.applyCloud([], remove)
}

/** A drawing small enough for one Firestore document: shrunk step by step if it is too big. */
async function forCloud(png: Blob): Promise<Uint8Array> {
  let blob = png
  if (blob.size > MAX_DRAWING_BYTES) {
    const bmp = await createImageBitmap(png)
    for (let scale = 0.75; blob.size > MAX_DRAWING_BYTES && scale > 0.2; scale *= 0.75) {
      const c = document.createElement('canvas')
      c.width = Math.round(bmp.width * scale)
      c.height = Math.round(bmp.height * scale)
      c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
      blob = (await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'))) ?? blob
    }
  }
  return new Uint8Array(await blob.arrayBuffer())
}

/** Firestore documents hold at most 1 MiB: past this, pen lines are thinned until the notes fit. */
const MAX_NOTES_CHARS = 700_000

/** A learner's notes as JSON small enough for one Firestore document. */
export function notesForCloud(n: StoryNotes): string {
  let json = JSON.stringify(n)
  for (let eps = 0.003; json.length > MAX_NOTES_CHARS && eps < 0.05; eps *= 2) {
    const pages: StoryNotes['pages'] = {}
    for (const [p, marks] of Object.entries(n.pages)) pages[Number(p)] = marks.map((m) => (m.t === 'ink' ? { ...m, pts: simplify(m.pts, eps, 0.7) } : m))
    json = JSON.stringify({ ...n, pages })
  }
  return json
}
