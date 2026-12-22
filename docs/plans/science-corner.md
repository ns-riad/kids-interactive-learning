# Science corner: animated experiments, home experiments and a virtual lab

Part of the [master plan](../../MASTERPLAN.md). Status: **complete** (2026-12-20): all phases 0 to 6 are built, see sections 11 to 17. The corner
is closed for children until the owner opens it in the admin portal (section 12). This file is written so that any developer or coding assistant can build it phase by phase
without the original discussion. Tick the checkboxes in section 10 as work is done, and update MASTERPLAN.md and
docs/HISTORY.md in the same change. Read [learning-rating.md](learning-rating.md) first: science becomes a branch
of the rating.

---

## 1. Goal

The Class 3, 4 and 5 Science books contain experiments that children read about but rarely do. The Science corner
turns each one into three things:

1. **Watch**: a step-by-step animation of the book's experiment, narrated, one step per tap, with the "why" at the
   end.
2. **Try at home**: a follow-up experiment with safe household things, so the child thinks and does it for real
   with a grown-up, then records what happened.
3. **Build it**: a virtual lab where the child drags the equipment and materials into place, sets it up, changes
   one thing at a time and runs the experiment on screen.

Plus **extra fun experiments** at each class level that are not in the book but grow from it (for example a
lemon battery after the circuits chapter).

## 2. The teaching method (named on the site, like the rating)

- **Predict, Observe, Explain** (White and Gunstone 1992): before running, the child predicts what will happen
  (a multiple-choice or a drawn guess); then watches or runs it; then explains with a short question. The
  prediction step is what makes children think instead of just watching.
