/**
 * Word cards that a teacher or parent adds to a lesson. They live in the account
 * (customCards in Firestore) and are kept on the device, so a lesson shows them offline
 * after the first sync. This file has no Firebase code: children without an account load
 * nothing extra.
 *
 * Which cards a child sees: those made by any grown-up linked to the child (the child's own
 * grown-up and the teachers of classes the child joined), for the lesson being played.
 */
import { useSyncExternalStore } from 'react'
import type { QuizItem } from '../content/curriculum/types'
import type { Lang } from './types'

export type CustomCard = {
  id: string
  ownerUid: string
  /** Book lesson id, e.g. "c1-bangla:19". */
  lessonId: string
  word: string
  meaning?: string
  emoji?: string
  lang: Lang
  createdAt: number
}

type Cache = {
  /** Every card this device may show, by id. */
  cards: Record<string, CustomCard>
  /** Grown-ups linked to each child (the child's memberUids in the account). */
  owners: Record<string, string[]>
  /** When the cards were last read from the account. */
  at: number
}

const KEY = 'khelaghor.cards.v1'
const EVENT = 'khelaghor-cards'
const empty = (): Cache => ({ cards: {}, owners: {}, at: 0 })

let cache: { raw: string | null; value: Cache } = { raw: null, value: empty() }

export function loadCards(): Cache {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
  } catch {
    /* storage blocked */
  }
  if (raw !== cache.raw) {
    let value = empty()
    try {
      if (raw) value = { ...empty(), ...(JSON.parse(raw) as Partial<Cache>) }
    } catch {
      /* broken: start fresh */
    }
    cache = { raw, value }
  }
  return cache.value
}

function save(c: Cache) {
  try {
    localStorage.setItem(KEY, JSON.stringify(c))
  } catch {
    /* storage full or blocked */
  }
  window.dispatchEvent(new Event(EVENT))
}

/** After reading the account: the cards of these owners, and who is linked to each child. */
export function storeCards(owners: Record<string, string[]>, fetched: Record<string, CustomCard[]>) {
  const c = loadCards()
  const cards = { ...c.cards }
  for (const [ownerUid, list] of Object.entries(fetched)) {
    for (const [id, card] of Object.entries(cards)) if (card.ownerUid === ownerUid) delete cards[id]
    for (const card of list) cards[card.id] = card
  }
  // Cards of grown-ups no longer linked to any child on this device are dropped.
  const linked = new Set(Object.values(owners).flat())
  for (const [id, card] of Object.entries(cards)) if (!linked.has(card.ownerUid)) delete cards[id]
  save({ cards, owners, at: Date.now() })
}

/** A card was saved or deleted on this device: show the change at once. */
export function putLocalCard(card: CustomCard) {
  const c = loadCards()
  save({ ...c, cards: { ...c.cards, [card.id]: card } })
}
export function dropLocalCard(id: string) {
  const c = loadCards()
  const cards = { ...c.cards }
  delete cards[id]
  save({ ...c, cards })
}

/** Signing out: other grown-ups' cards leave the device. */
export function clearCards() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* storage blocked */
  }
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(fn: () => void) {
  window.addEventListener(EVENT, fn)
  window.addEventListener('storage', fn)
  return () => {
    window.removeEventListener(EVENT, fn)
    window.removeEventListener('storage', fn)
  }
}

export const useCardCache = () => useSyncExternalStore(subscribe, loadCards)

/** Cards of one lesson that this child may see, oldest first. */
export function cardsFor(c: Cache, lessonId: string, childId: string | null): CustomCard[] {
  const owners = childId ? c.owners[childId] : undefined
  if (!owners?.length) return []
  return Object.values(c.cards)
    .filter((x) => x.lessonId === lessonId && owners.includes(x.ownerUid))
    .sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id))
}

// ---- cards as quiz questions ----

/** Quiz item id of a card. It never changes, so spaced repetition remembers it. */
export const cardItemId = (card: Pick<CustomCard, 'lessonId' | 'id'>) => `${card.lessonId}:t-${card.id}`
const CARD_ITEM = /^(.+:\d+):t-([A-Za-z0-9_-]+)$/

/** Pictures used as wrong choices when a lesson has few cards. */
const POOL = ['🍎', '🐟', '🌳', '🏠', '⚽', '🐄', '🌙', '🚗', '🐱', '🌸', '🥭', '🦆', '☂️', '🐘', '🍌', '⭐']

/** A small number from a text, so the same card always gets the same wrong choices. */
function hash(s: string) {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0
  return h
}

function pickOthers<T>(list: T[], n: number, seed: string): T[] {
  const sorted = [...list].sort((a, b) => hash(seed + String(a)) - hash(seed + String(b)))
  return sorted.slice(0, n)
}

/**
 * One question per card. A card with a picture: hear or read the word, find the picture.
 * A card without one: hear the word and pick it from the lesson's other card words
 * (needs at least one other card).
 */
export function cardQuizItems(cards: CustomCard[]): QuizItem[] {
  const items: QuizItem[] = []
  for (const card of cards) {
    const id = cardItemId(card)
    const say = { text: card.word, lang: card.lang }
    if (card.emoji) {
      const others = [...new Set([...cards.map((c) => c.emoji).filter((e): e is string => !!e), ...POOL])].filter((e) => e !== card.emoji)
      const wrong = pickOthers(others, 3, id)
      items.push({
        id,
        prompt: { bn: 'কোন ছবিটা?', en: 'Which picture is it?' },
        say,
        show: { text: card.word },
        choices: [{ pic: { emoji: card.emoji } }, ...wrong.map((e) => ({ pic: { emoji: e } }))],
        answer: 0,
      })
    } else {
      const others = [...new Set(cards.map((c) => c.word))].filter((w) => w !== card.word)
      if (others.length === 0) continue
      const wrong = pickOthers(others, 3, id)
      items.push({
        id,
        prompt: { bn: 'শুনে শব্দটা বাছো', en: 'Listen and pick the word' },
        say,
        ...(card.meaning ? { show: { text: card.meaning } } : {}),
        choices: [{ text: card.word }, ...wrong.map((w) => ({ text: w }))],
        answer: 0,
      })
    }
  }
  return items
}

/** A card's question by its item id (daily review), from the cards on this device. */
export function cardQuizItemById(itemId: string): QuizItem | undefined {
  const m = CARD_ITEM.exec(itemId)
  if (!m) return undefined
  const c = loadCards()
  const card = c.cards[m[2]]
  if (!card || card.lessonId !== m[1]) return undefined
  const siblings = Object.values(c.cards).filter((x) => x.lessonId === card.lessonId && x.ownerUid === card.ownerUid)
  return cardQuizItems(siblings).find((q) => q.id === itemId)
}

/** Keeps one picture (the first grapheme) from what was typed or pasted. */
export function firstEmoji(s: string): string {
  const t = s.trim()
  if (!t) return ''
  const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => { segment(s: string): Iterable<{ segment: string }> } }).Segmenter
  if (Seg) for (const g of new Seg(undefined, { granularity: 'grapheme' }).segment(t)) return g.segment
  return [...t][0]
}
