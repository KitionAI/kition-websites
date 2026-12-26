// The words the One pages' shared parts show (the calls to action, the plan cards) in the page's
// language (docs/i18n.md). Safe in the browser: it holds only the English, the default; a page in
// another language provides its copy (OnePage.tsx). The screenshots' alt text follows the same way
// (OneShot.tsx), and the claims through ClaimText's ClaimCopy.
import { createContext, createElement, useContext, type ReactNode } from 'react'
import ONE_COMMON_EN from '@kition-websites/content/locales/en/one-common.json'

/** The `one-common` namespace. */
export type OneCommonCopy = typeof ONE_COMMON_EN

const CommonContext = createContext<OneCommonCopy>(ONE_COMMON_EN)

/** Renders `children` with the One pages' shared words in `common`. */
export function OneCopy({ common, children }: { common: OneCommonCopy; children?: ReactNode }) {
  return createElement(CommonContext.Provider, { value: common }, children)
}

export const useOneCommon = (): OneCommonCopy => useContext(CommonContext)
