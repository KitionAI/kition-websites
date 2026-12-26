import { describe, expect, it } from 'vitest'
import { FILES, newPath, rewriteImports, scrubComments, stripEvidence, transformModule } from './import-portal.mjs'

const j = (...parts) => parts.join('')

describe('import-portal', () => {
  it('removes comments that name a private repository, a path, a date or a decision, and keeps the rest', () => {
    const source = [
      '/** Content for the pages. */',
      j('// see kition', '-one docs/features/ai.md'),
      'export const A = 1 // owner, 2026-11-19',
      '/**',
      j(' * Pages that moved (owner', ' decision Q3).'),
      ' */',
      "export const URL = 'https://example.com/a//b' // a URL: kept",
      "export const T = `// not a comment ${A}`",
      '',
    ].join('\n')
    expect(scrubComments(source)).toBe([
      '/** Content for the pages. */',
      'export const A = 1',
      "export const URL = 'https://example.com/a//b' // a URL: kept",
      "export const T = `// not a comment ${A}`",
      '',
    ].join('\n'))
  })

  it('rewrites the earlier project paths a comment names, and removes a comment naming one that has no place here', () => {
    const source = [
      '/** The kits (app/data/kits.ts), as scripts/site-public.mjs lists them. */',
      'export const A = 1',
      '// Written by scripts/sync-something.mjs.',
      '// Re-run it to update.',
      'export const B = 2',
      "export const URL = 'https://kition.ai/app/login' // the console's address: kept",
      "export const S = 'app/data/kits.ts' // a string is never rewritten",
      '',
    ].join('\n')
    expect(scrubComments(source)).toBe([
      '/** The kits (content/kits/kits.ts), as packages/seo/src/site-public.mjs lists them. */',
      'export const A = 1',
      'export const B = 2',
      "export const URL = 'https://kition.ai/app/login' // the console's address: kept",
      "export const S = 'app/data/kits.ts' // a string is never rewritten",
      '',
    ].join('\n'))
  })

  it('maps an earlier path to its place: a file, a file of a folder, a module of a folder, or nothing', () => {
    expect(newPath('app/data/claims.ts')).toBe('content/claims/claims.ts')
    expect(newPath('app/data/dev-commands')).toBe('content/generated/commands')
    expect(newPath('app/data/dev-commands/index.json')).toBe('content/generated/commands/index.json')
    expect(newPath('app/data/docs/pages-agent.ts')).toBe('content/docs/guides/pages-agent.ts')
    expect(newPath('scripts/site-public.mjs')).toBe('packages/seo/src/site-public.mjs')
    expect(newPath('scripts/sync-dev-commands.mjs')).toBeNull()
  })

  it('rewrites the imports of a module inside an imported folder of modules', () => {
    const entry = { from: 'app/data/docs/pages-scenarios.ts', to: 'content/docs/guides/pages-scenarios.ts', kind: 'ts' }
    const source = "import { SCENARIO_DOCS } from '../scenario-docs'\nimport type { DocPage } from './types'\n"
    expect(rewriteImports(source, entry)).toBe("import { SCENARIO_DOCS } from '../scenario-docs'\nimport type { DocPage } from './types'\n")
    const post = { from: 'app/data/blog/posts-getting-started.ts', to: 'content/docs/articles/posts-getting-started.ts', kind: 'ts' }
    expect(rewriteImports("import { AGENT_COMMANDS_ROUNDED } from '../claims'\n", post)).toBe("import { AGENT_COMMANDS_ROUNDED } from '../../claims/claims'\n")
  })

  it('tells a module from a folder of the same name', () => {
    const entry = { from: 'app/data/claims.ts', to: 'content/claims/claims.ts', kind: 'ts' }
    expect(rewriteImports("import { KIT_SKILL_COUNT } from './agent-skills'\n", entry)).toBe("import { KIT_SKILL_COUNT } from '../kits/agent-skills'\n")
  })

  it('rewrites imports to the new places, and image imports to ?url imports', () => {
    const entry = { from: 'app/data/one-shots.ts', to: 'content/pages/one/one-shots.ts', kind: 'ts' }
    const source = [
      "import type { Translation } from '@/i18n/en'",
      "import homeAvif from '@/assets/one-shots/home.light.960.avif'",
      "import { claim } from './claims'",
      "import { useState } from 'react'",
    ].join('\n')
    expect(rewriteImports(source, entry)).toBe([
      "import type { Translation } from '../../i18n/en'",
      "import homeAvif from './shots/home.light.960.avif?url'",
      "import { claim } from '../../claims/claims'",
      "import { useState } from 'react'",
    ].join('\n'))
  })

  it('fails on an import that has no place in this repository', () => {
    const entry = { from: 'app/data/kits.ts', to: 'content/kits/kits.ts', kind: 'ts' }
    expect(() => rewriteImports("import { x } from './unknown-module'", entry)).toThrow(/has no place in this repository/)
  })

  it('keeps id, text and status of every claim and drops the evidence', () => {
    const source = [
      'export interface Claim {',
      '  id: string',
      '  text: string',
      "  status: 'now' | 'later'",
      '  /** Where it is true (repo path) or what is missing. */',
      '  evidence: string',
      '}',
      'export const CLAIMS: Record<string, Claim> = Object.fromEntries(',
      '  (',
      '    [',
      j("      ['O1', 'Self-hosted.', 'now', 'kition", "-one 51055a1 docs/x.md'],"),
      '      [',
      "        'D52',",
      '        `About ${KB} KB.`,',
      "        'now',",
      "        'measured with npm pack',",
      '      ],',
      '    ] as const',
      '  ).map(([id, text, status, evidence]) => [id, { id, text, status, evidence }]),',
      ')',
    ].join('\n')
    const { source: out, claims } = stripEvidence(source)
    expect(claims).toBe(2)
    expect(out).not.toMatch(/evidence|51055a1|npm pack/)
    expect(out).toContain("['O1', 'Self-hosted.', 'now'],")
    expect(out).toContain("'now'\n      ],")
    expect(out).toContain('.map(([id, text, status]) => [id, { id, text, status }])')
  })

  it('fails when the register is built differently', () => {
    expect(() => stripEvidence("export const CLAIMS = [['O1', 'x', 'now', 'y']].map((c) => c)")).toThrow(/update stripEvidence/)
    expect(() => stripEvidence('export const CLAIMS = {}')).toThrow(/no \[id, text, status, evidence\]/)
  })

  it('maps every file to a place in this repository, once', () => {
    const targets = FILES.map((f) => f.to)
    expect(new Set(targets).size).toBe(targets.length)
    for (const f of FILES) expect(f.to).toMatch(/^(content|packages\/(ui|seo)|sites\/[a-z.]+)\//)
    expect(FILES.filter((f) => f.kind === 'claims').map((f) => f.to)).toEqual(['content/claims/claims.ts'])
  })

  it('transforms a module end to end', () => {
    const entry = { from: 'app/data/kits.ts', to: 'content/kits/kits.ts', kind: 'ts' }
    const out = transformModule(j("// kition", "-console internal/app/static.go\nimport { SITE_LINKS } from './site-links'\n"), entry)
    expect(out).toBe("import { SITE_LINKS } from '../site/site-links'\n")
  })
})
