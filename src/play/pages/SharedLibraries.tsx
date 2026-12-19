/**
 * /play/shared and /play/shared/:code: team libraries (Phase 7). A shared shelf of quizzes for a class, a school or a
 * department: make one and pass on its code, or join one with a code; share copies of your quizzes; host or copy any
 * quiz on the shelf.
 */
import { ArrowRight, Check, Copy, CopyPlus, LogIn, LogOut, Pencil, Play, Plus, Share2, Trash2, UserMinus, Users } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Page } from '../../components/Page'
import { authMessage } from '../../components/cloud/authMessage'
import { useT } from '../../i18n/useT'
import { useCloud } from '../../lib/cloud/CloudContext'
import { HostGate } from '../components/HostGate'
import { HostSetup } from '../components/HostSetup'
import { btnMain, btnSoft, card, Center, input } from '../components/ui'
import { cleanLibraryCode, isLibraryCode, LIBRARY_NAME_LEN } from '../engine/libraryCode'
import { validate } from '../engine/questions'
import type { GameSettings, QuizDoc } from '../engine/types'
import { createGame, myQuizzes, type SeriesChoice } from '../firebase/api'
import {
  copyShared,
  createLibrary,
  deleteLibrary,
  getLibrary,
  joinLibrary,
  leaveLibrary,
  libraryQuizzes,
  myLibraries,
  removeMember,
  renameLibrary,
  shareQuiz,
  unshareQuiz,
  type LibraryDoc,
  type SharedQuiz,
} from '../firebase/libraries'

export function SharedLibraries() {
  const { L } = useT()
  return (
    <HostGate title={L('দলের লাইব্রেরি', 'Team libraries')}>
      <LibrariesInner />
    </HostGate>
  )
}