- **The 5E model** (Bybee et al. 2006: Engage, Explore, Explain, Elaborate, Evaluate) shapes each experiment page:
  Engage (a question or a surprising picture), Explore (the virtual lab), Explain (the animation's last step),
  Elaborate (the home experiment and the extra experiment), Evaluate (questions that count toward the rating).
- **Virtual and physical labs together** work better than either alone (de Jong, Linn and Zacharia 2013,
  *Science* 340, 305-308), which is why every virtual experiment links to a home experiment.
- **Control of variables** (Chen and Klahr 1999, *Child Development* 70, 1098-1120): the lab lets children change
  one thing at a time and asks them which change made the difference.

References to list on the Science corner's "How we teach" page:

1. White, R., & Gunstone, R. (1992). *Probing Understanding.* London: Falmer Press.
2. Bybee, R. W., Taylor, J. A., Gardner, A., Van Scotter, P., Powell, J. C., Westbrook, A., & Landes, N. (2006).
   *The BSCS 5E Instructional Model: Origins and Effectiveness.* Colorado Springs: BSCS.
3. de Jong, T., Linn, M. C., & Zacharia, Z. C. (2013). Physical and virtual laboratories in science and
   engineering education. *Science, 340*(6130), 305-308.
4. Chen, Z., & Klahr, D. (1999). All other things being equal: Acquisition and transfer of the control of
   variables strategy. *Child Development, 70*(5), 1098-1120.

## 3. Standing rules that apply

- Free, Spark plan, works offline after first open; no new personal data (no photos of home experiments are
  uploaded; a child records results by choosing and drawing on the device).
- **Safety first**: home experiments use only safe household things; each is marked "with a grown-up" or "on your
  own"; nothing with fire, sharp tools, mains electricity, strong chemicals or deep water without a grown-up, and
  the riskiest ones only as animations. The book's own safety notes (for example "do this under adult
  supervision" in Class 5) are always shown.
- Materials must be easy to find in Bangladesh (glass, bowl, salt, lemon, torch, paper, seeds, clay, bottle).
- Professional look (lucide icons, no decorative emoji in chrome), both languages at once, Bangla never clipped,
  no long em dash.

## 4. Phase 0: the inventory (do this first)

Make `docs/plans/science-inventory.md`: every experiment, activity and "let us observe" in the three books, with
book, chapter, printed page, what is done, materials, what it shows, safety, and which form fits (animation,
home, virtual lab). Sources: `src/content/curriculum/lessons/c3-science.ts`, `c4-science.ts`,
`src/content/generated/c5-science/lessons.json`, and the page images in `public/books/`. Examples already seen
in the text: seed germination with three seeds in different conditions (Class 4), light through three pinhole
cards in a line (Class 5). Expect about 15 to 25 per class.

Then pick, per class, 6 book experiments for phase 1 and 3 extra experiments for phase 4.

Done 2026-12-19: [science-inventory.md](science-inventory.md) lists 48 experiments and observations (17, 16
and 15) and every other activity box as Explain only, with the phase 1 and phase 4 picks. It also adds three lab
models to section 6 for phase 6: `soil`, `friction` and `lever`.

## 5. Content model

`src/content/science/<id>.ts`, one file per experiment, registered in `src/content/science/index.ts` and loaded
lazily per class.

```ts
type Experiment = {
  id: string                      // 'c4-sci-germination'
  classNo: 3 | 4 | 5              // Pre-School to Class 2 get simple "wonder" experiments later
  source: { bookId: string; lesson: number; page: number } | null   // null: an extra experiment
  title: Bi
  question: Bi                    // Engage: "Do seeds need water to sprout?"
  materials: { id: string; name: Bi; icon: string }[]
  safety: { grownUp: boolean; notes: Bi[] }
  steps: { say: Bi; scene: SceneState; seconds?: number }[]   // Watch: the animation, one step per tap
  predict: QuizItem               // before running (POE)
  explain: QuizItem[]             // after running; these count for the rating
  lab?: LabSpec                   // Build it (section 6)
  home?: { steps: Bi[]; record: 'choice' | 'draw' | 'count'; choices?: Bi[]; askAfterDays?: number }
  extraOf?: string                // an extra experiment that grows from this one
}
```

Question ids `sci-<experimentId>:<n>` use the normal quiz item shape, so spaced repetition, the gradebook and
the nightly difficulty work unchanged.

As built in phase 1 (`src/content/science/types.ts`), a few things are simpler than the sketch, on purpose:

- `source` is `{ bookId, page }`; the lesson is found from the page (`lessonOf`), so it cannot disagree with the book.
- `materials` is `Bi[]` and each experiment names its drawing with `scene` (a component in `src/science/scenes/`).
- `predict` and `explain` are `SciQuestion` (`prompt`, `choices: Bi[]` with the right one first, optional `why`),
  so both languages show at once. Phase 5 turns them into `QuizItem`s with ids `sci-<experimentId>:<n>` when they
  start to count for the rating; until then they give no XP or stars, so the textbook branch is not changed.
- A `result` (the "why") is shown after the last step, with the child's guess checked against it.


## 6. The virtual lab

A small engine in `src/science/lab/`, loaded only on lab pages (like the live quiz, with `importOrReload`).

- **Scene**: an SVG bench with **items** (beaker, glass, bowl, torch, card with a hole, battery, wire, bulb,
  magnet, iron nails, seed, soil, cotton, water jug, salt, ice, thermometer, plant, mirror, ruler) and **zones**
  (on the stand, in the beaker, connected to the battery). Items are drawn as simple, clean SVG in the site
  palette (no stock clipart), each with a Bangla and English label.
- **Drag and drop** with pointer events (mouse, touch and pen), snapping to zones, keyboard alternative (pick an
  item, then a zone), and a "reset bench" button. Same accessibility bar as the live quiz (axe-core clean).
- **Setup rules** in the spec: which items must be in which zones; a friendly hint when something is missing
  ("the bulb needs two wires").
- **Variables**: sliders or toggles the child may change (water: yes / no; light: on / off; number of batteries;
  salt spoons). Only one variable may differ from the last run, then the lab asks which change made the difference
  (control of variables).
- **Run**: a simulation per experiment type, as small pure functions with unit tests, then an animation of the
  result. Types to build, roughly in this order: sink or float and density (salt water egg), light travels in
  straight lines and shadows, simple circuits (series bulbs, open and closed switch, conductors and insulators),
  magnets (attract, repel, which materials), states of water (heat and cool, with a time slider), plant growth
  (time-lapse of the germination conditions), dissolving (sugar in cold and warm water), evaporation and
  condensation, air takes up space and has pressure, sound needs a medium (string telephone).
- **Physics**: hand-written models are enough for primary school and stay tiny; a physics library (for example
  matter.js, MIT licence) only if a later experiment truly needs it, and then lazy-loaded.
- **Record**: each run is saved (setup, variables, result), and a "lab notebook" page shows the child's runs.

`LabSpec` sketch:

```ts
type LabSpec = {
  bench: { items: string[]; zones: { id: string; x: number; y: number; accepts: string[] }[] }
  needs: { item: string; zone: string }[]
  variables: { id: string; title: Bi; kind: 'toggle' | 'slider'; min?: number; max?: number; start: number | boolean }[]
  model: 'float' | 'light' | 'circuit' | 'magnet' | 'heat' | 'growth' | 'dissolve' | 'evaporate' | 'air' | 'sound'
  ask: QuizItem                   // "Which change made the bulb brighter?"
}
```

## 7. Pages

| Route | What |
|---|---|
| `#/science` | The corner: by class, then by chapter; each card shows Watch, Try at home and Build it |
| `#/science/<id>` | The 5E page: Engage, predict, Watch (steps), Build it (lab), Explain questions, Try at home, the extra experiment |
| `#/science/<id>/home` | The home experiment: steps, safety, then "what happened?" after `askAfterDays` (a reminder on the home page) |
| `#/science/notebook` | The child's lab notebook: runs, predictions, home results |
| `#/science/how` | How we teach (section 2) |

Links both ways with the textbook: a "See it in the Science corner" button on the book lesson that contains the
experiment, and the source page linked from the experiment.

## 8. Progress and rating

- `KidProgress.science?: Record<experimentId, { watched: boolean; predicted?: boolean; runs: number; explained?: number; home?: { doneAt: number; result: string } }>`,
  merged across devices (the larger counts win); the activity session gets `science` with a cap.
- **Science branch** of the rating, following section 11 of [learning-rating.md](learning-rating.md):
  - Skill (Glicko-2): each first-try Explain answer and each prediction is a game (a prediction counts as a game
    only after the child has seen the result once, so a guess is never punished on the first visit). Priors:
    1400 + 50 x class.
  - Progress (composite): experiments watched (ref 60), lab runs with a fair test (ref 120), home experiments
    recorded (ref 30, the strongest weight), extra experiments (ref 20), consistency. Proposed weights: 15, 20, 30,
    15, 20.
  - Overall with science (Classes 3 to 5 only, since the books start at Class 3): for example textbook 45,
    Creative zone 30, science 15, reading 10. The owner decides.
- Achievements: "Young scientist" (experiments), "Fair tester" (one-variable runs), "Home lab" (home experiments).
- Admin: a Science card on the Learning tab (watched, runs, home results, hardest explain questions).

## 9. Risks

- Effort: the lab engine is the largest single piece of new work in the project. Build the engine with two models
  (float, circuit) first and prove it on phones before adding more.
- Phones: drag and drop must work with fingers at 390 px; items at least 44 px; no page scroll while dragging.
- Accuracy: every explanation is checked against the book's wording by the owner (the owner check of textbooks
  applies here too).
