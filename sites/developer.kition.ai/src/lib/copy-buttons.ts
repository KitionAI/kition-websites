// The copy buttons of the code blocks (components/dev/CopyForAI.tsx CopyButton, on the docs, the
// skill pages and /agents; components/dev/DevSite.tsx Code, on the way-in pages): copy the block's
// code and say so for a moment. The docs' buttons also track a `cta_click` event on success. One
// listener on `root` serves every button in it, including those an island renders later.
import { trackEvent } from '@kition-websites/ui/lib/analytics'
import { blockCode, copyText } from './clipboard'

const DOCS_LABEL = { copied: 'Copied', error: 'Select it' } as const
const CODE_LABEL = { idle: 'Copy', copied: 'Copied', error: 'Select to copy' } as const
const resets = new WeakMap<HTMLElement, number>()

const target = (event: Event, root: Document | HTMLElement, selector: string) => {
  const button = (event.target as Element | null)?.closest?.<HTMLButtonElement>(selector)
  return button && root.contains(button) ? button : null
}

/** The docs' copy buttons ([data-copy-button]): "Copied" or "Select it" for 1.6 s. */
export function wireCopyButtons(root: Document | HTMLElement = document): void {
  root.addEventListener('click', async (event) => {
    const button = target(event, root, '[data-copy-button]')
    if (!button) return
    const label = button.dataset.label ?? 'Copy'
    const idleAria = `${label}${label === 'Copy' ? ' to clipboard' : ''}`
    const text = button.querySelector('span')
    const show = (status: 'idle' | 'copied' | 'error') => {
      button.dataset.status = status
      if (text) text.textContent = status === 'idle' ? label : DOCS_LABEL[status]
      if (status === 'idle') button.setAttribute('aria-label', idleAria)
      else button.removeAttribute('aria-label')
      window.clearTimeout(resets.get(button))
      if (status !== 'idle') resets.set(button, window.setTimeout(() => show('idle'), 1600))
    }
    const ok = await copyText(blockCode(button))
    show(ok ? 'copied' : 'error')
    if (ok) trackEvent('cta_click', { surface: 'site', placement: button.dataset.copyButton ?? 'site', content_id: button.dataset.contentId ?? 'copy-code' })
  })
}

/** The way-in pages' code copy buttons ([data-copy-code]): "Copied" or "Select to copy" for 1.5 s. */
export function wireCodeCopy(root: Document | HTMLElement = document): void {
  root.addEventListener('click', async (event) => {
    const button = target(event, root, '[data-copy-code]')
    if (!button) return
    const ok = await copyText(blockCode(button))
    button.textContent = ok ? CODE_LABEL.copied : CODE_LABEL.error
    window.clearTimeout(resets.get(button))
    resets.set(button, window.setTimeout(() => (button.textContent = CODE_LABEL.idle), 1500))
  })
}
