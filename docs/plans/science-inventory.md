# Science inventory: every activity in the Class 3 to 5 Science books

Phase 0 of the [Science corner](science-corner.md). Status: **done** (2026-12-19); every experiment listed here is built (phase 6, 2026-12-20). This is the list phases 1, 4
and 6 build from: what each book asks children to do, on which page, and which form fits it in the corner.

## How this was made

- Source: the page images in `public/books/c3-science/`, `c4-science/` and `c5-science/` (the 2026 NCTB books).
  The PDFs have no text layer, so every page was read with Tesseract (`ben+eng`) and each "কাজ" (activity) box
  was checked against its page image where the text was unclear.
- **Page numbers are the printed page numbers** (the number at the foot of the page). The image file is the
  printed page plus 6, for all three books: printed page 51 is `p057.webp`.
- **Chapter** is the lesson number in `src/content/curriculum/lessons/c3-science.ts`, `c4-science.ts` and
  `src/content/generated/c5-science/lessons.json`, so `source: { bookId, lesson, page }` can be filled straight
  from the tables.
- The books hold 54, 69 and 65 activity boxes. Most ask the child to fill a table from pictures or to discuss.
  Those are listed under "Explain only" in each class: they get Explain questions in phase 6, not an experiment
  page. The hands-on experiments and real observations are in the main tables (15 to 18 per class).

## Forms

| Code | Form | Meaning |
|---|---|---|
| W | Watch | Step animation of the book's experiment, one step per tap (phase 1). Every row has it. |
| H | Try at home | A home version with safe household things (phase 2). "own" = on your own, "adult" = with a grown-up. |
| L | Build it | A virtual lab, with the `LabSpec.model` it needs (phase 3, others in phase 6). |
| E | Explain only | Questions from the pictures and the summary box; no experiment page. |

Safety words used below: **fire** (candle, match, stove, burner: Watch only, never a home step), **hot** (hot
water: grown-up pours), **cut** (knife or scissors: grown-up), **glass** (a glass may break: grown-up nearby),
**wash** (wash hands after soil, rust or insects). "Book: with teacher" marks the book's own note, which is
always shown.

## Class 3: প্রাথমিক বিজ্ঞান, তৃতীয় শ্রেণি

Chapters: 1 Plants (p1), 2 Animals (p11), 3 Food for good health (p23), 4 Matter (p39), 5 Energy (p59), 6 Force
(p69), 7 Water (p80), 8 Soil (p95), 9 The Sun and life (p111), 10 Technology (p122), 11 ICT (p133).

| # | Ch | Page | Activity | Materials | What it shows | Safety | Forms |
|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | Observe the parts of a plant | A small plant from outside | Root, stem, leaf, flower, fruit | wash | W, H own |
| 2 | 1 | 3 | Water moves up the stem | A soft-stemmed plant (peperomia, kolmi shak), red coloured water, 6 to 7 hours | The stem carries water to the leaves | Food colour only | W, H adult, L growth |
| 3 | 2 | 11 | Observe animals around us | Outdoors, notebook | Where animals live and how they move | Watch from a distance | W, H own |
| 4 | 2 | 19 | Observe the parts of an insect | One insect, a jar, notebook | Head, thorax, abdomen, six legs | No stinging insects; let it go; wash | W, H adult |
| 5 | 4 | 39 | Compare a football and an orange | A football, an orange | Things have weight, volume and shape | None | W, E |
| 6 | 4 | 40 | Find the bigger one | Two same glasses, water, a small and a big stone, four rubber bands | A bigger stone pushes the water up more: volume | glass | W, H own, L float |
| 7 | 4 | 44 | Shape of an eraser and of water | Eraser, water, bowls and glasses of different shapes | A solid keeps its shape; a liquid takes the shape of its container | None | W, H own, L heat |
| 8 | 4 | 47 | Water changes state | Stove, pot, ice | Ice melts, water boils to steam, steam turns back to water | fire, hot | W, L heat (home: melting ice only) |
| 9 | 4 | 50 | Feel different solids | Wood, cloth, stone, plastic and other solids | Solids differ: hard, soft, rough, smooth | None | W, E |
| 10 | 4 | 51 | What does a magnet pull? | Magnet, safety pin, paper, plastic mug, soil, iron piece, window grill, nuts and bolts | Magnets pull iron, not paper, plastic or soil | Keep magnets away from phones; small magnets are not toys | W, H own, L magnet |
| 11 | 6 | 70 | Force changes shape | Clay, rubber band, plastic ruler, paper | Pushing, pulling, bending and squeezing change shape | Do not snap the band at faces | W, H own |
| 12 | 6 | 72 | Squeeze the air in a syringe | A syringe without a needle | Air can be pressed into less space, then springs back | No needle, ever | W, H adult, L air |
| 13 | 6 | 74 | Name the force in each picture | Pictures | Push, pull, twist, squeeze | None | W, E |
| 14 | 8 | 95 | What is in soil? | Clear plastic bottle with a lid, soil, water | Soil settles in layers: stones, sand, clay; bits of plants float | wash | W, H own |
| 15 | 8 | 97 | Three kinds of soil | Three soil samples, white paper | Colour, feel and grain size differ | wash | W, H own |
| 16 | 8 | 98 | Which soil holds water? | Clay, loam and sandy soil, three bottles, cloth, rubber bands, glasses, water | Water runs through sand fast and stays in clay | cut (book: teacher cuts the bottles), wash | W, H adult, L new `soil` model |
| 17 | 9 | 116 | Shadow of a stick through the day | A long stick, measuring tape | Shadows are long in the morning and evening, short at noon, opposite the Sun | Never look at the Sun | W, H own, L light |