function LibrariesInner() {
  const { L, N } = useT()
  const nav = useNavigate()
  const [libs, setLibs] = useState<LibraryDoc[] | null>(null)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const uid = useCloud().user?.uid

  useEffect(() => {
    myLibraries().then(setLibs, (e) => setError(authMessage(e, L)))
  }, [L])

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await fn()
    } catch (e) {
      setError(authMessage(e, L))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page title={L('দলের লাইব্রেরি', 'Team libraries')} backTo="/play/library">
      <div className="mx-auto flex max-w-4xl flex-col gap-5 py-6">
        <section className={`${card} flex flex-col gap-2`}>
          <h1 className="flex items-center gap-2 text-3xl font-extrabold">
            <Users className="text-sky-deep" /> {L('দলের লাইব্রেরি', 'Team libraries')}
          </h1>
          <p className="text-ink/70">
            {L(
              'একটি ক্লাস, স্কুল বা বিভাগের জন্য কুইজের ভাগ করা তাক। লাইব্রেরি বানিয়ে কোডটি সহকর্মীদের দিন; তাঁরা নিজেদের কুইজের কপি রাখতে পারবেন, আর তাকের যেকোনো কুইজ খেলাতে বা নিজের কাছে কপি করতে পারবেন।',
              'A shared shelf of quizzes for a class, a school or a department. Make a library and give its code to colleagues: they can put copies of their quizzes on it, and host or copy any quiz on the shelf.',
            )}
          </p>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <form
            className={`${card} flex flex-col gap-3`}
            onSubmit={(e) => {
              e.preventDefault()
              if (name.trim()) void run(async () => nav(`/play/shared/${await createLibrary(name)}`))
            }}
          >
            <h2 className="text-xl font-extrabold">{L('নতুন লাইব্রেরি', 'New library')}</h2>
            <input
              className={input}
              value={name}
              maxLength={LIBRARY_NAME_LEN}
              onChange={(e) => setName(e.target.value)}
              placeholder={L('যেমন: পঞ্চম শ্রেণির বিজ্ঞান', 'For example: Digital logic lab')}
              aria-label={L('নাম', 'Name')}
              data-library-name
            />
            <button className={`${btnMain} self-start`} disabled={busy || !name.trim()} data-library-create>
              <Plus size={20} /> {L('বানান', 'Create')}
            </button>
          </form>
          <form
            className={`${card} flex flex-col gap-3`}
            onSubmit={(e) => {
              e.preventDefault()
              if (!isLibraryCode(code)) return setError(L('কোডে ৮টি অক্ষর আর সংখ্যা থাকে।', 'A code has 8 letters and digits.'))
              void run(async () => {
                const lib = await joinLibrary(code)
                if (!lib) setError(L('এই কোডে কোনো লাইব্রেরি নেই।', 'No library has this code.'))
                else nav(`/play/shared/${code}`)
              })
            }}
          >
            <h2 className="text-xl font-extrabold">{L('কোড দিয়ে যোগ দিন', 'Join with a code')}</h2>
            <input
              className={`${input} font-mono tracking-[0.2em] uppercase`}
              value={code}
              onChange={(e) => setCode(cleanLibraryCode(e.target.value))}
              placeholder="ABCD2345"
              aria-label={L('কোড', 'Code')}
              autoComplete="off"
              data-library-code-input
            />
            <button className={`${btnSoft} self-start`} disabled={busy || !code} data-library-join>
              <LogIn size={20} /> {L('যোগ দিন', 'Join')}
            </button>
          </form>
        </div>

        {error && (
          <p className="text-lg text-berry-deep" role="alert">
            {error}
          </p>
        )}

        <section className="flex flex-col gap-3">
          <h2 className="text-2xl font-extrabold">{L('আমার লাইব্রেরি', 'My libraries')}</h2>
          {libs === null ? (
            <p className="text-xl">{L('লোড হচ্ছে...', 'Loading...')}</p>
          ) : !libs.length ? (
            <p className={`${card} text-lg text-ink/70`}>{L('এখনো কোনো লাইব্রেরি নেই।', 'No libraries yet.')}</p>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {libs.map((l) => (
                <li key={l.code}>
                  <Link to={`/play/shared/${l.code}`} className={`${card} lift flex items-center gap-3`} data-library={l.code}>
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-sky/15 text-sky-deep">
                      <Users />
                    </span>
                    <span className="min-w-0 flex-1">
                      <b className="block truncate text-xl">{l.name}</b>
                      <span className="text-sm text-ink/70">
                        {L(`${N(l.memberUids.length)} জন`, `${l.memberUids.length} ${l.memberUids.length === 1 ? 'member' : 'members'}`)} ·{' '}
                        {l.ownerUid === uid ? L('আপনার বানানো', 'Yours') : L(`${l.ownerName || 'অন্য কারও'} বানিয়েছেন`, `By ${l.ownerName || 'a colleague'}`)}
                      </span>
                    </span>
                    <ArrowRight className="shrink-0 text-ink/40" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Page>
  )
}

export function SharedLibrary() {
  const { L } = useT()
  return (
    <HostGate title={L('দলের লাইব্রেরি', 'Team library')}>
      <LibraryInner />
    </HostGate>
  )
}

function LibraryInner() {
  const { code = '' } = useParams()
  const { L, N } = useT()
  const nav = useNavigate()
  const uid = useCloud().user?.uid ?? ''
  const [lib, setLib] = useState<LibraryDoc | null | undefined>(undefined)
  const [items, setItems] = useState<SharedQuiz[]>([])
  const [mine, setMine] = useState<QuizDoc[]>([])
  const [pick, setPick] = useState('')
  const [hosting, setHosting] = useState<QuizDoc | null>(null)
  const [renaming, setRenaming] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')

  const load = useCallback(async () => {
    try {
      const l = await getLibrary(code)
      setLib(l)
      if (l && l.memberUids.includes(uid)) {
        const [its, qs] = await Promise.all([libraryQuizzes(code), myQuizzes()])
        setItems(its)
        setMine(qs)
      }
    } catch (e) {
      setLib(null)
      setError(authMessage(e, L))
    }
  }, [code, uid, L])
  useEffect(() => {
    void load()
  }, [load])

  const run = async (fn: () => Promise<unknown>, done = '') => {
    setBusy(true)
    setError('')
    setNote('')
    try {
      await fn()
      setNote(done)
      await load()
    } catch (e) {
      setError(e instanceof Error && !('code' in e) ? e.message : authMessage(e, L))
    } finally {
      setBusy(false)
    }
  }

  const host = async (gs: GameSettings, hours: number | null, series: SeriesChoice) => {
    if (!hosting) return
    setBusy(true)
    try {
      nav(`/play/host/${await createGame(hosting, gs, hours, series)}`)
    } catch (e) {
      setError(e instanceof Error && !('code' in e) ? e.message : authMessage(e, L))
      setBusy(false)
    }
  }

  if (lib === undefined)
    return (
      <Page title={L('দলের লাইব্রেরি', 'Team library')} backTo="/play/shared">
        <Center>
          <p className="text-2xl">{L('লোড হচ্ছে...', 'Loading...')}</p>
        </Center>
      </Page>
    )
  if (!lib || !lib.memberUids.includes(uid))
    return (
      <Page title={L('দলের লাইব্রেরি', 'Team library')} backTo="/play/shared">
        <div className={`${card} mx-auto mt-6 flex max-w-md flex-col items-center gap-4 text-center`}>
          <p className="text-xl">{lib ? L(`"${lib.name}" লাইব্রেরিতে আপনি নেই।`, `You are not in the library "${lib.name}".`) : L('লাইব্রেরিটি পাওয়া যায়নি।', 'Library not found.')}</p>
          {lib && (
            <button className={btnMain} disabled={busy} onClick={() => void run(() => joinLibrary(code))} data-library-join>
              <LogIn size={20} /> {L('যোগ দিন', 'Join')}
            </button>
          )}
          {error && <p className="text-berry-deep">{error}</p>}
        </div>
      </Page>
    )

  const owner = lib.ownerUid === uid
  const ready = mine.filter((q) => q.questions.some((x) => validate(x).length === 0))
  const members = lib.memberUids.map((m) => ({ uid: m, name: lib.memberNames[m] || L('নাম নেই', 'No name') }))

  return (
    <Page title={lib.name} backTo="/play/shared">
      <div className="mx-auto flex max-w-4xl flex-col gap-5 py-6" data-library-page={items.length}>
        <section className={`${card} flex flex-col gap-3`}>
          {renaming === null ? (
            <h1 className="flex flex-wrap items-center gap-2 text-3xl font-extrabold">
              <Users className="text-sky-deep" /> <span className="min-w-0 break-words">{lib.name}</span>
              {owner && (
                <button className="lift rounded-full bg-cream p-2" onClick={() => setRenaming(lib.name)} aria-label={L('নাম বদলান', 'Rename')}>
                  <Pencil size={18} />
                </button>
              )}
            </h1>
          ) : (
            <form
              className="flex flex-wrap gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                if (renaming.trim()) void run(() => renameLibrary(code, renaming)).then(() => setRenaming(null))
              }}
            >
              <input className={`${input} min-w-0 flex-1`} value={renaming} maxLength={LIBRARY_NAME_LEN} onChange={(e) => setRenaming(e.target.value)} aria-label={L('নাম', 'Name')} autoFocus />
              <button className={btnMain} disabled={busy}>
                <Check size={20} /> {L('রাখুন', 'Save')}
              </button>
            </form>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-ink/70">{L('যোগ দেওয়ার কোড', 'Code to join')}</span>
            <b className="rounded-2xl bg-cream px-4 py-1 font-mono text-2xl tracking-[0.2em]" data-library-code>
              {code}
            </b>
            <button
              className={btnSoft}
              onClick={() => {
                void navigator.clipboard?.writeText(code).then(() => setCopied(code))
              }}
            >
              {copied ? <Check size={18} /> : <Copy size={18} />} {copied ? L('কপি হয়েছে', 'Copied') : L('কপি', 'Copy')}
            </button>
          </div>
          <details className="rounded-2xl bg-cream/60 px-3 py-2">
            <summary className="cursor-pointer font-bold">{L(`সদস্য (${N(members.length)})`, `Members (${members.length})`)}</summary>
            <ul className="mt-2 flex flex-col gap-1">
              {members.map((m) => (
                <li key={m.uid} className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate">
                    {m.name}
                    {m.uid === lib.ownerUid && <span className="ml-2 text-sm text-ink/70">{L('(বানিয়েছেন)', '(owner)')}</span>}
                  </span>
                  {owner && m.uid !== uid && (
                    <button
                      className="lift rounded-full bg-white p-1.5 text-berry-deep shadow"
                      onClick={() => {
                        if (confirm(L(`${m.name}-কে লাইব্রেরি থেকে সরাবেন?`, `Remove ${m.name} from the library?`))) void run(() => removeMember(code, m.uid))
                      }}
                      aria-label={L('সরান', 'Remove')}
                    >
                      <UserMinus size={16} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </details>
        </section>

        <section className={`${card} flex flex-col gap-3`}>
          <h2 className="flex items-center gap-2 text-xl font-extrabold">
            <Share2 className="text-leaf-deep" /> {L('আমার একটি কুইজ রাখুন', 'Share one of my quizzes')}
          </h2>
          {ready.length ? (
            <div className="flex flex-wrap gap-2">
              <select className={`${input} min-w-0 flex-1`} value={pick} onChange={(e) => setPick(e.target.value)} aria-label={L('কুইজ', 'Quiz')} data-share-pick>
                <option value="">{L('কুইজ বেছে নিন', 'Choose a quiz')}</option>
                {ready.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.title || L('নাম নেই', 'Untitled')}
                    {items.some((i) => i.id === q.id) ? ` (${L('রাখা আছে', 'shared')})` : ''}
                  </option>
                ))}
              </select>
              <button
                className={btnMain}
                disabled={busy || !pick}
                onClick={() => {
                  const q = mine.find((x) => x.id === pick)
                  if (q) void run(() => shareQuiz(code, q), L('কুইজের একটি কপি তাকে রাখা হলো।', 'A copy of the quiz is on the shelf.')).then(() => setPick(''))
                }}
                data-share-quiz
              >
                <Share2 size={20} /> {items.some((i) => i.id === pick) ? L('নতুন কপি রাখুন', 'Update the copy') : L('রাখুন', 'Share')}
              </button>
            </div>
          ) : (
            <p className="text-ink/70">{L('রাখার মতো কোনো তৈরি কুইজ নেই।', 'You have no finished quiz to share yet.')}</p>
          )}
          <p className="text-sm text-ink/70">{L('কপি রাখা হয়; পরে নিজের কুইজ বদলালে আবার রাখুন।', 'A copy is shared: after changing your quiz, share it again to update it.')}</p>
        </section>

        {(error || note) && (
          <p className={`text-lg ${error ? 'text-berry-deep' : 'text-leaf-deep'}`} role={error ? 'alert' : 'status'}>
            {error || note}
          </p>
        )}

        <section className="flex flex-col gap-3">
          <h2 className="text-2xl font-extrabold">{L('তাকের কুইজ', 'Quizzes on the shelf')}</h2>
          {!items.length ? (
            <p className={`${card} text-lg text-ink/70`}>{L('এখনো কোনো কুইজ রাখা হয়নি।', 'No quizzes shared yet.')}</p>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {items.map((it) => (
                <li key={it.id} className={`${card} flex flex-col gap-2`} data-shared-quiz={it.id}>
                  <h3 className="text-xl font-extrabold break-words">{it.title || L('নাম নেই', 'Untitled')}</h3>
                  <p className="text-sm text-ink/70">
                    {L(`${N(it.count)}টি প্রশ্ন`, `${it.count} questions`)} · {it.authorUid === uid ? L('আপনার', 'Yours') : it.authorName || L('সহকর্মী', 'A colleague')} ·{' '}
                    {new Date(it.sharedAt).toLocaleDateString(L('bn-BD', 'en-GB'))}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    <button className={btnMain} disabled={busy} onClick={() => setHosting(it.quiz)} data-shared-host>
                      <Play size={20} /> {L('খেলান', 'Host')}
                    </button>
                    {it.authorUid !== uid && (
                      <button
                        className={btnSoft}
                        disabled={busy}
                        onClick={() => void run(() => copyShared(it), L('আপনার কুইজে খসড়া হিসেবে কপি হলো।', 'Copied to your quizzes as a draft.'))}
                        data-shared-copy
                      >
                        <CopyPlus size={20} /> {L('আমার কুইজে কপি', 'Copy to my quizzes')}
                      </button>
                    )}
                    {(it.authorUid === uid || owner) && (
                      <button
                        className={`${btnSoft} text-berry-deep`}
                        disabled={busy}
                        onClick={() => {
                          if (confirm(L('তাক থেকে সরাবেন? মূল কুইজ মুছবে না।', 'Take it off the shelf? The original quiz is not deleted.'))) void run(() => unshareQuiz(code, it.id))
                        }}
                        aria-label={L('তাক থেকে সরান', 'Take off the shelf')}
                      >
                        <Trash2 size={20} />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="flex justify-center">
          {owner ? (
            <button
              className={`${btnSoft} text-berry-deep`}
              disabled={busy}
              onClick={() => {
                if (confirm(L('লাইব্রেরি আর তাকের সব কপি মুছে যাবে (সবার মূল কুইজ থাকবে)। মুছবেন?', 'Delete the library and every copy on its shelf? Everyone keeps their original quizzes.')))
                  void run(() => deleteLibrary(code)).then(() => nav('/play/shared'))
              }}
            >
              <Trash2 size={18} /> {L('লাইব্রেরি মুছুন', 'Delete library')}
            </button>
          ) : (
            <button
              className={btnSoft}
              disabled={busy}
              onClick={() => {
                if (confirm(L('লাইব্রেরি ছেড়ে যাবেন? আপনার রাখা কপি থেকে যাবে।', 'Leave the library? The copies you shared stay.'))) void run(() => leaveLibrary(code)).then(() => nav('/play/shared'))
              }}
            >
              <LogOut size={18} /> {L('লাইব্রেরি ছাড়ুন', 'Leave library')}
            </button>
          )}
        </div>
      </div>
      {hosting && <HostSetup title={hosting.title} busy={busy} error={error} onClose={() => setHosting(null)} onStart={(gs, hours, series) => void host(gs, hours, series)} />}
    </Page>
  )
}
