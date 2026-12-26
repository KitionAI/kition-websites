Four steps put a real editor in your page: install the package, put the kit package on your CDN,
mount the editor on an element, and save through your own storage. Every kit works this way, and
all 16 are published; below it is Note (the other kits change only the kit and the file). It is
free and needs no key.

## 1. Install

```sh
npm i @kition/sdk
```

`@kition/sdk` is the Kition SDK's TypeScript libraries in one package, each a subpath; the
editor's is `@kition/sdk/embed`. It has no dependencies, and a single-user mount runs about 110 KB
of it ([distribution](/docs/distribution)).

## 2. Host the kit package on your CDN

An editor is static files: its pages, its WebAssembly engine, and the fonts it uses. Host them on
your CDN, object storage or any static host. When someone opens a file, the browser downloads the
editor, the `.wasm` and the fonts the document needs from that address, about 6 MB for Note the first time
and then from its cache. No Kition server is involved, and Kition does not host kit packages for your product.

One command gets Note from npm ([@kition/note](https://www.npmjs.com/package/@kition/note), and the
packages of its fonts) and writes two folders: `note-ui/`, the editor, and `resources/`, the fonts,
which every kit you host shares.

```sh
# 1. Write the Note editor and the fonts it uses into a new folder, kition/.
npx -y @kition/cli kit export note --out kition

# 2. Upload note-ui/ and resources/ from kition/ side by side to your CDN.
#    For example, https://cdn.example.com/kition/note-ui/ should serve the editor's index.html.

# 3. Check the engine on your host. For the example above its URL would be
#    https://cdn.example.com/kition/note-ui/engine/kition_note_kit_bg.wasm
printf 'Enter the URL of your hosted note-ui/ folder: '
IFS= read -r kit_url
curl -fsSI "${kit_url%/}/engine/kition_note_kit_bg.wasm" | grep -i '^content-type:'
# content-type: application/wasm
```

Use an origin that is not your page's: the editor runs in a sandboxed frame of that origin, so it
cannot reach your page's cookies, storage or session. On that origin:

- serve `.wasm` as `application/wasm`;
- send a content security policy whose `frame-ancestors` names your page, and no
  `X-Frame-Options: DENY` or `SAMEORIGIN`;
- CORS: the frame needs none; if your page reviews agent drafts, let it read `model/schema.json`;
- cache the hashed files under `assets/` and `resources/` for a year (`immutable`) and the rest for a
  short time, so a new version reaches people.

The full list, with the exact policy, is in the
[embed reference](https://github.com/KitionAI/kition-sdk/blob/main/docs/platform/reference/embed.md#3-hosting-kit-packages)
("Hosting kit packages"); [Embed](/embed#host-the-kit) has the same steps.

## 3. Mount

Replace the example `kit.url` with the URL of the `note-ui/` folder you uploaded; the editor looks for
`resources/` beside it.

```ts
import { KitionEmbed } from '@kition/sdk/embed'

const editor = await KitionEmbed.mount(element, {
  kit: {
    id: 'kit.note',
    // static files on your CDN: the editor and its WebAssembly engine
    url: 'https://cdn.example.com/kition/note-ui/',
  },
  file: { id: 'plan-2026', name: 'Plan.md' },
  storage,             // your StorageProvider: read, stamp, write (versioned), create, documentData
  identity,            // your IdentityProvider: user, users, permissions
})
await editor.ready()
```

The editor runs sandboxed in a frame from your CDN's origin. `identity` names the person and what
they may do with the file: `edit`, `comment` or `view`.

## 4. Save to your storage

The editor reads and writes only through your `StorageProvider`. A write carries the version it
read; refuse a stale one with `EmbedConflictError`, so an edit made elsewhere is never written over:

```ts
import { EmbedConflictError } from '@kition/sdk/embed'

const storage = {
  read: async (fileId) => {
    const file = files.get(fileId)
    return { bytes: file.bytes.slice(), version: `v${file.version}` }
  },
  stamp: async (fileId) => (files.has(fileId) ? `v${files.get(fileId).version}` : null),
  write: async (fileId, bytes, { expectedVersion }) => {
    const file = files.get(fileId)
    const current = `v${file.version}`
    if (expectedVersion !== null && expectedVersion !== current) throw new EmbedConflictError(fileId, current)
    files.set(fileId, { ...file, bytes: bytes.slice(), version: file.version + 1 })
    return { version: `v${file.version + 1}` }
  },
  create: async (name, bytes) => { /* an export or a copy: keep it, answer { fileId, name, version } */ },
}
```

Save on your own button, and follow the document:

```ts
saveButton.onclick = () => editor.save()
editor.on('changed', () => showUnsaved())
editor.on('saved', () => hideUnsaved())
editor.on('error', (error) => report(error))
```

A `.md` file has no place for comments. Add `storage.documentData` to keep the comments people write
in Note; without it they last until the editor closes. [Comments](/docs/comments#l0-embed-the-editor)
has the code. `.docx`, `.xlsx`, `.pptx` and `.pdf` files keep their comments in the file.

## Where to go from here

- [Embed](/docs/embed): checks, an agent's draft reviewed in the page, your agent in the open editor.
- [Comments](/docs/comments): name the people, let them mention each other, and hear every new comment.
- [Document data](/docs/document-data): what you keep beside the file, and why.
- [Kition Viewer](/viewer): open attachments read-only, with no toolbar, the kit picked by the file name.
- [Script](/docs/script): edit the open document from code with `@kition/sdk/script`.
- [Co-editing](/docs/collab): the SDK's editors are single-user; co-editing is part of Kition One.
- [URL embedding](/docs/url): no module in your page, a signed iframe URL from `@kition/sdk/embed/server`.
- Try the editors first in the [playground](/playground).
