// Every namespace of translatable copy and its English (docs/i18n.md): the JSON files of
// content/locales/en/, and the strings other content modules own (the components' string table,
// the kits' lines, the claims register), read from those modules so the English is written once.
// A translation of a namespace is content/locales/<locale>/<namespace>.json.
import { en as site } from '../i18n/en'
import chrome from './en/chrome.json'
import pricing from './en/pricing.json'
import download from './en/download.json'
import home from './en/home.json'
import features from './en/features.json'
import useCases from './en/use-cases.json'
import oneCommon from './en/one-common.json'
import oneHome from './en/one-home.json'
import onePricing from './en/one-pricing.json'
import oneSelfHosting from './en/one-self-hosting.json'
import oneSecurity from './en/one-security.json'
import newsletter from './en/newsletter.json'
import comparisonTable from './en/comparison-table.json'
import codeTabs from './en/code-tabs.json'
import { oneCompareCopy, oneModulesCopy } from './computed'
import { agentsHubCopy, claimsAiCopy, claimsOneCopy, featureListCopy, kitGroupsCopy, kitsCopy, useCaseCardsCopy, whyKitionCopy } from './computed'

export const ENGLISH = {
  site,
  chrome,
  pricing,
  download,
  home,
  features,
  'use-cases': useCases,
  kits: kitsCopy(),
  'kit-groups': kitGroupsCopy(),
  claims: claimsAiCopy(),
  'claims-one': claimsOneCopy(),
  'feature-list': featureListCopy(),
  'use-case-cards': useCaseCardsCopy(),
  'why-kition': whyKitionCopy(),
  'agents-hub': agentsHubCopy(),
  'one-common': oneCommon,
  'one-home': oneHome,
  'one-pricing': onePricing,
  'one-self-hosting': oneSelfHosting,
  'one-security': oneSecurity,
  'one-modules': oneModulesCopy(),
  'one-compare': oneCompareCopy(),
  newsletter,
  'comparison-table': comparisonTable,
  'code-tabs': codeTabs,
}

export type Namespace = keyof typeof ENGLISH
export type Copy<N extends Namespace> = (typeof ENGLISH)[N]

export const NAMESPACES = Object.keys(ENGLISH) as Namespace[]
