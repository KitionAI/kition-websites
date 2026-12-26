#!/usr/bin/env node
// Records the agent sessions the home page of developer.kition.ai plays back.
//
// Each session runs with the published packages: `kition mcp` from @kition/cli and the kits
// `@kition/kits` lists, installed into a temporary kit store. The file starts empty, every group
// of commands is one `<kit>_run` in a draft with a preview, then `<kit>_check` and
// `<kit>_draft_ready` close it. The pictures and the steps are what those calls answered and sent.
//
//   node tools/record-replays.mjs            records all sessions
//   node tools/record-replays.mjs --dry-run  runs them and writes nothing
//
// Writes content/pages/dev/replay/replays.json and content/pages/dev/replay/<session>/<n>.webp.
// Needs `cwebp` (libwebp).
import { execFileSync, spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'content/pages/dev/replay')
const dryRun = process.argv.includes('--dry-run')

const rgb = (hex) => ({ rgb: hex })

const NOTES = `---
date: 2026-11-09
project: Tidewater app
attendees: [Noor, Bastian, Ilse, Keoni]
status: draft
---
# Weekly Team Sync

Monday stand-up for the **Tidewater** tide-tables app. Notes by Ilse; next sync on the 16th.

## Agenda

| Topic | Lead | Minutes |
| :-- | :-- | --: |
| Beta feedback round-up | Noor | 10 |
| Offline mode estimate | Bastian | 15 |
| Store listing copy | Keoni | 5 |

## Decisions

> [!IMPORTANT] Offline mode ships in 2.3
> We cache the next fourteen days of tide data per saved harbour. Older data is dropped on launch.

> [!NOTE] Beta feedback
> 41 replies so far. The most requested change is a larger font on the chart labels.

## Action items

- [ ] Noor: group the beta replies by theme and share the top five
- [ ] Bastian: spike the cache size for 50 harbours
- [ ] Keoni: draft the store listing in English and Welsh
- [ ] Ilse: book the usability session with the sailing club
- [ ] Everyone: try the nightly build on a real boat this weekend

## Parking lot

- Dark mode for night sailing
- Widget for the lock screen
`

const line = (run) => ({ paragraphs: [{ runs: [run] }] })
const card = (y, figure, label) => ({
  kind: 'shape',
  text: { paragraphs: [{ runs: [{ text: figure, fontSize: 26, bold: true, color: rgb('#F8FAFC') }] }, { runs: [{ text: label, fontSize: 13, color: rgb('#CBD5E1') }] }], verticalAlign: 'center', insets: { left: 18, right: 12, top: 8, bottom: 8 } },
  geometry: { preset: 'roundRect' },
  frame: { x: 56, y, width: 250, height: 96 },
  fill: { color: { rgb: '#F8FAFC', alpha: 0.1 } },
  stroke: { color: rgb('#38BDF8'), width: 1 },
})

/**
 * The sessions, after the kition-showcase samples of the same name. `scale` is the preview's pixels
 * per document unit (Note draws at 1 at most), `commit` the sample's commit the content is from, and `width` the width of the picture on the page.
 */
