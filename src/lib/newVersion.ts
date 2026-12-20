/**
 * After a new version is published, a page still running the previous version (often from the offline
 * cache) may ask for a code file that no longer exists, because every build gives its files new names.
 * Instead of a blank page, the app checks for the new version and reloads once.
 */

const KEY = 'khelaghor.versionReload'
/** At most one automatic reload in this time, so a broken connection can never cause a reload loop. */
const GAP_MS = 30_000

/** Is this the error a browser gives when a code file of the app could not be loaded? */
export function isMissingCodeError(e: unknown) {
  const m = String((e as { message?: unknown })?.message ?? e)
  return /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS|Loading (CSS )?chunk|preload/i.test(m)
}

/** Let the service worker fetch the new version, waiting a few seconds at most for it to take over. */
async function fetchNewVersion() {
  try {
    const reg = await navigator.serviceWorker?.getRegistration()
    if (!reg) return
    await reg.update()
    const sw = reg.installing ?? reg.waiting
    if (!sw) return
    await new Promise<void>((done) => {
      const timer = window.setTimeout(done, 6000)
      sw.addEventListener('statechange', () => {
        if (sw.state === 'activated' || sw.state === 'redundant') {
          window.clearTimeout(timer)
          done()
        }
      })
    })
  } catch {
    // Offline or no service worker: a plain reload is still the best try.
  }
}

/** Claims the one automatic reload; false when a reload was already tried just now. */
function claimReload() {
  const last = Number(sessionStorage.getItem(KEY) ?? 0)
  if (Date.now() - last < GAP_MS) return false
  sessionStorage.setItem(KEY, String(Date.now()))
  return true
}

let reloading = false

async function reload() {
  reloading = true
  await fetchNewVersion()
  window.location.reload()
}

/** Reload once to pick up the new version. Returns false when a reload was already tried just now. */
export function reloadForNewVersion() {
  if (reloading) return true
  if (!claimReload()) return false
  void reload()
  return true
}

/**
 * Wraps a code import (for `lazy` or an on-demand library). If the file is missing because a new version
 * was published, the page reloads once into the new version; otherwise the error is passed on.
 */
export function importOrReload<T>(load: () => Promise<T>): Promise<T> {
  return load().catch((e: unknown) => {
    if (isMissingCodeError(e) && reloadForNewVersion()) return new Promise<T>(() => {})
    throw e
  })
}

let newVersionActive = false
const listeners = new Set<() => void>()

/** Has a newer version taken over since this page loaded? (For the update notice, with `subscribeNewVersion`.) */
export const isNewVersionReady = () => newVersionActive
export function subscribeNewVersion(cb: () => void) {
  listeners.add(cb)
  return () => void listeners.delete(cb)
}

/** The child or grown-up pressed Update now: open the new version. */
export function updateNow() {
  if (!reloading) void reload()
}

/** How often an open, visible page asks whether a new version was published. */
const CHECK_MS = 10 * 60_000

/**
 * The service worker takes over as soon as a new version is published (autoUpdate), but a page already open keeps
 * running the old code. When that happens the page shows the update notice (UpdateBanner), and on pages where
 * nothing can be lost (`safeNow`) it reloads into the new version at once, or as soon as the child moves to one.
 * Open pages look for a new version every 10 minutes, when they come back to the screen and when back online.
 */
export function watchNewVersion(safeNow: () => boolean) {
  const sw = typeof navigator !== 'undefined' ? navigator.serviceWorker : undefined
  if (!sw) return
  // The very first install also takes control; only a change from an earlier version counts.
  const hadController = !!sw.controller
  sw.addEventListener('controllerchange', () => {
    if (!hadController || newVersionActive) return
    newVersionActive = true
    listeners.forEach((cb) => cb())
    if (safeNow()) reloadForNewVersion()
  })
  // Moving to a page where nothing can be lost (such as home) opens the new version by itself.
  window.addEventListener('hashchange', () => {
    if (newVersionActive && safeNow()) reloadForNewVersion()
  })
  const check = () => void sw.getRegistration().then((r) => r?.update().catch(() => {}))
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') check()
  })
  window.addEventListener('online', check)
  window.setInterval(() => {
    if (document.visibilityState === 'visible' && navigator.onLine) check()
  }, CHECK_MS)
}

/** On a page where a reload loses nothing: move to a new version that took over after this page loaded. */
export function reloadIfNewVersion() {
  if (newVersionActive) reloadForNewVersion()
}
