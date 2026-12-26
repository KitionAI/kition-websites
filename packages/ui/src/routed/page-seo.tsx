// Build time only: the head a page component states, read by rendering it once.
import { createElement, type ComponentType } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { SeoProps } from '@kition-websites/seo/seo-props'
import { Routed, type Route } from './router'
import { SeoCapture } from './seo-context'
// Registers how links follow a page's locale (build time).
import '../i18n/server'

/** The head a page component states (its first <Seo>), rendered once at build time. */
export function pageSeo(page: ComponentType<any>, route: Route, props: Record<string, unknown> = {}): SeoProps {
  const capture: { props?: SeoProps } = {}
  renderToStaticMarkup(createElement(SeoCapture.Provider, { value: capture }, createElement(Routed, { page, route, ...props })))
  if (!capture.props) throw new Error(`${route.pathname}: the page states no <Seo>`)
  return capture.props
}
