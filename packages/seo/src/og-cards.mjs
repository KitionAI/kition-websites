// The share images' design: each Open Graph card is an HTML page of 1200×630 that a browser renders
// (og-render.mjs). One visual system for the three sites: a dark canvas with a soft violet glow, the
// Kition mark from packages/ui beside the site's name, the headline in Archivo, short facts in
// JetBrains Mono, and on the right the kits' own output (a 4×4 grid of the kits, a single picture,
// a list) or, without one, a strip of the kits' colours.
//
// Only data goes in: the words and numbers come from the sites' content (tools/og-images.mjs for the
// committed images, og-build.mjs for the ones a build makes), the fonts are the files the sites
// already serve (@fontsource), the mark is packages/ui/src/assets/kition-logo.svg.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { repoRoot } from './og-image.mjs'

export const OG_WIDTH = 1200
export const OG_HEIGHT = 630

/**
 * The design's version: part of every card's inputs (og-inputs.json, the build's cache), so that a
 * change of this file's look asks for the images to be made again. Raise it with any visual change.
 */
export const OG_DESIGN = 1

const ACCENT = '#8a76ff'

/** The files the cards read: the mark and the three fonts, from the repository and its packages. */
export function cardAssets(root = repoRoot()) {
  const ui = join(root, 'packages/ui')
  const req = createRequire(join(ui, 'package.json'))
  const font = (spec) => readFileSync(join(dirname(req.resolve(`${spec.split('/files/')[0]}/package.json`)), 'files', spec.split('/files/')[1]))
  return {
    mark: readFileSync(join(ui, 'src/assets/kition-logo.svg'), 'utf8'),
    archivo: font('@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2'),
    // For the cards in Turkish and Vietnamese (Archivo's other subsets) and Russian (Archivo has no
    // Cyrillic: Inter Tight's, as on the pages, packages/ui/src/styles/locales.css).
    archivoLatinExt: font('@fontsource-variable/archivo/files/archivo-latin-ext-wght-normal.woff2'),
    archivoVietnamese: font('@fontsource-variable/archivo/files/archivo-vietnamese-wght-normal.woff2'),
    interCyrillic: font('@fontsource-variable/inter-tight/files/inter-tight-cyrillic-wght-normal.woff2'),
    mono400: font('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'),
    mono700: font('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2'),
  }
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const dataUri = (buf, type) => `data:${type};base64,${Buffer.from(buf).toString('base64')}`
const imageType = (buf) => (buf[0] === 0x89 ? 'image/png' : buf[0] === 0xff ? 'image/jpeg' : buf.subarray(8, 12).toString() === 'WEBP' ? 'image/webp' : 'image/png')
/** A picture's bytes as a data URI the card can show. */
export const pictureUri = (buf) => dataUri(buf, imageType(buf))

/** The headline: `**word**` is set in the accent colour. */
const headlineHtml = (text) => esc(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')

/**
 * @typedef {{ name: string, color: string, picture?: Buffer, text?: string }} Tile
 * @typedef {{
 *   site?: string,               // shown after "Kition" in the lockup: "One", "for Developers", "Showcase"
 *   eyebrow?: string,            // a short mono line above the headline
 *   eyebrowColor?: string,
 *   headline: string,            // `**AI.**` is set in the accent colour
 *   size?: 'xl' | 'l' | 'm',     // the headline's largest size; it shrinks to fit its box
 *   sub?: string,
 *   facts?: string[],            // mono lines at the foot of the text column; `**x**` is bold
 *   visual?: { type: 'grid', tiles: Tile[], columns?: number }
 *     | { type: 'picture', picture: Buffer, name: string, color: string, caption?: string }
 *     | { type: 'list', items: Array<{ label: string, text: string }>, color?: string }
 *     | { type: 'platforms', version: string, items: string[] },
 *   strip?: string[],            // colours of the strip along the foot, when there is no visual
 *   kit?: { id: string, name: string, color: string, word: string }, kits?: { id: string, color: string }[], // a kit's card on the showcase: nothing else is read
 * }} Card
 */

/** The system fonts of a card in a language whose script Archivo lacks (`card.lang`), after Archivo. */
const CJK_FONTS = {
  'zh-CN': '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC"',
  'zh-TW': '"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC"',
  ja: '"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans CJK JP"',
  ko: '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR"',
  th: '"Thonburi","Leelawadee UI","Noto Sans Thai","Tahoma"',
}

/** Archivo's subsets beyond latin, and the Cyrillic face, for a card in a language that needs them. */
const EXTRA_FACES = {
  tr: [['archivoLatinExt', 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF']],
  vi: [['archivoVietnamese', 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB']],
  ru: [['interCyrillic', 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116']],
}

/**
 * A kit's card on the showcase: what the kit makes, in its colour, "built by commands.", and the row
 * of the kits with this one raised. `card.kit`: { id, name, color, word }; `card.kits`: every kit's
 * id and colour, in order.
 */
function kitCardHtml(card, assets) {
  const { kit, kits } = card
  const tile = (OG_WIDTH - 144 - 5 * (kits.length - 1)) / kits.length
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
@font-face{font-family:A;font-weight:100 900;src:url(${dataUri(assets.archivo, 'font/woff2')}) format("woff2")}
@font-face{font-family:M;font-weight:400;src:url(${dataUri(assets.mono400, 'font/woff2')}) format("woff2")}
*{box-sizing:border-box;margin:0}
html,body{width:${OG_WIDTH}px;height:${OG_HEIGHT}px}
body{--c:${esc(kit.color)};background:#06060b;color:#ededf2;overflow:hidden;position:relative;font-family:A,sans-serif}
body:before{content:"";position:absolute;inset:0;background:radial-gradient(760px 420px at 24% 30%,color-mix(in srgb,var(--c) 42%,transparent),transparent 72%),radial-gradient(560px 260px at 72% 54%,rgba(138,118,255,.26),transparent 70%)}
.lockup{position:absolute;left:72px;top:60px;height:52px;display:flex;align-items:center;gap:14px;font:800 31px/1 A;letter-spacing:-.8px}
.lockup svg{height:52px;width:52px}.lockup em{font-style:normal;font-weight:500;color:#8b8e9c}
.of{position:absolute;right:72px;top:78px;font:400 18px/1 M;letter-spacing:1.4px;text-transform:uppercase;color:#8b8e9c}
.w{position:absolute;left:72px;top:150px;height:119px;max-width:${OG_WIDTH - 144}px;border-radius:8px;background:var(--c);color:#0b0b10;font:900 116px/112px A;letter-spacing:-.045em;padding:0 14px 0 12px;white-space:nowrap;box-shadow:0 0 70px color-mix(in srgb,var(--c) 45%,transparent),inset 0 2px 0 rgba(255,255,255,.35)}
.by{position:absolute;left:74px;top:266px;font:900 110px/120px A;letter-spacing:-.045em;white-space:nowrap}.by b{color:${ACCENT};font-weight:900}
.row{position:absolute;left:72px;right:72px;bottom:64px;height:60px;display:flex;gap:5px}
.row i{width:${tile.toFixed(2)}px;height:60px;border-radius:6px;background:color-mix(in srgb,var(--k) 42%,#06060b);color:#0b0b10;font:800 12.5px/1 A;font-style:normal;letter-spacing:-.3px;display:flex;align-items:flex-end;padding:0 0 7px 7px}
.row i.on{background:var(--k);height:74px;margin-top:-14px;box-shadow:0 0 0 2px #06060b,0 0 0 3.5px #ededf2,0 0 34px var(--k)}
</style></head><body>
<div class="lockup">${assets.mark.replace(/<title>.*?<\/title>/, '')}<span>Kition <em>Showcase</em></span></div>
<div class="of">${esc(kit.name)} kit · samples</div>
<div class="w">${esc(kit.word)}</div>
<div class="by">built by <b>commands.</b></div>
<div class="row">${kits.map((k) => `<i style="--k:${esc(k.color)}"${k.id === kit.id ? ' class="on"' : ''}>${esc(k.id)}</i>`).join('')}</div>
<script>document.fonts.ready.then(() => { document.body.dataset.ready = '1' })</script>
</body></html>`
}

/** The card's HTML page. */
export function cardHtml(card, assets) {
  if (card.kit) return kitCardHtml(card, assets)
  const W = OG_WIDTH, H = OG_HEIGHT, pad = 60
  // A card in Chinese, Japanese or Korean names its language's system fonts after Archivo, which has
  // none of their glyphs (the pages do the same: packages/ui/src/styles/locales.css).
  const FA = CJK_FONTS[card.lang?.startsWith('zh') ? card.lang : card.lang?.slice(0, 2)] ? `A,${CJK_FONTS[card.lang?.startsWith('zh') ? card.lang : card.lang.slice(0, 2)]}` : 'A'
  // A Turkish card's eyebrow is an address: in capitals it keeps I, not İ (KITION.AI, not KİTİON.Aİ).
  // Thai and Vietnamese marks stand above (and Thai's below) the letters: the headline's lines open up.
  const tall = /^(th|vi)\b/.test(card.lang ?? '')
  const visual = card.visual ?? null
  const textWidth = visual ? 540 : W - pad * 2
  const sizes = { xl: 74, l: 62, m: 52 }
  const maxSize = sizes[card.size ?? 'l']
  const facts = (card.facts ?? []).map((f) => `<div>${esc(f).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</div>`).join('')
  const strip = !visual && card.strip?.length
    ? `<div class="strip">${card.strip.map((c) => `<i style="background:${esc(c)}"></i>`).join('')}</div>` : ''
  return `<!doctype html><html lang="${esc(card.lang ?? 'en')}"><head><meta charset="utf-8"><style>
@font-face{font-family:A;font-weight:100 900;src:url(${dataUri(assets.archivo, 'font/woff2')}) format("woff2")}
${(EXTRA_FACES[card.lang?.slice(0, 2)] ?? []).map(([k, range]) => `@font-face{font-family:A;font-weight:100 900;src:url(${dataUri(assets[k], 'font/woff2')}) format("woff2");unicode-range:${range}}`).join('\n')}
@font-face{font-family:M;font-weight:400;src:url(${dataUri(assets.mono400, 'font/woff2')}) format("woff2")}
@font-face{font-family:M;font-weight:700;src:url(${dataUri(assets.mono700, 'font/woff2')}) format("woff2")}
*{box-sizing:border-box;margin:0}
html,body{width:${W}px;height:${H}px}
body{background:#0b0f19;color:#ededf2;overflow:hidden;position:relative;font-family:${FA},sans-serif}
body:before{content:"";position:absolute;inset:0;background:radial-gradient(620px 440px at 20% 48%,rgba(138,118,255,.20),transparent 70%)}
.lockup{position:absolute;left:${pad}px;top:52px;height:48px;display:flex;align-items:center;gap:14px;white-space:nowrap}
.lockup svg{height:48px;width:48px}
.lockup span{font:700 34px/1 ${FA};letter-spacing:-.6px}
.lockup em{font-style:normal;font-weight:500;color:#9ea5b3}
.col{position:absolute;left:${pad}px;top:128px;bottom:${strip ? 84 : 56}px;width:${textWidth}px;display:flex;flex-direction:column}
.eyebrow{font:700 15px/1 M;letter-spacing:1.6px;text-transform:uppercase;color:${esc(card.eyebrowColor ?? ACCENT)};margin:10px 0 18px}
.t{flex:0 1 auto;max-height:${visual ? 300 : 260}px;overflow:hidden;font:900 ${maxSize}px/${tall ? 1.24 : 1.03} ${FA};letter-spacing:${card.lang?.startsWith('th') ? 0 : '-.035em'};overflow-wrap:break-word}
.t b{color:${ACCENT};font-weight:900}
.s{margin-top:22px;font:500 22px/1.4 ${FA};color:#c9cbd8;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${visual ? 4 : 3};overflow:hidden}
.k{margin-top:auto;padding-top:18px;font:400 15.5px/1.75 M;color:#9ea5b3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.k b{color:#ededf2;font-weight:700}
.strip{position:absolute;left:0;right:0;bottom:0;height:16px;display:flex}.strip i{flex:1}
.grid{position:absolute;right:${pad - 4}px;top:52px;bottom:52px;width:${W - pad - 4 - 640}px;display:grid;gap:10px}
.c{position:relative;border-radius:9px;overflow:hidden;background:#181d2a;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--c) 60%,transparent)}
.h{height:24px;display:flex;align-items:center;gap:7px;padding:0 9px;font:700 12.5px/1 M;background:color-mix(in srgb,var(--c) 18%,transparent);white-space:nowrap}
.h i{width:8px;height:8px;border-radius:2px;background:var(--c);flex:none}
.p{position:absolute;inset:24px 0 0 0;display:grid;place-items:center;background:#0e121c;padding:5px}
.p img{max-width:100%;max-height:100%;border-radius:2px;display:block}
.p span{font:400 14px/1.5 M;color:#9ea5b3;text-align:center;padding:0 18px}
.pic{position:absolute;right:${pad - 4}px;top:52px;bottom:52px;width:${W - pad - 4 - 640}px;border-radius:12px;overflow:hidden;background:#181d2a;box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--c) 60%,transparent)}
.pic .h{height:34px;font-size:15px;padding:0 14px;gap:9px}.pic .h i{width:10px;height:10px}
.pic .h small{margin-left:auto;color:#9ea5b3;font:400 13px/1 M;overflow:hidden;text-overflow:ellipsis}
.pic .p{inset:34px 0 0 0;padding:14px}
.list{position:absolute;right:${pad}px;top:52px;bottom:52px;width:${W - pad - 660}px;display:flex;flex-direction:column;justify-content:center;gap:12px}
.list div{border-radius:10px;background:#141927;box-shadow:inset 0 0 0 1.5px rgba(138,118,255,.28);padding:13px 18px;display:flex;align-items:baseline;gap:16px}
.list b{font:700 15px/1 M;color:var(--c);min-width:28px}
.list span{font:600 21px/1.2 ${FA};color:#ededf2}
.plat{position:absolute;right:${pad}px;top:52px;bottom:52px;width:${W - pad - 660}px;display:flex;flex-direction:column;justify-content:center;gap:12px}
.plat .v{font:700 15px/1 M;letter-spacing:1.6px;color:${ACCENT};margin-bottom:6px}
.plat div.r{border-radius:10px;background:#141927;box-shadow:inset 0 0 0 1.5px rgba(138,118,255,.28);padding:16px 20px;font:600 21px/1.2 ${FA};display:flex;align-items:center;gap:14px}
.plat div.r i{width:10px;height:10px;border-radius:3px;background:${ACCENT}}
</style></head><body>
<div class="lockup">${assets.mark.replace(/<title>.*?<\/title>/, '')}<span>Kition${card.site ? ` <em>${esc(card.site)}</em>` : ''}</span></div>
<div class="col">
${card.eyebrow ? `<div class="eyebrow"${card.lang?.startsWith('tr') ? ' lang="en"' : ''}>${esc(card.eyebrow)}</div>` : ''}
<div class="t" data-fit>${headlineHtml(card.headline)}</div>
${card.sub ? `<div class="s"${card.sub.length > 130 ? ' style="font-size:19px"' : ''}>${esc(card.sub)}</div>` : ''}
${facts ? `<div class="k">${facts}</div>` : ''}
</div>
${visualHtml(visual)}
${strip}
<script>
// The headline shrinks until it fits its box (to 60% of its largest size at most).
document.fonts.ready.then(() => {
  for (const el of document.querySelectorAll('[data-fit]')) {
    let size = parseFloat(getComputedStyle(el).fontSize)
    const min = size * 0.6
    while (el.scrollHeight > el.clientHeight + 1 && size > min) { size -= 2; el.style.fontSize = size + 'px' }
  }
  document.body.dataset.ready = '1'
})
</script>
</body></html>`
}

function visualHtml(visual) {
  if (!visual) return ''
  if (visual.type === 'grid') {
    const columns = visual.columns ?? 4
    const rows = Math.ceil(visual.tiles.length / columns)
    const cells = visual.tiles.map((t) => `<div class="c" style="--c:${esc(t.color)}"><div class="h"><i></i>${esc(t.name)}</div><div class="p">${t.picture ? `<img src="${pictureUri(t.picture)}" alt="">` : t.text ? `<span>${esc(t.text)}</span>` : ''}</div></div>`).join('')
    return `<div class="grid" style="grid-template-columns:repeat(${columns},1fr);grid-template-rows:repeat(${rows},1fr)">${cells}</div>`
  }
  if (visual.type === 'picture') {
    return `<div class="pic" style="--c:${esc(visual.color)}"><div class="h"><i></i>${esc(visual.name)}${visual.caption ? `<small>${esc(visual.caption)}</small>` : ''}</div><div class="p"><img src="${pictureUri(visual.picture)}" alt=""></div></div>`
  }
  if (visual.type === 'list') {
    return `<div class="list" style="--c:${esc(visual.color ?? ACCENT)}">${visual.items.map((i) => `<div><b>${esc(i.label)}</b><span>${esc(i.text)}</span></div>`).join('')}</div>`
  }
  if (visual.type === 'platforms') {
    return `<div class="plat"><div class="v">${esc(visual.version)}</div>${visual.items.map((i) => `<div class="r"><i></i>${esc(i)}</div>`).join('')}</div>`
  }
  throw new Error(`unknown card visual ${visual.type}`)
}
