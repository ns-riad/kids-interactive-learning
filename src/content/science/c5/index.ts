import { bulb } from './bulb'
import { conduction } from './conduction'
import { greenhouse } from './greenhouse'
import { lever } from './lever'
import { lightLine } from './lightLine'
import { magnetSeparate } from './magnetSeparate'
import { chalk, convection, falling, friction, landChange, mixture, pushVan, radiation, seasons } from './more'
import { xConductors } from './xConductors'
import { xErosion } from './xErosion'
import { xWarmSugar } from './xWarmSugar'

/** In book page order, then the extra experiments. */
export const experiments = [
  chalk,
  mixture,
  magnetSeparate,
  bulb,
  conduction,
  convection,
  radiation,
  lightLine,
  pushVan,
  friction,
  falling,
  lever,
  landChange,
  seasons,
  greenhouse,
  xConductors,
  xWarmSugar,
  xErosion,
]
