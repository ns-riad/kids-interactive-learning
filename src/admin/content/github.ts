/**
 * A small GitHub REST client for the admin Content section. The site has no server (the free Firebase plan has no
 * functions), so the browser talks to GitHub directly with a fine-grained access token that the administrator
 * pastes once. The token stays in this browser's local storage only: it is never written to Firestore or sent
 * anywhere but api.github.com. Design: docs/plans/content-pipeline.md.
 */
import type { Book, LessonContent } from '../../content/curriculum/types'

const TOKEN_KEY = 'khelaghor-admin-github-token'
const REPO_KEY = 'khelaghor-admin-github-repo'
export const DEFAULT_REPO = 'ns-riad/kids-interactive-learning'
export const WORKFLOW = 'book-pipeline.yml'
export const STORY_WORKFLOW = 'story-upload.yml'
export const DEPLOY_WORKFLOW = 'deploy.yml'
export const GENERATED_DIR = 'src/content/generated'

export const getToken = () => localStorage.getItem(TOKEN_KEY) ?? ''
export const setToken = (t: string) => (t ? localStorage.setItem(TOKEN_KEY, t.trim()) : localStorage.removeItem(TOKEN_KEY))
export const getRepo = () => localStorage.getItem(REPO_KEY) || DEFAULT_REPO
export const setRepo = (r: string) => (r && r !== DEFAULT_REPO ? localStorage.setItem(REPO_KEY, r.trim()) : localStorage.removeItem(REPO_KEY))

