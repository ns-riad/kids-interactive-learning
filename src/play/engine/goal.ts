/**
 * Class goal (cooperative mode): the whole class works towards one target together. Progress is the class
 * average as a percent of the best possible score so far, so it is fair from the first question and does
 * not depend on how many players there are.
 */

/** Targets the host can pick, in percent of the best possible score. 0 = no class goal. */
export const GOAL_CHOICES = [50, 60, 70, 80, 90] as const

export type GoalState = 'reached' | 'onTrack' | 'close' | 'behind'

export type GoalProgress = { percent: number; target: number; state: GoalState; players: number }

/**
 * @param scores every player's total so far
 * @param maxSoFar the best possible total up to the current question
 * @param target the goal in percent (1 to 100)
 * @param finished true at the end of the game, when "on track" becomes "reached"
 */
export function goalProgress(scores: number[], maxSoFar: number, target: number, finished: boolean): GoalProgress {
  const avg = scores.length ? scores.reduce((a, s) => a + Math.max(0, s), 0) / scores.length : 0
  const percent = maxSoFar > 0 ? Math.min(100, Math.round((avg / maxSoFar) * 100)) : 0
  // At the end there is no "close": the goal was reached or it was not.
  const state: GoalState = percent >= target ? (finished ? 'reached' : 'onTrack') : !finished && percent >= target - 10 ? 'close' : 'behind'
  return { percent, target, state, players: scores.length }
}
