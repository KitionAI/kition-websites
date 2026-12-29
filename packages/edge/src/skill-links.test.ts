// The agent skills developer.kition.ai serves as they are (/skills/<name>/SKILL.md) link each kit
// command as /kits/<kit>/commands/<id>/. Every such link that names a command of the reference must
// reach that command's page on developer.kition.ai: the Worker sends it on with one 301, and with a
// second one where the sites have the kit under another name than the release (next-release.mjs). A
// link to a kit the sites no longer name reaches the kits' list.

import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
// @ts-expect-error a plain module without type declarations (this package does not read JavaScript)
import { siteKit } from '@kition-websites/content/kits/next-release.mjs'
import { portalDist, run } from './fixtures'

const GENERATED = fileURLToPath(new URL('../../../content/generated/', import.meta.url))
const SKILLS = `${GENERATED}skills/agent-skills/`

/** Every command id with a page in the reference, by kit: the agent commands and the editor commands. */
function reference(): Map<string, Set<string>> {
  const index = JSON.parse(readFileSync(`${GENERATED}commands/index.json`, 'utf8')) as { kits: { kit: string }[] }
  return new Map(
    index.kits.map(({ kit }) => {
      const file = JSON.parse(readFileSync(`${GENERATED}commands/${kit}.json`, 'utf8')) as { commands: { id: string }[]; editor?: { id: string }[] }
      return [kit, new Set([...file.commands, ...(file.editor ?? [])].map((c) => c.id))]
    }),
  )
}

/** Every `/kits/<kit>/commands/<id>/` link of the synced skills, with its skill. */
function skillCommandLinks(): { skill: string; href: string; kit: string; id: string }[] {
  const out: { skill: string; href: string; kit: string; id: string }[] = []
  for (const skill of readdirSync(SKILLS)) {
    const file = `${SKILLS}${skill}/SKILL.md`
    if (!existsSync(file)) continue
    for (const m of readFileSync(file, 'utf8').matchAll(/\]\((\/kits\/([a-z]+)\/commands\/([^)/?#\s]+)\/?)\)/g)) out.push({ skill, href: m[1], kit: m[2], id: decodeURIComponent(m[3]) })
  }
  return out
}

describe("the agent skills' links to kit commands", () => {
  const commands = reference()
  const links = skillCommandLinks()

  it('reach the command page of every command the reference has', async () => {
    const resolvable = links.filter((l) => commands.get(l.kit)?.has(l.id))
    // The 0.2.4 skills link 122 commands (the 0.2.1 skills linked more than 300).
    expect(resolvable.length).toBeGreaterThan(100)
    const pages = Object.fromEntries(
      resolvable.filter((l) => siteKit(l.kit)).map((l) => [`/docs/kits/${siteKit(l.kit)}/commands/${encodeURIComponent(l.id)}/index.html`, l.id]),
    )
    const wrong: string[] = []
    for (const link of resolvable) {
      let moved = await run('developer.kition.ai', portalDist(pages), link.href)
      let location = moved.response.headers.get('Location') ?? ''
      const kit = siteKit(link.kit)
      if (!kit) {
        if (moved.response.status === 301 && decodeURIComponent(location) === `/docs/kits/${link.kit}/commands/${link.id}`) location = (moved = await run('developer.kition.ai', portalDist(pages), location)).response.headers.get('Location') ?? ''
        if (moved.response.status !== 301 || location !== '/docs/kits') wrong.push(`${link.skill}: ${link.href} → ${moved.response.status} ${location}`)
        continue
      }
      if (kit !== link.kit && decodeURIComponent(location) === `/docs/kits/${link.kit}/commands/${link.id}`) {
        location = (moved = await run('developer.kition.ai', portalDist(pages), location)).response.headers.get('Location') ?? ''
      }
      if (moved.response.status !== 301 || decodeURIComponent(location) !== `/docs/kits/${kit}/commands/${link.id}`) {
        wrong.push(`${link.skill}: ${link.href} → ${moved.response.status} ${location}`)
        continue
      }
      const page = await run('developer.kition.ai', portalDist(pages), location)
      if (page.response.status !== 200) wrong.push(`${link.skill}: ${location} → ${page.response.status}`)
    }
    expect(wrong).toEqual([])
  })

  it('name no command that has no page', () => {
    // The reference has a page for every command of every kit's catalog: those an agent can run and
    // the editor commands Kition keeps from agents. A skill links no other command.
    const others = links.filter((l) => !commands.get(l.kit)?.has(l.id)).map((l) => `${l.skill}: ${l.kit} ${l.id}`)
    expect(others).toEqual([])
  })
})
