// Pure helpers for the showcase's pages and files: addresses under /showcase, numbers as the pages
// print them, titles and descriptions, JSON-LD, the sitemap and llms.txt. No file system access.

import crypto from 'node:crypto'
import { organizationId } from '@kition-websites/seo/jsonld-graph.mjs'

export const SITE_NAME = 'Kition Showcase'
export const LICENSE_URL = 'https://www.apache.org/licenses/LICENSE-2.0'
export const DESCRIPTION_MAX = 155
export const COMMAND_REFERENCE_URL = 'https://developer.kition.ai/docs/kits'
/** The samples' repository: their showcase.yaml files and the tools that build them. */
export const SAMPLES_REPO = 'https://github.com/KitionAI/kition-showcase'

export const fmt = (n) => Number(n).toLocaleString('en-US')
export const plural = (n, one, many = `${one}s`) => `${fmt(n)} ${n === 1 ? one : many}`
export const pad = (n) => String(n).padStart(2, '0')
export const kb = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)
const XML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }
export const xmlEsc = (text) => String(text ?? '').replace(/[&<>"']/g, (c) => XML_ESCAPES[c])

/**
 * Addresses of a site served under `base` at `origin`. Page addresses carry no trailing slash (as on
 * the rest of kition.ai); the files behind them are `<path>/index.html`. Every link and asset is
 * root-relative, since a page's address is not a directory.
 */
export function urls({ base = '/showcase', origin = 'https://kition.ai' } = {}) {
  const prefix = `/${String(base).split('/').filter(Boolean).join('/')}`.replace(/^\/$/, '')
  const cleanOrigin = String(origin).replace(/\/+$/, '')
  const join = (...parts) => `${prefix}/${parts.flatMap((p) => String(p).split('/')).filter(Boolean).map(encodeURIComponent).join('/')}`
  const home = prefix || '/'
  return {
    prefix,
    origin: cleanOrigin,
    home,
    kit: (kit) => join(kit),
    kitInfo: (kit) => join(kit, 'info'),
    sample: (sample) => join(sample.kit, sample.slug),
    file: (sample, name) => join(sample.kit, sample.slug, name),
    asset: (name) => join(name),
    abs: (pathname) => cleanOrigin + pathname,
  }
}

/**
 * Shortens text to `max` characters as a sentence: cut at the last clause break that fits and close
 * with a full stop, or at a word with an ellipsis when no clause break fits.
 */
export function clip(text, max = DESCRIPTION_MAX) {
  const t = String(text ?? '').replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const room = t.slice(0, max - 1)
  let cut = -1
  for (const sep of ['. ', '; ', ' — ', ', ']) {
    const at = room.lastIndexOf(sep)
    if (at > cut && at >= max * 0.45) cut = at
  }
  if (cut > 0) return `${t.slice(0, cut).replace(/[,;:\s—-]+$/, '')}.`
  const word = room.lastIndexOf(' ')
  return `${t.slice(0, word > 0 ? word : max - 1).replace(/[,;:\s—-]+$/, '')}…`
}

export const extOf = (name) => `.${String(name).split('.').pop().toLowerCase()}`

export const sampleTitle = (sample, kitTitle) => `${sample.title} — ${kitTitle} sample (${sample.ext}) | ${SITE_NAME}`
export const sampleDescription = (sample) => clip(sample.summary)

export const kitTitle = (kit) => `${kit.title} samples — ${plural(kit.count, `${kit.ext} file`)} built by commands | ${SITE_NAME}`
export function kitDescription(kit) {
  const lead = `${plural(kit.count, `${kit.title} sample`)} built by the kit's own commands.`
  const both = `${lead} ${kit.tagline}`
  return both.length <= DESCRIPTION_MAX ? both : clip(`${kit.tagline}`, DESCRIPTION_MAX)
}

/** A kit's Info page; `info` is its entry in content/showcase/kit-info. */
export const kitInfoTitle = (kit) => `Kition ${kit.title} — features, file formats and AI commands | ${SITE_NAME}`
export const kitInfoDescription = (info) => clip(info.pitch.replace(/`/g, ''))

export const homeTitle = (totals) => `${SITE_NAME} — ${fmt(totals.samples)} sample documents built by AI-callable commands`
export const homeDescription = (totals) =>
  clip(`${fmt(totals.samples)} sample documents across ${totals.kits} Kition kits, with build steps, downloadable files and selected replays.`)

/** JSON for a script element: `<` is escaped so no text can close the element. */
export const scriptJson = (data) => JSON.stringify(data).replace(/</g, '\\u003c')

/** Kition, the publisher: kition.ai's Organization, which kition.ai's home page states, by its `@id`. */
const ORGANIZATION = { '@id': organizationId('https://kition.ai') }

export function breadcrumbLd(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url })),
  }
}

function itemList(entries) {
  return {
    '@type': 'ItemList',
    numberOfItems: entries.length,
    itemListElement: entries.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, url })),
  }
}

export function homeLd({ url, title, description, kits }) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${url}#website`, name: SITE_NAME, url, description, publisher: ORGANIZATION, inLanguage: 'en' },
      { '@type': 'CollectionPage', '@id': `${url}#page`, name: title, url, description, isPartOf: { '@id': `${url}#website` }, inLanguage: 'en', mainEntity: itemList(kits.map((k) => [`${k.title} samples`, k.url])) },
    ],
  }
}

