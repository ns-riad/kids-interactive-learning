import { magnet } from './magnet'
import { animals, ballOrange, forceShape, forces, insect, plantParts, soilKinds, soilLayers, solids, stoneVolume, waterStates } from './more'
import { shadow } from './shadow'
import { shapes } from './shapes'
import { soilWater } from './soilWater'
import { stemWater } from './stemWater'
import { syringeAir } from './syringeAir'
import { xDissolve } from './xDissolve'
import { xFloat } from './xFloat'
import { xShadowPuppets } from './xShadowPuppets'

/** Book experiments in page order, then the extra experiments. */
export const experiments = [
  plantParts,
  stemWater,
  animals,
  insect,
  ballOrange,
  stoneVolume,
  shapes,
  waterStates,
  solids,
  magnet,
  forceShape,
  syringeAir,
  forces,
  soilLayers,
  soilKinds,
  soilWater,
  shadow,
  xFloat,
  xDissolve,
  xShadowPuppets,
]
