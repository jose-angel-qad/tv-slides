// Captures every story of one slide in Dark and Light at 1920 x 1080 and measures the page.
// Usage: npm run capture -- --slide hourly-counts --out docs/agent/review/hourly-counts/round-1
//   --slide  folder name under src/slides/
//   --out    folder for the PNG files and report.json (created if missing)
//   --reuse  reuse the last static build instead of building a fresh one
//   --url    use a running Storybook (for example http://localhost:6006) instead of a static build
// Exit code: 0 = no console errors or overflow, 1 = at least one, 2 = could not run (bad arguments, build or browser failure).
import { execFileSync } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const BUILD_DIR = '/tmp/rz-capture-build'
const VIEWPORT = { width: 1920, height: 1080 }
const THEMES = ['dark', 'light']
const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.map': 'application/json', '.mp4': 'video/mp4', '.txt': 'text/plain',
}

function fail(message, code = 2) {
  console.error(`capture: ${message}`)
  process.exit(code)
}

const args = process.argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const value = (name) => {
  const i = args.indexOf(`--${name}`)
  if (i === -1) return null
  const v = args[i + 1]
  if (!v || v.startsWith('--')) fail(`--${name} needs a value`)
  return v
}
const slide = value('slide')
const outDir = value('out')
const url = value('url')
if (!slide || !outDir) fail('usage: npm run capture -- --slide <folder> --out <folder> [--reuse] [--url <storybook url>]')
mkdirSync(outDir, { recursive: true })

// Static server for the build, only on this machine (127.0.0.1) and on a free port.
function serve(dir) {
  const base = resolve(dir)
  const server = createServer((req, res) => {
    const path = decodeURIComponent((req.url || '/').split('?')[0])
    let file = normalize(join(base, path === '/' ? 'index.html' : path))
    if (!file.startsWith(base) || !existsSync(file) || statSync(file).isDirectory()) {
      res.writeHead(404)
      res.end('not found')
      return
    }
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' })
    createReadStream(file).pipe(res)
  })
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done({ server, url: `http://127.0.0.1:${server.address().port}` })))
}

let server = null
let base = url
if (!url) {
  if (!flag('reuse') || !existsSync(join(BUILD_DIR, 'index.json'))) {
    console.log('capture: building Storybook (use --reuse to skip when the code did not change)')
    try {
      execFileSync('npm', ['run', 'build-storybook', '--', '--quiet', '-o', BUILD_DIR], { cwd: root, stdio: 'inherit' })
    } catch {
      fail('the Storybook build failed')
    }
  }
  ;({ server, url: base } = await serve(BUILD_DIR))
}

let stories
try {
  const index = JSON.parse(await (await fetch(`${base}/index.json`)).text())
  stories = Object.values(index.entries).filter((e) => e.type === 'story' && e.importPath.includes(`/src/slides/${slide}/`))
} catch (error) {
  server?.close()
  fail(`could not read ${base}/index.json (${error.message})`)
}
if (stories.length === 0) {
  server?.close()
  fail(`no stories found for src/slides/${slide}/`)
}

const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
const measure = () => {
  const dims = (el) => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, scrollHeight: el.scrollHeight, clientHeight: el.clientHeight })
  const rootEl = document.querySelector('#storybook-root')
  const first = rootEl?.firstElementChild
  const box = first ? first.getBoundingClientRect() : null
  const elements = []
  for (const el of document.querySelectorAll('#storybook-root *')) {
    if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && !(el instanceof SVGElement)) {
      const cs = getComputedStyle(el)
      if (cs.overflowX === 'visible' || cs.overflowX === 'hidden' || cs.overflowX === 'clip') {
        elements.push(`${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''} (${el.scrollWidth} > ${el.clientWidth})`)
      }
    }
    if (elements.length >= 10) break
  }
  return {
    empty: !first,
    canvas: box ? { width: Math.round(box.width), height: Math.round(box.height) } : null,
    document: dims(document.documentElement),
    root: rootEl ? dims(rootEl) : null,
    elements,
  }
}

const browser = await chromium.launch()
const results = []
try {
  for (const story of stories) {
    for (const theme of THEMES) {
      const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: 1 })
      const consoleErrors = []
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
      page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
      await page.goto(`${base}/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme}`, { waitUntil: 'networkidle' })
      await page.waitForSelector('#storybook-root > *', { timeout: 15000 }).catch(() => {})
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(400)
      const m = await page.evaluate(measure)
      const name = `${kebab(story.exportName)}-${theme}.png`
      await page.screenshot({ path: join(outDir, name) })
      await page.close()
      const overflowX = m.document.scrollWidth > m.document.clientWidth || (m.root && m.root.scrollWidth > m.root.clientWidth)
      const overflowY = m.document.scrollHeight > m.document.clientHeight
      const wrongCanvas = !m.canvas || m.canvas.width !== VIEWPORT.width || m.canvas.height !== VIEWPORT.height
      results.push({
        id: story.id, name: story.name, theme, screenshot: name,
        consoleErrors, canvas: m.canvas, document: m.document, root: m.root, overflowingElements: m.elements,
        problems: [
          ...(m.empty ? ['story rendered nothing'] : []),
          ...(consoleErrors.length ? [`${consoleErrors.length} console error(s)`] : []),
          ...(overflowX ? ['horizontal overflow'] : []),
          ...(overflowY ? ['vertical overflow'] : []),
          ...(wrongCanvas ? [`canvas is not ${VIEWPORT.width} x ${VIEWPORT.height}`] : []),
        ],
      })
    }
  }
} finally {
  await browser.close()
  server?.close()
}

const withProblems = results.filter((r) => r.problems.length)
writeFileSync(join(outDir, 'report.json'), JSON.stringify({ slide, base: url || 'static build', viewport: VIEWPORT, generated: new Date().toISOString(), ok: withProblems.length === 0, stories: results }, null, 2) + '\n')
for (const r of results) console.log(`${r.problems.length ? 'PROBLEM' : 'ok     '} ${r.id} (${r.theme}) ${r.screenshot}${r.problems.length ? ': ' + r.problems.join(', ') : ''}`)
console.log(`capture: ${results.length} screenshots and report.json in ${outDir}`)
process.exit(withProblems.length ? 1 : 0)
