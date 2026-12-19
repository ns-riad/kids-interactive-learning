/**
 * Export a report to the teacher's own Google Drive as a native Google Sheet.
 *
 * Permission asked: only `drive.file` (files this app creates or the teacher opens with it), the
 * narrowest Drive permission. The access token lives in memory only and is never stored or sent
 * anywhere except Google. Values are sent as RAW, so nothing a player typed can become a formula.
 *
 * Setup (once, by the site owner): see docs/archive/academy-play/DEPLOYMENT.md, "Google Sheets export".
 * Without it, Google answers with an error and the page says so; it never pretends to succeed.
 */
import { getApps, initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth'
import { firebaseConfig } from '../../lib/cloud/config'
import type { Cell, Table } from './tables'

const SCOPE = 'https://www.googleapis.com/auth/drive.file'
let token: { value: string; email: string; expires: number } | null = null

const sheetsAuth = () => getAuth(getApps().find((a) => a.name === 'sheets') ?? initializeApp(firebaseConfig, 'sheets'))

export const connectedEmail = () => (token && token.expires > Date.now() ? token.email : null)

/** Asks Google for permission (a pop-up). */
export async function connectGoogle(): Promise<string> {
  const provider = new GoogleAuthProvider()
  provider.addScope(SCOPE)
  provider.setCustomParameters({ prompt: 'select_account' })
  const res = await signInWithPopup(sheetsAuth(), provider)
  const cred = GoogleAuthProvider.credentialFromResult(res)
  if (!cred?.accessToken) throw new Error('Google did not give access to Sheets')
  token = { value: cred.accessToken, email: res.user.email ?? '', expires: Date.now() + 50 * 60 * 1000 }
  return token.email
}

/** Forgets the permission here and asks Google to revoke it. */
export async function disconnectGoogle() {
  const t = token?.value
  token = null
  if (t) await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(t)}`, { method: 'POST' }).catch(() => {})
  await signOut(sheetsAuth()).catch(() => {})
}

export class SheetsError extends Error {
  kind: 'notConnected' | 'notEnabled' | 'denied' | 'other'
  constructor(message: string, kind: SheetsError['kind']) {
    super(message)
    this.kind = kind
  }
}

async function call<T>(url: string, body: unknown): Promise<T> {
  if (!token || token.expires < Date.now()) throw new SheetsError('Connect your Google account first.', 'notConnected')
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token.value}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg: string = data?.error?.message ?? res.statusText
    if (res.status === 401) {
      token = null
      throw new SheetsError('Google sign-in expired. Connect again.', 'notConnected')
    }
    if (/has not been used|is disabled|SERVICE_DISABLED/i.test(msg))
      throw new SheetsError('The Google Sheets API is not switched on for this site yet. See the setup guide.', 'notEnabled')
    if (res.status === 403) throw new SheetsError(`Google refused: ${msg}`, 'denied')
    throw new SheetsError(`Google Sheets error: ${msg}`, 'other')
  }
  return data as T
}

const val = (c: Cell) => (c === null || c === undefined ? '' : c)

/** Adds the tables as sheets to a spreadsheet and fills them. */
async function fill(spreadsheetId: string, tables: Table[], sheetNames: string[], sheetIds: number[]) {
  await call(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`, {
    valueInputOption: 'RAW',
    data: tables.map((t, i) => ({
      range: `'${sheetNames[i].replace(/'/g, "''")}'!A1`,
      values: [t.columns.map((c) => c.header), ...t.rows.map((r) => r.map(val))],
    })),
  })
  await call(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, {
    requests: sheetIds.flatMap((sheetId, i) => [
      {
        repeatCell: {
          range: { sheetId, startRowIndex: 0, endRowIndex: 1 },
          cell: { userEnteredFormat: { textFormat: { bold: true, foregroundColor: { red: 1, green: 1, blue: 1 } }, backgroundColor: { red: 1, green: 0.54, blue: 0.24 } } },
          fields: 'userEnteredFormat(textFormat,backgroundColor)',
        },
      },
      {
        setBasicFilter: {
          filter: { range: { sheetId, startRowIndex: 0, endRowIndex: tables[i].rows.length + 1, startColumnIndex: 0, endColumnIndex: tables[i].columns.length } },
        },
      },
      { autoResizeDimensions: { dimensions: { sheetId, dimension: 'COLUMNS', startIndex: 0, endIndex: tables[i].columns.length } } },
    ]),
  })
}

type Created = { spreadsheetId: string; spreadsheetUrl: string; sheets: { properties: { sheetId: number; title: string } }[] }

/** Makes a new Google Sheet with one tab per table. Returns its link. */
export async function exportNew(title: string, tables: Table[]): Promise<{ id: string; url: string }> {
  const created = await call<Created>('https://sheets.googleapis.com/v4/spreadsheets', {
    properties: { title },
    sheets: tables.map((t) => ({ properties: { title: t.name, gridProperties: { frozenRowCount: 1 } } })),
  })
  await fill(
    created.spreadsheetId,
    tables,
    created.sheets.map((s) => s.properties.title),
    created.sheets.map((s) => s.properties.sheetId),
  )
  remember({ id: created.spreadsheetId, title, url: created.spreadsheetUrl })
  return { id: created.spreadsheetId, url: created.spreadsheetUrl }
}

/** Adds this report as new tabs to a sheet this site made before. */
export async function exportAppend(target: SavedSheet, label: string, tables: Table[]): Promise<{ url: string }> {
  const names = tables.map((t) => `${label} ${t.name}`.slice(0, 95))
  const res = await call<{ replies: { addSheet: { properties: { sheetId: number; title: string } } }[] }>(
    `https://sheets.googleapis.com/v4/spreadsheets/${target.id}:batchUpdate`,
    { requests: names.map((title) => ({ addSheet: { properties: { title, gridProperties: { frozenRowCount: 1 } } } })) },
  )
  await fill(
    target.id,
    tables,
    res.replies.map((r) => r.addSheet.properties.title),
    res.replies.map((r) => r.addSheet.properties.sheetId),
  )
  return { url: target.url }
}

// Sheets made from this browser, so a later report can be added to them.
export type SavedSheet = { id: string; title: string; url: string }
const KEY = 'khelaghor-play-sheets'
export function savedSheets(): SavedSheet[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}
function remember(s: SavedSheet) {
  localStorage.setItem(KEY, JSON.stringify([s, ...savedSheets().filter((x) => x.id !== s.id)].slice(0, 20)))
}