export function kitLd({ url, title, description, crumbs, samples, homeUrl }) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CollectionPage', '@id': `${url}#page`, name: title, url, description, inLanguage: 'en', isPartOf: { '@type': 'WebSite', '@id': `${homeUrl}#website`, name: SITE_NAME, url: homeUrl }, mainEntity: itemList(samples.map((s) => [s.title, s.url])) },
      breadcrumbLd(crumbs),
    ],
  }
}

/** A kit's Info page: the page, its breadcrumb and its questions (FAQPage). */
export function kitInfoLd({ url, title, description, crumbs, faq, homeUrl }) {
  const graph = [
    { '@type': 'WebPage', '@id': `${url}#page`, name: title, url, description, inLanguage: 'en', isPartOf: { '@type': 'WebSite', '@id': `${homeUrl}#website`, name: SITE_NAME, url: homeUrl } },
    breadcrumbLd(crumbs),
  ]
  if (faq.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q.replace(/`/g, ''), acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/`/g, '') } })),
    })
  }
  return { '@context': 'https://schema.org', '@graph': graph }
}

/**
 * A sample page. `sample`: title, summary, tags, category, since, url, image {url, width, height},
 * preview (url or null), format (MIME type or null), ext, kitTitle, kitUrl, document (url or null),
 * documentName; `sound`: { url, seconds } of a sample one can hear.
 */
export function sampleLd({ sample, crumbs }) {
  const work = {
    '@type': 'CreativeWork',
    '@id': `${sample.url}#sample`,
    name: sample.title,
    headline: sample.title,
    description: sample.summary,
    url: sample.url,
    image: { '@type': 'ImageObject', url: sample.image.url, width: sample.image.width, height: sample.image.height },
    thumbnailUrl: sample.image.url,
    keywords: sample.tags.join(', '),
    genre: sample.category,
    inLanguage: 'en',
    isPartOf: { '@type': 'CollectionPage', name: `${sample.kitTitle} samples`, url: sample.kitUrl },
    license: LICENSE_URL,
    creator: ORGANIZATION,
    publisher: ORGANIZATION,
  }
  if (sample.format) work.encodingFormat = sample.format
  work.fileFormat = sample.format ?? sample.ext
  if (sample.since) work.dateCreated = sample.since
  if (sample.document) work.associatedMedia = { '@type': 'MediaObject', contentUrl: sample.document, encodingFormat: sample.format ?? sample.ext, name: sample.documentName }
  if (sample.preview) work.image = [work.image, { '@type': 'ImageObject', url: sample.preview, encodingFormat: 'image/webp', description: 'Animated preview' }]
  if (sample.sound) work.audio = { '@type': 'AudioObject', name: sample.title, contentUrl: sample.sound.url, encodingFormat: 'audio/mpeg', duration: `PT${Math.round(sample.sound.seconds)}S` }
  return { '@context': 'https://schema.org', '@graph': [breadcrumbLd(crumbs), work] }
}

