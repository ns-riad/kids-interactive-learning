# খেলাঘর (Khelaghor Kids)

A joyful learning website for children aged 1–10: **Bangla, English and early Math**, with pictures,
voice, rhymes, tracing, games, stars and a sticker book. Bangla first, international friendly.
Works on phones, can be installed as an app, and works offline.

## What's inside (version 1)

| Area | Activities |
|---|---|
| বাংলা | স্বরবর্ণ ও ব্যঞ্জনবর্ণ cards (letter + picture + word + voice) · Bangla numerals ০–২০ · letter tracing · hear & find · picture → letter |
| English | A–Z cards · tracing · hear & find · picture → letter |
| Math | counting · shapes · patterns · add & take away · odd one out · brain puzzles (sequences, missing number, balance) for 7–10 |
| Rhymes | 4 Bangla + 4 English rhymes, read aloud line by line with highlighting |
| Everyone | age filter (1–3 / 4–6 / 7–10), Bangla/English interface, stars, sticker book, break reminder, parent corner (behind a grown-up sum) |

## Run it locally

Requires Node.js 20.19+ (22 or 24 recommended).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve the production build
npm run lint
```

## Editing content (no React knowledge needed)

All lesson content is plain data in [`src/content/`](src/content/):

- `bangla-alphabet.ts`, `english-alphabet.ts`: letters, words, pictures (emoji)
- `numbers.ts`: number words
- `rhymes.ts`: rhymes (only use traditional/public-domain text or text you have permission for)
- `activities.ts`: the list of activities, their icons, titles and age bands
- `stickers.ts`: sticker rewards

Interface text (buttons, hints) is in [`src/i18n/strings.ts`](src/i18n/strings.ts).

### Fonts

All font settings are in [`src/fonts.css`](src/fonts.css): put the file in `public/fonts/`, add an
`@font-face` block, and list the font first in `--font-bangla`. Fonts whose licence forbids sharing
the file go in `public/fonts/licensed/`, which git ignores. If a font file is missing, the next
font in the list (Baloo Da 2, bundled) is used, so nothing breaks.

### Voice

The app speaks with the browser's text-to-speech. Many phones have **no Bangla voice**, so the real
plan is recorded human voice: drop MP3 files into `public/audio/`; see
[`public/audio/README.md`](public/audio/README.md) for file names. A clip, when present, always wins.

## Code map (for developers)

```
src/
  App.tsx                  routes (HashRouter, works on GitHub Pages without server config)
  content/                 lesson data (see above)
  i18n/                    interface strings + useT() hook
  lib/speech.ts            speak(): recorded clip → else Web Speech API
  lib/sfx.ts               Web Audio sound effects
  lib/progress/            ProgressStore interface + localStorage implementation + React context
  components/              Page, TopBar, Mascot, Quiz engine, LetterGallery, TraceCanvas, Celebrate, ...
  modules/                 bangla/, letters/ (shared by Bangla & English), math/, rhymes/
  pages/                   Home, ModuleHub, Stickers, Parents
```

Stack: Vite · React · TypeScript · Tailwind CSS v4 · Framer Motion · canvas-confetti · vite-plugin-pwa.

**Adding an activity:** write a component (most games are a `makeRound()` function passed to
`<Quiz>`), add an entry in `content/activities.ts`, add a `<Route>` in `App.tsx`.

## Deploying (free)

**GitHub Pages:** push to a GitHub repo, then *Settings → Pages → Source: GitHub Actions*. The
workflow in `.github/workflows/deploy.yml` builds and publishes on every push to `main`. The site
appears at `https://<user>.github.io/<repo>/`.

**Cloudflare Pages / Netlify / Vercel** also work (build command `npm run build`, output `dist`,
leave `BASE_PATH` unset). Cloudflare Pages is often faster in Bangladesh.

## Roadmap

- **Phase 2, parent accounts:** add a `supabaseStore.ts` implementing `ProgressStore`
  (`src/lib/progress/ProgressStore.ts`) and swap it in `src/main.tsx`; child profiles; sync across
  devices. Needs a privacy policy; never collect children's personal data.
- **Phase 3, creativity:** drawing & colouring, recitation (record and play back your own voice),
  handwriting practice, craft videos.
- **Phase 4, olympiad & chess:** graded math puzzle ladder; chess piece moves and mini-puzzles (chess.js).
