#!/usr/bin/env node
// Figma ↔ implementation parity for every frame in design/parity-map.json (CLAUDE.md "Design").
//   web:    uiMatch (Figma frame vs the running dev server, `route` at the frame's width); score = its DFS (0–100)
//   mobile: the Figma frame's PNG (REST, 2×), cut to the screen's height, vs the shot from
//           `cd mobile && PARITY=1 flutter test tool/screens_test.dart` (build/parity-shots/); score = 100 × (1 − differing pixels)
// A frame entry: { page, platform: web|mobile, breakpoint, state, theme, lang, node, route }. The web page opens with
// ?parity=<theme>-<lang> (index.html seeds a fresh onboarded learner in that theme and language); an entry's `query` adds index.html's options (seed=mid, step=…, fresh=1).
// Needs FIGMA_ACCESS_TOKEN (.env.local) and, for web, the dev server (preview "web", port 5173).
//   node --env-file=.env.local scripts/parity.mjs [page]     results table; diffs in build/parity/; exit 1 below threshold
//   PARITY_PLATFORM=web …   only that platform (CI has no Flutter)
// Entries marked `interactive` (a state reached only by tapping: a word played, a take recorded, words picked) are
// skipped here; they are checked by eye against the build, and listed as such in the run summary.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import pixelmatch from 'pixelmatch'

const map = JSON.parse(readFileSync('design/parity-map.json', 'utf8'))
const only = process.argv[2]
const frames = map.frames.filter((f) => !f.interactive && (!only || f.page === only) && (!process.env.PARITY_PLATFORM || f.platform === process.env.PARITY_PLATFORM))
const token = process.env.FIGMA_ACCESS_TOKEN
if (!frames.length) { console.log(`parity: no frames${only ? ` for "${only}"` : ''} in design/parity-map.json`); process.exit(0) }
if (!token) { console.error('parity: FIGMA_ACCESS_TOKEN is not set (node --env-file=.env.local …)'); process.exit(1) }

const out = 'build/parity'
mkdirSync(out, { recursive: true })
const id = (f) => [f.page, f.platform, f.breakpoint, f.state, f.theme, f.lang].join('-')

// Figma frames are fetched once per file version, in batches, and kept in build/parity-cache/ (the REST API rate-limits
// one image call per frame: a full run of ~250 frames used to end in 429s). Figma renders at most 16384 px on a side, so a
// frame taller than 8192 is fetched at 1×. PARITY_CACHE=1 reuses the cache across runs (only safe when the frames are
// unchanged: Figma's file version does not move on every edit).
const cacheDir = 'build/parity-cache'
mkdirSync(cacheDir, { recursive: true })
async function api(path) {
  for (let i = 0; ; i++) {
    const r = await fetch(`https://api.figma.com/v1/${path}`, { headers: { 'X-Figma-Token': token } })
    if (r.ok) return r.json()
    if (r.status !== 429 || i === 5) throw new Error(`Figma ${path.split('/')[0]} ${r.status}`)
    const wait = Number(r.headers.get('retry-after')) || 30 * 2 ** i
    console.error(`parity: Figma 429, waiting ${wait}s`); await new Promise((ok) => setTimeout(ok, wait * 1000))
  }
}
const heights = {}, bars = {}, pngs = {}
async function prefetch(nodes) {
  const version = (await api(`files/${map.file}/meta`)).file.version
  const reuse = process.env.PARITY_CACHE === '1' // Figma's version moves only at save checkpoints: reuse only when asked
  const want = [...new Set(nodes)].filter((n) => !reuse || !existsSync(`${cacheDir}/${version}-${n.replace(':', '_')}.json`))
  for (let i = 0; i < want.length; i += 50) {
    const r = await api(`files/${map.file}/nodes?depth=2&ids=${encodeURIComponent(want.slice(i, i + 50).join(','))}`)
    for (const n of want.slice(i, i + 50)) {
      const doc = r.nodes[n].document, end = doc.children?.at(-1), last = end?.name === "column" ? end.children?.at(-1) : end
      // a pinned bottom bar (tab bar, lesson bar) drawn at the end of a tall frame sits at the bottom of a phone screen
      const bar = last && /^(TabBar|BottomBar)/.test(last.name) ? last.absoluteBoundingBox.height : 0
      writeFileSync(`${cacheDir}/${version}-${n.replace(':', '_')}.json`, JSON.stringify({ height: doc.absoluteBoundingBox.height, bar }))
    }
  }
  for (const n of new Set(nodes)) { const j = JSON.parse(readFileSync(`${cacheDir}/${version}-${n.replace(':', '_')}.json`, 'utf8')); heights[n] = j.height; bars[n] = j.bar ?? 0 }
  const file = (n) => `${cacheDir}/${version}-${n.replace(':', '_')}@${scaleFor(n)}.png`
  for (const scale of [1, 2]) {
    const todo = [...new Set(nodes)].filter((n) => scaleFor(n) === scale && (!reuse || !existsSync(file(n))))
    for (let i = 0; i < todo.length; i += 20) {
      const r = await api(`images/${map.file}?format=png&scale=${scale}&ids=${encodeURIComponent(todo.slice(i, i + 20).join(','))}`)
      for (const n of todo.slice(i, i + 20)) {
        if (!r.images?.[n]) throw new Error(`Figma rendered nothing for node ${n}`)
        writeFileSync(file(n), Buffer.from(await (await fetch(r.images[n])).arrayBuffer()))
      }
    }
  }
  for (const n of new Set(nodes)) pngs[n] = readFileSync(file(n))
}
const scaleFor = (node) => (heights[node] * 2 > 16384 ? 1 : 2)

