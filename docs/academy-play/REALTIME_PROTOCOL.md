# Live quiz: real-time protocol

Everything runs through one Firestore document per game, `games/{id}`. The host writes `state`; players and the
projector screen follow it with `onSnapshot`. There is no other channel.

## Game state

```ts
state: {
  phase: 'lobby' | 'countdown' | 'question' | 'paused' | 'locked' | 'reveal' | 'leaderboard' | 'ended'
  q: number            // index of the current question
  anchor: Timestamp    // server time when the clock last (re)started, or null
  leftMs: number|null  // time left at the anchor, in whole ms (null = no time limit)
  usedMs: number       // time already used before the anchor (pauses, added time)
}
```

Flow: `lobby -> countdown (3 s) -> question -> locked -> reveal -> [leaderboard] -> next question ... -> ended`.
`paused` can happen during `question`. "Skip" goes straight from `question` to `leaderboard` and the question is
left out of scoring.

## Clock

- `anchor` is always written with `serverTimestamp()`, so it is the server's time, not the host's.
- Each client measures its offset from the server: the host writes a `ping` with a server timestamp and compares;
  a player compares the first anchor it sees with its own clock when it joins (kept in sessionStorage, so a
  reload keeps it).
- Time left on screen = `leftMs - (now + offset - anchor)`.
- **Pause** stores the remaining time in `leftMs`, adds the elapsed time to `usedMs` and clears `anchor`.
  **Resume** sets a new `anchor`. **+10 seconds** adds to `leftMs` (and stays paused if paused).
- `leftMs` and `usedMs` are rounded to whole milliseconds, because the rules turn `leftMs` into a duration.

## Answers

A player writes `games/{id}/answers/{uid}_{q}` once:

```ts
{ uid, q, value, at: serverTimestamp(), anchor: <state.anchor as read>, usedMs: <state.usedMs> }
```

The rules check that the question is open, that `anchor` and `usedMs` match the current state (so the answer
belongs to this run of the clock), that `at` is the server's time, and that it arrived before
`anchor + leftMs + 500 ms`. Response time = `usedMs + (at - anchor)`, measured entirely on the server's clock.

## Host loop

The host page (`pages/HostConsole.tsx`) runs each step once, keyed by question and phase:

1. `countdown` ends after 3 s: open the question (`openQuestion`).
2. Time is up, or everyone has answered (if "close when everyone has answered" is on): `lockQuestion`, which also
   writes a log entry with start and end times.
3. 1.2 s after locking (to let late writes arrive): `revealQuestion` copies the right answer into the game
   document and `publishBoard` writes ranks and points to `board/live`.
4. The host presses Next, or with "move on automatically" it waits 5 s (showing the leaderboard if switched on).
5. After the last question: `endGame` sets `ended` and marks the PIN inactive.

If the host's tab reloads, it reads the state and carries on from there.

## Players

- Join: sign in anonymously (named app), read `pins/{pin}`, create `players/{uid}`.
- Rejoin: the anonymous uid is kept in IndexedDB, so a reload or a closed tab lands back in the same game, with any
  answer already sent remembered.
- Offline: Firestore queues writes; the player sees a "no internet" banner and the game carries on when the
  connection returns. An answer that reaches the server after the deadline is refused by the rules.

## Scale

Each player listens to the game document and the board document. A class of 30 playing 15 questions uses a few
thousand reads, well inside the free daily quota. The design is meant for a class or a family, roughly up to 100
players; larger games have not been load-tested.
