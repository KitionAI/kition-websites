// The showcase's data for the pages, read once per build from the kition-showcase checkout that
// astro.config.mjs found (lib/showcase-data.mjs says what is read).
import { loadShowcase } from './showcase-data.mjs'

declare const __SHOWCASE_DIR__: string
declare const __SHOWCASE_SITE_DIR__: string

export type Showcase = Awaited<ReturnType<typeof loadShowcase>>

let loading: Promise<Showcase> | undefined
export const showcase = (): Promise<Showcase> => (loading ??= loadShowcase({ dir: __SHOWCASE_DIR__, siteDir: __SHOWCASE_SITE_DIR__ }))
