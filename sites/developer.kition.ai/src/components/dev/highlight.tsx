// Syntax highlighting of the docs' and the reference's code blocks at build time with shiki
// (synchronous core, JavaScript regex engine): the page gets coloured <span>s and no script. An
// unknown or missing language is left as plain text. The copy buttons copy the <pre>'s text, which
// the spans do not change.
import type { ReactNode } from 'react'
import { createHighlighterCoreSync, type HighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import typescript from 'shiki/langs/typescript.mjs'
import tsx from 'shiki/langs/tsx.mjs'
import javascript from 'shiki/langs/javascript.mjs'
import jsx from 'shiki/langs/jsx.mjs'
import json from 'shiki/langs/json.mjs'
import jsonc from 'shiki/langs/jsonc.mjs'
import shellscript from 'shiki/langs/shellscript.mjs'
import rust from 'shiki/langs/rust.mjs'
import toml from 'shiki/langs/toml.mjs'
import yaml from 'shiki/langs/yaml.mjs'
import html from 'shiki/langs/html.mjs'
import css from 'shiki/langs/css.mjs'
import http from 'shiki/langs/http.mjs'
import powershell from 'shiki/langs/powershell.mjs'
import python from 'shiki/langs/python.mjs'
import go from 'shiki/langs/go.mjs'
import theme from 'shiki/themes/github-dark-default.mjs'

/** The fence names the docs use, to the grammar that colours them. */
const ALIASES: Record<string, string> = {
  ts: 'typescript', typescript: 'typescript', tsx: 'tsx', js: 'javascript', javascript: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'jsx',
  json: 'json', jsonc: 'jsonc', jsonl: 'json', json5: 'jsonc',
  sh: 'shellscript', bash: 'shellscript', shell: 'shellscript', zsh: 'shellscript', console: 'shellscript', shellscript: 'shellscript',
  rust: 'rust', rs: 'rust', toml: 'toml', yaml: 'yaml', yml: 'yaml', html: 'html', css: 'css', http: 'http',
  powershell: 'powershell', ps1: 'powershell', python: 'python', py: 'python', go: 'go',
}

let highlighter: HighlighterCore | null = null
function get(): HighlighterCore {
  highlighter ??= createHighlighterCoreSync({
    themes: [theme],
    langs: [typescript, tsx, javascript, jsx, json, jsonc, shellscript, rust, toml, yaml, html, css, http, powershell, python, go],
    engine: createJavaScriptRegexEngine(),
  })
  return highlighter
}

/** The code as coloured spans, one line after another; the code itself when its language is unknown. */
export function highlight(code: string, lang: string | undefined): ReactNode {
  const grammar = lang ? ALIASES[lang.toLowerCase()] : undefined
  if (!grammar) return code
  let lines
  try {
    lines = get().codeToTokensBase(code, { lang: grammar, theme: theme.name! })
  } catch {
    return code
  }
  return lines.map((line, i) => (
    <span key={i}>
      {line.map((token, j) => (
        <span key={j} style={token.color ? { color: token.color } : undefined}>
          {token.content}
        </span>
      ))}
      {i < lines.length - 1 ? '\n' : null}
    </span>
  ))
}
