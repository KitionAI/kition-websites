// The showcase's one browser script, on every page (and the embeds): each part wires the markup it
// finds and does nothing on a page without it. The pages are complete without it; it adds the
// search and filters, the stage and its replays, the headline, the numbers, the cards' entrance and
// animated previews, and a sample page's preview, replay and copy button. The header's own script
// (packages/ui) does the account label, the GitHub badge and the mobile menu.
import { followFxElsewhere } from './fx'
import { initFilters } from './filters'
import { initHero } from './hero'
import { centreKit, initPreviews, initReveal, initStats } from './motion'
import { initCopy, initPreview, initReplay } from './sample-page'

export function initShowcasePage(): void {
  const page = document.body.dataset.page ?? ''
  const home = document.body.dataset.home || '/'
  followFxElsewhere()
  const hero = initHero(page)
  let reveal: { again(): void } = { again: () => {} }
  initFilters(page, home, {
    changed() {
      hero.syncKitRow()
      hero.recheck()
      reveal.again()
    },
  })
  initStats()
  reveal = initReveal()
  centreKit()
  initPreviews()
  initPreview()
  initReplay()
  initCopy()
}
