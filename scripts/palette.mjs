#!/usr/bin/env node
// The palette, rebuilt from its Wada Sanzo seeds (A Dictionary of Color Combinations; wscolors.com), shared with the
// sister app Muqim (~/athan lib/theme.dart). Method (docs/DESIGN.md "Colour"):
//   tone = CIE L* on Material 3's steps; hue held in OKLCH at the seed's; chroma = the seed's, cut to what sRGB holds
//   at that lightness; a seed is used as is where its own L* lands on a step it fills; one neutral family (Ivory Buff's
//   hue, chroma 0.0125) for both modes; very light tints keep 40% of their family's chroma.
//   node scripts/palette.mjs            roles as JSON (light, dark) and the ramps
//   node scripts/palette.mjs --css      the @theme / dark blocks' colour lines for src/styles/app.css
//   node scripts/palette.mjs --muqim <theme.dart>   compare with Muqim's values (exit 1 on a difference)
//   node scripts/palette.mjs --contrast  every text and graphic pair against WCAG (exit 1 on a failure)
//   node scripts/palette.mjs --check     app.css carries exactly these roles and contrast passes (mobile/tool/check.sh)
import { readFileSync } from 'node:fs'

// ---- colour maths (OKLab, Björn Ottosson; sRGB D65) ----
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const gam = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
function oklch(hex) {
  const [r, g, b] = rgbOf(hex).map(lin)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { L, C: Math.hypot(A, B), H: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 }
}
function linRgb(L, C, H) {
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
}
const inGamut = (L, C, H) => linRgb(L, C, H).every((v) => v >= -1e-7 && v <= 1 + 1e-7)
const hexOf = (L, C, H) => '#' + linRgb(L, C, H).map((v) => Math.round(gam(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, '0')).join('')
const lum = (hex) => { const [r, g, b] = rgbOf(hex).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
export const lstar = (hex) => { const y = lum(hex); return y > 216 / 24389 ? 116 * Math.cbrt(y) - 16 : (24389 / 27) * y }
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => p - q); return (y + 0.05) / (x + 0.05) }
const bisect = (f, lo, hi, n = 60) => { for (let i = 0; i < n; i++) { const mid = (lo + hi) / 2; f(mid) ? (lo = mid) : (hi = mid) } return lo }
const maxChroma = (L, H) => bisect((c) => inGamut(L, c, H), 0, 0.4)
// the colour at CIE L* `tone`: hue H, chroma min(C, what sRGB holds there)
function atTone(tone, C, H) {
  const Lok = bisect((L) => lstar(hexOf(L, Math.min(C, maxChroma(L, H)), H)) < tone, 0, 1)
  return hexOf(Lok, Math.min(C, maxChroma(Lok, H)), H)
}

// ---- seeds (Sanzo name, hex, combination numbers in the book) ----
export const SEEDS = {
  teal: { name: 'Dusky Green', hex: '#004f46', pairs: [278, 94, 338] },
  tealNight: { name: 'Venice Green', hex: '#62c6bf', pairs: [] }, // dark mode's teal text, as in Muqim
  gold: { name: 'Yellow Ocher', hex: '#e2b540', pairs: [126, 325] },
  sand: { name: 'Ivory Buff', hex: '#ebd3a2', pairs: [94, 126], chroma: 0.0125 }, // its hue only
  error: { name: 'Carmine Red', hex: '#a62c37', pairs: [338, 225] },
  success: { name: 'Cossack Green', hex: '#437742', pairs: [278] },
}
export const TONES = [0, 4, 6, 10, 12, 17, 20, 22, 24, 25, 30, 40, 50, 60, 70, 80, 87, 90, 92, 94, 95, 96, 98, 99, 100]
const TINT_FROM = 94, TINT_KEEP = 0.4 // tints at L* ≥ 94 keep 40% of the seed's chroma, so they don't look neon (as Muqim's primaryContainer); never the sand

