// Node module hooks that let a tool import the content modules as the sites' build does: TypeScript
// (Node strips the types), imports without an extension, JSON imports without an import attribute,
// and `import.meta.env` (Vite's; here only DEV, false). Register with
// `register('./ts-hooks.mjs', import.meta.url)` before importing content (tools/i18n.mjs).
import { readFile } from 'node:fs/promises'

const MISSING = new Set(['ERR_MODULE_NOT_FOUND', 'ERR_UNSUPPORTED_DIR_IMPORT'])

export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context)
  } catch (err) {
    if (!MISSING.has(err.code)) throw err
    for (const ext of ['.ts', '.tsx', '.mjs', '.js', '/index.ts', '/index.mjs']) {
      try {
        return await next(specifier + ext, context)
      } catch {
        // try the next spelling
      }
    }
    throw err
  }
}

export async function load(url, context, next) {
  if (url.endsWith('.json')) return { format: 'module', source: `export default ${await readFile(new URL(url), 'utf8')}`, shortCircuit: true }
  const loaded = await next(url, context)
  if (url.endsWith('.ts') && loaded.source) return { ...loaded, source: `import.meta.env ??= { DEV: false };${String(loaded.source)}` }
  return loaded
}
