// Where a page's <Seo> goes (seo.tsx): collected by pageSeo() at build time, or written in place
// under the test helpers.
import { createContext } from 'react'
import type { SeoProps } from '@kition-websites/seo/seo-props'

/** Where pageSeo() collects the first <Seo> a page renders. */
export const SeoCapture = createContext<{ props?: SeoProps } | null>(null)
/** Set by the test helpers (LocaleProvider, MemoryRouter, createRoutesStub): <Seo> writes its tags where it is. */
export const SeoTagsHere = createContext(false)
