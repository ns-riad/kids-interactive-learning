/**
 * A generated book's history on the site: every commit on main that changed its lessons (each published edition
 * and each edit). Any older version can be restored; that makes one new commit on main and the site redeploys.
 */
import { CircleCheck, ExternalLink, History as HistoryIcon, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useT } from '../../i18n/useT'
import { historyOf, restoreBook, type CommitInfo } from './github'
import { useAgo } from './meta'
import { Badge, Btn, Card, Confirm, ErrorNote } from './ui'

export default function History() {
  const { id = '' } = useParams()
  const { L, lang } = useT()
  const ago = useAgo()
  const [now] = useState(() => Date.now())
  const [commits, setCommits] = useState<CommitInfo[] | null>(null)
  const [error, setError] = useState<unknown>(null)
  const [ask, setAsk] = useState<CommitInfo | null>(null)
  const [busy, setBusy] = useState(false)
  const [restored, setRestored] = useState(false)

  useEffect(() => {
    let alive = true
    historyOf(id)
      .then((c) => alive && setCommits(c))
      .catch((e) => alive && setError(e))
    return () => {
      alive = false
    }
  }, [id])

  const restore = async () => {
    if (!ask) return
    setBusy(true)
    setError(null)
    try {
      await restoreBook(id, ask.sha, `Restore ${id} to the version of ${ask.commit.author.date.slice(0, 10)} (${ask.sha.slice(0, 7)})`)
      setRestored(true)
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
      setAsk(null)
    }
  }

  const date = (iso: string) => new Date(iso).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })

  return (
    <Card
      title={
        <span className="inline-flex items-center gap-2">
          <HistoryIcon size={18} /> {L(`${id} এর ইতিহাস`, `History of ${id}`)}
        </span>
      }
    >
      <ErrorNote error={error} />
      {restored && (
        <p className="mb-3 flex items-center gap-2 rounded-lg bg-[#e6f4ea] p-3 text-sm text-[var(--good-text)]">
          <CircleCheck size={16} /> {L('আগের সংস্করণ ফেরানো হয়েছে; কয়েক মিনিটে সাইটে দেখা যাবে।', 'The older version is back; the site shows it in a few minutes.')}
        </p>
      )}
      {!commits ? (
        <p className="text-sm text-[var(--text-secondary)]">{L('পড়া হচ্ছে...', 'Loading...')}</p>
      ) : commits.length === 0 ? (
        <p className="text-sm text-[var(--text-secondary)]">{L('এই বইয়ের কোনো প্রকাশিত সংস্করণ পাওয়া যায়নি।', 'No published version of this book was found.')}</p>
      ) : (
        <ol className="relative ml-2 border-l border-[var(--border)]">
          {commits.map((c, i) => (
            <li key={c.sha} className="relative mb-3 ml-4">
              <span className={`absolute top-1.5 -left-[1.4rem] size-2.5 rounded-full ${i === 0 ? 'bg-[var(--good-text)]' : 'bg-[var(--axis)]'}`} />
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium">{c.commit.message.split('\n')[0]}</span>
                {i === 0 && <Badge tone="live">{L('এখন সাইটে', 'On the site now')}</Badge>}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span title={date(c.commit.author.date)}>{ago(c.commit.author.date, now)}</span>
                <a href={c.html_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 hover:text-[var(--series-1)]">
                  {c.sha.slice(0, 7)} <ExternalLink size={11} />
                </a>
                {i > 0 && (
                  <Btn className="ml-1 !px-2 !py-0.5 text-xs" onClick={() => setAsk(c)}>
                    <RotateCcw size={12} /> {L('এই সংস্করণে ফিরুন', 'Restore this version')}
                  </Btn>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
      <Link to="/admin/content" className="mt-2 inline-block text-sm text-[var(--series-1)] hover:underline">
        {L('বইগুলোতে ফিরি', 'Back to the books')}
      </Link>
      <Confirm open={!!ask} title={L('এই সংস্করণে ফিরবেন?', 'Restore this version?')} confirmLabel={L('ফিরিয়ে আনুন', 'Restore')} busy={busy} onConfirm={restore} onClose={() => setAsk(null)}>
        {ask &&
          L(
            `${date(ask.commit.author.date)} এর পাঠ, পাতা ও প্রচ্ছদ আবার সাইটে আসবে। এটিও একটি নতুন পরিবর্তন হিসেবে থাকবে, তাই পরে আবার বদলানো যাবে।`,
            `The lessons, pages and cover of ${date(ask.commit.author.date)} come back to the site. This is saved as a new change too, so it can be undone later.`,
          )}
      </Confirm>
    </Card>
  )
}
