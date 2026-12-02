#!/usr/bin/env node
// Figma ↔ implementation parity for every frame in design/parity-map.json (CLAUDE.md "Design").
//   web:    uiMatch (Figma frame vs the running dev server, `route` at the frame's width); score = its DFS (0–100)
//   mobile: the Figma frame's PNG (REST, 2×), cut to the screen's height, vs the shot from
//           `cd mobile && PARITY=1 flutter test tool/screens_test.dart` (build/parity-shots/); score = 100 × (1 − differing pixels)
// A frame entry: { page, platform: web|mobile, breakpoint, state, theme, lang, node, route }. The web page opens with
// ?parity=<theme>-<lang> (index.html seeds a fresh onboarded learner in that theme and language).
// Needs FIGMA_ACCESS_TOKEN (.env.local) and, for web, the dev server (preview "web", port 5173).
//   node --env-file=.env.local scripts/parity.mjs [page]     results table; diffs in build/parity/; exit 1 below threshold
//   PARITY_PLATFORM=web …   only that platform (CI has no Flutter)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import pixelmatch from 'pixelmatch'

const map = JSON.parse(readFileSync('design/parity-map.json', 'utf8'))
const only = process.argv[2]
const frames = map.frames.filter((f) => (!only || f.page === only) && (!process.env.PARITY_PLATFORM || f.platform === process.env.PARITY_PLATFORM))
const token = process.env.FIGMA_ACCESS_TOKEN
if (!frames.length) { console.log(`parity: no frames${only ? ` for "${only}"` : ''} in design/parity-map.json`); process.exit(0) }
if (!token) { console.error('parity: FIGMA_ACCESS_TOKEN is not set (node --env-file=.env.local …)'); process.exit(1) }

const out = 'build/parity'
mkdirSync(out, { recursive: true })
const id = (f) => [f.page, f.platform, f.breakpoint, f.state, f.theme, f.lang].join('-')

async function figmaPng(node) {
  const r = await fetch(`https://api.figma.com/v1/images/${map.file}?ids=${encodeURIComponent(node)}&format=png&scale=2`,
    { headers: { 'X-Figma-Token': token } })
  if (!r.ok) throw new Error(`Figma images ${r.status}`)
  const url = (await r.json()).images?.[node]
  if (!url) throw new Error(`Figma rendered nothing for node ${node}`)
  return PNG.sync.read(Buffer.from(await (await fetch(url)).arrayBuffer()))
}

function crop(png, height) {
  if (png.height <= height) return png
  const out = new PNG({ width: png.width, height })
  png.data.copy(out.data, 0, 0, png.width * height * 4)
  return out
}

async function mobile(f) {
  const got = PNG.sync.read(readFileSync(f.shot ?? `mobile/build/parity-shots/${f.page}-${f.breakpoint}-${f.theme}-${f.lang}.png`))
  const want = crop(await figmaPng(f.node), got.height)
  if (want.width !== got.width || want.height !== got.height)
    return { score: 0, note: `size ${got.width}×${got.height}, Figma ${want.width}×${want.height}` }
  const diff = new PNG({ width: want.width, height: want.height })
  const n = pixelmatch(want.data, got.data, diff.data, want.width, want.height, { threshold: 0.1 })
  writeFileSync(`${out}/${id(f)}.diff.png`, PNG.sync.write(diff))
  return { score: 100 * (1 - n / (want.width * want.height)), diff: `${out}/${id(f)}.diff.png` }
}

async function web(f) {
  const { uiMatchCompare } = await import('@uimatch/cli')
  const r = await uiMatchCompare({
    figma: `${map.file}:${f.node}`, story: `${map.webBase}?parity=${f.theme}-${f.lang}#/${f.route}`, selector: f.selector ?? 'body',
    viewport: { width: f.breakpoint, height: f.height ?? 900 }, size: 'pad', emitArtifacts: true, reuseBrowser: true,
  })
  const a = r.report.artifacts, base = `${out}/${id(f)}`
  if (a) for (const k of ['figma', 'impl', 'diff']) writeFileSync(`${base}.${k}.png`, Buffer.from(a[`${k}PngB64`], 'base64'))
  return { score: r.report.metrics.dfs, diff: `${base}.diff.png` }
}

const rows = []
for (const f of frames) {
  try { rows.push({ f, ...(await (f.platform === 'mobile' ? mobile(f) : web(f))) }) }
  catch (e) { rows.push({ f, score: 0, note: e.message }) }
}
if (frames.some((f) => f.platform !== 'mobile')) await (await import('@uimatch/cli')).closeUiMatchBrowsers()

console.log(`| frame | score | diff |\n|---|---|---|`)
for (const r of rows) console.log(`| ${id(r.f)} | ${r.score.toFixed(1)}${r.score < map.threshold ? ' ✗' : ''} | ${r.note ?? r.diff} |`)
const bad = rows.filter((r) => r.score < map.threshold).length
console.log(`\n${rows.length - bad}/${rows.length} at or above ${map.threshold}`)
process.exit(bad ? 1 : 0)
