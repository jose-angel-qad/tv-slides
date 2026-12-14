// Fails on raw style values (hex colors, rgb/hsl, px/rem/em numbers other than 0) that are not in the baseline.
// Rules: docs/agent/system-rules.md, section "Raw values gate".
// Usage: node scripts/check-raw-values.mjs [--update-baseline]
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = join(root, 'src')
const baselinePath = join(root, 'docs/agent/raw-values-baseline.json')
const updateBaseline = process.argv.includes('--update-baseline')

const IGNORED_DIRS = ['src/stories/docs', 'src/stories/foundations', 'src/foundations']
const EXTENSIONS = ['.vue', '.css']
const SKIP_NAME = /(\.stories\.[a-z]+|mock\.ts)$/

// Hex color, color functions, or a non-zero number with a length unit.
const RAW = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(|(?<![\w.-])(?:\d*\.\d+|[1-9]\d*|0\d+)(?:px|rem|em)\b/g
const MARK = /rz-raw:(.*?)(?:\*\/|-->|$)/

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    const rel = relative(root, full)
    if (statSync(full).isDirectory()) {
      if (!IGNORED_DIRS.includes(rel)) walk(full, out)
    } else if (EXTENSIONS.some((e) => name.endsWith(e)) && !SKIP_NAME.test(name)) {
      out.push(full)
    }
  }
  return out
}

// Blank out comments so values inside them are never matched. Line breaks are kept so line numbers stay right.
function stripComments(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '))
}

// Returns the 1-based line numbers where a raw value sits in scanned code, plus reason-less marks.
function scan(file) {
  const original = readFileSync(file, 'utf8').split('\n')
  const clean = stripComments(readFileSync(file, 'utf8')).split('\n')
  const isVue = file.endsWith('.vue')
  const found = []
  let inStyle = !isVue
  for (let i = 0; i < clean.length; i++) {
    const line = clean[i]
    let scanned = true
    if (isVue) {
      if (/<style\b/.test(line)) inStyle = true
      scanned = inStyle || /\bstyle\s*=/.test(line)
      if (/<\/style>/.test(line)) inStyle = false
    }
    if (!scanned) continue
    const here = MARK.exec(original[i])
    const above = i > 0 && /^(\/\*|\/\/|<!--)/.test(original[i - 1].trim()) ? MARK.exec(original[i - 1]) : null
    const mark = here || above
    if (mark) {
      if (!mark[1].trim()) found.push({ line: i + 1, text: original[i].trim(), kind: 'mark without a reason' })
      continue
    }
    if (line.match(RAW)) found.push({ line: i + 1, text: original[i].trim(), kind: 'raw value' })
  }
  return found
}

const files = walk(srcDir)
const current = {}
const locations = {}
for (const file of files) {
  const rel = relative(root, file)
  for (const v of scan(file)) {
    const key = `${v.kind}: ${v.text}`
    ;(current[rel] ??= {})[key] = (current[rel][key] ?? 0) + 1
    ;(locations[rel + '\u0000' + key] ??= []).push(v.line)
  }
}

if (updateBaseline) {
  const sorted = Object.fromEntries(Object.entries(current).sort(([a], [b]) => a.localeCompare(b)))
  writeFileSync(baselinePath, JSON.stringify(sorted, null, 2) + '\n')
  const total = Object.values(current).reduce((n, f) => n + Object.values(f).reduce((a, b) => a + b, 0), 0)
  console.log(`raw-values: baseline written (${total} violations in ${Object.keys(current).length} files)`)
  process.exit(0)
}

const baseline = existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, 'utf8')) : {}
let failures = 0
for (const [rel, entries] of Object.entries(current)) {
  for (const [key, count] of Object.entries(entries)) {
    const allowed = baseline[rel]?.[key] ?? 0
    if (count > allowed) {
      const lines = locations[rel + '\u0000' + key]
      for (const line of lines.slice(allowed)) {
        console.error(`${rel}:${line}: ${key}`)
        failures++
      }
    }
  }
}
if (failures) {
  console.error(`\nraw-values: ${failures} new violation(s). Use a token, or add a comment "rz-raw: <reason>" on the same line or the line above.`)
  process.exit(1)
}
console.log('raw-values: no new violations')