const SESSIONS = [
  {
    id: 'note/meeting-notes',
    dir: 'note-meeting-notes',
    kit: 'note',
    title: 'Weekly Team Sync',
    file: 'weekly-team-sync.md',
    sample: 'note/weekly-team-sync',
    commit: '74d874062d',
    goal: 'Write up the weekly sync, tick off the finished actions and comment on one decision.',
    scale: 1,
    width: 742,
    groups: [
      { say: 'Write up the meeting notes', steps: [{ command: 'note.write', params: { markdown: NOTES } }] },
      {
        say: 'Tick off two finished action items',
        steps: [
          // The ids are the ones the first group's answer lists (document.details.tasks).
          { command: 'task.set', params: { id: 'task:1', checked: true } },
          { command: 'task.set', params: { id: 'task:4', checked: true } },
        ],
      },
      { say: 'Mark the notes as reviewed', steps: [{ command: 'property.set', params: { key: 'status', value: 'reviewed' } }] },
      {
        say: 'Comment on the offline-data decision',
        steps: [{ command: 'comment.add', params: { anchor: { quote: 'Older data is dropped on launch.' }, body: 'Should we keep the last viewed day so the app is never empty offline?' } }],
      },
    ],
  },
  {
    id: 'sheet/budget',
    dir: 'sheet-budget',
    kit: 'sheet',
    title: 'Household Budget',
    file: 'household-budget.xlsx',
    sample: 'sheet/household-budget',
    commit: '1711afdb90',
    // The cells every picture shows, so they are all the same size.
    target: { range: 'A1:N17' },
    scale: 2,
    goal: 'Build a monthly household budget that compares planned and actual spending.',
    width: 960,
    groups: [
      {
        say: 'Enter the budget with variance formulas',
        steps: [
          { command: 'range.setValues', params: { range: 'A1', values: [['November Budget'], ['Household spending, planned against actual']] } },
          {
            command: 'range.setValues',
            params: {
              range: 'A4',
              values: [
                ['Category', 'Planned', 'Actual', 'Variance', '% of plan'],
                ['Rent', 1450, 1450, '=B5-C5', '=C5/B5'],
                ['Groceries', 520, 586.4, '=B6-C6', '=C6/B6'],
                ['Utilities', 180, 162.75, '=B7-C7', '=C7/B7'],
                ['Transport', 210, 244.1, '=B8-C8', '=C8/B8'],
                ['Dining out', 160, 205.3, '=B9-C9', '=C9/B9'],
                ['Savings', 600, 600, '=B10-C10', '=C10/B10'],
                ['Leisure', 140, 96.5, '=B11-C11', '=C11/B11'],
                ['Total', '=SUM(B5:B11)', '=SUM(C5:C11)', '=B12-C12', '=C12/B12'],
              ],
            },
          },
        ],
      },
      {
        say: 'Format as a table with a total row',
        steps: [
          { command: 'table.formatAs', params: { range: 'A4:E11', style: 'TableStyleMedium2' } },
          { command: 'format.set', params: { range: 'A1:E12', style: { font: { fontFamily: 'Inter' } } } },
          { command: 'format.set', params: { range: 'A1', style: { font: { fontSize: 20, bold: true } } } },
          { command: 'format.set', params: { range: 'A2', style: { font: { color: rgb('#6B7280') } } } },
          { command: 'format.set', params: { range: 'B5:D12', style: { numberFormat: '#,##0.00;[Red]-#,##0.00' } } },
          { command: 'format.set', params: { range: 'E5:E12', style: { numberFormat: '0.0%' } } },
          { command: 'format.set', params: { range: 'A12:E12', style: { font: { bold: true }, borders: { top: { style: 'thin', color: rgb('#1F2937') }, bottom: { style: 'double', color: rgb('#1F2937') } } } } },
        ],
      },
      {
        say: 'Turn overspending red',
        steps: [
          {
            command: 'conditionalFormat.apply',
            params: { range: 'D5:D11', rule: { kind: 'cellValue', operator: 'lessThan', value: 0, style: { fill: { color: rgb('#FFC7CE') }, font: { color: rgb('#9C0006') } } } },
          },
        ],
      },
      {
        say: 'Add a planned vs actual column chart',
        steps: [
          { command: 'column.setWidth', params: { cols: 'A:A', width: 82.5 } },
          { command: 'column.setWidth', params: { cols: 'B:E', width: 61.5 } },
          {
            command: 'drawing.insert',
            params: { kind: 'chart', range: 'A4:C11', chart: { kind: 'column', grouping: 'clustered', title: 'Planned vs actual', legend: 'bottom' }, frame: { x: 464, y: 24, width: 520, height: 300 } },
          },
        ],
      },
      {
        say: 'Add data bars and read the totals',
        steps: [
          { command: 'conditionalFormat.apply', params: { range: 'E5:E11', rule: { kind: 'dataBar', color: rgb('#93C5FD') } } },
          { command: 'sheet.read', params: { range: 'B12:E12' } },
        ],
      },
    ],
  },
  {
    id: 'slide/quarterly-review',
    dir: 'slide-quarterly-review',
    kit: 'slide',
    title: 'Quarterly Business Review',
    file: 'quarterly-review.pptx',
    sample: 'slide/quarterly-review',
    commit: '5d996078a8',
    goal: 'Make a quarterly results slide with three KPI cards and a revenue chart by region.',
    scale: 2,
    width: 960,
    groups: [
      {
        say: 'Set the fonts and a gradient background',
        steps: [
          { command: 'theme.fonts', params: { major: 'Bricolage Grotesque', minor: 'Inter' } },
          { command: 'slide.layout', params: { layout: 'blank' } },
          { command: 'slide.background', params: { gradient: { stops: [{ position: 0, color: rgb('#0F172A') }, { position: 1, color: rgb('#1E3A5F') }], angle: 135 } } },
        ],
      },
      {
        say: 'Add the title and a one-line summary',
        steps: [
          { command: 'drawing.insert', params: { kind: 'textBox', text: line({ text: 'Q3 Business Review', fontFamily: 'Bricolage Grotesque', fontSize: 36, bold: true, color: rgb('#F8FAFC') }), frame: { x: 56, y: 40, width: 620, height: 60 } } },
          { command: 'drawing.insert', params: { kind: 'textBox', text: line({ text: 'Revenue grew in every region; the north overtook the coast for the first time.', fontSize: 14, color: rgb('#94A3B8') }), frame: { x: 56, y: 96, width: 620, height: 30 } } },
        ],
      },
      {
        say: 'Add three KPI cards',
        steps: [
          { command: 'drawing.insert', params: card(156, '$4.82M', 'Revenue · +12%') },
          { command: 'drawing.insert', params: card(270, '38.4%', 'Gross margin · +1.6 pt') },
          { command: 'drawing.insert', params: card(384, '1,920', 'New customers · +240') },
        ],
      },
      {
        say: 'Insert a column chart of revenue by region',
        steps: [
          {
            command: 'drawing.insert',
            params: {
              kind: 'chart',
              frame: { x: 340, y: 150, width: 570, height: 340 },
              chart: {
                kind: 'column',
                title: 'Revenue by region ($M)',
                categories: ['North', 'Coast', 'Valley', 'Islands'],
                series: [{ name: 'Q2', values: [1.08, 1.21, 0.86, 0.47], color: rgb('#38BDF8') }, { name: 'Q3', values: [1.39, 1.33, 1.02, 0.55], color: rgb('#F59E0B') }],
                legend: 'bottom',
                text: { fontSize: 12, color: rgb('#E2E8F0') },
              },
            },
          },
        ],
      },
    ],
  },
]

