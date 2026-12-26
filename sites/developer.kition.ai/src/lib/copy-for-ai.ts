// The Copy for AI menus (components/dev/CopyForAI.tsx): the page's Markdown twin or a prompt
// (written into the page at build time, data-prompt) to the clipboard; the menu closes on Escape
// or a click outside, and the arrow keys move through it. Without this script every item is a
// plain link.
import { trackEvent } from '@kition-websites/ui/lib/analytics'
import { copyText } from './clipboard'

export function wireCopyForAI(root: ParentNode = document): void {
  for (const menu of root.querySelectorAll<HTMLDetailsElement>('[data-copy-for-ai]')) {
    const placement = menu.dataset.copyForAi ?? 'copy-for-ai'
    const label = menu.querySelector<HTMLElement>('[data-ai-label]')
    const summary = menu.querySelector('summary')
    let reset: number | undefined

    const close = (focus = true) => {
      menu.open = false
      if (focus) summary?.focus()
    }
    const done = (message: string) => {
      menu.dataset.status = 'copied'
      if (label) label.textContent = message
      window.clearTimeout(reset)
      reset = window.setTimeout(() => {
        delete menu.dataset.status
        if (label) label.textContent = 'Copy for AI'
      }, 1600)
      close()
    }
    const failed = () => {
      let status = menu.querySelector<HTMLElement>('.dva-sr[role="status"]')
      if (!status) {
        status = document.createElement('span')
        status.className = 'dva-sr'
        status.setAttribute('role', 'status')
        menu.append(status)
      }
      status.textContent = 'Could not copy: the browser blocked the clipboard.'
    }
    const copy = async (text: string | Promise<string>, contentId: string) => {
      const ok = await copyText(text)
      if (ok) trackEvent('cta_click', { surface: 'site', placement, content_id: contentId })
      else failed()
      return ok
    }

    menu.querySelector<HTMLAnchorElement>('[data-ai-copy="markdown"]')?.addEventListener('click', async (e) => {
      e.preventDefault()
      const md = (e.currentTarget as HTMLAnchorElement).getAttribute('href') ?? ''
      const text = fetch(md).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      if (await copy(text, 'copy-for-ai-markdown')) done('Page copied as Markdown')
      // No clipboard, or no Markdown twin: open it instead.
      else window.location.assign(md)
    })
    menu.querySelector<HTMLAnchorElement>('[data-ai-copy="prompt"]')?.addEventListener('click', async (e) => {
      e.preventDefault()
      if (await copy(menu.dataset.prompt ?? '', 'copy-for-ai-prompt')) done('Prompt copied')
    })

    // Close on a click outside or on Escape, as a menu would.
    document.addEventListener('pointerdown', (e) => {
      if (menu.open && !menu.contains(e.target as Node)) menu.open = false
    })
    menu.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.open) {
        e.preventDefault()
        close()
        return
      }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
      const items = [...menu.querySelectorAll<HTMLElement>('.dva-menu-item')]
      if (!items.length) return
      e.preventDefault()
      if (!menu.open) menu.open = true
      const i = items.indexOf(document.activeElement as HTMLElement)
      const next = e.key === 'ArrowDown' ? (i + 1) % items.length : i <= 0 ? items.length - 1 : i - 1
      items[next].focus()
    })
  }
}
