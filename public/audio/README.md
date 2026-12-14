# Recorded voice clips

Drop an `.mp3` file here and the app plays it instead of the robot (text-to-speech) voice.
No code change is needed: the file name is the key.

| What | File |
|---|---|
| Bangla letter card | `bn/অ.mp3`, `bn/ক.mp3` … (the letter itself; says "অ। অ-তে অজগর") |
| Bangla letter name only | `bn/name-অ.mp3` (used by the "hear and find" game) |
| Bangla word | `bn/word-অজগর.mp3` |
| Bangla number | `bn/num-5.mp3` (digits 0–20 in English numerals) |
| English letter card | `en/A.mp3` … `en/Z.mp3` |
| English letter name only | `en/name-A.mp3` |
| English word | `en/word-Apple.mp3` |
| Game prompt | `bn/phrase-count.mp3`, `en/phrase-shape-circle.mp3` … (ids in `src/content/phrases.ts`) |
| Rhyme line | `bn/rhyme-chand-mama-1.mp3` (rhyme id from `src/content/rhymes.ts`, line number from 1) |

## Making them all with ElevenLabs

`npm run voices` creates every missing clip with ElevenLabs (see `scripts/generate-voices.mjs`).
Run `npm run voices -- --dry-run` to see the full list. It never overwrites a file you recorded
yourself unless you add `--force`.

## Recording them yourself

Tips: record in a quiet room, keep each clip short, trim silence, export as mono MP3 at 64–96 kbps.
