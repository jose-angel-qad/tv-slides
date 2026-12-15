// Reports the weekly Gemini quota left in `agy` and exits with a code the coordinator can read.
// Exit codes: 0 = at least the minimum left, 1 = less than the minimum left,
//             2 = agy is not available, 3 = agy answered but the quota could not be read.
// Usage: node scripts/gemini-quota.mjs [--min 10]
// Settings come from docs/agent/pipeline-config.json (agyPath, geminiMinQuotaPercent). AGY_PATH overrides the agy location.
// `agy usage` does not spend quota.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

let config
try {
  config = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../docs/agent/pipeline-config.json'), 'utf8'))
} catch (error) {
  console.error(`gemini-quota: could not read docs/agent/pipeline-config.json (${error.message})`)
  process.exit(3)
}
const agy = process.env.AGY_PATH || String(config.agyPath).replace(/^\$HOME(?=\/|$)/, homedir())

let min = Number(config.geminiMinQuotaPercent)
if (!Number.isFinite(min)) {
  console.error('gemini-quota: geminiMinQuotaPercent in docs/agent/pipeline-config.json must be a number')
  process.exit(3)
}
const minIndex = process.argv.indexOf('--min')
if (minIndex !== -1) {
  min = Number(process.argv[minIndex + 1])
  if (!Number.isFinite(min) || min < 0 || min > 100) {
    console.error('gemini-quota: --min must be a number from 0 to 100')
    process.exit(3)
  }
}

let output
try {
  output = execFileSync(agy, ['usage', '--json'], { encoding: 'utf8', timeout: 30000, stdio: ['ignore', 'pipe', 'pipe'] })
} catch (error) {
  console.error(`gemini-quota: agy is not available (${error.code || error.message.split('\n')[0]})`)
  process.exit(2)
}

let fractions = []
let reset = null
try {
  const groups = JSON.parse(output).command.data.groups
  for (const group of groups) {
    for (const bucket of group.buckets) {
      if (typeof bucket.remaining_fraction === 'number') {
        fractions.push(bucket.remaining_fraction)
        reset = reset ?? bucket.reset_time ?? null
      }
    }
  }
} catch {
  fractions = []
}

if (fractions.length === 0) {
  console.error('gemini-quota: could not read the quota from `agy usage --json` (unexpected format)')
  process.exit(3)
}

// The lowest bucket decides, so a second model group can never hide a low one.
const left = Math.round(Math.min(...fractions) * 100)
console.log(`Gemini quota: ${left}% left${reset ? `, resets ${reset.slice(0, 10)}` : ''}`)
process.exit(left >= min ? 0 : 1)
