/**
 * kition.ai/khp: Kition's three layers, KHP first. Every statement is one kition-sdk's docs/sdk/khp.md,
 * kca.md and kdm.md make at the release tag. English only (docs/i18n.md).
 */

/** The three layers from the agent down: the short name, the full name and the guide on developer.kition.ai. */
export const LAYERS = [
  { id: 'KHP', name: 'Kit Harness Protocol', doc: '/docs/khp' },
  { id: 'KCA', name: 'Kit Control API', doc: '/docs/kca' },
  { id: 'KDM', name: 'Kit Data Model', doc: '/docs/kdm' },
] as const

/** KHP's five capabilities, in the order an agent uses them, each with one sentence. */
export const KHP_CAPS = [
  ['observe', 'Read the document as data, with a rendered preview on request.'],
  ['act', 'Find a command and run it, alone or as several steps at once.'],
  ['execute', 'The kit’s own engine recalculates, lays out and renders.'],
  ['verify', 'Ask the kit what is wrong, by object and by code.'],
  ['recover', 'Work in a draft that only a person merges or discards.'],
] as const

/** What KHP promises an agent and the person who started it. */
export const KHP_GUARANTEES: { title: string; body: string }[] = [
  { title: 'The same tools on every kit', body: 'What an agent learns on one kind of file works on the next.' },
  { title: 'A failed run reports what happened', body: 'When a step fails, the steps before it are taken back. If that fails too, the answer says which steps stayed, or that it is not known.' },
  { title: 'Nothing is dropped on save', body: 'A kit that cannot write a value to its file refuses the edit.' },
  { title: 'Errors say what to do', body: 'Each error has a code for the program and a message with the next step.' },
  { title: 'Only a person merges', body: 'An agent can mark its draft ready. Merge and discard are never offered to it.' },
  { title: 'Edits carry a name', body: 'An agent’s edits are recorded as its own, for the person who started it.' },
  { title: 'It stays in the folder', body: 'A path outside the workspace is refused, whether or not it exists.' },
  { title: 'It works where you are', body: 'When you have the file open, the edit goes to the open document. It never writes over your unsaved work.' },
]

export const KHP_PAGE = {
  title: 'KHP: the Kit Harness Protocol',
  description:
    'KHP is the open protocol for AI to use professional software: observe, act, execute, verify and recover. See how it works with the Kit Control API and the Kit Data Model.',
  h1: 'Kit Harness Protocol',
  lede: 'The open protocol for AI to use professional software.',
  layers: {
    title: 'Three layers',
    intro: 'KHP is an open protocol that any kit can follow. KCA and KDM are how Kition’s own kits are built under it.',
  },
  caps: {
    title: 'What an agent does with KHP',
    intro: 'A coding agent reads the source, edits it, runs it and tests it. KHP gives an agent the same loop for a document.',
  },
  guarantees: { title: 'What KHP guarantees' },
  under: {
    title: 'The two layers under it',
    kca: {
      title: 'KCA: what can be changed',
      body: 'The Kit Control API is each kit’s objects and commands: a slide, a cell, a layer, and what you can do with them. A person’s menus, your code and an agent use the same commands. One thing has one name, one form and one unit in every kit, and what an agent reads is what it writes back.',
      more: 'How KCA works',
    },
    kdm: {
      title: 'KDM: how it is stored',
      body: 'The Kit Data Model stores a document as objects with ids. Every edit is one change with an author, so undo takes back one author’s work and leaves the rest. A draft is a copy of that data, merged as a single step. On disk, your file stays in its own format.',
      more: 'How KDM works',
    },
  },
  foot: 'Every kit is an <span>MCP server</span> that follows KHP.',
  open: {
    title: 'Open to every agent and every kit',
    body: 'Anyone can implement KHP, for another agent or for another kind of file. The specification is open source under Apache-2.0.',
    more: 'Read the specification',
  },
  agents: {
    title: 'Bring your own agent',
    body: 'Claude Code, Codex, Cursor and other clients that support local MCP servers can open, edit and check files through the kits.',
    more: 'Set up your agent',
  },
}
