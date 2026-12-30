import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { callProblems, releasedKits, shownCalls } from './shown-commands.mjs'

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '../../..')

describe('the calls the home page’s agent demo shows', () => {
  const calls = shownCalls(readFileSync(join(ROOT, 'sites/kition.ai/src/components/landing/AgentDemo.tsx'), 'utf8'))

  it('are found in the component: a run for each kit it names, the check and the export', () => {
    expect(calls.map((c) => `${c.kit}_${c.tool}`)).toEqual(['photo_run', 'motion_run', 'film_run', 'film_check', 'film_export'])
  })

  it('are commands the released kits offer agents, and a file type the kit exports', () => {
    expect(callProblems(calls, releasedKits(ROOT))).toEqual([])
  })
})

describe('shown-commands', () => {
  const kits = { photo: { commands: new Set(['layer.set']), exports: new Set(['png']) } }
  const problems = (source) => callProblems(shownCalls(source), (kit) => kits[kit] ?? null)

  it('passes calls that exist, and does not read comments', () => {
    expect(problems('/* photo_run <i>paint.old</i> */\n<>photo_run <i>layer.set</i></>, <>photo_export <i>a.png</i></>, <>photo_check</>')).toEqual([])
  })

  it('names a command, a file type or a kit that no release has, and a run without a command', () => {
    expect(problems('<>photo_run <i>layer.set, paint.heal</i></> <>photo_export <i>a.mp4</i></> <>music_run <i>note.add</i></> <>photo_run</>')).toEqual([
      'photo_run: the photo kit offers agents no command paint.heal',
      'photo_export: the photo kit exports no .mp4',
      'music_run: no released kit "music"',
      'photo_run: shows no command',
    ])
  })
})
