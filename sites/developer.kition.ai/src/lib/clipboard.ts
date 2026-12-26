// Copying to the clipboard, for the copy buttons and the Copy for AI menu.

/** Copy text (or text still being fetched) to the clipboard; resolves false when the browser refuses. */
export async function copyText(text: string | Promise<string>): Promise<boolean> {
  try {
    const clip = navigator.clipboard
    if (!clip) return false
    // Safari keeps the click's permission only when the write starts synchronously.
    if (typeof text !== 'string' && typeof ClipboardItem !== 'undefined' && clip.write) {
      await clip.write([new ClipboardItem({ 'text/plain': text.then((t) => new Blob([t], { type: 'text/plain' })) })])
      return true
    }
    await clip.writeText(await text)
    return true
  } catch {
    return false
  }
}

/** The code a copy button copies: its block's <pre>, without the one newline a fenced block ends with. */
export function blockCode(button: Element): string {
  const block = button.closest('.dva-term, .dva-prompt, .dva-codeblock, .dv-code')
  return (block?.querySelector('pre')?.textContent ?? '').replace(/\n$/, '')
}
