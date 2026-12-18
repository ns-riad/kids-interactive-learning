/**
 * The Content section of the admin dashboard (#/admin/content): every class's books with their status, uploading
 * a new edition's PDF (built by the GitHub workflow book-pipeline.yml into a draft branch), reviewing and editing
 * a draft, publishing it to the site, and restoring an older edition. Design: docs/plans/content-pipeline.md.
 */
import { BookPlus, BookOpen, ExternalLink, FileClock, KeyRound, LibraryBig, LoaderCircle, RefreshCw, Settings as SettingsIcon, TriangleAlert } from 'lucide-react'
import { lazy, useMemo, useState, type ReactNode } from 'react'
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { shelfFor, shelfSubjects, type ShelfItem } from '../../content/curriculum/shelf'
import type { ClassNo } from '../../content/curriculum/types'
import { useT } from '../../i18n/useT'
import { toBn } from '../labels'
import { parseRunTitle, type Run } from './github'
import { CLASSES, useAgo } from './meta'
import { RepoContext, useRepo, useRepoState, type DraftInfo } from './repo'
import { Badge, Btn, Card, ErrorNote } from './ui'

const Upload = lazy(() => import('./Upload'))
const Draft = lazy(() => import('./Draft'))
const History = lazy(() => import('./History'))
const Settings = lazy(() => import('./Settings'))

// ---------- shell ----------