/** One <url> of the sitemap; `images` are absolute URLs with a title. */
export function sitemapEntry({ loc, lastmod, images = [] }) {
  const img = images.map((i) => `    <image:image><image:loc>${xmlEsc(i.loc)}</image:loc>${i.title ? `<image:title>${xmlEsc(i.title)}</image:title>` : ''}</image:image>\n`).join('')
  return `  <url>\n    <loc>${xmlEsc(loc)}</loc>\n${lastmod ? `    <lastmod>${xmlEsc(lastmod)}</lastmod>\n` : ''}${img}  </url>\n`
}
export function sitemap(entries) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${entries.map(sitemapEntry).join('')}</urlset>\n`
}

/**
 * The site's /llms.txt (llms.txt convention: H1, summary, sections of links with notes). `kits`:
 * { id, title, path, infoPath } in the site's order; `samples`: { kit, title, summary, path, yamlUrl };
 * `totals`: { samples, kits }. Every URL is absolute.
 */
export function llmsTxt({ u, kits, samples, totals }) {
  const line = (text) => String(text ?? '').replace(/\s+/g, ' ').trim()
  const out = [
    `# ${SITE_NAME}`,
    '',
    `> ${fmt(totals.samples)} sample documents made by ${totals.kits} Kition kits. Each sample pairs its original build steps with the document the kit saved.`,
    '',
    `Every sample has a page and its \`showcase.yaml\`, the file the sample is built from. Its \`steps\` are the kit's commands in order, each \`{ command, params }\`. Names and parameters may have changed. Before reuse, consult the current [kit command reference](${COMMAND_REFERENCE_URL}). A step saved with \`as: name\` can be referred to in a later parameter as \`$name.path\` (a value in that step's result). The other fields: \`format\` (1), \`id\` (\`<kit>/<slug>\`), \`title\`, \`summary\`, \`category\`, \`tags\`, \`features\` (ids from the kit's feature list), \`featured\`, \`description\`, \`document\` (file name and size), \`fonts\`, \`prelude\` (steps the showcase defines for the kit, such as demo footage), \`thumbnail\` and \`preview\` (what the pictures show), \`expected\` (checks on the finished document: its inspection, the steps' results or the build report), \`diagnostics\` (the codes the kit's own check must report; none for a clean sample) and \`since\` (the date it was added).`,
    '',
    `- [${SITE_NAME}](${u.abs(u.home)}): every sample, by kit`,
    `- [Sitemap](${u.abs(u.asset('sitemap.xml'))})`,
    '',
  ]
  for (const kit of kits) {
    const own = samples.filter((s) => s.kit === kit.id)
    out.push(`## ${kit.title} (${plural(own.length, 'sample')})`, '')
    out.push(`- [${kit.title} samples](${u.abs(kit.path)}): the kit's samples, by category`)
    out.push(`- [${kit.title} kit](${u.abs(kit.infoPath)}): what the kit is, its file formats and its commands`)
    for (const s of own) out.push(`- [${line(s.title)}](${u.abs(s.path)}): ${line(s.summary)} Steps: [showcase.yaml](${u.abs(s.yamlUrl)})`)
    out.push('')
  }
  return out.join('\n')
}

/** A content-hashed file name: `og.jpg` becomes `og.<first 10 hex of its sha256>.jpg`. */
export function hashName(name, content) {
  const hash = crypto.createHash('sha256').update(content).digest('hex').slice(0, 10)
  const dot = name.lastIndexOf('.')
  return `${name.slice(0, dot)}.${hash}${name.slice(dot)}`
}

/** MIME types of the documents, where one is registered. */
export const MIME = {
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.pdf': 'application/pdf',
  '.psd': 'image/vnd.adobe.photoshop',
  '.html': 'text/html',
  '.md': 'text/markdown',
  '.dxf': 'image/vnd.dxf',
}

/** A length in seconds as a player shows it: 0:54. */
export const clock = (seconds) => `${Math.floor(Math.round(seconds) / 60)}:${String(Math.round(seconds) % 60).padStart(2, '0')}`

/** The newest of some ISO dates (YYYY-MM-DD), or undefined. */
export const newest = (dates) => dates.filter(Boolean).sort().at(-1)

/**
 * A kit's hero sample when none has a replay: the featured sample with the most commands (the
 * richest build), or the kit's busiest sample when none is featured. Items: { featured, steps (how
 * many), commands, slug }.
 */
