import type { Bi } from '../../lib/types'
import type { BookId } from '../curriculum/types'

/**
 * Science corner content (docs/plans/science-corner.md, section 5). One file per experiment under
 * `src/content/science/c<class>/`, loaded per class only when the corner opens.
 */

/** What a scene drawing shows at one step: named numbers and switches the drawing reads. */
export type SceneState = Record<string, number | boolean>

/** A multiple-choice question in both languages. The right answer is written first; the page shuffles. */
export type SciQuestion = { prompt: Bi; choices: Bi[]; why?: Bi }

export type Experiment = {
  /** Never change once published: progress is kept by it ('c4-sci-germination'). */
  id: string
  classNo: 3 | 4 | 5
  /** The book page it comes from (printed page), or null for an extra experiment. */
  source: { bookId: BookId; page: number } | null
  /** An extra experiment (phase 4): the book experiment it grows from, if there is one. */
  extraOf?: string
  /** An extra experiment: the book page whose lesson links to it. */
  near?: { bookId: BookId; page: number }
  /** A simulator in the Science Lab (src/content/science/sims.ts) where the child can try it themselves. */
  sim?: string
  title: Bi
  /** Engage: the question the experiment answers. */
  question: Bi
  materials: Bi[]
  safety: { grownUp: boolean; notes: Bi[] }
  /** Which drawing in src/science/scenes shows it. */
  scene: string
  /** Watch: one step per tap. */
  steps: { say: Bi; scene: SceneState }[]
  /** Predict, before watching: the first choice is what really happens. */
  predict: SciQuestion
  /** Explain: the "why", shown after the last step. */
  result: Bi
  /** Explain questions after watching (first choice right). */
  explain: SciQuestion[]
  /** Try at home. Missing where the experiment needs fire, mains electricity or a hammer: Watch only. */
  home?: HomeExperiment
}

/**
 * Try at home (phase 2): a version with safe household things. The child does it for real, then records what
 * happened by choosing (no photos, no free text). `days`: how long to wait before recording (rust: 3 days).
 */
export type HomeExperiment = {
  grownUp: boolean
  /** Things to gather, when they differ from the book's. */
  need?: Bi[]
  steps: Bi[]
  /** "What happened?", asked when the child records the result. */
  ask: Bi
  /** The first choice is what usually happens. */
  choices: Bi[]
  days?: number
}

/** The light catalogue entry every page can import without loading the experiments. */
export type ExperimentInfo = Pick<Experiment, 'id' | 'classNo' | 'title'> & {
  /** The book page: its source, or for an extra experiment the page that links to it. */
  bookId: BookId
  page: number
  /** An extra experiment, not in the book. */
  extra?: true
  /** It has a Try at home part. */
  home?: true
}
