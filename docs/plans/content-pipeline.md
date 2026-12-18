# Textbook pipeline: from a PDF to a live book

Part of the [master plan](../../MASTERPLAN.md). Started and first version done on 2026-12-18.

## Why

NCTB editions change every year. The Class 1 to 4 lessons were written by hand, and writing every page, step
and quiz again each year (by hand or with an AI) costs too much. The pipeline turns a textbook PDF into a
complete book on the site:

- page images and the cover;
- chapters;
- interactive steps and quizzes;
- parent notes.

You can run it with one local command, or from the admin dashboard on any device.

Owner decisions (2026-12-18):

- **Hybrid content, cached.** A free rule-based generator always runs. An optional AI pass (`--ai`) improves
  each chapter once. It runs again only for chapters whose text changed.
- **Only new books.** The hand-written Class 1 to 4 lessons stay. Replacing one of them needs `--replace` or
  a tick in the admin panel.
- **Draft, then publish.** An upload from the admin panel becomes a draft branch. The site changes only when
  Publish is pressed.

## How to use it

### On a computer

```
npm run book:build -- "books/class5/<file>.pdf"     # one book (class from the folder, subject from the name)
npm run book:build -- --class 5                     # every PDF in books/class5/
npm run book:build -- "<pdf>" --dry-run             # build into .book-cache/dry-run/, the site is not changed
npm run book:build -- "<pdf>" --ai                  # also improve each chapter with the AI pass
npm run book:check                                  # detection check against the 18 hand-made books
```

**Tools.**

- Install the tools once: `brew install ghostscript imagemagick tesseract webp`.
- The Bangla and English OCR models (tessdata_best) download themselves into `.book-cache/tessdata` on the
  first run.
- OCR results are cached per page image, so a second run takes seconds.

**When detection is off.** You can override it:

- `--toc <file>`: one line per chapter, `start | Bangla title | English title`.
- `--offset <n>`
- `--last-page <n>`

**The AI pass.**

- It needs `ant auth login`, or `ANTHROPIC_API_KEY` in `.env.local` (the key is never printed).
- Its results are kept in `content-cache/ai/`. Commit that folder: a later run then costs nothing.

### From the admin dashboard (`#/admin/content`)

1. **Connection (once per browser).**
   - Paste a fine-grained GitHub token for this repository, with **Contents: Read and write** and
     **Actions: Read and write**.
   - The token stays in that browser's local storage only. "Forget the token" removes it.
2. **Upload a book.**
   - Drop the PDF and check the class, subject and year.
   - Optionally tick "Improve with AI".
   - The page shows each stage until the draft is ready. It usually takes 5 to 15 minutes.
3. **Review the draft.**
   - Read the checks and warnings.
   - Correct chapter titles (Bangla and English) and start pages.
   - Edit, remove or add quiz questions; tap a choice to make it the right answer.
   - Save. Publishing stays blocked until the red checks are fixed: every lesson needs at least 5 questions,
     start pages must go up, and no choice may repeat.
4. **Publish.**
   - The draft is merged into `main`.
   - "Deploy to GitHub Pages" runs the tests and puts the book live.
   - Discard deletes the draft instead.
5. **History.** Any older published version of a book can be restored. That is one new commit on `main`.

**One-time setup for the owner.**

- Push `.github/workflows/book-pipeline.yml` to `main`.
- Optionally add the repository secret `ANTHROPIC_API_KEY` for the AI pass.
- GitHub Actions minutes are free for a public repository.
- Nothing runs on Firebase, so the site stays on the free Spark plan.

## How it works

```
PDF -> pages (Ghostscript, WebP) + cover
    -> OCR per page (Tesseract ben+eng, TSV with boxes; footer and header strips read again at 3x)
    -> structure: page offset (vote on printed page numbers), contents page (three OCR passes merged),
       chapters (two-level lists, two columns, misread numbers placed by page headings), last page
    -> spelling fix (lexicon from the hand-checked lessons + OCR confusion pairs)
    -> rule-based steps and quiz per chapter (+ optional AI pass, cached)
    -> checks -> src/content/generated/<id>/{book,lessons,report}.json
```

