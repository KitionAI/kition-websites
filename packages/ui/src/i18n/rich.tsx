// Copy with inline markup (docs/i18n.md): `<em>`, `<strong>`, `<b>`, `<i>`, `<code>` and `<br/>` as
// they are, and any other tag from `parts`: a function for a pair (`<a1>the showcase</a1>`, its
// children inside), a node for a self-closing tag (`<os/>`). A translation keeps the English tags.
// Safe in the browser.
import { Fragment, createElement, type ReactNode } from 'react'

export type RichParts = Record<string, ReactNode | ((children: ReactNode) => ReactNode)>

const PLAIN = new Set(['em', 'strong', 'b', 'i', 'code'])
const TOKEN = /<(\/?)([a-z][a-z0-9]*)\s*(\/?)>/g

interface Node { tag: string | null; children: (string | Node)[] }

function parse(text: string): Node {
  const root: Node = { tag: null, children: [] }
  const stack: Node[] = [root]
  let last = 0
  for (const m of text.matchAll(TOKEN)) {
    const top = stack[stack.length - 1]
    if (m.index! > last) top.children.push(text.slice(last, m.index))
    last = m.index! + m[0].length
    const [, closing, tag, selfClosing] = m
    if (selfClosing) top.children.push({ tag, children: [] })
    else if (closing) {
      if (top.tag !== tag) throw new Error(`</${tag}> closes <${top.tag ?? 'nothing'}> in "${text}"`)
      stack.pop()
    } else {
      const node: Node = { tag, children: [] }
      top.children.push(node)
      stack.push(node)
    }
  }
  if (stack.length > 1) throw new Error(`<${stack[stack.length - 1].tag}> is not closed in "${text}"`)
  if (last < text.length) root.children.push(text.slice(last))
  return root
}

function render(node: string | Node, parts: RichParts, key: number): ReactNode {
  if (typeof node === 'string') return node
  const children = node.children.map((c, i) => render(c, parts, i))
  const inner = children.length ? createElement(Fragment, null, ...children) : null
  const tag = node.tag!
  if (tag in parts) {
    const part = parts[tag]
    return createElement(Fragment, { key }, typeof part === 'function' ? part(inner) : part)
  }
  if (tag === 'br') return createElement('br', { key })
  if (PLAIN.has(tag)) return createElement(tag, { key }, ...children)
  throw new Error(`no part <${tag}> for the copy`)
}

/** `text` as React nodes, its inline tags rendered. */
export function rich(text: string, parts: RichParts = {}): ReactNode {
  const nodes = parse(text).children.map((c, i) => render(c, parts, i))
  return nodes.length === 1 ? nodes[0] : createElement(Fragment, null, ...nodes)
}

/** `text` without its tags (an attribute, a title). */
export const plain = (text: string): string => text.replace(TOKEN, '')
