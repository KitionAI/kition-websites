import { ProductFrame } from '@kition-websites/ui/components/sites/ProductFrame'
import { createContext, createElement, useContext, type ReactNode } from 'react'
import { en } from '@kition-websites/content/i18n/en'
import { ONE_SHOTS, type OneShotFile, type OneShotSlug, type OneShotTheme } from '@kition-websites/content/pages/one/one-shots'

/** Where a screenshot is placed, and the caption that says what it shows. */
export interface OneShotPlacement {
  slug: OneShotSlug
  /** One line under the picture; it must describe the screenshot, not the feature in general. */
  caption: string
}

/** The screenshots' alt text by the shot's alt key (the `site` namespace's `oneShots`): English by default. */
export type ShotAlts = Record<string, string>
const ShotAltsContext = createContext<ShotAlts>(en.oneShots)

/** Renders `children` with the screenshots' alt text in the page's language (a page, or an island from its props). */
export function ShotAltCopy({ alts, children }: { alts: ShotAlts; children?: ReactNode }) {
  return createElement(ShotAltsContext.Provider, { value: alts }, children)
}

/** Phones get the `.mobile` shot where one exists (the frame is then a phone-width column). */
export const ONE_SHOT_MOBILE_MEDIA = '(max-width: 640px)'
/** The browser frame's address: the fictional organisation the screenshots were taken in. */
export const ONE_SHOT_HOST = 'one.fernhill.example'

const srcSet = (files: OneShotFile[], format: 'avif' | 'webp') => files.map((f) => `${f[format]} ${f.width}w`).join(', ')

/**
 * A real screenshot of Kition One in a browser frame. The site's pages are dark and show One's
 * light UI by default, so `theme` is `light` unless a page asks otherwise. AVIF with a WebP
 * fallback at the widths in content/pages/one/one-shots.ts; explicit width and height so nothing shifts;
 * `hero` loads it eagerly with high priority, every other placement lazily. Its alt text is in the
 * page's language (ShotAltCopy).
 */
export function OneShot({ shot, theme = 'light', hero = false, sizes }: { shot: OneShotPlacement; theme?: OneShotTheme; hero?: boolean; sizes: string }) {
  const alts = useContext(ShotAltsContext)
  const { desktop, mobile } = ONE_SHOTS[shot.slug][theme]
  const largest = desktop.files[desktop.files.length - 1]
  return (
    <figure className="op-shot" data-shot={shot.slug} data-theme={theme}>
      <ProductFrame title={ONE_SHOT_HOST} url={ONE_SHOT_HOST} tone="browser">
        <picture>
          {mobile && <source type="image/avif" media={ONE_SHOT_MOBILE_MEDIA} srcSet={srcSet(mobile.files, 'avif')} sizes="100vw" width={mobile.width} height={mobile.height} />}
          {mobile && <source type="image/webp" media={ONE_SHOT_MOBILE_MEDIA} srcSet={srcSet(mobile.files, 'webp')} sizes="100vw" width={mobile.width} height={mobile.height} />}
          <source type="image/avif" srcSet={srcSet(desktop.files, 'avif')} sizes={sizes} />
          <img
            src={largest.webp}
            srcSet={srcSet(desktop.files, 'webp')}
            sizes={sizes}
            width={desktop.width}
            height={desktop.height}
            alt={alts[desktop.alt]}
            loading={hero ? 'eager' : 'lazy'}
            fetchPriority={hero ? 'high' : undefined}
            decoding={hero ? 'auto' : 'async'}
          />
        </picture>
      </ProductFrame>
      <figcaption className="op-shot-cap">{shot.caption}</figcaption>
    </figure>
  )
}

/** `sizes` for the places a shot sits: the full content width (hero), the wide column of a split, half a row, or under a section's cards. */
export const SHOT_SIZES = {
  hero: '(min-width: 1600px) calc(100vw - 128px), 92vw',
  split: '(min-width: 1081px) 60vw, 92vw',
  /** Two shots side by side (`.op-shots-2`), one per row on narrow screens. */
  half: '(min-width: 861px) 46vw, 92vw',
  /** One shot under a section's cards, at most 1100 px wide (`.op-shot-wide`). */
  wide: '(min-width: 1200px) 1100px, 92vw',
} as const
