// Builds a printable progress report (HTML and PDF) from the plan files and the content in the code.
//
//   npm run report            writes docs/reports/progress-report.html and .pdf
//
// Sources: MASTERPLAN.md (status tree, next up), docs/plans/*.md, docs/archive/*.md and docs/archive/academy-play/IMPLEMENTATION_PROGRESS.md
// (checklists), docs/HISTORY.md (milestones), and the lesson content itself (counted, not estimated).
// The PDF is printed with Google Chrome (set CHROME=/path/to/chrome if it is elsewhere).
import './ts-resolve.mjs'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = new URL('..', import.meta.url).pathname
const OUT = join(ROOT, 'docs/reports')
const read = (p) => readFileSync(join(ROOT, p), 'utf8')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** Inline markdown that the plans use: `code`, **bold**, [text](link). */
const md = (s) =>
  esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')

// ---------- plan checklists ----------
function checklist(path) {
  const text = read(path)
  const title = (text.match(/^# (.+)$/m) ?? [, path])[1]
  const items = []
  let section = ''
  let last = null
  for (const line of text.split('\n')) {
    const h = line.match(/^#{2,4} (.+)$/)
    if (h) section = h[1]
    // a phase table row: | [x] A | work | done when |
    const t = line.match(/^\|\s*\[( |x|~)\]\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|/)
    if (t) {
      items.push({ done: t[1] === 'x', partly: t[1] === '~', text: `Phase ${t[2]}: ${t[3]}`, section, indent: 0 })
      last = null
      continue
    }
    const m = line.match(/^(\s*)- \[( |x|~)\] (.+)$/)
    if (m) {
      last = { done: m[2] === 'x', partly: m[2] === '~', text: m[3], section, indent: m[1].length }
      items.push(last)
      continue
    }
    // a wrapped item continues on lines indented deeper than its dash
    const cont = line.match(/^(\s+)(\S.*)$/)
    if (last && cont && cont[1].length > last.indent && !/^\s*[-*] /.test(line)) last.text += ' ' + cont[2]
    else last = null
  }
  return { path, title, items }
}
// Current plans first, then the finished ones kept in docs/archive (their done items still count).
const mdIn = (dir) =>
  readdirSync(join(ROOT, dir))
    .filter((f) => f.endsWith('.md') && f !== 'README.md')
    .map((f) => `${dir}/${f}`)
const planFiles = [...mdIn('docs/plans'), ...mdIn('docs/archive'), 'docs/archive/academy-play/IMPLEMENTATION_PROGRESS.md'].filter((p) => existsSync(join(ROOT, p)))
const plans = planFiles.map(checklist).filter((p) => p.items.length)

// ---------- master plan ----------
const master = read('MASTERPLAN.md')
const updated = (master.match(/Last updated: ([0-9-]+)/) ?? [, ''])[1]
const tree = (master.match(/```\nKhelaghor(?: Kids)?\n([\s\S]*?)```/) ?? [, ''])[1]
  .split('\n')
  .filter(Boolean)
  .map((line) => {
    const m = line.match(/^[│├└─\s]*(.+?)\s*\.{2,}\s*\[( |x|~)\]\s*(.*)$/)
    if (!m) return null
    return { depth: Math.max(0, line.search(/[├└]/)) / 4, name: m[1], status: m[2], plan: m[3] }
  })
  .filter(Boolean)
const nextUp = [...(master.match(/## \d+\. Next up[^\n]*\n([\s\S]*?)\n## /) ?? [, ''])[1].matchAll(/^\d+\. \*\*(.+?)\*\*:?\s*([^\n]*(?:\n {3}[^\n]+)*)/gm)].map((m) => ({
  title: m[1].replace(/:$/, ''),
  body: m[2].replace(/\s+/g, ' ').trim(),
}))
// Only the Milestones table (the commit list below it has three columns). Backticks are kept as code.
const milestones = [
  ...read('docs/HISTORY.md')
    .split('## All commits')[0]
    .matchAll(/^\| (\d{4}-\d\d-\d\d) \| ([^|]+?) \|$/gm),
].map((m) => ({ date: m[1], text: m[2].trim() }))

// ---------- versions (src/content/site/releases.ts) and the version note at the top of MASTERPLAN.md ----------
const { releases } = await import(join(ROOT, 'src/content/site/releases.ts'))
const current = releases[0]
const versionNote = (master.match(/\n(\*\*Version [\s\S]*?)\n\n/) ?? [, ''])[1].replace(/\s+/g, ' ').trim()

// ---------- content counted from the code ----------
const { books, lessonsOf } = await import(join(ROOT, 'src/content/curriculum/index.ts'))
const bookRows = books.map((b) => {
  const ls = lessonsOf(b)
  const n = (f) => ls.filter(f).length
  return {
    title: `Class ${b.classNo} ${b.subject[0].toUpperCase()}${b.subject.slice(1)}`,
    lessons: ls.length,
    steps: n((l) => l.content?.steps?.length),
    quiz: n((l) => l.content?.quiz?.length),
    questions: ls.reduce((s, l) => s + (l.content?.quiz?.length ?? 0), 0),
    notes: n((l) => l.content?.teacherNotes),
    explore: n((l) => l.content?.explore?.length),
  }
})
const sum = (k) => bookRows.reduce((s, r) => s + r[k], 0)
const commits = (() => {
  try {
    return Number(execFileSync('git', ['rev-list', '--count', 'HEAD'], { cwd: ROOT }).toString().trim())
  } catch {
    return null
  }
})()

// ---------- numbers for the cover ----------
const allItems = plans.flatMap((p) => p.items)
const done = allItems.filter((i) => i.done).length
const modules = tree.filter((t) => t.depth === 0)
const modDone = modules.filter((t) => t.status === 'x').length

// ---------- pieces ----------
const STATUS = {
  x: { label: 'Done', cls: 'ok' },
  '~': { label: 'In progress', cls: 'part' },
  ' ': { label: 'Not started', cls: 'todo' },
}
const bar = (value, total, label = `${value} of ${total}`) => {
  const share = total ? value / total : 0
  return `<div class="bar" role="img" aria-label="${esc(label)}"><div class="fill" style="width:${(share * 100).toFixed(1)}%"></div></div><span class="num">${esc(label)}</span>`
}
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0)

const planRows = plans
  .map((p) => {
    const d = p.items.filter((i) => i.done).length
    return `<tr><td class="name">${esc(p.title)}<div class="sub">${esc(p.path)}</div></td><td class="barcell">${bar(d, p.items.length, `${d} of ${p.items.length} (${pct(d, p.items.length)}%)`)}</td></tr>`
  })
  .join('')

const treeRows = tree.map((t) => `<li class="d${t.depth}"><span class="chip ${STATUS[t.status].cls}">${STATUS[t.status].label}</span><span>${esc(t.name)}</span></li>`).join('')

const bookTable = bookRows
  .map(
    (r) => `<tr><td class="name">${esc(r.title)}</td><td class="c">${r.lessons}</td>
      <td class="barcell">${bar(r.steps, r.lessons)}</td><td class="barcell">${bar(r.notes, r.lessons)}</td>
      <td class="barcell">${bar(r.explore, r.lessons)}</td><td class="c">${r.questions.toLocaleString('en')}</td></tr>`,
  )
  .join('')

const openItems = plans
  .map((p) => {
    const open = p.items.filter((i) => !i.done)
    if (!open.length) return ''
    return `<div class="openplan"><h3>${esc(p.title)} <span class="sub">${open.length} open</span></h3><ul>${open.map((i) => `<li>${md(i.text)}</li>`).join('')}</ul></div>`
  })
  .join('')

const doneLists = plans
  .map((p) => {
    const d = p.items.filter((i) => i.done)
    if (!d.length) return ''
    return `<div class="openplan"><h3>${esc(p.title)} <span class="sub">${d.length} done</span></h3><ul class="donelist">${d.map((i) => `<li>${md(i.text)}</li>`).join('')}</ul></div>`
  })
  .join('')

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Khelaghor: progress report</title>
<style>
  @page { size: A4; margin: 14mm 14mm 16mm; }
  :root { --ink:#191919; --muted:#666; --line:#e6e2dc; --track:#ece8e2; --fill:#257de0; --ok:#008a17; --part:#b86e00; --todo:#8a8a8a; --accent:#f47230; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; color: var(--ink); margin: 0; font-size: 10.5pt; line-height: 1.45; }
  h1 { font-size: 26pt; margin: 0 0 2mm; letter-spacing: -.01em; }
  h2 { font-size: 14pt; margin: 9mm 0 3mm; padding-bottom: 1.5mm; border-bottom: 2px solid var(--accent); break-after: avoid; }
  h3 { font-size: 11pt; margin: 4mm 0 1.5mm; break-after: avoid; }
  .sub { color: var(--muted); font-size: 8.5pt; font-weight: normal; }
  .lead { color: var(--muted); font-size: 11pt; margin: 0 0 6mm; }
  .ver { font-size: 14pt; font-weight: 600; color: var(--accent); margin-left: 2mm; }
  .nowrap { white-space: nowrap; }
  .callout { border-left: 3px solid var(--accent); background: #fbf6f0; padding: 3mm 4mm; margin: 0 0 4mm; }
  .tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; margin: 5mm 0; }
  .tile { border: 1px solid var(--line); border-radius: 3mm; padding: 3.5mm; }
  .tile .v { font-size: 20pt; font-weight: 700; line-height: 1.1; }
  .tile .l { color: var(--muted); font-size: 9pt; }
  .overall { display:flex; align-items:center; gap: 3mm; margin: 3mm 0 0; }
  .bar { flex: 1; height: 3.2mm; background: var(--track); border-radius: 2mm; overflow: hidden; min-width: 20mm; }
  .fill { height: 100%; background: var(--fill); border-radius: 2mm; }
  .barcell { display: flex; align-items: center; gap: 2.5mm; }
  td.barcell { display: table-cell; }
  td.barcell > .bar { display: inline-block; width: 60%; vertical-align: middle; }
  .num { font-size: 8.5pt; color: var(--ink); white-space: nowrap; font-variant-numeric: tabular-nums; }
  td.barcell > .num { margin-left: 2mm; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; font-size: 8.5pt; color: var(--muted); font-weight: 600; padding: 1.5mm 1.5mm; border-bottom: 1px solid var(--line); }
  td { padding: 2mm 1.5mm; border-bottom: 1px solid var(--line); vertical-align: middle; }
  td.c, th.c { text-align: right; font-variant-numeric: tabular-nums; }
  td.name { width: 34%; }
  tr { break-inside: avoid; }
  .chip { display: inline-block; min-width: 21mm; text-align: center; font-size: 8pt; font-weight: 700; padding: .4mm 2mm; border-radius: 3mm; border: 1px solid; margin-right: 1.5mm; }
  .chip.ok { color: var(--ok); border-color: var(--ok); }
  .chip.part { color: var(--part); border-color: var(--part); }
  .chip.todo { color: var(--todo); border-color: var(--todo); }
  ul.tree { list-style: none; padding: 0; margin: 0; columns: 2; column-gap: 8mm; }
  ul.tree li { padding: 1mm 0; break-inside: avoid; display: flex; align-items: baseline; gap: 2mm; }
  ul.tree li .chip { flex: none; }
  ul.tree li.d0 { font-weight: 700; margin-top: 1.5mm; }
  ul.tree li.d1 { padding-left: 6mm; }
  ol.next { padding-left: 5mm; margin: 0; }
  ol.next li { margin: 0 0 2.5mm; break-inside: avoid; }
  .timeline { border-left: 2px solid var(--line); margin-left: 2mm; padding-left: 5mm; }
  .timeline div { position: relative; margin: 0 0 2.5mm; break-inside: avoid; }
  .timeline div::before { content: ""; position: absolute; left: -6.6mm; top: 1.6mm; width: 2.4mm; height: 2.4mm; border-radius: 50%; background: var(--fill); }
  .timeline b { font-variant-numeric: tabular-nums; margin-right: 2mm; }
  .cols { columns: 2; column-gap: 8mm; }
  .openplan { break-inside: avoid; }
  .openplan ul { margin: 0 0 2mm; padding-left: 4.5mm; }
  .openplan li { margin: 0 0 1mm; font-size: 9.5pt; }
  ul.donelist li { color: #333; }
  code { font-family: ui-monospace, Menlo, monospace; font-size: 8.5pt; background: #f4f1ec; padding: 0 1mm; border-radius: 1mm; }
  .pagebreak { break-before: page; }
  footer { margin-top: 8mm; color: var(--muted); font-size: 8.5pt; }
</style></head><body>
<h1>Khelaghor <span class="ver">version ${esc(current.version)}</span></h1>
<p class="lead">Progress report, ${esc(updated || new Date().toISOString().slice(0, 10))}. Current version ${esc(current.version)}. Interactive NCTB textbooks for Class 1 to 5, Pre-School, teaching tools and a live classroom quiz.</p>

<div class="tiles">
  <div class="tile"><div class="v">${modDone} / ${modules.length}</div><div class="l">modules finished</div></div>
  <div class="tile"><div class="v">${pct(done, allItems.length)}%</div><div class="l">plan items done (${done} of ${allItems.length})</div></div>
  <div class="tile"><div class="v">${sum('lessons')}</div><div class="l">textbook lessons, all with a quiz</div></div>
  <div class="tile"><div class="v">${sum('questions').toLocaleString('en')}</div><div class="l">quiz questions in the books</div></div>
</div>
<div class="overall"><b>All plan items</b>${bar(done, allItems.length, `${done} of ${allItems.length} done`)}</div>

<h2>Versions</h2>
${versionNote ? `<p class="callout">${md(versionNote)}</p>` : ''}
<table><thead><tr><th>Version</th><th>Released</th><th>What it is</th><th class="c">Notes on What's new</th></tr></thead><tbody>${releases
  .map(
    (r, i) =>
      `<tr><td class="name"><b>${esc(r.version)}</b>${i === 0 ? ' <span class="chip ok">Current</span>' : ''}</td><td class="nowrap">${esc(r.date)}</td><td><b>${esc(r.title.en)}</b><div class="sub">${esc(r.summary.en)}</div></td><td class="c">${r.notes.length}</td></tr>`,
  )
  .join('')}</tbody></table>

<h2>Modules at a glance</h2>
<ul class="tree">${treeRows}</ul>

<h2>Progress by plan</h2>
<table><thead><tr><th>Plan</th><th>Checklist items done</th></tr></thead><tbody>${planRows}</tbody></table>

<h2>Textbook content, counted from the code</h2>
<table><thead><tr><th>Book</th><th class="c">Lessons</th><th>Lessons with interactive steps</th><th>With teacher notes</th><th>With explore items</th><th class="c">Questions</th></tr></thead>
<tbody>${bookTable}</tbody></table>

<h2>Next up</h2>
<ol class="next">${nextUp.map((n) => `<li><b>${md(n.title)}</b>${n.body ? `: ${md(n.body)}` : ''}</li>`).join('')}</ol>

<h2>Timeline</h2>
<div class="timeline">${milestones.map((m) => `<div><b>${m.date}</b>${md(m.text)}</div>`).join('')}</div>
${commits ? `<p class="sub">${commits} commits so far. Every commit is listed in docs/HISTORY.md.</p>` : ''}

<h2 class="pagebreak">Still open, by plan</h2>
<div class="cols">${openItems || '<p>Nothing open.</p>'}</div>

<h2 class="pagebreak">Done, by plan</h2>
<div class="cols">${doneLists}</div>

<footer>Made by <code>npm run report</code> from MASTERPLAN.md, docs/plans, docs/archive and docs/HISTORY.md. The plan files are the source of truth; run the command again after they change.</footer>
</body></html>`

mkdirSync(OUT, { recursive: true })
const htmlPath = join(OUT, 'progress-report.html')
writeFileSync(htmlPath, html)
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const pdfPath = join(OUT, 'progress-report.pdf')
try {
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${pdfPath}`, `file://${htmlPath}`], { stdio: 'ignore' })
  console.log('Wrote', htmlPath, 'and', pdfPath)
} catch (e) {
  console.log('Wrote', htmlPath, '(PDF not made: Chrome not found or failed:', e.message, ')')
}