// Muqim's own values for the steps both apps use (~/athan lib/theme.dart, 2026-12-01). They are the method within one
// 8-bit step (`--drift` measures it) and win, so the sister apps share exact hexes. Change them in both apps together.
export const MUQIM_PINS = {
  sand: { 6: '#16130d', 10: '#1e1c16', 12: '#222019', 17: '#2d2a23', 20: '#34302a', 22: '#38352e', 25: '#3f3b35', 30: '#4a4740',
    40: '#625e57', 70: '#aeaba3', 80: '#cac7be', 87: '#dedad1', 90: '#e7e2da', 92: '#ece8df', 94: '#f2eee5', 95: '#f5f1e8', 96: '#f8f3eb' },
  teal: { 20: '#013831', 40: '#26695f', 94: '#daf4ee' },
  gold: { 10: '#251a00', 25: '#4c3901', 40: '#765b06', 50: '#957200', 90: '#fde09a' },
  error: { 20: '#680014', 25: '#7d021b', 30: '#8e1024', 80: '#ffb3b2', 90: '#ffdad9', 94: '#ffe9e8' },
  success: { 40: '#366a35', 80: '#9dd59a' },
}

function methodRamp(key) {
  const s = SEEDS[key], o = oklch(s.hex), C = s.chroma ?? o.C, seedTone = Math.round(lstar(s.hex))
  const tone = (t) => {
    if (t === 0) return '#000000'
    if (t === 100) return '#ffffff'
    if (s.chroma == null && Math.abs(lstar(s.hex) - t) < 1) return s.hex // the seed itself fills its own step
    return atTone(t, key !== 'sand' && t >= TINT_FROM ? C * TINT_KEEP : C, o.H)
  }
  const r = Object.fromEntries(TONES.map((t) => [t, tone(t)]))
  if (!(seedTone in r) && s.chroma == null) r[seedTone] = s.hex // a seed off the steps keeps its own place
  return r
}
export const METHOD = Object.fromEntries(Object.keys(SEEDS).map((k) => [k, methodRamp(k)]))
export const RAMPS = Object.fromEntries(Object.keys(SEEDS).map((k) => [k, { ...METHOD[k], ...MUQIM_PINS[k] }]))
const [n, p, g, e, ok] = ['sand', 'teal', 'gold', 'error', 'success'].map((k) => RAMPS[k])
// a quiet step: hue held, chroma × k. The dark success container at full chroma (#1d511d) read out of family beside
// the sand and teal; it is Tajweed's own role (Muqim has none), so softening it keeps the 54 shared roles exact.
const quiet = (key, tone, k) => { const o = oklch(SEEDS[key].hex); return atTone(tone, o.C * k, o.H) }
const tealSeed = SEEDS.teal.hex, venice = SEEDS.tealNight.hex, ocher = SEEDS.gold.hex, carmine = SEEDS.error.hex

// ---- roles (src/styles/app.css names). Light: dark tones carry text, light tones fill; dark mode the reverse. ----
export const ROLES = {
  light: {
    background: n[96], surface: n[96], 'surface-container-lowest': n[100], 'surface-container-low': n[94],
    'surface-container': n[92], 'surface-container-high': n[90], 'surface-container-highest': n[87],
    'on-surface': n[10], 'on-surface-variant': n[30], outline: n[40], 'outline-variant': n[87],
    'inverse-surface': n[20], 'inverse-on-surface': n[95],
    primary: tealSeed, 'primary-fill': tealSeed, 'primary-hover': p[25], 'on-primary': n[100],
    'primary-container': p[94], 'on-primary-container': tealSeed,
    secondary: g[40], gold: g[50], 'on-secondary': n[100], 'secondary-container': g[90], 'on-secondary-container': g[25],
    'focus-ink': tealSeed, 'focus-bg': p[94],
    error: carmine, 'on-error': n[100], 'error-container': e[94], 'on-error-container': e[25],
    success: ok[40], 'on-success': n[100], 'success-container': ok[94], 'on-success-container': ok[25],
  },
  dark: {
    background: n[6], surface: n[6], 'surface-container-lowest': n[10], 'surface-container-low': n[12],
    'surface-container': n[17], 'surface-container-high': n[22], 'surface-container-highest': n[25],
    'on-surface': n[92], 'on-surface-variant': n[80], outline: n[70], 'outline-variant': n[25],
    'inverse-surface': n[90], 'inverse-on-surface': n[20],
    primary: venice, 'primary-fill': p[40], 'primary-hover': p[50], 'on-primary': n[100],
    'primary-container': p[20], 'on-primary-container': venice,
    secondary: ocher, gold: ocher, 'on-secondary': g[10], 'secondary-container': g[25], 'on-secondary-container': g[90],
    'focus-ink': venice, 'focus-bg': p[20],
    error: e[80], 'on-error': e[20], 'error-container': e[30], 'on-error-container': e[90],
    success: ok[80], 'on-success': ok[20], 'success-container': quiet('success', 30, 0.5), 'on-success-container': ok[90],
  },
}

