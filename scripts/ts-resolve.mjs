// Lets plain Node load the site's TypeScript content files, which import without extensions.
import { existsSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { registerHooks } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'

registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context)
    } catch (e) {
      if (!specifier.startsWith('.')) throw e
      for (const ext of ['.ts', '/index.ts']) {
        try {
          return next(specifier + ext, context)
        } catch {
          // try the next one
        }
      }
      throw e
    }
  },
  // src/content/generated/index.ts finds its book folders with Vite's import.meta.glob, which Node does not
  // have: give Node the same list as plain JSON imports.
  load(url, context, next) {
    if (!url.endsWith('/src/content/generated/index.ts')) return next(url, context)
    const dir = dirname(fileURLToPath(url))
    const ids = readdirSync(dir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && existsSync(join(dir, d.name, 'book.json')) && existsSync(join(dir, d.name, 'lessons.json')))
      .map((d) => d.name)
      .sort()
    const lines = ids.flatMap((id, i) => [
      `import b${i} from ${JSON.stringify(pathToFileURL(join(dir, id, 'book.json')).href)} with { type: 'json' }`,
      `import l${i} from ${JSON.stringify(pathToFileURL(join(dir, id, 'lessons.json')).href)} with { type: 'json' }`,
    ])
    lines.push(`export const generatedBooks = [${ids.map((_, i) => `{ book: b${i}, lessons: l${i} }`).join(', ')}]`)
    return { format: 'module', source: lines.join('\n'), shortCircuit: true }
  },
})
