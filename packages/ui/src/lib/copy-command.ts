// The copy buttons of components/sites/CopyCommand.tsx: copy the command, say so for 1.5s, and
// track a `cta_click` event on a successful copy. One listener on `root` serves every CopyCommand
// in it, including those an island renders later (developer.kition.ai's path tabs).
import { trackEvent } from './analytics'

const LABEL = {
  idle: 'Copy',
  copied: 'Copied',
  error: 'Copy failed — select the text',
} as const

const resets = new WeakMap<HTMLElement, number>()

export function wireCopyCommands(root: Document | HTMLElement = document): void {
  root.addEventListener('click', async (event) => {
    const button = (event.target as Element | null)?.closest?.<HTMLButtonElement>('[data-copy-command] > button')
    const box = button?.parentElement
    if (!button || !box || !root.contains(button)) return
    const command = box.querySelector('code')?.textContent ?? ''
    const show = (status: keyof typeof LABEL) => {
      button.textContent = LABEL[status]
      window.clearTimeout(resets.get(button))
      if (status !== 'idle') resets.set(button, window.setTimeout(() => show('idle'), 1500))
    }
    try {
      await navigator.clipboard.writeText(command)
    } catch {
      show('error')
      return
    }
    show('copied')
    trackEvent('cta_click', { surface: 'site', placement: box.dataset.copyCommand ?? 'site', content_id: 'copy-command' })
  })
}
