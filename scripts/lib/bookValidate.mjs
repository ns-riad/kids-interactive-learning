/**
 * Checks on a generated book before it is written: the same rules content.test.ts applies to every book,
 * plus the project's text rules. Returns a list of problems (empty when the book is fine).
 */
const EM_DASH = '\u2014'

export function validateGenerated(book, lessons) {
  const errors = []
  const warn = []
  if (!/^c[1-5]-(bangla|english|math|science|bgs|religion)$/.test(book.id)) errors.push(`Book id "${book.id}" is not c<1-5>-<subject>.`)
  if (book.toc.length === 0) errors.push('The book has no chapters.')
  if (book.lastPage + book.pdfPageOffset > book.pdfPages) errors.push(`Last page ${book.lastPage} + offset ${book.pdfPageOffset} is past the PDF's ${book.pdfPages} pages.`)
  for (let i = 1; i < book.toc.length; i++)
    if (book.toc[i].start <= book.toc[i - 1].start) errors.push(`Chapter ${book.toc[i].no} starts on page ${book.toc[i].start}, not after chapter ${book.toc[i - 1].no}.`)
  if (book.toc.some((t) => t.start > book.lastPage)) errors.push('A chapter starts after the last page.')
  const ids = new Set()
  for (const t of book.toc) {
    const l = lessons[t.no]
    if (!l) {
      errors.push(`Chapter ${t.no} has no content.`)
      continue
    }
    const quiz = l.quiz ?? []
    if (quiz.length < 5) warn.push(`Chapter ${t.no} (${t.title.bn}) has only ${quiz.length} questions.`)
    for (const q of quiz) {
      if (!q.id.startsWith(`${book.id}:${t.no}:`)) errors.push(`Question ${q.id} is not under lesson ${book.id}:${t.no}.`)
      if (ids.has(q.id)) errors.push(`Question id ${q.id} is used twice.`)
      ids.add(q.id)
      if (q.choices.length < 2) errors.push(`Question ${q.id} has fewer than 2 choices.`)
      if (q.answer < 0 || q.answer >= q.choices.length) errors.push(`Question ${q.id} has no valid answer.`)
      const keys = q.choices.map((c) => JSON.stringify(c))
      if (new Set(keys).size !== keys.length) errors.push(`Question ${q.id} repeats a choice.`)
    }
    for (const s of l.steps) if (s.kind === 'draw' && s.pages.some((p) => p < 1 || p > book.lastPage)) errors.push(`Chapter ${t.no} draws on a page outside the book.`)
  }
  const text = JSON.stringify({ book, lessons })
  if (text.includes(EM_DASH)) errors.push('The content contains a long em dash.')
  return { errors, warnings: warn }
}

/** What changed between the published edition and this one, for the report and the admin review. */
export function diffEditions(oldBook, oldLessons, book, lessons) {
  if (!oldBook) return { firstEdition: true }
  const oldIds = new Set(Object.values(oldLessons ?? {}).flatMap((l) => (l.quiz ?? []).map((q) => q.id)))
  const newIds = new Set(Object.values(lessons).flatMap((l) => (l.quiz ?? []).map((q) => q.id)))
  const titles = (b) => b.toc.map((t) => `${t.start}:${t.title.bn}`)
  const before = new Set(titles(oldBook))
  const after = new Set(titles(book))
  return {
    firstEdition: false,
    pages: { before: oldBook.lastPage, after: book.lastPage },
    chaptersAdded: [...after].filter((t) => !before.has(t)),
    chaptersRemoved: [...before].filter((t) => !after.has(t)),
    questionsKept: [...newIds].filter((id) => oldIds.has(id)).length,
    questionsAdded: [...newIds].filter((id) => !oldIds.has(id)).length,
    questionsRemoved: [...oldIds].filter((id) => !newIds.has(id)).length,
  }
}
