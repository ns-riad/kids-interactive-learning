/**
 * A real Excel workbook (.xlsx), one sheet per table, with frozen header rows, filters, column
 * widths, number formats and colour scales. exceljs is loaded only when someone downloads.
 * Note: exceljs cannot draw native Excel charts; the printable report has the charts, and the
 * percentage columns here get coloured data bars instead.
 */
import { importOrReload } from '../../lib/newVersion'
import { safeText } from './csv'
import type { Table } from './tables'

const HEADER_FILL = 'FFFF8A3D' // the site's tiger orange
const STRIPE_FILL = 'FFFFF8EC' // cream

export async function buildWorkbook(tables: Table[], meta: { title: string; author: string }): Promise<ArrayBuffer> {
  const ExcelJS = (await importOrReload(() => import('exceljs'))).default
  const wb = new ExcelJS.Workbook()
  wb.creator = meta.author || 'Khelaghor'
  wb.title = meta.title
  wb.created = new Date()

  for (const t of tables) {
    const ws = wb.addWorksheet(t.name.slice(0, 31), { views: [{ state: 'frozen', ySplit: 1 }] })
    ws.columns = t.columns.map((c) => ({ header: c.header, width: c.width }))
    for (const row of t.rows) ws.addRow(row.map((v) => (typeof v === 'string' ? safeText(v) : v)))

    const header = ws.getRow(1)
    header.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_FILL } }
    header.alignment = { vertical: 'middle', wrapText: true }
    header.height = 30

    t.columns.forEach((c, i) => {
      const column = ws.getColumn(i + 1)
      if (c.type === 'pct' || c.type === 'sec') column.numFmt = '0.0'
      if (c.type === 'int') column.numFmt = '0'
      if (c.type === 'num2') column.numFmt = '0.00'
      if (c.type === 'text') column.alignment = { wrapText: c.width >= 24, vertical: 'top' }
    })
    for (let r = 2; r <= t.rows.length + 1; r += 2) {
      ws.getRow(r).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: STRIPE_FILL } }
    }

    if (t.rows.length && t.columns.length > 1) {
      ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: t.rows.length + 1, column: t.columns.length } }
    }

    // Data bars on percentage columns; red-to-green scale on per-question "Correct %".
    t.columns.forEach((c, i) => {
      if (c.type !== 'pct' || !t.rows.length) return
      const letter = ws.getColumn(i + 1).letter
      const ref = `${letter}2:${letter}${t.rows.length + 1}`
      if (c.header === 'Correct %' || c.header === 'Score %' || c.header === 'Accuracy %') {
        ws.addConditionalFormatting({
          ref,
          rules: [
            {
              type: 'colorScale',
              priority: 1,
              cfvo: [
                { type: 'num', value: 0 },
                { type: 'num', value: 50 },
                { type: 'num', value: 100 },
              ],
              color: [{ argb: 'FFF8A5A5' }, { argb: 'FFFFE08A' }, { argb: 'FF9EDBA8' }],
            },
          ],
        })
      } else {
        ws.addConditionalFormatting({
          ref,
          rules: [
            {
              type: 'dataBar',
              priority: 1,
              cfvo: [
                { type: 'num', value: 0 },
                { type: 'num', value: 100 },
              ],
              color: { argb: 'FF4AA8FF' },
            } as never,
          ],
        })
      }
    })
  }
  return (await wb.xlsx.writeBuffer()) as ArrayBuffer
}

/** Reads a workbook back (used by the tests to check the file is real and the numbers match). */
export async function readWorkbook(data: ArrayBuffer) {
  const ExcelJS = (await importOrReload(() => import('exceljs'))).default
  const wb = new ExcelJS.Workbook()
  await wb.xlsx.load(data)
  return wb
}
