export type GameProps = {
  level: number
  /** For remembering which puzzles this child has had. */
  kidId: string
  /** Called once when the level is over: stars (0 = not passed) and a short line about how it went. */
  onFinish: (stars: number, detail: string) => void
}
