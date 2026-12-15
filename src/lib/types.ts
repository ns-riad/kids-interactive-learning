export type Lang = 'bn' | 'en'

/** Text in both languages. */
export type Bi = { bn: string; en: string }

/** Age bands used to filter activities on the home screen. */
/** Pre-School age groups. (An older '7-10' group was merged into '4-6'.) */
export type AgeBand = '1-3' | '4-6'
