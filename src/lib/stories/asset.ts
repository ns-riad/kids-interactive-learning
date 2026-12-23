/** Address of a story picture, page or cover, from its site-relative path (`stories/<id>/p001.webp`). */
export const storyAsset = (path: string) => `${import.meta.env.BASE_URL}${path}`