export const HERO_CALLS = 6
export function pickHero(own) {
  const pool = own.filter((s) => s.featured && s.steps >= HERO_CALLS)
  const from = pool.length ? pool : own
  return [...from].sort((a, b) => b.commands - a.commands || a.slug.localeCompare(b.slug))[0]
}

/**
 * A kit's samples that have a replay, best first: featured, then the most beats, then the most
 * commands. The kit page's stage plays the first `max` in turn; the first is the kit's hero. Items:
 * { replayUrl, featured, replayBeats, commands, slug }.
 */
export const KIT_REEL = 5
export function rankReplays(own, max = Infinity) {
  return own
    .filter((s) => s.replayUrl)
    .sort((a, b) => b.featured - a.featured || b.replayBeats - a.replayBeats || b.commands - a.commands || a.slug.localeCompare(b.slug))
    .slice(0, max)
}

/**
 * The files copied beside a sample's page, by name, from its folder: the thumbnail, the animated
 * preview and the sound when it has one, its showcase.yaml (the steps and checks, byte for byte) and
 * the document.
 * `sample` is a loaded sample with its build.
 */
export const sampleFiles = (sample) => ['thumb.png', ...(sample.preview ? ['preview.webp'] : []), ...(sample.build.sound ? [sample.build.sound.file] : []), 'showcase.yaml', sample.build.document.name]

/**
 * The developer.kition.ai playground runs these kits in the browser (its LIVE_KITS), and opens
 * documents up to 20 MB (the kits origin has the samples, up to that size).
 */
export const PLAYGROUND_KITS = new Set(['sheet', 'slide', 'doc', 'photo', 'note'])
const PLAYGROUND_MAX_BYTES = 20 * 1024 * 1024
/** The playground link that opens a sample and starts its editor, or null for a kit that does not run there. */
export const playgroundUrl = (s) =>
  PLAYGROUND_KITS.has(s.kit) && (s.documentBytes ?? 0) <= PLAYGROUND_MAX_BYTES
    ? `https://developer.kition.ai/playground?kit=${encodeURIComponent(s.kit)}&sample=${encodeURIComponent(s.slug)}`
    : null

/** A category's anchor id on its kit page. */
export const catId = (category) => `c-${String(category).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`

/** "Photoshop, Lightroom or Illustrator". */
export const orList = (items) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} or ${items.at(-1)}` : items[0] ?? '')

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const esc = (text) => String(text ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c])

// Light YAML colouring: keys, strings, numbers, booleans, punctuation, comments; commands stand
// out. The output text is always the input text, escaped. A line longer than `plainOver` characters
// is left uncoloured (a long recipe's mesh data: a span per number would make a page of megabytes).
const YAML_TOKEN = /(#.*$)|("(?:[^"\\]|\\.)*"?|'(?:[^']|'')*'?)|([{}[\],]|-(?=\s|$)|:(?=\s|$)|[|>][-+]?(?=\s*$))|([^\s{}[\],:#"'](?:[^{}[\],:#\s]|:(?!\s|$)|[ \t]+(?=[^\s{}[\],:#]))*)|(\s+)|([\s\S])/g
export function yamlHtml(src, { plainOver = Infinity } = {}) {
  const span = (cls, text) => `<span class="${cls}">${esc(text)}</span>`
  return src.split('\n').map((line) => {
    if (line.length > plainOver) return esc(line)
    let out = ''
    let key = null
    for (const m of line.matchAll(YAML_TOKEN)) {
      const [text, comment, quoted, punct, plain] = m
      if (comment != null) out += span('c', text)
      else if (punct != null) out += span('p', text)
      else if (quoted != null || plain != null) {
        const rest = line.slice(m.index + text.length)
        if (/^\s*:(\s|$)/.test(rest)) {
          key = text.replace(/^["']|["']$/g, '')
          out += span('k', text)
          continue
        }
        let cls = 's'
        if (plain != null && /^(true|false|null|~)$/.test(text)) cls = 'w'
        else if (plain != null && /^[-+]?(\d[\d_]*)?\.?\d+(e[-+]?\d+)?$/i.test(text)) cls = 'n'
        if (key === 'command' && cls === 's') cls = 'cmd'
        out += span(cls, text)
        key = null
      } else out += esc(text)
    }
    return out
  }).join('\n')
}