- Safety: section 3, reviewed by the owner for every home experiment before it is published.

## 10. Phases

| Phase | Work | Done when |
|---|---|---|
| [x] 0 | Inventory of every experiment in the Class 3 to 5 Science books (section 4) | `science-inventory.md` lists them with page numbers and the chosen form |
| [x] 1 | Content model, `#/science`, the 5E page with Watch (step animations) and Explain questions for 6 book experiments per class | 18 experiments watchable on a phone in both languages |
| [x] 2 | Try at home: steps, safety, the later "what happened?" record, notebook | A home experiment recorded and shown in the notebook |
| [x] 3a | Simulations shelf (section 13): 12 PhET simulations in a frame with their credit, Bangla where translated; the first own simulator, Float or sink | Every class has simulations; the PhET credit sits under each frame |
| [x] 3b | More own simulators in the PhET style (section 13): circuit, shadows and light, magnets, states of water, plant growth | Children run 5 own simulators with fair-test questions; axe-core clean |
| [x] 4 | Extra fun experiments (3 per class), links from the textbook lessons | Extra experiments reachable from the book and the corner |
| [x] 5 | Science branch in the rating (section 8), achievements, gradebook, admin card, method page | Rating moves with science answers; tests and rules tests pass |
| [x] 6 | Remaining lab models and the rest of the inventory | Every inventoried experiment has at least Watch and Explain |