export class GitHubError extends Error {
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

/** One REST call. Paths start with "/" and are relative to the repository unless they start with "/repos" or "/user". */
export async function gh<T = unknown>(path: string, init: RequestInit & { raw?: boolean } = {}): Promise<T> {
  const token = getToken()
  if (!token) throw new GitHubError('No GitHub token', 401)
  const url = /^\/(repos|user)/.test(path) ? `https://api.github.com${path}` : `https://api.github.com/repos/${getRepo()}${path}`
  let res: Response
  try {
    res = await fetch(url, {
      ...init,
      headers: {
        Accept: init.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
    })
  } catch (e) {
    const detail = e instanceof Error ? e.message : String(e)
    const method = init.method ?? 'GET'
    throw new GitHubError(`Network error on ${method} ${path} (${detail}). Check your connection, GitHub token, or upload size.`, 0)
  }
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`
    try {
      const j = await res.json()
      if (j?.message) msg = `${j.message} (${res.status})`
    } catch {
      /* not JSON */
    }
    throw new GitHubError(msg, res.status)
  }
  if (res.status === 204 || res.status === 205) return undefined as T
  return (init.raw ? res.text() : res.json()) as Promise<T>
}

const enc = encodeURIComponent
const refPath = (branch: string) => branch.split('/').map(enc).join('/')

// ---------- repository and files ----------

export type RepoInfo = { full_name: string; default_branch: string; private: boolean; permissions?: { push?: boolean; admin?: boolean } }
export const repoInfo = () => gh<RepoInfo>('')

/** A text file at a branch or commit, or null when it is not there. */
export async function readText(path: string, ref: string): Promise<string | null> {
  try {
    return await gh<string>(`/contents/${path.split('/').map(enc).join('/')}?ref=${enc(ref)}`, { raw: true })
  } catch (e) {
    if (e instanceof GitHubError && e.status === 404) return null
    throw e
  }
}

export async function readJson<T>(path: string, ref: string): Promise<T | null> {
  const t = await readText(path, ref)
  return t == null ? null : (JSON.parse(t) as T)
}

/** A public URL for a file at a branch (the repository is public, so images load without the token). */
export const rawUrl = (path: string, ref: string) => `https://raw.githubusercontent.com/${getRepo()}/${refPath(ref)}/${path}`

type Ref = { ref: string; object: { sha: string } }
type Commit = { sha: string; tree: { sha: string }; message: string; author: { date: string; name: string } }
type TreeEntry = { path: string; mode: string; type: 'blob' | 'tree'; sha: string | null; content?: string }

export const branchSha = async (branch: string) => (await gh<Ref>(`/git/ref/heads/${refPath(branch)}`)).object.sha

/** Branches whose names start with a prefix, e.g. "content/". */
export async function branchesWith(prefix: string): Promise<{ name: string; sha: string }[]> {
  const refs = await gh<Ref[]>(`/git/matching-refs/heads/${refPath(prefix)}`)
  return refs.map((r) => ({ name: r.ref.replace(/^refs\/heads\//, ''), sha: r.object.sha }))
}

export const deleteBranch = (branch: string) => gh(`/git/refs/heads/${refPath(branch)}`, { method: 'DELETE' })

/**
 * One commit on a branch that changes several paths at once: text content, a blob or tree sha (to restore an
 * older version), or null to delete. With `create`, the branch is made as a new history holding only these files.
 */
export async function commitFiles(
  branch: string,
  changes: { path: string; content?: string; sha?: string | null; type?: 'blob' | 'tree' }[],
  message: string,
  { create = false } = {},
): Promise<string> {
  const parent = create ? null : await branchSha(branch)
  const base = parent ? (await gh<Commit>(`/git/commits/${parent}`)).tree.sha : undefined
  const tree = changes.map((c) =>
    c.content !== undefined
      ? { path: c.path, mode: '100644', type: 'blob', content: c.content }
      : { path: c.path, mode: c.type === 'tree' ? '040000' : '100644', type: c.type ?? 'blob', sha: c.sha ?? null },
  )
  const newTree = await gh<{ sha: string }>('/git/trees', { method: 'POST', body: JSON.stringify({ ...(base ? { base_tree: base } : {}), tree }) })
  const commit = await gh<{ sha: string }>('/git/commits', { method: 'POST', body: JSON.stringify({ message, tree: newTree.sha, parents: parent ? [parent] : [] }) })
  if (create) await gh('/git/refs', { method: 'POST', body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: commit.sha }) })
  else await gh(`/git/refs/heads/${refPath(branch)}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha }) })
  return commit.sha
}

/** Uploads a file's bytes as a blob (base64), for files too large to send as text. */
export async function uploadBlob(file: Blob, onProgress?: (stage: 'reading' | 'sending') => void): Promise<string> {
  onProgress?.('reading')
  const b64 = await new Promise<string>((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result).replace(/^data:[^,]*,/, ''))
    r.onerror = () => reject(r.error)
    r.readAsDataURL(file)
  })
  onProgress?.('sending')
  const body = JSON.stringify({ content: b64, encoding: 'base64' })
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return (await gh<{ sha: string }>('/git/blobs', { method: 'POST', body })).sha
    } catch (e) {
      const retryable = e instanceof GitHubError && (e.status === 0 || e.status === 502 || e.status === 503 || e.status === 504)
      if (!retryable || attempt === 2) throw e
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)))
    }
  }
  throw new GitHubError('Blob upload failed', 0)
}

/** The sha of a file or folder at a commit (walking the tree one folder at a time), or null when absent. */
export async function shaAt(commit: string, path: string): Promise<{ sha: string; type: 'blob' | 'tree' } | null> {
  let tree = (await gh<Commit>(`/git/commits/${commit}`)).tree.sha
  const parts = path.split('/')
  for (let i = 0; i < parts.length; i++) {
    const t = await gh<{ tree: TreeEntry[] }>(`/git/trees/${tree}`)
    const hit = t.tree.find((e) => e.path === parts[i])
    if (!hit?.sha) return null
    if (i === parts.length - 1) return { sha: hit.sha, type: hit.type }
    if (hit.type !== 'tree') return null
    tree = hit.sha
  }
  return null
}

// ---------- book files ----------

export const bookPaths = (id: string) => ({
  dir: `${GENERATED_DIR}/${id}`,
  book: `${GENERATED_DIR}/${id}/book.json`,
  lessons: `${GENERATED_DIR}/${id}/lessons.json`,
  report: `${GENERATED_DIR}/${id}/report.json`,
  pages: `public/books/${id}`,
  cover: `public/covers/${id}.webp`,
})

export type BuildReport = {
  builtAt: string
  source: { file: string; sha256: string; pages: number }
  detection: { method: string; confidence: number; offset: number; lastPage: number; contentsPages: number[]; glossaryPages: number[] }
  counts: { chapters: number; questions: number; steps: number; thinChapters: number[] }
  ai: { model: string; improved: number; cached: number } | null
  replacedHandWritten: boolean
  changes: { firstEdition?: boolean; added?: number[]; removed?: number[]; moved?: number[]; retitled?: number[] }
  errors: string[]
  warnings: string[]
}

export type DraftFiles = { book: Book; lessons: Record<number, LessonContent>; report: BuildReport | null }

export async function readBookFiles(id: string, ref: string): Promise<DraftFiles | null> {
  const p = bookPaths(id)
  const [book, lessons, report] = await Promise.all([readJson<Book>(p.book, ref), readJson<Record<number, LessonContent>>(p.lessons, ref), readJson<BuildReport>(p.report, ref)])
  return book && lessons ? { book, lessons, report } : null
}

/** Saves edited book.json and lessons.json to a draft branch in one commit. */
export const saveBookFiles = (id: string, branch: string, book: Book, lessons: Record<number, LessonContent>, message: string) =>
  commitFiles(
    branch,
    [
      { path: bookPaths(id).book, content: JSON.stringify(book, null, 2) + '\n' },
      { path: bookPaths(id).lessons, content: JSON.stringify(lessons, null, 2) + '\n' },
    ],
    message,
  )

// ---------- workflows ----------

export type Run = {
  id: number
  display_title: string
  status: 'queued' | 'in_progress' | 'completed' | 'waiting' | 'requested' | 'pending'
  conclusion: 'success' | 'failure' | 'cancelled' | 'skipped' | 'timed_out' | null
  html_url: string
  created_at: string
  updated_at: string
  head_sha?: string
}
export type JobStep = { name: string; status: string; conclusion: string | null; number: number; started_at?: string | null; completed_at?: string | null }

export async function workflowExists(file = WORKFLOW): Promise<boolean> {
  try {
    await gh(`/actions/workflows/${file}`)
    return true
  } catch (e) {
    if (e instanceof GitHubError && e.status === 404) return false
    throw e
  }
}

export const dispatch = (inputs: Record<string, string | boolean>, file = WORKFLOW) => gh(`/actions/workflows/${file}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: 'main', inputs }) })

export async function runs(file = WORKFLOW, perPage = 30): Promise<Run[]> {
  return (await gh<{ workflow_runs: Run[] }>(`/actions/workflows/${file}/runs?per_page=${perPage}`)).workflow_runs
}

export async function runSteps(runId: number): Promise<JobStep[]> {
  const j = await gh<{ jobs: { steps?: JobStep[] }[] }>(`/actions/runs/${runId}/jobs`)
  return j.jobs[0]?.steps ?? []
}

/** Why a book build failed: the "Build failed" error notes the workflow writes (empty when there are none). */
export async function runFailure(runId: number): Promise<string> {
  const j = await gh<{ jobs: { id: number }[] }>(`/actions/runs/${runId}/jobs`)
  const id = j.jobs[0]?.id
  if (!id) return ''
  const notes = await gh<{ annotation_level: string; title?: string | null; message: string }[]>(`/check-runs/${id}/annotations`)
  return notes
    .filter((n) => n.annotation_level === 'failure' && n.title === 'Build failed')
    .map((n) => n.message)
    .join('\n')
}

/** The book id and request id that the book workflow puts in its run name: "Book c5-bangla (r123)". */
export function parseRunTitle(title: string): { bookId: string; request: string } | null {
  const m = /^Book (c\d-[a-z]+) \(([^)]*)\)$/.exec(title)
  return m ? { bookId: m[1], request: m[2] } : null
}

/** The book id and request id that the story workflow puts in its run name: "Story c0-aesop-part-1 (r123)". */
export function parseStoryRunTitle(title: string): { bookId: string; request: string } | null {
  const m = /^Story ([a-z0-9-]+) \(([^)]*)\)$/.exec(title)
  return m ? { bookId: m[1], request: m[2] } : null
}

// ---------- publish, discard, history ----------

export const compare = (base: string, head: string) => gh<{ ahead_by: number; behind_by: number; files?: { filename: string; status: string }[] }>(`/compare/${enc(base)}...${enc(head)}`)

/** Merges a draft branch into main (the deploy workflow then publishes the site) and removes the branch. */
export async function publishDraft(branch: string, message: string) {
  await gh('/merges', { method: 'POST', body: JSON.stringify({ base: 'main', head: branch, commit_message: message }) })
  await deleteBranch(branch).catch(() => undefined)
}

export type CommitInfo = { sha: string; html_url: string; commit: { message: string; author: { date: string; name: string } } }

/** Commits on main that changed a book's generated files, newest first. */
export const historyOf = (id: string) => gh<CommitInfo[]>(`/commits?sha=main&path=${enc(bookPaths(id).dir)}&per_page=30`)

/**
 * Puts a book back as it was at an older commit (its lessons, pages and cover) with one new commit on main.
 * Paths that did not exist then are removed, so restoring to before the first edition takes the book off the site.
 */
export async function restoreBook(id: string, commit: string, message: string) {
  const p = bookPaths(id)
  const [dir, pages, cover] = await Promise.all([shaAt(commit, p.dir), shaAt(commit, p.pages), shaAt(commit, p.cover)])
  const now = await branchSha('main')
  const [dirNow, pagesNow, coverNow] = await Promise.all([shaAt(now, p.dir), shaAt(now, p.pages), shaAt(now, p.cover)])
  const changes: Parameters<typeof commitFiles>[1] = []
  for (const [path, then, cur] of [
    [p.dir, dir, dirNow],
    [p.pages, pages, pagesNow],
    [p.cover, cover, coverNow],
  ] as const) {
    if (then) {
      if (then.sha !== cur?.sha) changes.push({ path, sha: then.sha, type: then.type })
    } else if (cur?.type === 'blob') changes.push({ path, sha: null })
    else if (cur) {
      // A folder that did not exist then: delete it file by file.
      const t = await gh<{ tree: TreeEntry[] }>(`/git/trees/${cur.sha}?recursive=1`)
      for (const e of t.tree) if (e.type === 'blob') changes.push({ path: `${path}/${e.path}`, sha: null })
    }
  }
  if (!changes.length) return null
  return commitFiles('main', changes, message)
}
