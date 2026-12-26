import '../../styles/sites.css'

/**
 * A one-line command with a copy button. Static markup: lib/copy-command.ts copies it, shows
 * "Copied" (or the failure) for 1.5s and tracks a `cta_click` event on a successful copy. A page
 * with one places chrome/CopyCommandScript.astro.
 */
export function CopyCommand({
  command,
  placement,
  note,
  className,
}: {
  command: string
  placement: string
  note?: string
  className?: string
}) {
  return (
    <div className={['copy-command', className].filter(Boolean).join(' ')} data-copy-command={placement}>
      <code>{command}</code>
      <button type="button">Copy</button>
      {note && <p className="copy-command-note">{note}</p>}
    </div>
  )
}
