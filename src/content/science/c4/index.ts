import { airWeight } from './airWeight'
import { cloudBottle } from './cloudBottle'
import { condensation } from './condensation'
import { germination } from './germination'
import { moonPhases } from './moonPhases'
import { flower, fruitSeeds, heatIce, lightSources, moonWatch, motion, plantNeeds, pushBack, rustHunt, tempGraph } from './more'
import { rust } from './rust'
import { xDrying } from './xDrying'
import { xEgg } from './xEgg'
import { xStringPhone } from './xStringPhone'

/** Book experiments in page order, then the extra experiments. */
export const experiments = [
  germination,
  plantNeeds,
  flower,
  fruitSeeds,
  pushBack,
  airWeight,
  heatIce,
  rustHunt,
  rust,
  motion,
  moonWatch,
  moonPhases,
  lightSources,
  tempGraph,
  cloudBottle,
  condensation,
  xEgg,
  xDrying,
  xStringPhone,
]