Checks: `npx tsc -b`, `npx vitest run` (each lab model is a pure, tested function), `npm run lint`,
`npm run build`, `npm run test:rules` when rules change, an axe-core pass on the lab pages, and a look at 390 px
and 1280 px in Bangla and English.

## 11. Phase 1 as built (2026-12-19)

- **Content**: `src/content/science/c3`, `c4`, `c5`, one file per experiment (the 18 picks in
  [science-inventory.md](science-inventory.md#phase-1-six-book-experiments-per-class)), loaded per class with
  `loadClass`. `src/content/science/index.ts` holds the light `catalogue` (id, class, title, book page) that any
  page can import, `lessonOf`, `experimentsForLesson` and the progress keys.
- **Drawings**: `src/science/scenes/` (`kit.tsx` parts, `draw.ts` sizes and colours, `c3.tsx`, `c4.tsx`,
  `c5.tsx`). Each scene is an SVG in a 320 by 200 box that draws one step's `SceneState`; CSS transitions move it
  from step to step, and steam, drips, flames and current loop with CSS animations (`science.css`, off with
  reduced motion).
- **Pages** (`src/science/`, loaded only when `/science` opens): `#/science` (class tabs, defaulting to the
  learner's class, with watched and explained marks), `#/science/<id>` (Engage with the book page link, You need,
  Safety, 1 Guess first, 2 Watch with Back, Listen and Next (the voice plays only when Listen is pressed: a Class 3 child reads the step), the "why" with the guess checked, 3 Explain one
  question at a time with try-again, stars for first tries, then the next experiment) and `#/science/how` (the
  method and the references of section 2). Watching opens only after a guess, unless it was watched before.
- **Links**: a Science corner tile on the home page (section 12), and "See it in the Science corner" on the
  finish screen of the book lesson that contains the experiment (the rest of phase 4's links come later). The
  first version had a card on the Creative zone page; it moved to the home tile.
- **Progress**: `KidProgress.completed` keys `sci:<id>:predict`, `sci:<id>:watch` and `sci:<id>:explain`, which
  already merge across devices. Phase 5 adds `KidProgress.science` (section 8) and reads these keys once.
- **Checks**: `src/content/science/science.test.ts` (catalogue and content agree, each experiment complete in
  both languages, no long dash, every step of every scene draws without errors). Looked at in the browser at 390
  and 1280 px in Bangla and English, every step of all 18.

Found while building, for later phases:

- [x] Phase 2: home steps for the experiments marked "on your own" first (shapes, magnet, shadow, germination,
  air weight, rust, greenhouse, lever).
- [ ] The step animation could use the book's own picture of the set-up as an optional first frame.
- [x] A Science corner shortcut on the home page (2026-12-19, with the new home layout; section 12).

## 12. Home tile and the open switch (2026-12-19)

- **Name**: on the site the module is called **Science Lab** (বিজ্ঞান ল্যাব), the owner's choice, since it is about
  doing practical experiments; its home tile shows test tubes and ends the first row of tiles (a locked tile should not lead). The code and this plan keep the name Science corner.

- **Home tile**: the home page's corners are tiles (the Creative zone two rows high, then eight squares), and the
  Science corner is the first square. While the corner is closed the tile is muted with a small lock in its corner,
  and opening it shows an "Opening soon" page (`ScienceRoutes.tsx`).
- **Open switch**: `site_settings/features` holds `{ science: boolean }`. Anyone may read it (one small REST
  request from `src/lib/site/features.ts`, no Firebase code on a child's device), and only an administrator may
  write it, with only the known switches (`firestore.rules`, `tests/rules/siteSettings.rules.test.ts`). The last
  answer is kept on the device; until the first answer, and while the document is missing, the corner is closed.
- **Admin portal**: `#/admin/features` ("Site sections") opens or closes the corner for everyone. An administrator
  signed in on a device can still open the closed corner, with an "Admin preview" note at the bottom.
- **What the switch closes**: the `/science` pages, the home tile (lock) and the "See it in the Science corner"
  links at the end of a book lesson (hidden).
- **Voice**: the steps no longer speak on Back and Next; the Listen button reads the step on demand.

**To open it**: deploy the rules once, then in `#/admin/features` press "Open for everyone".


## 13. Simulations (2026-12-19)

The owner's direction: a lab like PhET (https://phet.colorado.edu), with our own simulators for the book topics, and
PhET's own simulations embedded with proper credit. This replaces the drag-a-bench design of section 6 as the
first step; the bench can still come later inside our own simulators.

**What PhET allows** (checked 2026-12-19 in the simulation files themselves and on phet.colorado.edu):

- Current PhET simulation files say: "licensed under Creative Commons Attribution-NonCommercial 4.0 International
  (CC BY-NC 4.0)", "Attribution is required near point of use", recommended wording "Simulation by PhET Interactive
  Simulations, University of Colorado Boulder, licensed under CC BY-NC 4.0 (https://phet.colorado.edu).", and
  "COMMERCIAL USE REQUIRES A COMMERCIAL LICENSE AGREEMENT FROM THE UNIVERSITY OF COLORADO BOULDER." (Sims released
  before 29 March 2026 were CC BY 4.0; PhET's historical licensing page.) Their licensing page also says the PhET
  logo must stay visible and unaltered, and the PhET name may not be used for promotion without an agreement.
- So: Khelaghor may show PhET simulations while it stays **non-commercial** (free, no ads, no paid features). If
  that ever changes, the PhET shelf must come off or a licence must be agreed. The credit stays under every frame,
  in English unchanged (a Bangla translation is shown above it), and the PhET logo inside the simulation is never
  covered.
- The simulations' source code is not public now (their sim repositories say the monorepo is "not publicly
  available at this time"); the shared libraries such as scenery are MIT. **We do not copy PhET code**: our own
  simulators are written here from the science, following PhET's published design principles (Wieman, Adams and
  Perkins 2008; Podolefsky, Perkins and Adams 2010): direct manipulation, an instant response, little text,
  numbers only when asked, open "Try this" challenges, and several representations of the same thing.
- The frames load from `https://phet.colorado.edu/sims/html/<sim>/latest/<sim>_<bn|en>.html` (they send no
  frame-blocking header), only after the child presses Start: it is a large download from another site.

**Built**:

- `src/content/science/sims.ts`: the shelf (id, classes, title, topic, blurb, Try this prompts; for PhET the slug
  and whether a Bangla translation exists), `phetUrl`, `PHET_CREDIT`, `simKey`. Twelve PhET simulations checked to
  load, eleven of them in Bangla: states of matter basics, magnet and compass (English only), buoyancy basics,
  density, circuit construction kit DC, balancing act, forces and motion basics, friction, energy forms and
  changes, gravity and orbits, geometric optics basics, colour vision.
- Own simulator **Float or sink** (`src/science/sims/FloatSink.tsx`, model `floatModel.ts` with tests): eight
  things, a salt control (one variable), guess first (on by default, PhET-free POE), "Show density", a "What we
  found" record, and the challenge of floating the egg by changing only the salt.
- Pages: a Simulations section per class on `#/science`, and `#/science/sims/<id>` (Try this, then the simulator
  or the PhET frame with Start, Full screen, Open on PhET and the credit). Full screen uses the browser's own
  where there is one (also the `webkit` form for older Safari) and on iPhone, which has none for a page, fills the
  window with the simulation and an Exit button (`src/lib/fullscreen.ts`). The How we teach page names the method,
  the two PhET references and the credits.
- Progress: `sci:sim:<id>` in `KidProgress.completed` (own: the challenge met; PhET: started).

**Own simulators, phase 3b (built 2026-12-20)**, one per book topic that PhET does not cover in Bangla or at this
age. Each has a pure, tested model in `src/science/sims/*Model.ts` (tests in `models.test.ts`), shared controls in
`src/science/sims/ui.tsx`, a "What we found" record or graph, and a challenge that marks `sci:sim:<id>`:

| Id | Classes | Model | Challenge |
|---|---|---|---|
| `circuit` | 5 | 1 or 2 cells of 1.5 V, 1 or 2 bulbs of 3 ohms in series, a switch and 8 things in a gap; I = V / R, brightness from I squared R; pencil lead dims | Test all 8 things and sort conductors from insulators |
| `shadows` | 3, 5 | Torch, cut-out cat and wall; shadow height = object x wall distance / object distance; opaque, translucent, transparent | Make the shadow exactly twice as tall (the cat halfway) |
| `magnets` | 3, 5 | Pull = strength / distance squared against the table's grip, small and big magnet, 8 materials (aluminium is not pulled); two bar magnets with a flip | Sort all 8 things into magnetic and not magnetic |
| `heat-water` | 3, 4 | Energy units: ice from -10 degrees, flat at 0 while melting and at 100 while boiling, room loss toward 25; stove off, low, high; lid with condensation; live temperature graph | Take the ice all the way to boiling |
| `germination` | 4 | Four pots with water, air (a sealed jar) and warmth (the fridge); a day slider and a played week; a seed sprouts only with all three | Fair tests (pots differing in one thing) that show all three are needed |

## 14. Extra fun experiments, phase 4 (2026-12-20)

Nine experiments not in the books, three per class, listed in [science-inventory.md](science-inventory.md#phase-4-three-extra-experiments-per-class).
Each has `source: null`, `near: {bookId, page}` (the lesson it goes with), `extraOf` (the book experiment it grows
from, where there is one) and, where it fits, `sim` (an own simulator). The catalogue marks them `extra: true`.
New scenes are in `src/science/scenes/extras.tsx`: `xFloat`, `dissolve` (two modes), `puppets`, `egg`, `drying`,
`stringPhone`, `conductors`, `erosion`.

- `#/science`: book experiments first, then an "Extra fun experiments" section per class.
- Experiment page: an "Extra experiment" chip and a "Grows from" link on extras; a "More fun from this experiment"
  row on book experiments; a "Try it yourself in the simulator" card wherever `sim` is set (8 book experiments and
  4 extras).
- Textbook lessons: `experimentsForLesson` finds the extras by their `near` page, so a lesson lists both.

**Own simulators added in phase 6 (2026-12-20)**, the lab models the inventory found:

| Id | Classes | Model | Challenge |
|---|---|---|---|
| `soil-drain` | 3 | Sand, garden soil and clay in funnels; each keeps a share of the water (15, 40, 65 %) and lets the rest through at its own pace (through = (poured - kept)(1 - e^(-t/tau))); 50, 100 or 150 ml per funnel | A fair test (the same water on all three), then say which soil kept the most |
| `rolling` | 5 | A ball pushed along ice, a floor, carpet, grass or sand stops after v^2 / (2 mu g); a 10 m lane with a target zone at 4 to 5.5 m; sand cannot reach it | Stop the ball in the target on three different surfaces |
| `lever` | 5 | A plank of 10 units on a movable pivot, a stone of 10, 20 or 30 kg; push needed = load x load arm / push arm; the child pushes up to 10 kg | Lift the 30 kg stone (pivot 2.5 or less from it) |

## 15. Try at home and the lab notebook, phase 2 (2026-12-20)

- Content: `Experiment.home` (`HomeExperiment` in `types.ts`): `grownUp`, optional `need`, at least three `steps`,
  the "What happened?" `ask` with three `choices` (the first is what usually happens) and optional `days` (seeds 3
  or 5, rust 3, the moon 7). 54 of the 57 experiments have one; cloud in a bottle, heating ice and convection
  need fire, so they are Watch only, and the experiment page says so. The catalogue marks those 54 with `home: true`.
- `#/science/<id>/home`: what you need, the safety notes, the steps (each with Listen), then "I am starting"
  (stores `homeAt`), a wait when `days` is set (`homeReady`, one hour of grace), and the record: a shuffled choice,
  nothing else (no photos, no free text). The result compares the choice with the usual outcome and shows the "why".
- `#/science/notebook`: watched, explained, done at home and simulator challenges; "Ready to record" and "In
  progress" lists; one card per experiment with its best Explain score and home result; the simulations done. The
  corner's notebook button shows how many home experiments are ready to record.
- Progress: `KidProgress.science[experimentId] = { best, of, homeAt, doneAt, pick }` (`SciRecord`), merged across
  devices by `mergeSci` (higher best, earlier start, the later record), plus `sci:<id>:home` in `completed`.

## 16. Rating, achievements, gradebook and admin, phase 5 (2026-12-20)

Decided while building, to keep it simple, instead of a separate science branch (section 8's proposal):

- First-try Explain answers, and predictions on an experiment already watched once, are rated through the
  existing textbook branch (`rating.science(itemId, correct)` in `src/lib/rating/live.ts`, item ids
  `sci-<experimentId>:<n>`, n = 0 for the prediction). A first prediction is never rated. No new branch, no schema
  or rules change, no spaced repetition cards.
- `activity.science` logs the answers into the session's `items`, so the admin's hardest-questions view works.
- Achievements (shown once a child has used the lab): Young scientist (experiments watched), Fair tester
  (simulator challenges), Home lab (home experiments recorded).
- Gradebook: a Science Lab section with each experiment's best score, a grade badge and a home mark.
- Admin, Learning tab: a Science Lab card with use by page kind, accuracy per experiment, the hardest questions
  and the simulations opened; science items are left out of the per-book accuracy.
- The method page (`#/science/how`) explains Build it, Try at home and how science counts.
- The inventory's "Explain only" boxes stay with the book lessons' own quizzes, which already cover them.

## 17. The rest of the inventory and Build it, phase 6 (2026-12-20)

- 30 more book experiments, each with Watch steps, a scene, a prediction, the result, three Explain questions and,
  where safe, a home version: 11 for Class 3 (`c3/more.ts`), 10 for Class 4 (`c4/more.ts`) and 9 for Class 5
  (`c5/more.ts`). Each class's list is in book page order, so the corner shows 17, 16 and 15 book experiments
  plus the three extras. New scenes are in `src/science/scenes/c3more.tsx`, `c4more.tsx` and `c5more.tsx`.
- The corner groups book experiments by chapter.
- Three own simulators (`soil-drain`, `rolling`, `lever`, section 13) linked from soil water, friction and the lever.
- **Build it** (the drag-and-drop bench of section 6, kept small): `src/content/science/labs.ts` holds one bench
  per own simulator (9): its places, the thing each place needs, two things that are not needed, and lines drawn
  between places once filled (wires, a beam). `src/science/lab/BuildBench.tsx` is the engine: drag with pointer
  events (mouse, finger or pen, no page scroll while dragging), or tap a thing and then a place, or Tab and
  Enter; a wrong drop shakes and says why; 88 px tray items. `src/science/lab/items.tsx` draws the 28 things.
  `#/science/sims/<id>/build` opens it from the experiment page (a Build it card) and the simulator page, marks
  `sci:build:<id>` when done, and leads into the simulator. `lab.test.ts` checks every bench.

## Learning rating (2026-12-21)

The Science lab is its own branch of the learning rating for Classes 3 to 5: 15% of the same 100% (textbook 50%,
Creative zone 35%). Explain answers rate its skill; watched, explained, Try at home and Build it are its progress.
Details in [learning-rating.md](learning-rating.md#5-layer-3-overall-rating).
