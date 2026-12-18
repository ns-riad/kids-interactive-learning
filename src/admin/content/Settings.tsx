/** The GitHub connection for the Content section: a fine-grained token kept only in this browser. */
import { CircleCheck, CircleX, Eye, EyeOff, KeyRound, LogOut, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../../i18n/useT'
import { useRepo } from './repo'
import { DEFAULT_REPO, DEPLOY_WORKFLOW, WORKFLOW, getRepo, getToken, repoInfo, setRepo, setToken, workflowExists } from './github'
import { Btn, Card, ErrorNote } from './ui'

type Result = { ok: boolean; bn: string; en: string }

export default function Settings() {
  const { L } = useT()
  const repo = useRepo()
  const [token, setTokenField] = useState('')
  const [repoName, setRepoName] = useState(getRepo())
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [results, setResults] = useState<Result[]>([])
  const saved = !!getToken()

  const test = async () => {
    setBusy(true)
    setError(null)
    setResults([])
    try {
      const info = await repoInfo()
      const out: Result[] = [{ ok: true, bn: `রিপোজিটরি পাওয়া গেছে: ${info.full_name}`, en: `Repository found: ${info.full_name}` }]
      out.push(
        info.permissions?.push
          ? { ok: true, bn: 'লেখার অনুমতি আছে', en: 'Can write to it' }
          : { ok: false, bn: 'লেখার অনুমতি নেই: টোকেনে Contents: Read and write দিন', en: 'No write access: give the token Contents: Read and write' },
      )
      if (info.private) out.push({ ok: false, bn: 'রিপোজিটরি প্রাইভেট: খসড়ার ছবি দেখা যাবে না', en: 'The repository is private: draft pictures will not show' })
      out.push(
        (await workflowExists(WORKFLOW))
          ? { ok: true, bn: 'বই তৈরির ওয়ার্কফ্লো আছে', en: 'The book workflow is there' }
          : { ok: false, bn: `${WORKFLOW} main শাখায় নেই`, en: `${WORKFLOW} is not on main yet` },
      )
      out.push(
        (await workflowExists(DEPLOY_WORKFLOW))
          ? { ok: true, bn: 'প্রকাশের ওয়ার্কফ্লো আছে', en: 'The deploy workflow is there' }
          : { ok: false, bn: `${DEPLOY_WORKFLOW} পাওয়া যায়নি`, en: `${DEPLOY_WORKFLOW} was not found` },
      )
      setResults(out)
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  const save = async () => {
    setToken(token)
    setRepo(repoName)
    setTokenField('')
    repo.tokenChanged()
    await test()
  }

  const forget = () => {
    setToken('')
    setResults([])
    repo.tokenChanged()
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
      <Card title={L('গিটহাব সংযোগ', 'GitHub connection')}>
        <ErrorNote error={error} />
        {saved ? (
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg bg-[#e6f4ea] p-3 text-sm text-[var(--good-text)]">
            <ShieldCheck size={16} /> {L('এই ব্রাউজারে একটি টোকেন রাখা আছে।', 'A token is saved in this browser.')}
            <Btn className="ml-auto" onClick={test} busy={busy}>
              {L('সংযোগ পরীক্ষা', 'Test the connection')}
            </Btn>
            <Btn tone="danger" onClick={forget}>
              <LogOut size={14} /> {L('টোকেন মুছে দিন', 'Forget the token')}
            </Btn>
          </div>
        ) : null}
        <label className="mb-1 block text-sm font-medium" htmlFor="gh-token">
          {saved ? L('নতুন টোকেন (পুরোনোটি বদলাতে)', 'New token (to replace the saved one)') : L('গিটহাব টোকেন', 'GitHub token')}
        </label>
        <div className="mb-3 flex gap-2">
          <input
            id="gh-token"
            type={show ? 'text' : 'password'}
            autoComplete="off"
            spellCheck={false}
            value={token}
            onChange={(e) => setTokenField(e.target.value)}
            placeholder="github_pat_..."
            className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-white px-3 py-1.5 font-mono text-sm"
          />
          <Btn onClick={() => setShow((s) => !s)} aria-label={show ? L('লুকান', 'Hide') : L('দেখান', 'Show')}>
            {show ? <EyeOff size={14} /> : <Eye size={14} />}
          </Btn>
        </div>
        <label className="mb-1 block text-sm font-medium" htmlFor="gh-repo">
          {L('রিপোজিটরি', 'Repository')}
        </label>
        <input
          id="gh-repo"
          value={repoName}
          onChange={(e) => setRepoName(e.target.value)}
          placeholder={DEFAULT_REPO}
          className="mb-4 w-full rounded-lg border border-[var(--border)] bg-white px-3 py-1.5 font-mono text-sm"
        />
        <Btn tone="primary" onClick={save} disabled={!token.trim() || !/^[\w.-]+\/[\w.-]+$/.test(repoName)} busy={busy}>
          <KeyRound size={14} /> {L('রাখুন ও পরীক্ষা করুন', 'Save and test')}
        </Btn>
        {results.length > 0 && (
          <ul className="mt-4 space-y-1.5 text-sm">
            {results.map((r, i) => (
              <li key={i} className="flex items-center gap-2">
                {r.ok ? <CircleCheck size={16} className="text-[var(--good-text)]" /> : <CircleX size={16} className="text-[var(--bad-text)]" />}
                {L(r.bn, r.en)}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title={L('টোকেন কীভাবে বানাবেন', 'How to make the token')}>
        <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
          <li>
            {L('github.com এ Settings > Developer settings > Fine-grained tokens > Generate new token।', 'On github.com: Settings > Developer settings > Fine-grained tokens > Generate new token.')}
          </li>
          <li>{L(`Repository access: Only select repositories > ${DEFAULT_REPO}।`, `Repository access: Only select repositories > ${DEFAULT_REPO}.`)}</li>
          <li>{L('Permissions: Contents = Read and write, Actions = Read and write।', 'Permissions: Contents = Read and write, Actions = Read and write.')}</li>
          <li>{L('মেয়াদ ছোট রাখুন (যেমন ৯০ দিন)। টোকেনটি এখানে বসান।', 'Keep the expiry short (for example 90 days), then paste the token here.')}</li>
        </ol>
        <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          {L(
            'টোকেন শুধু এই ব্রাউজারের লোকাল স্টোরেজে থাকে, ফায়ারবেসে বা অন্য কোথাও যায় না। শেয়ার করা কম্পিউটারে কাজ শেষে "টোকেন মুছে দিন" চাপুন।',
            'The token stays in this browser’s local storage only; it is never sent to Firebase or anywhere but GitHub. On a shared computer, press "Forget the token" when you are done.',
          )}
        </p>
      </Card>
    </div>
  )
}
