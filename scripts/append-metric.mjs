// Appends one validated line to docs/agent/metrics.jsonl (one JSON object per closed slide).
// Usage: node scripts/append-metric.mjs --slide "Hourly Counts" --group "Single location" --date 2026-12-14 \
//   --rounds 2 --verdicts RETURN,PASS --blocking 3,0 --rules-failed INFO-05,A11Y-10 \
//   --gemini-calls 1 --gemini-accepted 3 --gemini-rejected 6 --user-feedback-rounds 2 \
//   --models "planner=opus,builder=sonnet,reviewer=sonnet,ops=haiku,gemini=gemini-4-hydrogen-high"
// Omit a flag when the value is unknown: it is stored as null. Add --force to replace an existing line of the same slide.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const metricsPath = join(root, 'docs/agent/metrics.jsonl')
const queuePath = join(root, 'docs/agent/queue.md')

const GROUPS = ['Multiple location', 'Single location', 'Other']
const VERDICTS = ['PASS', 'RETURN', 'STOP']
const ROLES = ['researcher', 'planner', 'builder', 'reviewer', 'ops', 'gemini']
const FLAGS = new Set(['slide', 'group', 'date', 'rounds', 'verdicts', 'blocking', 'rules-failed', 'gemini-calls', 'gemini-accepted', 'gemini-rejected', 'user-feedback-rounds', 'models'])

function fail(message) {
  console.error(`append-metric: ${message}`)
  process.exit(1)
}

const args = {}
let force = false
const argv = process.argv.slice(2)
for (let i = 0; i < argv.length; i++) {
  const arg = argv[i]
  if (arg === '--force') { force = true; continue }
  if (!arg.startsWith('--')) fail(`unexpected argument "${arg}"`)
  const key = arg.slice(2)
  if (!FLAGS.has(key)) fail(`unknown flag --${key}`)
  const value = argv[++i]
  if (value === undefined || value.startsWith('--')) fail(`--${key} needs a value`)
  args[key] = value
}

const list = (value) => (value === undefined ? null : value.split(',').map((s) => s.trim()).filter(Boolean))
const count = (key) => {
  if (args[key] === undefined) return null
  if (!/^\d+$/.test(args[key])) fail(`--${key} must be a whole number`)
  return Number(args[key])
}

if (!args.slide) fail('--slide is required')
if (!args.date) fail('--date is required (YYYY-MM-DD)')
if (!args.group) fail('--group is required')

if (!GROUPS.includes(args.group)) fail(`--group must be one of: ${GROUPS.join(', ')}`)
if (!/^\d{4}-\d{2}-\d{2}$/.test(args.date) || Number.isNaN(Date.parse(args.date)) || new Date(args.date).toISOString().slice(0, 10) !== args.date) fail(`--date "${args.date}" is not a real date (YYYY-MM-DD)`)

// The slide name must exist in the queue, so a typo never creates a new slide.
const queueNames = readFileSync(queuePath, 'utf8')
  .split('\n')
  .filter((line) => line.startsWith('| ') && !line.startsWith('| ---') && !line.startsWith('| Slide ') && !line.startsWith('| State '))
  .map((line) => line.split('|')[1].trim())
if (!queueNames.some((name) => name === args.slide)) fail(`slide "${args.slide}" is not in docs/agent/queue.md (check the exact name)`)

const verdicts = list(args.verdicts)
const blocking = list(args.blocking)
const rounds = count('rounds')
if (verdicts) for (const v of verdicts) if (!VERDICTS.includes(v)) fail(`verdict "${v}" must be one of: ${VERDICTS.join(', ')}`)
let blockingNumbers = null
if (blocking) {
  blockingNumbers = blocking.map((b) => {
    if (!/^\d+$/.test(b)) fail(`--blocking must be whole numbers, got "${b}"`)
    return Number(b)
  })
}
if (rounds !== null) {
  if (verdicts && verdicts.length !== rounds) fail(`--verdicts has ${verdicts.length} items but --rounds is ${rounds}`)
  if (blockingNumbers && blockingNumbers.length !== rounds) fail(`--blocking has ${blockingNumbers.length} items but --rounds is ${rounds}`)
}
if (verdicts && blockingNumbers && verdicts.length !== blockingNumbers.length) fail('--verdicts and --blocking must have the same number of items')

const rules = list(args['rules-failed'])
if (rules) for (const r of rules) if (!/^(A11Y|INFO|BRAND)-\d{2}$/.test(r)) fail(`rule id "${r}" must look like INFO-05`)

let models = null
if (args.models !== undefined) {
  models = {}
  for (const pair of args.models.split(',')) {
    const [role, model] = pair.split('=').map((s) => s.trim())
    if (!role || !model) fail(`--models needs role=model pairs, got "${pair}"`)
    if (!ROLES.includes(role)) fail(`model role "${role}" must be one of: ${ROLES.join(', ')}`)
    models[role] = model
  }
}

const record = {
  slide: args.slide,
  group: args.group,
  date: args.date,
  review_rounds: rounds ?? (verdicts ? verdicts.length : null),
  verdicts,
  blocking_per_round: blockingNumbers,
  rule_ids_failed: rules,
  gemini_calls: count('gemini-calls'),
  gemini_accepted: count('gemini-accepted'),
  gemini_rejected: count('gemini-rejected'),
  user_feedback_rounds: count('user-feedback-rounds'),
  models,
}

const lines = existsSync(metricsPath) ? readFileSync(metricsPath, 'utf8').split('\n').filter(Boolean) : []
const existing = lines.findIndex((line) => JSON.parse(line).slide === args.slide)
if (existing !== -1 && !force) fail(`"${args.slide}" already has a line in docs/agent/metrics.jsonl (use --force to replace it)`)
if (existing !== -1) {
  lines[existing] = JSON.stringify(record)
  writeFileSync(metricsPath, lines.join('\n') + '\n')
} else {
  appendFileSync(metricsPath, JSON.stringify(record) + '\n')
}
console.log(`append-metric: ${existing !== -1 ? 'replaced' : 'added'} "${args.slide}"`)
