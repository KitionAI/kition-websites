// The page's route for the ported page components: its path, its parameters and the data its build
// step computed (what the earlier site's router gave them). A static page has no client router, so
// links are plain anchors.
import { Children, createContext, createElement, isValidElement, useContext, useEffect, useState, type AnchorHTMLAttributes, type ComponentType, type ReactElement, type ReactNode } from 'react'
import { SeoTagsHere } from './seo-context'
import { LocaleContext, localizeHref } from '../i18n/locale-context'
import { localeOfPath } from '@kition-websites/content/locales/locales'

export interface Route {
  /** The page's address, as its canonical path (no trailing slash but the root's). */
  pathname: string
  params?: Record<string, string | undefined>
  /** What the page's build step computed for it (the earlier site's loader data). */
  data?: unknown
}

const RouteContext = createContext<Route>({ pathname: '/' })

/**
 * Renders a page component with its route; extra props (named slots: islands) go to the page. The
 * page renders in the locale of its address (/ja-JP/pricing: ja-JP; docs/i18n.md).
 */
export function Routed({ page, route, ...props }: { page: ComponentType<any>; route: Route } & Record<string, unknown>) {
  return createElement(
    LocaleContext.Provider,
    { value: localeOfPath(route.pathname) },
    createElement(RouteContext.Provider, { value: route }, createElement(page, props)),
  )
}

export function useLocation() {
  const { pathname } = useContext(RouteContext)
  return { pathname, search: '', hash: '', state: null, key: 'default' }
}

export function useParams<T extends Record<string, string | undefined> = Record<string, string | undefined>>(): Partial<T> {
  return (useContext(RouteContext).params ?? {}) as Partial<T>
}

/** The page's build-step data; `useLoaderData<typeof loader>()` gives the loader's return type. */
export function useLoaderData<T = unknown>(): T extends (...args: any[]) => infer R ? Awaited<R> : T {
  return useContext(RouteContext).data as T extends (...args: any[]) => infer R ? Awaited<R> : T
}

/**
 * The earlier site's client-side redirect from an address it did not prerender. Nothing is
 * prerendered at such an address here: the 404 page sends it on (lib/legacy-redirect.ts).
 */
export function Navigate(_: { to: To; replace?: boolean }): null {
  return null
}

type To = string | { pathname?: string; search?: string; hash?: string }
const href = (to: To) => (typeof to === 'string' ? to : `${to.pathname ?? ''}${to.search ?? ''}${to.hash ?? ''}`)

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: To
  replace?: boolean
  prefetch?: string
  preventScrollReset?: boolean
  reloadDocument?: boolean
  viewTransition?: boolean
  state?: unknown
}

/**
 * A link to a page: a plain anchor (marked data-discover, as the earlier site's router marked its
 * links). On a page in another language it goes to the same page in that language where it exists.
 */
