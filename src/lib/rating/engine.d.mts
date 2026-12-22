/** Types for engine.mjs (plain JavaScript so the nightly job can import it too). */

export type Glicko = { r: number; rd: number; vol: number }
/** One branch's Glicko-2 state: rating, deviation, volatility, games played, time of the last game. */
export type Branch = Glicko & { n: number; at: number }
export type Game = { r: number; rd: number; s: number }
export type Difficulty = Record<string, [number, number]>
export type Weights = Record<string, { w: number; ref: number }>
/** Science lab: `s` its skill, `es` its progress without consistency (both missing in older entries). */
export type Model = { t: Branch; c: Branch; et: number; ec: number; days: string[]; s?: Branch; es?: number }
export type Combined = { rating: number; tb: number; cz: number; ts: number; cs: number; cons: number; sc: number; ss: number }

export const SCALE: number
export const TAU: number
export const START: Glicko
export const RD_MIN: number
export const RD_MAX: number
export const DAY: number
export function glicko2(p: Glicko, games: Game[], tau?: number): Glicko
export function newBranch(): Branch
export function idleDays(at: number, now: number): number
export function inflate(b: Branch, days: number): Branch
export function play(b: Branch, games: Game[], at: number): Branch

export function itemClass(id: string): number
export function questionPrior(id: string): number
export function levelPrior(level: number | string): number
export const CALIBRATED: number
export const OFFSET: number
export const RD_CALIBRATED: number
export const RD_PRIOR: number
export function opponent(id: string, difficulty?: Difficulty | null): { r: number; rd: number }
export const LEVEL_SCORE: number[]

export function norm(x: number, ref: number): number
export const HALF_LIFE: number
export const WINDOW: number
export function consistency(days: string[] | undefined, todayKey: string): number
export const TEXTBOOK: Weights
export const CREATIVE: Weights
export const SCIENCE: Weights
export function effort(values: Record<string, number>, weights: Weights): number

export type BranchWeights = { t: number; c: number; s: number }
export const BRANCH_WEIGHTS: BranchWeights[]
export function branchWeights(classNo: number): BranchWeights
export function textbookWeight(classNo: number): number
export const SKILL_ZERO: number
export const PROGRESS_POINTS: number
export function skillPoints(b: Branch | undefined, now: number): number
export function combine(m: Model, classNo: number, now: number, todayKey: string): Combined
export const LEAGUES: number[]
export function leagueOf(rating: number): number
