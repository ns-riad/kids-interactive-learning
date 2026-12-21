import type { ComponentType } from 'react'
import { MagnetSeparate, Bulb, Conduction, Greenhouse, Lever, LightLine } from './c5'
import { AirWeight, CloudBottle, Condensation, Germination, MoonPhases, Rust } from './c4'
import { Flower, FruitSeeds, LightSources, Motion, MoonWatch, PlantNeeds, PushBack, RustHunt, TempGraph } from './c4more'
import { Magnet, Shadow, Shapes, SoilWater, StemWater, Syringe } from './c3'
import { Chalk, Convection, Falling, LandChange, Mixture, PushVan, Radiation, RollBall, Seasons } from './c5more'
import { Animals, BallOrange, ForceShape, Forces, Insect, PlantParts, SoilKinds, SoilLayers, Solids, StoneVolume, WaterStates } from './c3more'
import { Conductors, Dissolve, Drying, Egg, Erosion, Puppets, StringPhone, XFloat } from './extras'
import type { SceneProps } from './kit'

/** Every experiment's drawing, by the `scene` name in its content file. */
export const scenes: Record<string, ComponentType<SceneProps>> = {
  stemWater: StemWater,
  shapes: Shapes,
  magnet: Magnet,
  syringe: Syringe,
  soilWater: SoilWater,
  shadow: Shadow,
  germination: Germination,
  airWeight: AirWeight,
  rust: Rust,
  moonPhases: MoonPhases,
  cloudBottle: CloudBottle,
  condensation: Condensation,
  magnetSeparate: MagnetSeparate,
  bulb: Bulb,
  conduction: Conduction,
  lightLine: LightLine,
  lever: Lever,
  greenhouse: Greenhouse,
  xFloat: XFloat,
  dissolve: Dissolve,
  puppets: Puppets,
  egg: Egg,
  drying: Drying,
  stringPhone: StringPhone,
  conductors: Conductors,
  erosion: Erosion,
  plantParts: PlantParts,
  animals: Animals,
  insect: Insect,
  ballOrange: BallOrange,
  stoneVolume: StoneVolume,
  waterStates: WaterStates,
  solids: Solids,
  forceShape: ForceShape,
  forces: Forces,
  soilLayers: SoilLayers,
  soilKinds: SoilKinds,
  plantNeeds: PlantNeeds,
  flower: Flower,
  fruitSeeds: FruitSeeds,
  pushBack: PushBack,
  rustHunt: RustHunt,
  motion: Motion,
  moonWatch: MoonWatch,
  lightSources: LightSources,
  tempGraph: TempGraph,
  chalk: Chalk,
  mixture: Mixture,
  convection: Convection,
  radiation: Radiation,
  pushVan: PushVan,
  rollBall: RollBall,
  falling: Falling,
  landChange: LandChange,
  seasons: Seasons,
}