/** One MCP server over stdio: JSON-RPC, a message per line. */
function mcp(command, args, env) {
  const child = spawn(command, args, { env, stdio: ['pipe', 'pipe', 'inherit'] })
  const waiting = new Map()
  let next = 0
  createInterface({ input: child.stdout }).on('line', (line) => {
    if (!line.trim()) return
    const message = JSON.parse(line)
    waiting.get(message.id)?.(message)
    waiting.delete(message.id)
  })
  const request = (method, params) => new Promise((resolve, reject) => {
    const id = ++next
    const timer = setTimeout(() => reject(new Error(`${method} timed out`)), 120_000)
    waiting.set(id, (m) => {
      clearTimeout(timer)
      if (m.error) reject(new Error(`${method}: ${m.error.message}`))
      else resolve(m.result)
    })
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`)
  })
  return {
    async start() {
      await request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'record-replays', version: '1' } })
      child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`)
    },
    async call(name, args) {
      const answer = await request('tools/call', { name, arguments: args })
      if (answer.isError) throw new Error(`${name}: ${answer.content?.[0]?.text}`)
      return answer
    },
    close: () => new Promise((resolve) => { child.once('exit', resolve); child.stdin.end() }),
  }
}

/** A step's parameters in one short line, for the terminal on the page. */
function brief(params) {
  const word = (v) => {
    if (Array.isArray(v)) return v.every((x) => typeof x === 'string') ? v.join(', ') : `${v.length} ${Array.isArray(v[0]) ? 'rows' : 'items'}`
    if (v && typeof v === 'object' && typeof v.rgb === 'string') return v.rgb
    if (v && typeof v === 'object' && !v.paragraphs) return `{${Object.keys(v).join(', ')}}`
    const s = v?.paragraphs ? v.paragraphs.map((p) => p.runs.map((r) => r.text).join('')).join(' / ') : String(v)
    return s.length > 32 ? `${s.slice(0, 31)}…` : s
  }
  const all = Object.entries(params).map(([k, v]) => `${k}: ${word(v)}`).join(', ')
  return all.length > 72 ? `${all.slice(0, 71)}…` : all
}