export default function Content() {
  const { L } = useT()
  const state = useRepoState()
  const sub = [
    { to: '/admin/content', end: true, icon: LibraryBig, bn: 'বইগুলো', en: 'Books' },
    { to: '/admin/content/upload', icon: BookPlus, bn: 'নতুন বই আপলোড', en: 'Upload a book' },
    { to: '/admin/content/settings', icon: SettingsIcon, bn: 'সংযোগ', en: 'Connection' },
  ]
  return (
    <RepoContext.Provider value={state}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <nav className="inline-flex flex-wrap gap-1 rounded-xl border border-[var(--border)] bg-white p-1" aria-label={L('কনটেন্ট', 'Content')}>
          {sub.map((s) => (
            <NavLink
              key={s.to}
              to={s.to}
              end={s.end}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition-colors ${isActive ? 'bg-[var(--series-1)] font-semibold text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--page-plane)] hover:text-[var(--text-primary)]'}`
              }
            >
              <s.icon size={15} /> {L(s.bn, s.en)}
            </NavLink>
          ))}
        </nav>
        {state.hasToken && (
          <Btn className="ml-auto" onClick={state.reload} busy={state.loading}>
            {!state.loading && <RefreshCw size={14} />} {L('হালনাগাদ', 'Refresh')}
          </Btn>
        )}
      </div>
      <Routes>
        <Route index element={<Books />} />
        <Route
          path="upload"
          element={
            <Gate>
              <Upload />
            </Gate>
          }
        />
        <Route
          path="draft/:id"
          element={
            <Gate>
              <Draft />
            </Gate>
          }
        />
        <Route
          path="history/:id"
          element={
            <Gate>
              <History />
            </Gate>
          }
        />
        <Route path="settings" element={<Settings />} />
      </Routes>
    </RepoContext.Provider>
  )
}

/** Views that need GitHub show a short setup card until a token is saved. */
function Gate({ children }: { children: ReactNode }) {
  const { hasToken } = useRepo()
  return hasToken ? <>{children}</> : <ConnectCard />
}

function ConnectCard() {
  const { L } = useT()
  return (
    <Card>
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--seq-100)] text-[var(--seq-700)]">
          <KeyRound size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{L('প্রথমে গিটহাবের সঙ্গে যুক্ত করুন', 'Connect GitHub first')}</p>
          <p className="text-sm text-[var(--text-secondary)]">
            {L(
              'বই আপলোড, খসড়া দেখা ও প্রকাশ করতে এই ব্রাউজারে একবার একটি গিটহাব টোকেন দিতে হবে। টোকেন শুধু এই ব্রাউজারেই থাকে।',
              'Uploading, reviewing and publishing books needs a GitHub token, given once in this browser. It stays in this browser only.',
            )}
          </p>
        </div>
        <Link to="/admin/content/settings" className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--series-1)] px-3 py-1.5 text-sm font-medium text-white hover:bg-[var(--seq-500)]">
          <KeyRound size={14} /> {L('সংযোগ দিন', 'Connect')}
        </Link>
      </div>
    </Card>
  )
}

// ---------- books ----------

type Status = { tone: 'live' | 'draft' | 'busy' | 'bad' | 'muted'; bn: string; en: string }

function Books() {
  const { L, pick } = useT()
  const repo = useRepo()
  const ago = useAgo()
  const [now] = useState(() => Date.now())
  const byBook = useMemo(() => {
    const m = new Map<string, Run[]>()
    for (const r of repo.runs) {
      const p = parseRunTitle(r.display_title)
      if (p) m.set(p.bookId, [...(m.get(p.bookId) ?? []), r])
    }
    return m
  }, [repo.runs])
  const totals = useMemo(() => {
    const all = CLASSES.flatMap((c) => shelfFor(c as ClassNo))
    return { live: all.filter((i) => i.book).length, generated: all.filter((i) => i.book?.source === 'generated').length, slots: all.length }
  }, [])

  return (
    <>
      <ErrorNote error={repo.error} />
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label={L('সাইটে থাকা বই', 'Books on the site')} value={`${toN(totals.live, L)} / ${toN(totals.slots, L)}`} />
        <Stat label={L('পিডিএফ থেকে তৈরি', 'Built from a PDF')} value={toN(totals.generated, L)} />
        <Stat label={L('খসড়া', 'Drafts')} value={repo.hasToken ? toN(repo.drafts.length, L) : '...'} />
        <Stat label={L('চলমান কাজ', 'Builds running')} value={repo.hasToken ? toN(repo.runs.filter((r) => r.status !== 'completed').length, L) : '...'} />
      </div>

      {!repo.hasToken && (
        <div className="mb-4">
          <ConnectCard />
        </div>
      )}

      {repo.drafts.length > 0 && (
        <Card title={L('পর্যালোচনার অপেক্ষায় খসড়া', 'Drafts waiting for review')} className="mb-4">
          <ul className="divide-y divide-[var(--border)]">
            {repo.drafts.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center gap-2 py-2">
                <FileClock size={16} className="text-[var(--seq-600)]" />
                <span className="font-medium">{d.id}</span>
                {d.report && (
                  <span className="text-xs text-[var(--text-secondary)]">
                    {L(`${toBn(d.report.counts.chapters)} অধ্যায়, ${toBn(d.report.counts.questions)} প্রশ্ন`, `${d.report.counts.chapters} chapters, ${d.report.counts.questions} questions`)} ·{' '}
                    {ago(d.report.builtAt, now)}
                  </span>
                )}
                {!!d.report?.warnings.length && (
                  <Badge tone="busy" icon={<TriangleAlert size={12} />}>
                    {L(`${toBn(d.report.warnings.length)} সতর্কতা`, `${d.report.warnings.length} warnings`)}
                  </Badge>
                )}
                <Link
                  to={`/admin/content/draft/${d.id}`}
                  className="ml-auto inline-flex items-center gap-1 rounded-lg bg-[var(--series-1)] px-3 py-1 text-sm font-medium text-white transition-transform hover:-translate-y-px hover:bg-[var(--seq-500)]"
                >
                  {L('দেখুন ও প্রকাশ করুন', 'Review and publish')}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {repo.runs.length > 0 && <RecentBuilds runs={repo.runs.slice(0, 6)} now={now} />}

      {CLASSES.map((c) => (
        <section key={c} className="mb-5">
          <h2 className="mb-2 text-sm font-semibold tracking-wide text-[var(--text-secondary)] uppercase">{L(`শ্রেণি ${toBn(c)}`, `Class ${c}`)}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
            {shelfFor(c as ClassNo).map((item) => (
              <BookTile
                key={item.subject}
                item={item}
                status={statusOf(item, repo.drafts, byBook.get(`c${c}-${item.subject}`))}
                title={item.book ? pick(item.book.title) : pick(shelfSubjects[item.subject].book)}
              />
            ))}
          </div>
        </section>
      ))}
    </>
  )
}

const toN = (n: number, L: (bn: string, en: string) => string) => L(toBn(n), String(n))

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="admin-card p-3">
      <div className="text-xs text-[var(--text-secondary)]">{label}</div>
      <div className="num text-xl font-semibold">{value}</div>
    </div>
  )
}

function statusOf(item: ShelfItem, drafts: DraftInfo[], runs: Run[] = []): Status {
  const id = `c${item.classNo}-${item.subject}`
  const latest = runs[0]
  if (latest && latest.status !== 'completed') return { tone: 'busy', bn: 'তৈরি হচ্ছে', en: 'Building' }
  if (drafts.some((d) => d.id === id)) return { tone: 'draft', bn: 'খসড়া প্রস্তুত', en: 'Draft ready' }
  if (latest && latest.conclusion && latest.conclusion !== 'success') return { tone: 'bad', bn: 'শেষ চেষ্টা ব্যর্থ', en: 'Last build failed' }
  if (item.book) return { tone: 'live', bn: 'সাইটে আছে', en: 'Live' }
  return { tone: 'muted', bn: 'শিগগিরই', en: 'Coming soon' }
}

function BookTile({ item, status, title }: { item: ShelfItem; status: Status; title: string }) {
  const { L } = useT()
  const s = shelfSubjects[item.subject]
  const id = `c${item.classNo}-${item.subject}`
  const book = item.book
  const lessons = book?.toc.length ?? 0
  return (
    <div className="admin-card group flex flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[3/2] overflow-hidden" style={{ background: `linear-gradient(135deg, ${s.from}, ${s.to})` }}>
        {item.cover ? (
          <img src={`${import.meta.env.BASE_URL}${item.cover}`} alt="" loading="lazy" className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <s.icon size={40} className="absolute inset-0 m-auto text-white/90" />
        )}
        <span className="absolute top-2 left-2">
          <Badge tone={status.tone}>{L(status.bn, status.en)}</Badge>
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="flex items-start gap-2">
          <span className="min-w-0 flex-1 leading-snug font-semibold">{title}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1 text-xs text-[var(--text-secondary)]">
          <span>{L(s.title.bn, s.title.en)}</span>
          {book && <span>· {L(`${toBn(lessons)} পাঠ`, `${lessons} lessons`)}</span>}
          {book?.edition && <span>· {L(`${toBn(book.edition)} সংস্করণ`, `${book.edition} edition`)}</span>}
        </div>
        {book && <div>{book.source === 'generated' ? <Badge tone="draft">{L('পিডিএফ থেকে তৈরি', 'Built from PDF')}</Badge> : <Badge tone="hand">{L('হাতে লেখা', 'Hand-written')}</Badge>}</div>}
        <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
          {status.tone === 'draft' && (
            <Link to={`/admin/content/draft/${id}`} className="inline-flex items-center gap-1 rounded-lg bg-[var(--series-1)] px-2 py-1 text-xs font-medium text-white hover:bg-[var(--seq-500)]">
              {L('খসড়া দেখুন', 'Review draft')}
            </Link>
          )}
          <Link
            to={`/admin/content/upload?class=${item.classNo}&subject=${item.subject}`}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2 py-1 text-xs hover:bg-[var(--page-plane)]"
          >
            <BookPlus size={12} /> {book ? L('নতুন সংস্করণ', 'New edition') : L('আপলোড', 'Upload')}
          </Link>
          {book && (
            <>
              <Link to={`/book/${id}`} className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2 py-1 text-xs hover:bg-[var(--page-plane)]">
                <BookOpen size={12} /> {L('খুলুন', 'Open')}
              </Link>
              {book.source === 'generated' && (
                <Link to={`/admin/content/history/${id}`} className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2 py-1 text-xs hover:bg-[var(--page-plane)]">
                  <FileClock size={12} /> {L('ইতিহাস', 'History')}
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function RecentBuilds({ runs, now }: { runs: Run[]; now: number }) {
  const { L } = useT()
  const ago = useAgo()
  return (
    <Card title={L('সাম্প্রতিক তৈরির কাজ', 'Recent builds')} className="mb-5">
      <ul className="divide-y divide-[var(--border)] text-sm">
        {runs.map((r) => {
          const p = parseRunTitle(r.display_title)
          const tone = r.status !== 'completed' ? 'busy' : r.conclusion === 'success' ? 'live' : 'bad'
          return (
            <li key={r.id} className="flex flex-wrap items-center gap-2 py-2">
              {r.status !== 'completed' ? <LoaderCircle size={14} className="animate-spin text-[#a4470f]" /> : null}
              <span className="font-medium">{p?.bookId ?? r.display_title}</span>
              <Badge tone={tone}>
                {r.status !== 'completed'
                  ? L('চলছে', 'Running')
                  : r.conclusion === 'success'
                    ? L('খসড়া তৈরি', 'Draft made')
                    : r.conclusion === 'cancelled'
                      ? L('বাতিল', 'Cancelled')
                      : L('ব্যর্থ', 'Failed')}
              </Badge>
              <span className="text-xs text-[var(--text-secondary)]">{ago(r.created_at, now)}</span>
              <a href={r.html_url} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 text-xs text-[var(--series-1)] hover:underline">
                {L('বিস্তারিত', 'Details')} <ExternalLink size={12} />
              </a>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