function half(png) {
  const out = new PNG({ width: png.width >> 1, height: png.height >> 1 })
  for (let y = 0; y < out.height; y++) for (let x = 0; x < out.width; x++) for (let k = 0; k < 4; k++) {
    const at = (yy, xx) => png.data[(yy * png.width + xx) * 4 + k]
    out.data[(y * out.width + x) * 4 + k] = (at(2 * y, 2 * x) + at(2 * y, 2 * x + 1) + at(2 * y + 1, 2 * x) + at(2 * y + 1, 2 * x + 1)) >> 2
  }
  return out
}

const figmaPng = (node) => PNG.sync.read(pngs[node])

function tail(png, height) {
  const out = new PNG({ width: png.width, height })
  png.data.copy(out.data, 0, png.width * (png.height - height) * 4)
  return out
}
function stack(a, b) {
  const out = new PNG({ width: a.width, height: a.height + b.height })
  a.data.copy(out.data, 0); b.data.copy(out.data, a.data.length)
  return out
}

function crop(png, height) {
  if (png.height <= height) return png
  const out = new PNG({ width: png.width, height })
  png.data.copy(out.data, 0, 0, png.width * height * 4)
  return out
}

async function mobile(f) {
  // the frame is the whole page, the shot one screen: compare the part both have
  const scale = scaleFor(f.node)
  let shot = PNG.sync.read(readFileSync(f.shot ?? `mobile/build/parity-shots/${f.page}-${f.breakpoint}-${f.theme}-${f.lang}.png`))
  if (scale === 1) shot = half(shot)
  const frame = figmaPng(f.node), h = Math.min(shot.height, frame.height)
  // a tall frame vs one screen: its top, plus its pinned bottom bar where the screen shows it
  const b = frame.height > h ? Math.round(bars[f.node] * (frame.width / f.breakpoint)) : 0
  const want = b ? stack(crop(frame, h - b), tail(frame, b)) : crop(frame, h), got = crop(shot, h)
  if (want.width !== got.width || want.height !== got.height)
    return { score: 0, note: `size ${got.width}×${got.height}, Figma ${want.width}×${want.height}` }
  const diff = new PNG({ width: want.width, height: want.height })
  const n = pixelmatch(want.data, got.data, diff.data, want.width, want.height, { threshold: 0.1 })
  writeFileSync(`${out}/${id(f)}.diff.png`, PNG.sync.write(diff))
  return { score: 100 * (1 - n / (want.width * want.height)), diff: `${out}/${id(f)}.diff.png` }
}

async function web(f) {
  const { uiMatchCompare } = await import('@uimatch/cli')
  process.env.UIMATCH_FIGMA_PNG_B64 = pngs[f.node].toString('base64') // the cached frame, no REST call per frame
  const r = await uiMatchCompare({
    figma: `${map.file}:${f.node}`, story: `${map.webBase}?parity=${f.theme}-${f.lang}${f.query ? "&" + f.query : ""}#/${f.route}`, selector: f.selector ?? 'body',
    viewport: { width: f.breakpoint, height: f.height ?? heights[f.node] }, sizeMode: 'pad', emitArtifacts: true, reuseBrowser: true,
    ...(scaleFor(f.node) === 1 && { figmaScale: 1, dpr: 1 }),
  })
  const a = r.report.artifacts, base = `${out}/${id(f)}`
  if (a) for (const k of ['figma', 'impl', 'diff']) writeFileSync(`${base}.${k}.png`, Buffer.from(a[`${k}PngB64`], 'base64'))
  return { score: r.report.metrics.dfs, diff: `${base}.diff.png` }
}

await prefetch(frames.map((f) => f.node))
const rows = []
const line = (r) => `| ${id(r.f)} | ${r.score.toFixed(1)}${r.score < map.threshold ? ' ✗' : ''} | ${r.note ?? r.diff} |`
console.log(`| frame | score | diff |\n|---|---|---|`)
const run = async (f) => { try { return { f, ...(await (f.platform === 'mobile' ? mobile(f) : web(f))) } } catch (e) { return { f, score: 0, note: e.message } } }
const failed = []
for (const f of frames) {
  const r = await run(f)
  if (!r.diff) { failed.push(f); continue } // retried at the end: a cold browser launch or a slow page can fail once
  rows.push(r); console.log(line(r)) // row by row, so a long run that is cut short still leaves its results
}
for (const f of failed) { const r = await run(f); rows.push(r); console.log(line(r)) }
if (frames.some((f) => f.platform !== 'mobile')) await (await import('@uimatch/cli')).closeUiMatchBrowsers()

const bad = rows.filter((r) => r.score < map.threshold).length
console.log(`\n${rows.length - bad}/${rows.length} at or above ${map.threshold}`)
const byEye = map.frames.filter((f) => f.interactive && (!only || f.page === only) && (!process.env.PARITY_PLATFORM || f.platform === process.env.PARITY_PLATFORM))
if (byEye.length) console.log(`${byEye.length} interactive frames not scored (checked by eye): ${[...new Set(byEye.map((f) => f.page + "/" + f.state))].join(", ")}`)
process.exit(bad ? 1 : 0)
