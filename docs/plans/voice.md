# Voice

Part of the [master plan](../../MASTERPLAN.md). Last updated: 2026-12-21.

Recorded clips (ElevenLabs for core words/letters/Class 1 Bangla, plus `edge-tts` `bn-BD-NabanitaNeural` at `-15%` rate for remaining Bangla clips) where they matter most, the device's own voice everywhere else.

## Where things are

| What | Where |
|---|---|
| Playing clips, falling back to the device voice | `src/lib/speech.ts` |
| Clip files | `public/audio/bn/`, `public/audio/en/` (see `public/audio/README.md`) |
| Generator | `scripts/generate-voices.mjs` (`npm run voices`; flags `--book=<id or preschool>`, `--quiz`, `--provider=edge`) |
| API key | `.env.local` (never commit it, never print it) |

Voices: Bangla Jessica, English Matilda (US) at 85% speed; per-language speed setting.

## Done

- [x] Letters, number names, words, rhymes and phrases in both languages.
- [x] Quiz prompts for Class 1 Bangla (and other `t-*` clips): 441 Bangla prompt clips in total.
- [x] Device voice fallback for anything without a clip; sound check on the grown-ups page.
- [x] Remaining Bangla clips (2026-12-21): generated 3,939 missing Bangla clips (Pre-School + Class 1–5 quizzes/lessons) via `npm run voices -- --provider=edge --only=bn` (`bn-BD-NabanitaNeural` at `-15%` rate), keeping all 679 existing ElevenLabs clips untouched (4,618 Bangla clips total).

## Edge TTS (2026-12-21)

- [x] `npm run voices -- --provider=edge` makes clips with the free Microsoft Edge neural voices
  (`bn-BD-NabanitaNeural`, `en-US-JennyNeural`, 15% slower). It needs the `edge-tts` command (pip) and no key.
- [x] Pre-School quiz prompts: all 231 clips made with Edge TTS (`--book=preschool --quiz --provider=edge`).

## Not done

- [ ] Quiz prompts for the other books (Class 1 English and Math, Class 2), in order of use. Count the
  With `--provider=edge` (free Microsoft Edge neural voices) there is no quota to check.
