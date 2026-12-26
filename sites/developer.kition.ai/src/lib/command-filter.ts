// The filter of a kit's command list (components/dev/Reference.tsx CommandList): every command is
// in the page; typing hides the ones whose id, title and description lack a word typed, and the
// namespaces left empty, and says how many match.
export function wireCommandFilter(root: ParentNode = document): void {
  for (const box of root.querySelectorAll<HTMLElement>('[data-command-filter]')) {
    const input = box.querySelector<HTMLInputElement>('input[type="search"]')
    const count = box.querySelector<HTMLElement>('[aria-live]')
    const total = Number(box.dataset.commandFilter)
    const noun = box.dataset.noun ?? 'commands'
    const rows = [...box.querySelectorAll<HTMLElement>('li[data-filter]')]
    const groups = [...box.querySelectorAll<HTMLElement>('section')]
    if (!input) continue
    const filter = () => {
      const words = input.value.toLowerCase().split(/\s+/).filter(Boolean)
      let shown = 0
      for (const row of rows) {
        const hay = row.dataset.filter ?? ''
        const on = words.every((w) => hay.includes(w))
        row.hidden = !on
        if (on) shown++
      }
      for (const group of groups) group.hidden = !group.querySelector('li[data-filter]:not([hidden])')
      if (count) count.textContent = words.length ? `${shown} of ${total} ${noun} match` : `${total} ${noun}`
    }
    input.addEventListener('input', filter)
    input.addEventListener('change', filter)
  }
}