// ---- WCAG pairs: [foreground, [backgrounds], minimum] (4.5 text, 3 graphics) ----
const SURFACES = ['background', 'surface-container-lowest', 'surface-container-low', 'surface-container', 'surface-container-high']
export const PAIRS = [
  ['on-surface', SURFACES, 4.5], ['on-surface-variant', SURFACES, 4.5], ['outline', SURFACES, 4.5],
  ['primary', SURFACES, 4.5], ['secondary', SURFACES, 4.5], ['error', SURFACES, 4.5], ['success', SURFACES, 4.5],
  ['gold', SURFACES, 3], ['outline', ['surface-container-highest'], 3],
  ['on-primary', ['primary-fill', 'primary-hover'], 4.5], ['on-primary-container', ['primary-container'], 4.5],
  ['primary', ['primary-container'], 4.5], ['focus-ink', ['focus-bg'], 4.5],
  ['on-secondary', ['secondary'], 4.5], ['on-secondary-container', ['secondary-container'], 4.5],
  ['secondary', ['secondary-container'], 4.5], ['gold', ['secondary-container'], 3],
  ['on-error', ['error'], 4.5], ['on-error-container', ['error-container'], 4.5], ['error', ['error-container'], 4.5],
  ['on-success', ['success'], 4.5], ['on-success-container', ['success-container'], 4.5], ['success', ['success-container'], 4.5],
  ['inverse-on-surface', ['inverse-surface'], 4.5],
  ['primary', ['surface-container-highest'], 3], // progress fill on its track
  // dark cards part from the page only by this hairline. docs/18 set 1.85; on 2026-12-01 the owner kept Muqim's value
  // (1.67) so the sister apps match, so this guards against going flatter still. Light cards also have the shadow.
  ['outline-variant', ['background'], 1.65],
]
// the muṣḥaf tajweed colours (src/styles/tokens.css) stay as they are, so they are checked on the new page and cards
const mushaf = (mode) => {
  const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8')
  const block = css.slice(css.indexOf(mode === 'light' ? ':root {' : ':root[data-theme="dark"] {')).split('}')[0]
  return Object.fromEntries([...block.matchAll(/--(t-[\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]))
}
export function checkContrast() {
  const out = []
  for (const mode of ['light', 'dark']) {
    const c = { ...ROLES[mode], ...mushaf(mode) }
    const pairs = [...PAIRS, ...Object.keys(mushaf(mode)).map((k) => [k, ['background', 'surface-container-lowest'], 4.5])]
    for (const [fg, bgs, min] of pairs) for (const bg of bgs) {
      if (mode === 'light' && fg === 'outline-variant') continue
      const r = contrast(c[fg], c[bg])
      out.push({ mode, fg, bg, ratio: Math.round(r * 100) / 100, min, ok: r >= min })
    }
  }
  return out
}

// Muqim's ColorScheme / Sand names → ours, for --muqim
const MUQIM = { surface: 'background', surfaceContainerLowest: 'surface-container-lowest', surfaceContainerLow: 'surface-container-low',
  surfaceContainer: 'surface-container', surfaceContainerHigh: 'surface-container-high', surfaceContainerHighest: 'surface-container-highest',
  onSurface: 'on-surface', onSurfaceVariant: 'on-surface-variant', outline: 'outline', outlineVariant: 'outline-variant',
  inverseSurface: 'inverse-surface', onInverseSurface: 'inverse-on-surface', primary: 'primary', onPrimary: 'on-primary',
  primaryContainer: 'primary-container', onPrimaryContainer: 'on-primary-container', secondary: 'secondary', onSecondary: 'on-secondary',
  secondaryContainer: 'secondary-container', onSecondaryContainer: 'on-secondary-container', error: 'error', onError: 'on-error',
  errorContainer: 'error-container', onErrorContainer: 'on-error-container', primaryFill: 'primary-fill', gold: 'gold', success: 'success' }

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = process.argv[2]
  if (arg === '--css') {
    for (const mode of ['light', 'dark']) {
      console.log(`/* ${mode} */`)
      for (const [k, v] of Object.entries(ROLES[mode])) console.log(`  --color-${k}: ${v};`)
    }
  } else if (arg === '--muqim') {
    const src = readFileSync(process.argv[3], 'utf8'); let bad = 0, n = 0
    const block = (start) => src.slice(src.indexOf(start), src.indexOf(');', src.indexOf(start)))
    for (const [mode, ...starts] of [['light', 'const _light = ColorScheme(', 'static const light = Sand('], ['dark', 'const _dark = ColorScheme(', 'static const dark = Sand(']]) {
      for (const st of starts) for (const [, k, v] of block(st).matchAll(/(\w+): Color\(0x([0-9A-Fa-f]{8})\)/g)) {
        if (!MUQIM[k]) continue
        const theirs = '#' + v.slice(2).toLowerCase(), ours = ROLES[mode][MUQIM[k]]; n++
        if (theirs !== ours) { bad++; console.log(`${mode} ${k}: Muqim ${theirs}, ours ${ours}`) }
      }
    }
    console.log(`${n - bad} of ${n} Muqim roles match`); process.exit(bad ? 1 : 0)
  } else if (arg === '--check') {
    // app.css carries exactly these roles (light in @theme, dark in @variant dark), and every pair passes contrast
    const css = readFileSync(new URL('../src/styles/app.css', import.meta.url), 'utf8'), at = css.indexOf('@variant dark {')
    const bad = []
    for (const [mode, block] of [['light', css.slice(0, at)], ['dark', css.slice(at)]])
      for (const [k, v] of Object.entries(ROLES[mode])) {
        const m = block.match(new RegExp(`--color-${k}:\\s*(#[0-9a-f]{6});`))
        if (m?.[1] !== v) bad.push(`${mode} --color-${k}: app.css ${m?.[1] ?? 'missing'}, palette ${v}`)
      }
    const fail = checkContrast().filter((x) => !x.ok)
    for (const b of bad) console.error(b)
    for (const x of fail) console.error(`contrast ${x.mode} ${x.fg} on ${x.bg}: ${x.ratio} < ${x.min}`)
    if (bad.length || fail.length) { console.error('src/styles/app.css is out of step with scripts/palette.mjs: run node scripts/palette.mjs --css'); process.exit(1) }
  } else if (arg === '--drift') {
    // how far each Muqim pin sits from the method (ΔE OK; 0.01 is about one 8-bit step at these lightnesses)
    const ab = (hex) => { const { L, C, H } = oklch(hex); return [L, C * Math.cos((H * Math.PI) / 180), C * Math.sin((H * Math.PI) / 180)] }
    const dE = (a, b) => { const x = ab(a), y = ab(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) }
    let worst = 0
    for (const [k, pins] of Object.entries(MUQIM_PINS)) for (const [t, hex] of Object.entries(pins)) {
      const d = dE(hex, METHOD[k][t]); worst = Math.max(worst, d)
      console.log(`${k.padEnd(8)} ${String(t).padStart(3)}  Muqim ${hex}  method ${METHOD[k][t]}  ΔE ${d.toFixed(4)}`)
    }
    console.log(`largest ΔE ${worst.toFixed(4)}`)
  } else if (arg === '--contrast') {
    const r = checkContrast(), fail = r.filter((x) => !x.ok)
    for (const x of fail) console.log(`FAIL ${x.mode} ${x.fg} on ${x.bg}: ${x.ratio} < ${x.min}`)
    console.log(`${r.length - fail.length} of ${r.length} pairs pass`); process.exit(fail.length ? 1 : 0)
  } else console.log(JSON.stringify({ seeds: SEEDS, ramps: RAMPS, roles: ROLES }, null, 1))
}
