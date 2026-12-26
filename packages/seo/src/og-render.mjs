// Renders share cards (og-cards.mjs) to image files with Playwright's Chromium: the browser already
// on the machine (as the browser checks use it; nothing is installed), or `CHROME` to name one.
// One browser for a whole run, a few pages at once.
import { OG_HEIGHT, OG_WIDTH } from './og-cards.mjs'

/**
 * @param {{ concurrency?: number }} [options]
 * @returns {Promise<{ render: (html: string, type: 'png' | 'jpeg') => Promise<Buffer>, close: () => Promise<void> }>}
 */
export async function createRenderer({ concurrency = 4 } = {}) {
  let chromium
  try {
    ;({ chromium } = await import('playwright'))
  } catch (error) {
    throw new Error(`the share images need Playwright (a dependency of @kition-websites/seo): ${error.message}`)
  }
  const exe = process.env.CHROME
  const browser = await chromium.launch(exe ? { executablePath: exe } : {}).catch((error) => {
    throw new Error(`the share images are rendered with Playwright's Chromium, which did not start (install it with \`pnpm exec playwright install chromium\`, or set CHROME to a Chrome or Chromium): ${error.message.split('\n')[0]}`)
  })
  const context = await browser.newContext({ viewport: { width: OG_WIDTH, height: OG_HEIGHT }, deviceScaleFactor: 1 })
  const idle = []
  const waiting = []
  let open = 0
  const take = async () => {
    if (idle.length) return idle.pop()
    if (open < concurrency) {
      open++
      return context.newPage()
    }
    return new Promise((resolve) => waiting.push(resolve))
  }
  const give = (page) => {
    const next = waiting.shift()
    if (next) next(page)
    else idle.push(page)
  }
  return {
    async render(html, type) {
      const page = await take()
      try {
        await page.setContent(html, { waitUntil: 'load' })
        await page.waitForFunction(() => document.body.dataset.ready === '1')
        return await page.screenshot({ type, ...(type === 'jpeg' ? { quality: 84 } : {}), clip: { x: 0, y: 0, width: OG_WIDTH, height: OG_HEIGHT } })
      } finally {
        give(page)
      }
    },
    async close() {
      await browser.close()
    },
  }
}
