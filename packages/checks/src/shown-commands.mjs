// The agent calls a page shows as an example (`photo_run layer.set, filter.apply`, `film_export
// launch.mp4`), checked against the synced data of the released kits: a visitor can type what the
// page shows. Read from the component's source, so a call added to it is checked too.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** A tool call in markup: `<kit>_run`, `_check` or `_export`, then what it is given in an `<i>`. */
const CALL = /\b([a-z]+)_(run|check|export)\b(?:\s*<i>([^<]*)<\/i>)?/g

/** Every call the markup of `source` shows, comments left out: [{ kit, tool, given }]. */
export function shownCalls(source) {
  const markup = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  return [...markup.matchAll(CALL)].map(([, kit, tool, given]) => ({ kit, tool, given: given?.trim() ?? '' }))
}

/** What the released data says of a kit: the commands it offers agents and the file types it exports. */
export function releasedKits(root) {
  const read = (file) => JSON.parse(readFileSync(join(root, 'content/generated', file), 'utf8'))
  const formats = read('viewer-formats/viewer-formats.json').kits
  return (kit) => {
    const row = formats.find((k) => k.kit === kit)
    if (!row) return null
    return { commands: new Set(read(`commands/${kit}.json`).commands.map((c) => c.id)), exports: new Set(row.exports) }
  }
}

/** What is wrong with the calls shown, a line each (none: every one of them exists). */
export function callProblems(calls, kitOf) {
  return calls.flatMap(({ kit, tool, given }) => {
    const data = kitOf(kit)
    if (!data) return [`${kit}_${tool}: no released kit "${kit}"`]
    if (tool === 'run') {
      const ids = given.split(',').map((id) => id.trim()).filter(Boolean)
      if (!ids.length) return [`${kit}_run: shows no command`]
      return ids.filter((id) => !data.commands.has(id)).map((id) => `${kit}_run: the ${kit} kit offers agents no command ${id}`)
    }
    const type = given.split('.').pop()
    return tool === 'export' && !data.exports.has(type) ? [`${kit}_export: the ${kit} kit exports no .${type}`] : []
  })
}
