// Build time only (page components without a `client:` directive): the pixel size of an image this
// site publishes from public/ (`/media/...`), read from the file, for `<img width height>`.
import { join } from 'node:path'
import { imageFileSize } from '@kition-websites/seo/image-size.mjs'
import { SITE_DIRS, repoRoot } from '@kition-websites/seo/og-image.mjs'

/** `{ width, height }` of a root-relative image of kition.ai's public/ folder; throws when it has none. */
export function mediaSize(src: string): { width: number; height: number } {
  if (!src.startsWith('/')) throw new Error(`${src}: not an image of this site's public/ folder`)
  const size = imageFileSize(join(repoRoot(), SITE_DIRS.ai, 'public', decodeURIComponent(src.split(/[?#]/)[0])))
  if (!size) throw new Error(`${src}: not a PNG, JPEG, WebP or GIF file`)
  return { width: size.width, height: size.height }
}
