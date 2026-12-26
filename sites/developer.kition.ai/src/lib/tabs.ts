// Tabs over panels that are all in the page ([role=tablist][data-tabs], such as /agents' agent
// clients): a click picks a tab; the arrow keys, Home and End move to a tab and focus it. The
// picked tab is aria-selected and in the tab order, and only its panel (aria-controls) is shown.
export function wireTabs(root: ParentNode = document): void {
  for (const list of root.querySelectorAll<HTMLElement>('[role="tablist"][data-tabs]')) {
    const tabs = [...list.querySelectorAll<HTMLElement>('[role="tab"]')]
    const select = (index: number, focus: boolean) => {
      const next = (index + tabs.length) % tabs.length
      tabs.forEach((tab, i) => {
        const on = i === next
        tab.setAttribute('aria-selected', String(on))
        tab.tabIndex = on ? 0 : -1
        const panel = document.getElementById(tab.getAttribute('aria-controls') ?? '')
        if (panel) panel.hidden = !on
      })
      if (focus) tabs[next].focus()
    }
    tabs.forEach((tab, i) => tab.addEventListener('click', () => select(i, false)))
    list.addEventListener('keydown', (e) => {
      const active = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')
      const keys: Record<string, number> = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: tabs.length - 1 }
      if (!(e.key in keys)) return
      e.preventDefault()
      select(keys[e.key], true)
    })
  }
}
