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

- [x] Letters, number names, words, rhymes and phrases in both languages. A rhyme line whose printed spelling the
  voice reads wrong has a spoken form in `say` (`src/content/rhymes.ts`), e.g. "দেবো" for "দেব" in Khoka ghumalo.
- [x] Quiz prompts for Class 1 Bangla (and other `t-*` clips): 441 Bangla prompt clips in total.
- [x] Device voice fallback for anything without a clip; sound check on the grown-ups page.
- [x] Remaining Bangla clips (2026-12-21): generated 3,939 missing Bangla clips (Pre-School + Class 1–5 quizzes/lessons) via `npm run voices -- --provider=edge --only=bn` (`bn-BD-NabanitaNeural` at `-15%` rate), keeping all 679 existing ElevenLabs clips untouched (4,618 Bangla clips total).

## Edge TTS (2026-12-21)

- [x] `npm run voices -- --provider=edge` makes clips with the free Microsoft Edge neural voices
  (`bn-BD-NabanitaNeural`, `en-US-JennyNeural`, 15% slower). It needs the `edge-tts` command (pip) and no key.
- [x] Pre-School quiz prompts: all 231 clips made with Edge TTS (`--book=preschool --quiz --provider=edge`).

## Full coverage and the ElevenLabs month (2026-12-21)

- [x] Found why Bangla sounded poor: the ElevenLabs Bangla voice was "Jessica" (an American English voice), and
  many places had no clip, so the browser's Bangla voice read them.
- [x] The voice script now also lists: Pre-School first words and "find the picture" questions, every add and
  take away sum, the sorting prompts and names, the prompt above every math lesson round (now in
  `src/components/lesson/math/prompts.ts`), numbers 0 to 200, English letter-card sentences, thinking-game hints
  (`src/thinking/instructions.ts`) and every science Watch and Try at home step. 8,910 clips in all.
- [x] A clip cut short by a quick second tap was marked broken and the browser voice took over for the rest of
  the visit; fixed in `src/lib/speech.ts`. In development, every sentence without a clip is named in the console.
- [x] English: every clip remade with Edge `en-US-JennyNeural` at 80% speed; without a clip, the browser picks a
  US woman's voice at 0.8.
- [x] Bangla: the owner chose **Arfa** (`5WbDBNLwAg4h26Km0GgQ`) on **eleven_v4** from test clips of four voices on
  v3 and v4. Every Bangla clip (5,578, 248,350 characters) remade with it on the Creator plan (one month, to
  2027-01-21), Pre-School and shared clips first, then Class 1, 2, ... and the labs. The script now runs four
  requests at once, retries rate limits, and `--remake-before=<time>` resumes a remake that stopped.

## Auto audio for every class (2026-12-21)

- [x] Quiz questions are read out when they appear for every class (before: Pre-School and Class 1 only).
- [x] The textbook listening part (read lines) starts playing on its own; "Hear all" stops or restarts it.
- [x] Science corner: the guess question, each Watch step and each Explain question are read out, with a Listen
  button on the questions; their clips were added (228 Bangla with Arfa v4, 226 English with Edge).
- [x] Thinking games: the level hint is read out when a level opens.

## Parental switches for reading aloud (2026-12-21)

- [x] Parental corner, "Reading aloud on its own": four switches (quiz and math questions, listening parts,
  science corner, thinking game hints), all on by default and kept on this device. Pre-School and Class 1 always
  hear everything on their own; the switches apply to Class 2 to 5, the science corner and the thinking games.
  The Listen button works either way. The rule is in `src/lib/autoVoice.ts` (with a test).

## Not done

- [ ] Quiz prompts for the other books (Class 1 English and Math, Class 2), in order of use. Count the
  With `--provider=edge` (free Microsoft Edge neural voices) there is no quota to check.
