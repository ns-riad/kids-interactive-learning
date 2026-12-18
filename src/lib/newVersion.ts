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

/**
 * The service worker takes over as soon as a new version is published (autoUpdate), but a page already open keeps
 * running the old code. This notes when that happens and, on pages where nothing can be lost (`safeNow`), reloads
 * into the new version at once. A page opened before the update can also check later with `reloadIfNewVersion`.
 */
export function watchNewVersion(safeNow: () => boolean) {
  const sw = typeof navigator !== 'undefined' ? navigator.serviceWorker : undefined
  if (!sw) return
  // The very first install also takes control; only a change from an earlier version counts.
  const hadController = !!sw.controller
  sw.addEventListener('controllerchange', () => {
    if (!hadController) return
    newVersionActive = true
    if (safeNow()) reloadForNewVersion()
  })
  // Look for a new version whenever the app comes back to the screen (a phone app resumed from the background).
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void sw.getRegistration().then((r) => r?.update().catch(() => {}))
  })
}

/** On a page where a reload loses nothing: move to a new version that took over after this page loaded. */
export function reloadIfNewVersion() {
  if (newVersionActive) reloadForNewVersion()
}