Explain only (Class 3): p5 compare plants by their stems; p7 group plants by flowers; p13 jobs of animal body
parts; p15 animals with and without a backbone; p17 compare fish, frog, lizard, hen and dog; p23 food from plants
and animals; p24 fruits by season; p26 vegetables by season; p29 where nutrients come from; p30 what nutrients
do; p32 healthy food; p33 safe and unsafe drinks; p43 match objects to shapes; p45 sort matter; p53 dangers of
careless use and how to avoid them; p59 forms of energy; p61 uses of energy; p63 wasted energy; p80 sources of
water; p82 fresh and salt water; p85 uses of water; p86 why water matters; p88 wasted water; p101 which soil
suits which crop; p103 uses of soil; p114 why the Sun matters to living things; p122 uses of technology; p123
transport over time; p127 safe use of technology; p133 kinds and sources of information; p134 communication
technology; p137 order the steps to cross a road; p139 people and computers; p140 follow-the-instruction ball
game (a class game); p141 safe ways to share information.

## Class 4: প্রাথমিক বিজ্ঞান, চতুর্থ শ্রেণি

Chapters: 1 Growth and reproduction (p1), 2 Staying healthy (p12), 3 Accidents and first aid (p26), 4 Matter
(p37), 5 Energy (p53), 6 Motion and force (p67), 7 Natural resources (p72), 8 The universe (p90), 9 Weather
(p109), 10 Information and technology (p126), 11 Solving problems with ICT (p139).

