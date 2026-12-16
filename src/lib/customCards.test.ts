import { describe, expect, it } from 'vitest'
import { lessonIdOfItem } from '../content/curriculum'
import { cardItemId, cardQuizItems, cardsFor, type CustomCard } from './customCards'

const card = (id: string, over: Partial<CustomCard> = {}): CustomCard => ({ id, ownerUid: 'teacher', lessonId: 'c1-bangla:19', word: `w-${id}`, lang: 'bn', createdAt: 1, ...over })

describe('teacher word cards', () => {
  it('question ids are stable and belong to the lesson', () => {
    const id = cardItemId(card('abc'))
    expect(id).toBe('c1-bangla:19:t-abc')
    expect(lessonIdOfItem(id)).toBe('c1-bangla:19')
  })

  it('a card with a picture asks to find it among four pictures, the same every time', () => {
    const [q] = cardQuizItems([card('a', { emoji: '🍌', word: 'কলা' })])
    expect(q.choices).toHaveLength(4)
    expect(q.choices[q.answer].pic).toEqual({ emoji: '🍌' })
    expect(new Set(q.choices.map((c) => (c.pic as { emoji: string }).emoji)).size).toBe(4)
    expect(q.say).toEqual({ text: 'কলা', lang: 'bn' })
    expect(cardQuizItems([card('a', { emoji: '🍌', word: 'কলা' })])[0]).toEqual(q)
  })

  it('a card without a picture needs another card to choose from', () => {
    expect(cardQuizItems([card('a')])).toHaveLength(0)
    const qs = cardQuizItems([card('a', { meaning: 'banana' }), card('b')])
    expect(qs).toHaveLength(2)
    expect(qs[0].choices.map((c) => c.text)).toEqual(['w-a', 'w-b'])
    expect(qs[0].show).toEqual({ text: 'banana' })
  })

  it('a child sees only the cards of grown-ups linked to them, for this lesson', () => {
    const cache = {
      cards: { a: card('a'), b: card('b', { ownerUid: 'stranger' }), c: card('c', { lessonId: 'c1-bangla:20' }), d: card('d', { ownerUid: 'parent', createdAt: 0 }) },
      owners: { k1: ['parent', 'teacher'] },
      at: 0,
    }
    expect(cardsFor(cache, 'c1-bangla:19', 'k1').map((c) => c.id)).toEqual(['d', 'a'])
    expect(cardsFor(cache, 'c1-bangla:19', 'k2')).toEqual([])
    expect(cardsFor(cache, 'c1-bangla:19', null)).toEqual([])
  })
})