export function Link({ to, replace: _r, prefetch: _p, preventScrollReset: _s, reloadDocument: _d, viewTransition: _v, state: _st, ...rest }: LinkProps) {
  const target = localizeHref(useContext(LocaleContext), href(to))
  return <a {...rest} href={target} {...(/^[a-z][a-z0-9+.-]*:|^\/\//i.test(target) ? {} : { 'data-discover': 'true' })} />
}

/** A navigation link that knows whether it points at the current page. */
export function NavLink({
  to,
  end,
  className,
  children,
  ...rest
}: Omit<LinkProps, 'className' | 'children'> & {
  end?: boolean
  className?: string | ((state: { isActive: boolean }) => string)
  children?: ReactNode | ((state: { isActive: boolean }) => ReactNode)
}) {
  const { pathname } = useLocation()
  const target = href(to).split(/[?#]/)[0]
  const isActive = target === '/' || end ? pathname === target : pathname === target || pathname.startsWith(`${target}/`)
  return (
    <Link to={to} {...rest} className={typeof className === 'function' ? className({ isActive }) : className} aria-current={isActive ? 'page' : undefined}>
      {typeof children === 'function' ? children({ isActive }) : children}
    </Link>
  )
}

// ---------------------------------------------------------------------------------------------
// Test helpers: the parts of the earlier site's router its components' tests render with.

/** The parameters of `pathname` under a route pattern (`/docs/*`, `skills/:category`, `*`), or null. */
export function matchPath(pattern: string, pathname: string): Record<string, string> | null {
  const segments = (p: string) => p.split('/').filter(Boolean)
  const want = segments(pattern)
  const have = segments(pathname)
  const params: Record<string, string> = {}
  for (let i = 0; i < want.length; i++) {
    if (want[i] === '*') {
      params['*'] = have.slice(i).join('/')
      return params
    }
    if (i >= have.length) return null
    if (want[i].startsWith(':')) params[want[i].slice(1)] = decodeURIComponent(have[i])
    else if (want[i] !== have[i]) return null
  }
  return want.length === have.length ? params : null
}

const entryPath = (entries?: string[]) => (entries?.[0] ?? '/').split(/[?#]/)[0]

/** Renders `children` as the page at the first of `initialEntries` (default `/`). */
export function MemoryRouter({ initialEntries, children }: { initialEntries?: string[]; children?: ReactNode }) {
  const pathname = entryPath(initialEntries)
  return createElement(SeoTagsHere.Provider, { value: true }, createElement(LocaleContext.Provider, { value: localeOfPath(pathname) }, createElement(RouteContext.Provider, { value: { pathname } }, children)))
}

/** One route of <Routes>. */
export function Route(_: { path?: string; element?: ReactNode }): ReactElement | null {
  return null
}

/** Renders the element of the first <Route> whose path matches the page, with its parameters. */
export function Routes({ children }: { children?: ReactNode }) {
  const route = useContext(RouteContext)
  for (const child of Children.toArray(children)) {
    if (!isValidElement<{ path?: string; element?: ReactNode }>(child)) continue
    const params = matchPath(child.props.path ?? '*', route.pathname)
    if (params) return createElement(RouteContext.Provider, { value: { ...route, params } }, child.props.element)
  }
  return null
}

interface StubRoute {
  id?: string
  path?: string
  Component: ComponentType<any>
  loader?: (...args: any[]) => unknown
}

/**
 * A router over `routes` for tests: the first match of the entry, with the loader data given
 * (`hydrationData.loaderData[id]`), or else what the route's `loader` returns for the entry's
 * parameters (awaited, as the earlier site's router ran it before rendering the page).
 */
export function createRoutesStub(routes: StubRoute[]) {
  return function Stub({ initialEntries, hydrationData }: { initialEntries?: string[]; hydrationData?: { loaderData?: Record<string, unknown> } }) {
    const pathname = entryPath(initialEntries)
    for (const r of routes) {
      const params = matchPath(r.path ?? '*', pathname)
      if (!params) continue
      const given = r.id ? hydrationData?.loaderData?.[r.id] : undefined
      const route = { pathname, params, data: given }
      return createElement(SeoTagsHere.Provider, { value: true }, createElement(LocaleContext.Provider, { value: localeOfPath(pathname) }, createElement(StubRoute, { route, page: r.Component, loader: given === undefined ? r.loader : undefined })))
    }
    return null
  }
}

/** One matched stub route: runs its loader first when it has one. */
function StubRoute({ route, page, loader }: { route: Route; page: ComponentType<any>; loader?: (...args: any[]) => unknown }) {
  const [data, setData] = useState<{ value: unknown } | null>(loader ? null : { value: route.data })
  useEffect(() => {
    if (!loader) return
    let live = true
    Promise.resolve(loader({ params: route.params ?? {} })).then((value) => {
      if (live) setData({ value })
    })
    return () => {
      live = false
    }
  }, [loader, route.pathname])
  if (!data) return null
  return createElement(RouteContext.Provider, { value: { ...route, data: data.value } }, createElement(page))
}
