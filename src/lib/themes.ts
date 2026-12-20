export type ThemeId = 'classic' | 'burgundy' | 'sage' | 'teal' | 'plum'

export type ThemeMeta = {
  id: ThemeId
  name: { bn: string; en: string }
  subtitle: { bn: string; en: string }
  themeColor: string
  swatches: [string, string, string, string, string]
}

export const THEMES: readonly ThemeMeta[] = [
  {
    id: 'classic',
    name: { bn: 'খেলাঘর ক্লাসিক', en: 'Khelaghor Classic' },
    subtitle: { bn: 'উষ্ণ ক্রিম ও উজ্জ্বল রঙ', en: 'Warm cream & playful brights' },
    themeColor: '#ff8a3d',
    swatches: ['#fff8ec', '#ff8a3d', '#3bb273', '#4aa8ff', '#8e6cf0'],
  },
  {
    id: 'burgundy',
    name: { bn: 'রাজকীয় বারগান্ডি', en: 'Royal Burgundy' },
    subtitle: { bn: 'হালকা গোলাপি আভা ও গভীর বারগান্ডি', en: 'Soft blush tint & rich burgundy' },
    themeColor: '#7d203a',
    swatches: ['#faf3f5', '#7d203a', '#a8445c', '#e6c27a', '#4e7a65'],
  },
  {
    id: 'sage',
    name: { bn: 'বনানী সেজ', en: 'Forest Sage' },
    subtitle: { bn: 'স্নিগ্ধ সেজ সবুজ ও উষ্ণ বালি', en: 'Soft mist tint & modest sage green' },
    themeColor: '#4a7c59',
    swatches: ['#f3f7f4', '#4a7c59', '#3b6e52', '#e0c37b', '#a6635b'],
  },
  {
    id: 'teal',
    name: { bn: 'গভীর টিল', en: 'Deep Teal' },
    subtitle: { bn: 'শান্ত টিল ও প্রবাল আভা', en: 'Cool sea-mist & deep oceanic teal' },
    themeColor: '#1e6b75',
    swatches: ['#f1f7f8', '#1e6b75', '#3d6c8f', '#e0be79', '#b05f56'],
  },
  {
    id: 'plum',
    name: { bn: 'গভীর বেগুনি', en: 'Midnight Plum' },
    subtitle: { bn: 'ল্যাভেন্ডার আভা ও গভীর বেগুনি', en: 'Soft lavender tint & dark purple' },
    themeColor: '#5e428a',
    swatches: ['#f5f2f9', '#5e428a', '#9e496b', '#e2c178', '#467a6d'],
  },
] as const

export function getThemeMeta(id?: ThemeId): ThemeMeta {
  return THEMES.find((t) => t.id === id) ?? THEMES[0]
}

export function applyTheme(id?: ThemeId) {
  const meta = getThemeMeta(id)
  document.documentElement.dataset.theme = meta.id
  const metaTag = document.querySelector('meta[name="theme-color"]')
  if (metaTag) metaTag.setAttribute('content', meta.themeColor)
}
