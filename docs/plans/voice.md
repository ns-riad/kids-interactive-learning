# Voice

Part of the [master plan](../../MASTERPLAN.md). Last updated: 2026-12-15.

Recorded clips (ElevenLabs) where they matter most, the device's own voice everywhere else.

## Where things are

| What | Where |
|---|---|
| Playing clips, falling back to the device voice | `src/lib/speech.ts` |
| Clip files | `public/audio/bn/`, `public/audio/en/` (see `public/audio/README.md`) |
| Generator | `scripts/generate-voices.mjs` (`npm run voices`; flags `--book=<id or preschool>`, `--quiz`) |
| API key | `.env.local` (never commit it, never print it) |

Voices: Bangla Jessica, English Matilda (US) at 85% speed; per-language speed setting.

## Done

- [x] Letters, number names, words, rhymes and phrases in both languages.
- [x] Quiz prompts for Class 1 Bangla (and other `t-*` clips): 441 Bangla prompt clips in total.
- [x] Device voice fallback for anything without a clip; sound check on the grown-ups page.

## Not done

- [ ] Pre-School quiz prompts: 231 clips, about 7,100 characters. Blocked on the ElevenLabs monthly quota. When it
  resets: `npm run voices -- --book=preschool --quiz`, then commit `public/audio/`.
- [ ] Quiz prompts for the other books (Class 1 English and Math, Class 2), in order of use. Count the
  characters first with `npm run voices -- --dry-run` and compare with the quota.
