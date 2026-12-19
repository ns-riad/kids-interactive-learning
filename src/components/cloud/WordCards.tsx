import { BookOpen, ChevronDown, Layers, Pencil, Plus, Save, Trash2, Type, Volume2, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { bookById, books, lessonsOf } from '../../content/curriculum'
import { classTitle, subjectStyle } from '../../content/curriculum/subjects'
import type { BookId } from '../../content/curriculum/types'
import { useT } from '../../i18n/useT'
import { useCloud } from '../../lib/cloud/CloudContext'
import { dropLocalCard, firstEmoji, putLocalCard, type CustomCard } from '../../lib/customCards'
import { lessonTitle } from '../../lib/learning'
import { speak } from '../../lib/speech'
import type { Lang } from '../../lib/types'
import { authMessage } from './authMessage'

/** Pictures to choose from quickly; any emoji can also be typed or pasted. */
const PICKS = ['🍎', '🍌', '🥭', '🐟', '🐄', '🐱', '🐶', '🐦', '🦆', '🐘', '🌳', '🌸', '🌙', '☀️', '⭐', '🏠', '🚗', '⚽', '📖', '✏️', '👋', '💧', '🍚', '👟']

type Draft = { id?: string; createdAt?: number; word: string; meaning: string; emoji: string; lang: Lang }
const blank = (lang: Lang): Draft => ({ word: '', meaning: '', emoji: '', lang })

/**
 * The teaching area: a grown-up's own word cards, per lesson. Every child linked to them
 * (their own children and the students in their classes) sees the cards in that lesson,
 * its quiz and the daily review.
 */
export function WordCards() {
  const { L, N, pick } = useT()
  const cloud = useCloud()
  const [bookId, setBookId] = useState<BookId>(books[0].id)
  const book = bookById(bookId)!
  const lessons = lessonsOf(book)
  const [no, setNo] = useState(1)
  const lesson = lessons.find((l) => l.no === no) ?? lessons[0]
  const [mine, setMine] = useState<CustomCard[] | null>(null)
  const [draft, setDraft] = useState<Draft>(() => blank(book.lang))
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const { fb } = cloud
  const uid = cloud.user?.uid
  useEffect(() => {
    if (!uid) return
    let live = true
    fb()
      .then((m) => m.cardsOf(uid))
      .then(
        (c) => live && setMine(c),
        (e: unknown) => live && setErr(authMessage(e, L)),
      )
    return () => {
      live = false
    }
    // L changes with the language; reading again then is not needed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fb, uid])

  const perLesson = useMemo(() => {
    const m = new Map<string, number>()
    for (const c of mine ?? []) m.set(c.lessonId, (m.get(c.lessonId) ?? 0) + 1)
    return m
  }, [mine])
  const here = (mine ?? []).filter((c) => c.lessonId === lesson.id).sort((a, b) => a.createdAt - b.createdAt)

  const chooseBook = (id: BookId) => {
    setBookId(id)
    setNo(1)
    setDraft(blank(bookById(id)!.lang))
  }

  const save = async () => {
    const word = draft.word.trim()
    if (!word) return
    setBusy(true)
    setErr('')
    try {
      const m = await fb()
      const card = await m.saveCard({ lessonId: lesson.id, word, meaning: draft.meaning.trim() || undefined, emoji: firstEmoji(draft.emoji) || undefined, lang: draft.lang }, draft.id, draft.createdAt)
      putLocalCard(card)
      setMine((list) => [...(list ?? []).filter((c) => c.id !== card.id), card])
      setDraft(blank(draft.lang))
    } catch (e) {
      setErr(authMessage(e, L))
    } finally {
      setBusy(false)
    }
  }

  const remove = async (c: CustomCard) => {
    if (!confirm(L(`"${c.word}" কার্ডটি মুছবেন? শিক্ষার্থীরা আর এটি দেখবে না।`, `Delete the card "${c.word}"? Students will no longer see it.`))) return
    setErr('')
    try {
      await (await fb()).deleteCard(c.id)
      dropLocalCard(c.id)
      setMine((list) => (list ?? []).filter((x) => x.id !== c.id))
      if (draft.id === c.id) setDraft(blank(draft.lang))
    } catch (e) {
      setErr(authMessage(e, L))
    }
  }

  const input = 'min-w-0 rounded-full border-2 border-ink/15 bg-white px-4 py-2 text-lg'

  return (
    <section className="rounded-[2rem] bg-white p-5 shadow md:col-span-2">
      <h2 className="flex items-center gap-2 text-2xl font-extrabold">
        <Layers className="text-leaf" /> {L('আমার শব্দ কার্ড', 'My word cards')}
      </h2>
      <p className="mt-1 text-lg text-ink/70">
        {L(
          'কোনো পাঠে নিজের শব্দ যোগ করুন। আপনার সন্তান আর আপনার ক্লাসের শিক্ষার্থীরা পাঠে "শিক্ষকের কাছ থেকে" ধাপে কার্ডগুলো দেখবে, শুনবে, আর কুইজ ও দৈনিক অনুশীলনে প্রশ্ন হিসেবে পাবে।',
          'Add your own words to a lesson. Your children and the students in your classes see the cards in the lesson under "From your teacher", hear them, and get them as questions in the quiz and the daily review.',
        )}
      </p>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <label className="relative w-full">
          <select value={bookId} onChange={(e) => chooseBook(e.target.value as BookId)} className="w-full appearance-none rounded-2xl border-2 border-ink/15 bg-white py-2 pr-9 pl-4 text-base font-bold focus:border-sky focus:outline-none">
            {books.map((b) => (
              <option key={b.id} value={b.id}>
                {pick(subjectStyle[b.subject].title)} · {pick(classTitle(b.classNo))}
              </option>
            ))}
          </select>
          <ChevronDown size={18} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink/60" />
        </label>
        <label className="relative w-full">
          <select
            value={lesson.no}
            onChange={(e) => {
              setNo(Number(e.target.value))
              setDraft(blank(draft.lang))
            }}
            className="w-full appearance-none rounded-2xl border-2 border-ink/15 bg-white py-2 pr-9 pl-4 text-base font-bold focus:border-sky focus:outline-none"
          >
            {lessons.map((l) => {
              const n = perLesson.get(l.id)
              return (
                <option key={l.id} value={l.no}>
                  {lessonTitle(l, L, N, pick)}
                  {n ? ` (${N(n)})` : ''}
                </option>
              )
            })}
          </select>
          <ChevronDown size={18} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink/60" />
        </label>
        <Link to={`/book/${book.id}/${lesson.no}`} className="lift flex w-full items-center justify-center gap-2 rounded-2xl bg-cream px-4 py-2 text-base font-bold shadow">
          <BookOpen size={18} /> {L('পাঠ খুলি', 'Open lesson')}
        </Link>
      </div>

      <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {here.map((c) => (
          <li key={c.id} className={`flex items-center gap-3 rounded-2xl bg-cream/60 p-3 ${draft.id === c.id ? 'ring-4 ring-sun' : ''}`}>
            <span className="emoji flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-4xl shadow-sm">{c.emoji ?? <Type size={26} className="text-ink/30" />}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-2xl font-extrabold leading-normal">{c.word}</span>
              {c.meaning && <span className="block truncate text-base text-ink/70">{c.meaning}</span>}
            </span>
            <button onClick={() => void speak(c.word, c.lang)} className="lift rounded-full bg-white p-2 shadow" aria-label={L('শুনি', 'Listen')} title={L('শুনি', 'Listen')}>
              <Volume2 size={18} />
            </button>
            <button
              onClick={() => setDraft({ id: c.id, createdAt: c.createdAt, word: c.word, meaning: c.meaning ?? '', emoji: c.emoji ?? '', lang: c.lang })}
              className="lift rounded-full bg-white p-2 shadow"
              aria-label={L('বদলাও', 'Edit')}
              title={L('বদলাও', 'Edit')}
            >
              <Pencil size={18} />
            </button>
            <button onClick={() => void remove(c)} className="lift rounded-full bg-white p-2 text-berry shadow" aria-label={L('মুছুন', 'Delete')} title={L('মুছুন', 'Delete')}>
              <Trash2 size={18} />
            </button>
          </li>
        ))}
      </ul>
      {mine && here.length === 0 && <p className="mt-2 text-ink/60">{L('এই পাঠে এখনো আপনার কোনো কার্ড নেই।', 'You have no cards in this lesson yet.')}</p>}
      {!mine && !err && <p className="mt-2 text-ink/60">{L('কার্ড আনা হচ্ছে...', 'Loading cards...')}</p>}

      <form
        className="mt-4 grid gap-3 rounded-2xl bg-cream/50 p-4"
        onSubmit={(e) => {
          e.preventDefault()
          void save()
        }}
      >
        <p className="text-lg font-bold">{draft.id ? L('কার্ড বদলাই', 'Edit the card') : L('নতুন কার্ড', 'New card')}</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
          <input
            value={draft.word}
            onChange={(e) => setDraft({ ...draft, word: e.target.value })}
            maxLength={40}
            required
            placeholder={L('শব্দ, যেমন: কলা', 'Word, e.g. banana')}
            className={`${input} w-full`}
            aria-label={L('শব্দ', 'Word')}
          />
          <button
            type="button"
            disabled={!draft.word.trim()}
            onClick={() => void speak(draft.word.trim(), draft.lang)}
            className="lift flex w-full items-center justify-center gap-2 rounded-full bg-sun px-5 py-2 text-lg font-bold shadow disabled:opacity-40"
          >
            <Volume2 size={20} /> {L('শুনি', 'Listen')}
          </button>
        </div>
        <input
          value={draft.meaning}
          onChange={(e) => setDraft({ ...draft, meaning: e.target.value })}
          maxLength={80}
          placeholder={L('মানে বা অনুবাদ (ইচ্ছা হলে)', 'Meaning or translation (optional)')}
          className={input}
          aria-label={L('মানে', 'Meaning')}
        />
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-lg">{L('ভাষা', 'Language')}:</span>
          {(['bn', 'en'] as const).map((lg) => (
            <button
              key={lg}
              type="button"
              onClick={() => setDraft({ ...draft, lang: lg })}
              className={`rounded-full px-4 py-1 text-lg font-bold shadow ${draft.lang === lg ? 'bg-ink text-white' : 'bg-white'}`}
            >
              {lg === 'bn' ? 'বাংলা' : 'English'}
            </button>
          ))}
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-lg">{L('ছবি', 'Picture')}:</span>
            <input
              value={draft.emoji}
              onChange={(e) => setDraft({ ...draft, emoji: e.target.value })}
              maxLength={16}
              placeholder={L('ইমোজি', 'Emoji')}
              className={`${input} emoji w-28 text-center text-2xl`}
              aria-label={L('ছবি', 'Picture')}
            />
            {draft.emoji && (
              <button type="button" onClick={() => setDraft({ ...draft, emoji: '' })} className="text-ink/50 hover:text-berry" aria-label={L('ছবি সরাও', 'Remove picture')}>
                <X size={20} />
              </button>
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {PICKS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setDraft({ ...draft, emoji: e })}
                className={`emoji lift h-11 w-11 rounded-xl text-2xl ${firstEmoji(draft.emoji) === e ? 'bg-sun' : 'bg-white'}`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>
        <p className="text-ink/60">
          {L(
            'ছবি না দিলে প্রশ্নে পাঠের অন্য কার্ডের শব্দ থেকে বাছতে হবে (অন্তত দুটি কার্ড লাগবে)।',
            'Without a picture, the question asks to pick the word from the lesson’s other cards (needs at least two cards).',
          )}
        </p>
        <div className={`grid gap-2 ${draft.id ? 'sm:grid-cols-2' : ''}`}>
          <button disabled={busy || !draft.word.trim()} className="lift flex w-full items-center justify-center gap-2 rounded-full bg-leaf px-6 py-2.5 text-lg font-bold text-white shadow disabled:opacity-40">
            {draft.id ? <Save size={20} /> : <Plus size={20} />} {draft.id ? L('রাখুন', 'Save') : L('কার্ড যোগ করুন', 'Add card')}
          </button>
          {draft.id && (
            <button type="button" onClick={() => setDraft(blank(draft.lang))} className="w-full rounded-full bg-white px-5 py-2.5 text-lg font-bold shadow">
              {L('থাক', 'Cancel')}
            </button>
          )}
        </div>
      </form>
      {err && <p className="mt-2 text-lg text-berry">{err}</p>}
    </section>
  )
}
