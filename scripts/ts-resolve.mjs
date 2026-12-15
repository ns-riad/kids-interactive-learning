// Lets plain Node load the site's TypeScript content files, which import without extensions.
import { registerHooks } from 'node:module'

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
})