const version = (name) => JSON.parse(execFileSync('npm', ['view', name, 'version', '--json'], { encoding: 'utf8' }))
const cli = version('@kition/cli')
const kits = version('@kition/kits')

async function record(session, home) {
  const workspace = mkdtempSync(join(tmpdir(), 'kition-replay-'))
  const server = mcp('npx', ['-y', `@kition/cli@${cli}`, 'mcp', '--workspace', workspace, '--no-relay'], { ...process.env, KITION_HOME: home })
  try {
    await server.start()
    const { kit, file: path } = session
    await server.call(`${kit}_create`, { path })
    const frames = []
    for (const [i, group] of session.groups.entries()) {
      const answer = await server.call(`${kit}_run`, { path, draft: true, preview: true, steps: group.steps, ...(session.view ? { view: session.view } : {}) })
      if (!answer.content.some((c) => c.type === 'image')) throw new Error(`${session.id}: no preview for "${group.say}"`)
      // The same preview, drawn larger: a run's own preview is at most 1024 pixels wide or high.
      const look = await server.call(`${kit}_inspect`, { path, draft: true, preview: true, ...(session.target ? { target: session.target } : {}), scale: session.scale, maxSize: 4096 })
      const picture = look.content.find((c) => c.type === 'image')
      const png = join(workspace, `${i + 1}.png`)
      writeFileSync(png, Buffer.from(picture.data, 'base64'))
      if (process.env.KEEP_PNG) writeFileSync(join(process.env.KEEP_PNG, `${session.dir}-${i + 1}.png`), Buffer.from(picture.data, 'base64'))
      const webp = dryRun ? join(workspace, `${i + 1}.webp`) : join(out, session.dir, `${i + 1}.webp`)
      mkdirSync(dirname(webp), { recursive: true })
      execFileSync('cwebp', ['-quiet', '-q', '82', '-m', '6', '-resize', String(session.width), '0', png, '-o', webp])
      const [, w, h] = /(\d+) x (\d+)/.exec(execFileSync('webpinfo', [webp], { encoding: 'utf8' }).replace(/Width: (\d+)\s+Height: (\d+)/, '$1 x $2'))
      frames.push({ img: `${session.dir}/${i + 1}.webp`, w: Number(w), h: Number(h), say: group.say, steps: group.steps.map((s) => ({ c: s.command, a: brief(s.params) })) })
    }
    const check = await server.call(`${kit}_check`, { path, draft: true })
    await server.call(`${kit}_draft_ready`, { path })
    console.log(`${session.id}: ${frames.length} groups; check: ${check.content[0].text.split('\n')[0]}`)
    const { id, title, file, sample, commit, goal } = session
    return { id, kit, title, file, sample, commit, goal, commands: frames.reduce((n, f) => n + f.steps.length, 0), kits, frames }
  } finally {
    await server.close()
    rmSync(workspace, { recursive: true, force: true })
  }
}

const home = process.env.KITION_HOME ?? mkdtempSync(join(tmpdir(), 'kition-home-'))
try {
  // One server at a time installs a kit; the kits differ, so the sessions run together.
  const replays = await Promise.all(SESSIONS.map((session) => record(session, home)))
  if (!dryRun) writeFileSync(join(out, 'replays.json'), `${JSON.stringify(replays, null, 2)}\n`)
  console.log(`recorded with @kition/cli ${cli} and @kition/kits ${kits}${dryRun ? ' (nothing written)' : ''}`)
} finally {
  if (!process.env.KITION_HOME) rmSync(home, { recursive: true, force: true })
}
