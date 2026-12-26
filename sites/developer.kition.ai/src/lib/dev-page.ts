// developer.kition.ai's browser script, on every page (layouts/DevLayout.astro): each part wires the
// static markup it finds and does nothing on a page without it. The copy buttons (the install
// lines, the code blocks), the Copy for AI menus, tabs over panels, the proof band's count-up, the
// docs layout (its narrow-screen disclosure and table of contents), the filter of a kit's command
// list and the docs search's keys and buttons (its palette loads on the first open).
import { wireCopyCommands } from '@kition-websites/ui/lib/copy-command'
import { initDocsLayout } from '@kition-websites/ui/lib/docs-layout'
import { wireCodeCopy, wireCopyButtons } from './copy-buttons'
import { wireCopyForAI } from './copy-for-ai'
import { wireTabs } from './tabs'
import { wireCountUp } from './count-up'
import { wireCommandFilter } from './command-filter'
import { wireDocSearch } from './doc-search'

export function initDevPage(): void {
  wireCopyCommands()
  wireCopyButtons()
  wireCodeCopy()
  wireCopyForAI()
  wireTabs()
  wireCountUp()
  initDocsLayout()
  wireCommandFilter()
  wireDocSearch()
}