**On the site.**

- `src/content/generated/index.ts` finds every `<id>/book.json` and `lessons.json` with `import.meta.glob`, so
  adding a book changes no shared file.
- `books.ts` and `index.ts` merge these books with the hand-written ones. A generated book with the id of a
  hand-written one replaces it.
- Every reader feature works unchanged: the book map, page jump, Contents, drawing on pages, steps, quiz,
  grades and review.

**Question ids** are `<book>:<chapter>:<kind>-<hash of the question>`. They stay the same when the text does not
change, so children's review history carries over to a new edition.

**The admin panel** talks to GitHub from the browser, because there is no server:

- **Upload:** commits the PDF as `source.pdf` to a short-lived branch `book-upload/<request>`. Browsers cannot
  upload release files, so a branch is used instead.
- **Build:** starts `book-pipeline.yml`. The workflow builds the book, commits it to `content/<id>` and deletes
  the upload branch.
- **Publish:** merges the draft branch through the merges API.
- **History:** restores a book's folders from an older commit through the trees API.

## Files

| What | Where |
|---|---|
| Master script | `scripts/book-build.mjs` (`npm run book:build`) |
| OCR | `scripts/lib/bookOcr.mjs` |
| Page numbers, contents, chapters | `scripts/lib/bookStructure.mjs` |
| Bangla spelling fixes | `scripts/lib/bnSpell.mjs` |
| Steps, quizzes, parent notes | `scripts/lib/bookGenerate.mjs` |
| AI pass | `scripts/lib/bookAi.mjs` (model `claude-opus-5-5`, structured output, cache in `content-cache/ai/`) |
| Checks and edition diff | `scripts/lib/bookValidate.mjs` |
| Detection check | `scripts/book-check.mjs` (`npm run book:check`) |
| Tests | `scripts/lib/bookPipeline.test.mjs`, `src/admin/content/meta.test.ts` |
| Workflow | `.github/workflows/book-pipeline.yml` |
| Admin section | `src/admin/content/` (Content, Upload, Draft, History, Settings, `github.ts`, `meta.ts`, `repo.ts`) |
| Generated books | `src/content/generated/<id>/` |

## Status

- [x] Data format and loading of generated books, with no shared file to edit (2026-12-18)
- [x] Master script with resumable stages, page-hash OCR cache and dry run (2026-12-18)
- [x] Detection checked against the 18 hand-made books (2026-12-18):
  - 11 match exactly: Class 2 Maths; Class 3 Bangla, Maths, Science, Global Studies and Religion; Class 4
    Bangla, Maths, Science, Global Studies and Religion.
  - Class 4 English has one extra chapter: a two-line title is split in two.
  - Class 1 and 2 lesson splits were chosen by hand, and those books stay hand-written.
- [x] Class 5 Bangla (`c5-bangla`) built from its PDF (2026-12-18):
  - 23 chapters, all start pages match the printed contents;
  - 200 questions and 45 steps;
  - edition 2026.
- [x] GitHub workflow for builds from the admin panel (2026-12-18)
- [x] Admin Content section (2026-12-18):
  - books by class with status;
  - upload with live stages;
  - draft review and editing;
  - publish and discard;
  - history with restore;
  - GitHub connection.
- [ ] First real run of the workflow on GitHub (needs the workflow on `main` and a token)
- [ ] AI pass on a real book (needs `ant auth login` or the API key); until then, English chapter titles of
      Bangla books repeat the Bangla title and can be typed in the draft review
- [ ] Owner review of `c5-bangla` against the printed book before publishing
- [ ] Other Class 5 books when their PDFs are supplied
- [ ] Better detection for books with units that hold lessons (Class 3 English: 30 of 41 starts found)
- [ ] OCR sometimes drops a danda (।), joining two sentences in one quiz line; the draft review can fix it
- [ ] Later: merge or split chapters in the draft review, rebuild a draft with corrected chapters, edit the
      key-idea lines
