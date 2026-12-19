# Story books: a reading corner that counts toward the rating

Part of the [master plan](../../MASTERPLAN.md). Status: **planned, not started** (owner's idea, 2026-12-19). This
file is written so that any developer or coding assistant can build it phase by phase without the original
discussion. Tick the checkboxes in section 9 as work is done, and update MASTERPLAN.md and docs/HISTORY.md in the
same change. Read [learning-rating.md](learning-rating.md) first: reading becomes a branch of the rating.

---

## 1. Goal

A collection of picture story books in Bangla and English for Pre-School to Class 5, read on the site with the
same reader feel as the textbooks: pages, read-aloud voice, tap a word to hear it, a few questions at the end.
Reading counts toward the **Khelaghor Learning Rating** as its own branch, so a child who reads is rewarded the
same way as one who does quizzes and puzzles.

## 2. Standing rules that apply

- Free, Spark plan only, works offline once a book was opened (same runtime cache as book pages).
- Children: nickname only; no new personal data. Reading activity goes in the existing session (`activity.ts`).
- Professional look: lucide icons, no decorative emoji in chrome, Bangla never clipped, both languages at once,
  Bangla digits in Bangla mode. No long em dash anywhere.
- Every book's licence and credit is recorded (`CREDITS.md` and on the book's first page).

## 3. Where the stories come from

Only openly licensed or own-written stories. Candidate sources (check each book's own licence before import):

| Source | Licence | Notes |
|---|---|---|
| StoryWeaver (Pratham Books) | mostly CC BY 4.0 | Large Bangla and English collection, levels 1 to 4, illustrations included |
| Global Digital Library | CC BY / CC BY-SA mostly | Bangla titles, reading levels |
| African Storybook | CC BY 4.0 | English; good for early readers |
| Stories written for the site (owner or teachers) | site's own | Can follow NCTB themes and Bangladeshi settings |

Record per book: source URL, authors, illustrators, translator, licence, any changes made. CC BY-SA books must
keep the same licence for the changed version.

## 4. Content model

New folder `src/content/stories/`, one folder per book: `src/content/stories/<id>/story.json` plus page images in
`public/stories/<id>/` (WebP, 1200 px wide, like the textbook pages). A registry `src/content/stories/index.ts`
loads them lazily, like `src/content/generated/index.ts`.

```ts
type Story = {
  id: string                    // 'sw-12345-bn'
  title: Bi
  lang: 'bn' | 'en'             // the language of the text
  level: 0 | 1 | 2 | 3 | 4      // reading level (0 = picture book, 4 = chapter-like), not the same as class
  classes: ClassNo[]            // who it suits, for the shelf
  words: number                 // word count, for reading points
  pages: { image: string; text: string; audio?: string }[]
  questions: QuizItem[]         // 3 to 6 comprehension questions, the existing quiz item shape
  credit: { source: string; url: string; authors: string[]; illustrators: string[]; licence: string; changed?: string }
  tags: Bi[]                    // animals, family, science, festivals ...
}
```

Comprehension questions use the existing `QuizItem` shape, so `QuizSession` and the spaced-repetition cards work
unchanged. Question ids: `st-<storyId>:<n>`.

An import script `scripts/import-story.mjs` (like `book:import`): reads a StoryWeaver or GDL export (EPUB or their
JSON), writes `story.json` and the WebP pages, fills `credit`, and leaves `questions` empty for an author pass.
Questions are written by the owner, or drafted with the cached AI pass of the textbook pipeline
(`content-cache/ai/`), then checked by a person.

## 5. Pages and features

| Route | What |
|---|---|
| `#/stories` | The reading shelf: filters by level, language and class; "Continue reading"; books read get a ribbon |
| `#/stories/<id>` | Reader: one page at a time (two on wide screens), swipe or arrows, read-aloud with the word highlighted, tap a word to hear it, a "read to me / I read" switch |
| `#/stories/<id>/quiz` | The comprehension questions with the normal quiz session |

- Voice: ElevenLabs clips per page when the monthly quota allows (`npm run voices -- --stories`), device voice
  otherwise, as in [voice.md](voice.md).
- Achievements: a "Bookworm" achievement (books finished: 1, 5, 15, 40, 100) and a "Word explorer" one (words read).
- Home: a ninth shortcut, or a "Stories" row on the shelf; keep the homepage fitting one screen.
- Parents and teachers: books read and comprehension scores in the gradebook and the progress report.

## 6. Progress data

`KidProgress.reading?: Record<storyId, { pages: number; finishedAt?: number; heard: boolean; minutes: number; best?: number }>`
merged across devices like `lessons` (the larger page count and best score win). A story is "read" when the last
page was reached and at least 60% of the expected reading time passed (words / 60 per minute for level 0 to 2,
words / 90 for 3 and 4), so flicking through does not count.

Activity session: `reading: { storyId: { pages, done } }` with a cap (add to `CAPS`, the rules and the daily job's
sums). Admin dashboard: a Reading card on the Learning tab.

## 7. Rating: the reading branch

Follow section 11 of [learning-rating.md](learning-rating.md):

- **Skill (Glicko-2)**: each first-try comprehension answer is a game against the question. Prior difficulty:
  1350 + 75 x level. The nightly job calibrates them like quiz questions (ids `st-...` go through `rateDay`).
- **Progress (composite)**: books finished (ref 60), words read (ref 40,000), minutes read (ref 900), share of
  levels tried, consistency (shared with the other branches). Proposed weights: 30, 25, 15, 10, 20.
- **Overall**: suggested class weights with reading: Pre-School and Class 1: textbook 45, Creative zone 40,
  reading 15; Class 2: 45 / 35 / 20; Classes 3 to 5: 50 / 30 / 20. The owner decides.
- Board: a "Reading" sort and column; rules and indexes for the new field.

## 8. Risks

- Licences: import only after reading each book's licence page; keep credits on the first page.
- Size: 100 books x 16 pages x 120 KB is about 190 MB of images; keep them out of the precache and cached on first
  view, like the textbook pages.
- Fake reading: the time rule in section 6, and only comprehension answers move the skill.

## 9. Phases

| Phase | Work | Done when |
|---|---|---|
| [ ] 1 | Content model, import script, 20 books (10 Bangla, 10 English) across levels 0 to 3 with credits | `npm run story:import` makes a book that passes a content check |
| [ ] 2 | Shelf, reader, read-aloud, tap a word, progress, offline cache | Read a book on a phone offline in both languages |
| [ ] 3 | Comprehension quizzes, achievements, gradebook and report | Questions on every book; achievements unlock |
| [ ] 4 | Reading branch in the rating (section 7), board column, method page | Rating moves with reading answers; tests and rules tests pass |
| [ ] 5 | 100+ books, teacher picks per class, a "story of the week" | Shelf full for every class |

Checks: `npx tsc -b`, `npx vitest run`, `npm run lint`, `npm run build`, `npm run test:rules` when rules change,
and a look at 390 px and 1280 px in Bangla and English.