| # | Ch | Page | Activity | Materials | What it shows | Safety | Forms |
|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | Seed germination test | Chickpea seeds, a beaker or glass, water | A seed needs water, air, light and warmth to sprout: a dry seed, a moist seed and a seed kept under water | None | W, H own, L growth |
| 2 | 1 | 2 | What a plant needs to grow | Three potted seedlings, a box to cover one | No water: wilts; no light: pale and weak; water and light: grows well | None | W, H own, L growth |
| 3 | 1 | 4 | Parts of a flower | One flower | Petals, sepals, stamens, pistil and their jobs | None | W, H own |
| 4 | 1 | 6 | Seeds inside fruits | Common fruits (tomato, papaya, guava) | Fruits carry seeds; number and size differ | cut | W, H adult |
| 5 | 4 | 39 | Matter pushes back | A wall, a syringe without a needle, water | Solids and liquids resist being pressed | No needle | W, H adult, L air |
| 6 | 4 | 39 | Air has weight | Thread, a ruler, two balloons or two same polythene bags | The ruler tips towards the blown-up balloon: air has weight | Never put a bag over the head | W, H own, L air |
| 7 | 4 | 41 | Heat ice | Ice, a pot, heat (pictured) | Ice to water to steam | fire, hot | W, L heat |
| 8 | 4 | 46 | Look for rust | Old iron things at home or school | A red-brown coat forms on iron: a chemical change | wash; no sharp rusty edges | W, H own |
| 9 | 4 | 47 | Why iron rusts | Two iron nails, wet tissue or cloth, oil or petroleum jelly, a few days | The wet nail rusts; the oiled nail does not: rust needs water and air | wash | W, H own (askAfterDays 3) |
| 10 | 6 | 68 | Force changes motion | Pictures: a kicked football and other everyday pushes and pulls | A force starts, stops or turns a moving thing | None | W, E |
| 11 | 8 | 94 | Watch the Moon | The night sky over many nights | The Moon's shape changes through the month | Go out with a grown-up at night | W, H adult (record: draw) |
| 12 | 8 | 96 | Full moon and new moon model | Coloured paper, white thread, pen | Moon between Earth and Sun: new moon; Earth between: full moon | None | W, H own, L light |
| 13 | 8 | 98 | Which things make light? | Pictures: Sun, bulb, mirror, Moon | The Moon shines by reflected sunlight | Never look at the Sun | W, E |
| 14 | 9 | 117 | Time and temperature graph | A table of hourly temperatures | Temperature rises to midday and falls at night | None | W, E |
| 15 | 9 | 120 | Cloud in a bottle | Clear plastic bottle, warm water, a match (teacher lights it) | Water vapour, smoke particles and a pressure drop make a cloud | fire (book: teacher's help) | W, L evaporate |
| 16 | 9 | 120 | Water from water vapour | Clear glass, hot water, ice, a steel plate | Vapour cools on the cold plate and forms drops: how rain forms | hot, glass | W, H adult, L evaporate |

Explain only (Class 4): p7 stages of a plant's life cycle; p8 draw a hen's life cycle; p9 compare plant and
animal life cycles; p12 list diseases; p14 group diseases; p15 diseases spread by air, water and animals; p16
causes of diseases; p17 tell a disease by its signs (group work); p19 caring for the sick; p20 preventing
disease; p22 rules for health; p26 list accidents; p27 harm from accidents; p28 preventing accidents; p31 first
aid; p34 when to see a doctor; p42 the three states of water; p43 why each state matters; p45 chemical changes in
daily life; p49 keeping things from rusting; p53 and p58 forms of energy; p54 energy in a car; p59 sources of
energy; p60 sources of electricity; p62 and p63 using energy well; p67 and p69 force and change of motion
(pictures); p72 natural resources; p77 renewable and non-renewable; p79 using resources wisely; p82 human
causes of environmental change (two boxes); p84 reduce, reuse, recycle; p86 careful use of resources; p99 and
p100 the Moon's surface from near and far; p105 order things in the universe by size; p106 without the Moon and
the Sun; p110 weather from pictures (two boxes); p112 elements of weather; p114 how they are linked; p116 weather
data, forecast and warnings; p126 to p133 information and technology (five boxes); p139 and p140 planning to
solve a problem; p141 dice game; p142 join the pieces; p147 move a Scratch sprite (belongs with coding, not the
corner).

## Class 5: প্রাথমিক বিজ্ঞান, পঞ্চম শ্রেণি

Chapters: 1 Habitats (p1), 2 Interdependence (p11), 3 Food (p22), 4 Puberty (p31), 5 Structure of matter (p40),
6 Energy transformations (p48), 7 Understanding force (p61), 8 Landforms (p72), 9 Environmental conservation
(p85), 10 Movements of the Earth (p91), 11 Climate change (p102), 12 Technology in our lives (p118), 13 Solving
problems with ICT (p129).

| # | Ch | Page | Activity | Materials | What it shows | Safety | Forms |
|---|---|---|---|---|---|---|---|
| 1 | 5 | 40 | Break chalk smaller and smaller | A stick of chalk, a hammer | Matter is made of tiny particles too small to see | Grown-up uses the hammer; do not breathe the dust | W, H adult |
| 2 | 5 | 43 | Find the parts of a mixture | Pictures of everyday mixtures | Mixtures keep their parts' properties | None | W, E |
| 3 | 5 | 44 | Separate sand and iron filings | Sand, iron filings, a magnet, white paper | A magnet pulls the iron out of the mixture | Magnet in a plastic bag; filings away from eyes; wash | W, H adult, L magnet |
| 4 | 6 | 51 | Battery, wire and bulb | A torch cell, wires, a small torch bulb | Chemical energy to electrical, then light and heat (the bulb gets warm) | Torch cells only, never a wall socket | W, H adult, L circuit |
| 5 | 6 | 52 | Heat travels along a spoon (conduction) | Metal spoon, cup, hot water, a bit of wax | The wax on the dry end melts: heat moves through a solid | hot (book: with teacher) | W, H adult, L heat |
| 6 | 6 | 53 | Heat moves in water (convection) | Large clear beaker, water, colour grains, candle or burner | Coloured water rises from the heated bottom and circles | fire (book: with teacher) | W, L heat |
| 7 | 6 | 54 | Heat from a lamp (radiation) | Bowl of water, thermometer, an electric bulb | Water warms under the bulb with nothing in between | Mains lamp (book: with teacher) | W, L heat |
| 8 | 6 | 56 | Light travels in straight lines | A candle, three stiff cards with a hole in the same place | The flame is seen only when the three holes are in one line | fire (home version uses a torch) | W, H adult, L light |
| 9 | 7 | 61 | More force for a heavier job | Pictures: a van pushed by one and by three | A bigger force moves a heavier load | None | W, E |
| 10 | 7 | 63 | Friction slows a rolling ball | A ball, a smooth floor, grass | The ball rolls further on the smooth floor | Play away from roads | W, H own, L new `friction` model |
| 11 | 7 | 65 | Everything falls | Ball, pencil, paper, feather | The Earth pulls everything down (gravity); air slows light things | None | W, H own |
| 12 | 7 | 67 | A lever | A ruler, a pencil as the pivot, small stones | A long arm lifts a load with less force | None | W, H own, L new `lever` model |
| 13 | 8 | 80 | Water and wind change land | Remembered events: storm, tidal surge, flood, flash flood | Moving water and wind wear and move land | None | W, E |
| 14 | 10 | 94 | Seasons with a Sun and Earth model | A lamp or torch, a ball tilted on a stick | The tilt of the Earth makes summer and winter | None | W, H adult, L light |
| 15 | 11 | 109 | Greenhouse in a glass | Ice cubes of the same size, two plates, a glass, sunshine | Ice under the glass melts first: trapped heat (greenhouse effect) | glass | W, H own, L heat |

Explain only (Class 5): p5 and p9 adaptation and habitats; p11, p13 and p15 interdependence; p17 consumers and
their food; p18 how energy flows; p20 why each part of the environment matters; p22 a balanced diet; p24 why a
balanced diet; p25 eating on time; p26 regular and irregular habits; p27 and p29 keeping food; p31 to p38
puberty (four boxes; Explain only, written with care and checked by the owner); p41 draw a water molecule; p45
list things we throw away; p48 energy changes in pictures; p55 heat transfer in daily events; p58 uses of energy;
p66 simple machines in daily life; p72, p75 and p76 landforms; p82 and p83 protecting land (poster); p85, p86 and
p88 pollution and conservation; p98 life in different seasons; p102, p104, p106 and p107 weather, climate and
maps; p111, p114 and p115 disasters and adapting to climate change; p118 to p153 technology and ICT (nine boxes,
p133 and p134 belong with coding).

## Phase 1: six book experiments per class

Built 2026-12-19: all 18 are live at `#/science` (see section 11 of [science-corner.md](science-corner.md)).

Chosen so that each class covers living things, matter and energy, and so that phase 3 can reuse the scenes for
its first lab models (float, circuit, light, magnet, growth).

| Class | Id | Page | Experiment | Later lab |
|---|---|---|---|---|
| 3 | `c3-sci-stem-water` | 3 | Water moves up the stem | growth |
| 3 | `c3-sci-shapes` | 44 | Shape of an eraser and of water | heat (states) |
| 3 | `c3-sci-magnet` | 51 | What does a magnet pull? | magnet |
| 3 | `c3-sci-syringe-air` | 72 | Squeeze the air in a syringe | air |
| 3 | `c3-sci-soil-water` | 98 | Which soil holds water? | soil (phase 6) |
| 3 | `c3-sci-shadow` | 116 | Shadow of a stick through the day | light |
| 4 | `c4-sci-germination` | 1 | Seed germination test | growth |
| 4 | `c4-sci-air-weight` | 39 | Air has weight | air |
| 4 | `c4-sci-rust` | 47 | Why iron rusts | none (Watch and home) |
| 4 | `c4-sci-moon-phases` | 96 | Full moon and new moon model | light |
| 4 | `c4-sci-cloud-bottle` | 120 | Cloud in a bottle (Watch only: a match) | evaporate |
| 4 | `c4-sci-condensation` | 120 | Water from water vapour | evaporate |
| 5 | `c5-sci-magnet-separate` | 44 | Separate sand and iron filings | magnet |
| 5 | `c5-sci-bulb` | 51 | Battery, wire and bulb | circuit |
| 5 | `c5-sci-conduction` | 52 | Heat travels along a spoon | heat |
| 5 | `c5-sci-light-line` | 56 | Light travels in straight lines | light |
| 5 | `c5-sci-lever` | 67 | A lever | lever (phase 6) |
| 5 | `c5-sci-greenhouse` | 109 | Greenhouse in a glass | heat |

## Phase 4: three extra experiments per class

Built 2026-12-20 (see section 14 of [science-corner.md](science-corner.md)).

Not in the books; each grows from a book experiment (`extraOf`) and uses things found in any Bangladeshi home.

| Class | Id | Experiment | Materials | What it shows | Safety | Grows from | Lab |
|---|---|---|---|---|---|---|---|
| 3 | `c3-sci-x-float` | Sink or float? Guess first | A bucket of water, lemon, potato, coin, steel spoon, plastic spoon, leaf | Heavy-for-their-size things sink; light ones float | On your own; mop up | `c3-sci-shapes` | float |
| 3 | `c3-sci-x-dissolve` | Where did the sugar go? | Three glasses of water, sugar, salt, sand, a spoon | Sugar and salt dissolve; sand does not | On your own; do not drink | `c3-sci-shapes` | dissolve |
| 3 | `c3-sci-x-shadow-puppets` | Shadow puppets | A torch, a wall, your hands | A shadow grows as the hand moves nearer the torch | On your own; torch, not a candle | `c3-sci-shadow` | light |
| 4 | `c4-sci-x-egg` | The floating egg | A glass of water, a raw egg, salt, a spoon | The egg sinks in plain water and floats in salty water | With a grown-up (egg, glass) | `c4-sci-air-weight` | float |
| 4 | `c4-sci-x-drying` | Which cloth dries first? | Two same wet handkerchiefs, sun and shade | Heat and wind make water evaporate faster | On your own | `c4-sci-condensation` | evaporate |
| 4 | `c4-sci-x-string-phone` | String telephone | Two paper cups, a long thread, two matchsticks | Sound travels along a tight string | Grown-up makes the holes | Chapter 5 (energy: sound) | sound |
| 5 | `c5-sci-x-conductors` | Which things let electricity through? | The bulb circuit with a gap, a steel spoon, a coin, a pencil lead, an eraser, a plastic ruler | Metals and pencil lead conduct; plastic and rubber do not | With a grown-up; torch cells only | `c5-sci-bulb` | circuit |
| 5 | `c5-sci-x-warm-sugar` | Sugar in warm and cold water | Two glasses, warm and cold water, sugar, a spoon, a clock | Sugar dissolves faster in warm water | With a grown-up (warm water) | `c5-sci-conduction` | dissolve |
| 5 | `c5-sci-x-erosion` | Rain on a hill of soil | A tray of soil, a few leaves or grass, a cup with holes | Bare soil washes away; plants hold it | On your own, outside; wash | Chapter 8 p80 | none (Watch and home) |

## Notes for the next phases

- Every Watch page shows the book's own safety note where it has one (Class 5 p52, p53, p54 and Class 4 p120
  say "with the teacher's help"). Rows marked fire have no home steps at all.
- New lab models found here that section 6 of the plan did not list: `soil` (drain rate), `friction` (a ball on
  three surfaces) and `lever` (pivot position). They belong to phase 6. Built 2026-12-20 as the simulators
  `soil-drain`, `rolling` and `lever`.
- "Explain only" boxes are covered by the book lessons' own quizzes, so the lab does not repeat them.
- Class 4 p120 (cloud in a bottle) is a good Watch but never a home experiment: it needs a lit match.
- Class 5 chapter 4 (puberty) stays Explain only, worded carefully and reviewed by the owner before it ships.
- The OCR text is in the session scratchpad only; phase 1 writes each experiment's Bangla text fresh from the
  page image, in the book's own words where possible.
