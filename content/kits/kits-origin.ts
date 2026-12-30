export const KITS_ORIGIN: string = (import.meta.env.VITE_KITS_ORIGIN ?? 'https://kits.kition.ai').replace(/\/+$/, '')

/** `@kition/sdk/embed`'s entry module on the kits origin. */
export const EMBED_PATH = '/embed/index.js'

export type LiveKitId = 'sheet' | 'slide' | 'doc' | 'photo' | 'note'

/**
 * A kition-showcase sample on the kits origin: `/samples/<kit>/<slug>/<file>`, with its thumbnail
 * beside it (`thumb.png`). `/samples/index.json` lists them all (`SamplesIndex`).
 */
export interface KitSample {
  kit: LiveKitId
  slug: string
  /** The document's file name. */
  file: string
  title: string
  /** The document's size in bytes. */
  bytes: number
}

export interface LiveKitPackage {
  /** The kit's id (`kit.json` `id`). */
  id: `kit.${LiveKitId}`
  name: string
  /** The kit UI package's base path on the kits origin, with its trailing slash. */
  path: `/${LiveKitId}-ui/`
  /**
   * The sample the live demo opens by default: a snapshot of its `/samples/index.json` entry, so
   * the page shows it before the index loads. `collect-kits.mjs` fails when it no longer matches.
   */
  sample: KitSample
  /** The kit's document MIME type, for "Download". */
  mime: string
  /**
   * What a visitor's browser downloads, in MB (10^6 bytes, rounded), from "Try it live" until the
   * editor shows this sample: the editor, its WebAssembly engine, the fonts it fetches and the
   * sample, compressed as they travel (gzip; Cloudflare's brotli is a little smaller). Not the
   * package's size on disk (two to three times as much). Measured in headless Chromium against a
   * local copy of the kits origin with the live packages; measure again after a sync.
   */
  sizeMb: number
}

/**
 * The kits live on developer.kition.ai: the npm packages the last `make kits-sync` put on the kits
 * origin. Default samples (kept one per line: collect-kits.mjs reads them): the
 * sample the home hero's agent replay shows (content/pages/dev/replay/replays.json: sheet, slide,
 * note), else the kit's first featured sample in the kition-showcase index (doc, photo).
 */
export const LIVE_KITS: Record<LiveKitId, LiveKitPackage> = {
  sheet: { id: 'kit.sheet', name: 'Sheet', path: '/sheet-ui/', sample: { kit: 'sheet', slug: 'household-budget', file: 'household-budget.xlsx', title: 'Household Budget', bytes: 11204 }, mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', sizeMb: 11 },
  slide: { id: 'kit.slide', name: 'Slide', path: '/slide-ui/', sample: { kit: 'slide', slug: 'quarterly-review', file: 'quarterly-review.pptx', title: 'Quarterly Business Review', bytes: 31490 }, mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', sizeMb: 13 },
  doc: { id: 'kit.doc', name: 'Doc', path: '/doc-ui/', sample: { kit: 'doc', slug: 'project-proposal', file: 'project-proposal.docx', title: 'Community Solar Proposal', bytes: 12238 }, mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', sizeMb: 13 },
  photo: { id: 'kit.photo', name: 'Photo', path: '/photo-ui/', sample: { kit: 'photo', slug: 'autumn-sale-poster', file: 'autumn-sale-poster.psd', title: 'Autumn Sale Poster', bytes: 579987 }, mime: 'image/vnd.adobe.photoshop', sizeMb: 13 },
  note: { id: 'kit.note', name: 'Note', path: '/note-ui/', sample: { kit: 'note', slug: 'weekly-team-sync', file: 'weekly-team-sync.md', title: 'Weekly Team Sync', bytes: 1055 }, mime: 'text/markdown', sizeMb: 7 },
}

export const LIVE_KIT_IDS = Object.keys(LIVE_KITS) as LiveKitId[]

/** `@kition/sdk/embed`'s entry module as npm ships it (`dist/standalone/index.js`, all a single-user mount loads), in KB before compression. */
export const EMBED_MODULE_KB = 110

/** One entry of `/samples/index.json` (kition-showcase tools/export.mjs), the fields the site reads. */
export interface SampleEntry {
  id: string
  kit: string
  slug: string
  title: string
  summary: string
  category: string
  tags: string[]
  featured: boolean
  document: { file: string; name: string; bytes: number; sha256: string; mime: string }
  thumb: { file: string; width: number | null; height: number | null }
}

export interface SamplesIndex {
  source: { repo: string; commit: string | null }
  samples: SampleEntry[]
}

export const SAMPLES_INDEX_PATH = '/samples/index.json'

export const kitPackageUrl = (kit: LiveKitId) => KITS_ORIGIN + LIVE_KITS[kit].path
const sampleDir = (s: Pick<KitSample, 'kit' | 'slug'>) => `${KITS_ORIGIN}/samples/${s.kit}/${encodeURIComponent(s.slug)}`
/** The sample's document on the kits origin. */
export const sampleUrl = (s: Pick<KitSample, 'kit' | 'slug' | 'file'>) => `${sampleDir(s)}/${encodeURIComponent(s.file)}`
/** The picture the kit rendered of the sample (kition-showcase `thumb.png`). */
export const sampleThumbUrl = (s: Pick<KitSample, 'kit' | 'slug'>) => `${sampleDir(s)}/thumb.png`
export const samplesIndexUrl = () => KITS_ORIGIN + SAMPLES_INDEX_PATH
export const embedUrl = () => KITS_ORIGIN + EMBED_PATH

/** An index entry as a `KitSample` of a live kit (null for another kit's). */
export function toKitSample(entry: SampleEntry): KitSample | null {
  if (!(entry.kit in LIVE_KITS)) return null
  return { kit: entry.kit as LiveKitId, slug: entry.slug, file: entry.document.name, title: entry.title, bytes: entry.document.bytes }
}

/** The live kit's samples from the index, the default first, then featured, then the rest by title. */
export function kitSamples(index: SamplesIndex | null, kit: LiveKitId): KitSample[] {
  const fallback = LIVE_KITS[kit].sample
  const entries = (index?.samples ?? []).filter((e) => e.kit === kit)
  const rank = (e: SampleEntry) => (e.slug === fallback.slug ? 0 : e.featured ? 1 : 2)
  const list = [...entries].sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title)).map(toKitSample).filter((s): s is KitSample => s !== null)
  return list.some((s) => s.slug === fallback.slug) ? list : [fallback, ...list]
}

/**
 * A link into developer.kition.ai/playground that opens one sample and starts its editor:
 * `?kit=<kit>&sample=<slug>`. Kition Showcase links its samples of the live kits here.
 */
export function playgroundSampleQuery(kit: LiveKitId, slug: string): string {
  return `?kit=${encodeURIComponent(kit)}&sample=${encodeURIComponent(slug)}`
}

/** Reads a playground link: the live kit it names and the sample slug, or null for any other query. */
export function readPlaygroundLink(search: string): { kit: LiveKitId; slug: string | null } | null {
  const params = new URLSearchParams(search)
  const kit = params.get('kit')
  if (!kit || !Object.prototype.hasOwnProperty.call(LIVE_KITS, kit)) return null
  const slug = params.get('sample')
  return { kit: kit as LiveKitId, slug: slug && /^[a-z0-9-]{1,120}$/.test(slug) ? slug : null }
}
