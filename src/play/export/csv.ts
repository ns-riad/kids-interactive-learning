/** CSV files that open correctly in Excel, Google Sheets and Numbers, Bangla included. */
import type { Cell, Table } from './tables'

/**
 * Text a spreadsheet would run as a formula (=, +, -, @, tab, return at the start) gets a
 * leading apostrophe, so a player's name can never run as a formula. Numbers stay numbers.
 */
export function safeText(v: string): string {
  return /^[=+\-@\t\r]/.test(v) ? `'${v}` : v
}

function cell(v: Cell): string {
  if (v === null || v === undefined) return ''
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : ''
  if (typeof v === 'boolean') return v ? 'Yes' : 'No'
  const s = safeText(String(v))
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** UTF-8 with a byte-order mark, so Excel shows Bangla text instead of garbled letters. */
export function toCsv(t: Table): string {
  const lines = [t.columns.map((c) => cell(c.header)), ...t.rows.map((r) => r.map(cell))]
  return '﻿' + lines.map((l) => l.join(',')).join('\r\n') + '\r\n'
}

/** All tables in one file, one after another with a title line each. */
export function toCombinedCsv(tables: Table[]): string {
  const parts = tables.map((t) => [cell(t.name), t.columns.map((c) => cell(c.header)).join(','), ...t.rows.map((r) => r.map(cell).join(','))].join('\r\n'))
  return '﻿' + parts.join('\r\n\r\n') + '\r\n'
}

export function download(name: string, data: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** A safe file name from a quiz title (keeps Bangla letters). */
export const fileName = (title: string, part: string, ext: string) =>
  `${(title || 'quiz').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60)} - ${part}.${ext}`
