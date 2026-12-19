#!/usr/bin/env node
/**
 * Used by .github/workflows/book-pipeline.yml when a build fails: reads the build log, finds the reason (the
 * "error" progress lines of scripts/book-build.mjs, else the last lines of the log), writes it to the run
 * summary and prints it as a GitHub error note, which the admin panel (#/admin/content) shows to the user.
 *
 *   node scripts/build-failure.mjs build.log c5-bangla
 */
import { appendFileSync, readFileSync } from 'node:fs'

const [logFile, bookId = ''] = process.argv.slice(2)
const lines = readFileSync(logFile, 'utf8').split('\n')
const errors = []
for (const l of lines) {
  if (!l.startsWith('@@progress ')) continue
  try {
    const p = JSON.parse(l.slice('@@progress '.length))
    if (p.stage === 'error') errors.push(String(p.message))
  } catch {
    // not a progress line
  }
}
const reason =
  errors.join('\n') ||
  lines
    .filter((l) => l.trim() && !l.startsWith('@@progress '))
    .slice(-8)
    .join('\n') ||
  'The build stopped without a message.'

if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Build failed: ${bookId}\n\n\`\`\`\n${reason}\n\`\`\`\n`)
// GitHub reads one line per command: % and line breaks are written as %25, %0D and %0A.
console.log(`::error title=Build failed::${reason.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')}`)
