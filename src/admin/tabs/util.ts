import { useEffect, useState } from 'react'
import type { Col } from '../charts'
import { loadItemRatings, loadStudents, type Student } from '../data'
export { toBn } from '../labels'

export type KV = { key: string; label: string; value: number }

/** A count map ({key: n}) as rows for a BarList or a table. */
export const mapRows = (m: Record<string, number> | undefined, label: (k: string) => string = (k) => k): KV[] => Object.entries(m ?? {}).map(([k, v]) => ({ key: k, label: label(k), value: v }))

/** Two columns: a name and a number. */
export const kvCols = (name: string, valueName: string, format?: (n: number) => string): Col<KV>[] => [
  { key: 'label', label: name, value: (r) => r.label },
  { key: 'value', label: valueName, value: (r) => r.value, render: format ? (r) => format(r.value) : undefined, num: true },
]

/** Adds count maps together. */
export function addMaps(...ms: (Record<string, number> | undefined)[]) {
  const out: Record<string, number> = {}
  for (const m of ms) for (const [k, v] of Object.entries(m ?? {})) out[k] = (out[k] ?? 0) + v
  return out
}

/** Registered learners, read once per browser session. */
export function useStudents() {
  const [list, setList] = useState<Student[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    loadStudents()
      .then(setList)
      .catch((e: Error) => setError(e.message))
  }, [])
  return { list, error }
}

/** Question and level difficulty ratings, or an empty map before the daily job has rated anything. */
export function useItemRatings() {
  const [items, setItems] = useState<Record<string, [number, number]>>({})
  useEffect(() => {
    loadItemRatings()
      .then((d) => setItems(d?.items ?? {}))
      .catch(() => setItems({}))
  }, [])
  return items
}
