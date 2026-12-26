// layout: what the kit is, for the Info tab of its showcase page (/showcase/layout/info). The
// shape and the rules are in index.mjs.

export default {
  id: 'layout',
  verb: 'Lay out.',
  pitch:
    'Kition layout lays out pages: frames on pages, stories that flow through threaded text frames, paragraph and character styles, tables and swatches. It opens IDML from InDesign and exports PDF, PNG, JPEG, HTML, EPUB and IDML. Your AI edits the same layout you see, then runs a preflight to find what would go wrong in print.',
  forWho: 'People who make flyers, posters, programmes, newsletters and social graphics, and anyone with IDML files from InDesign.',
  features: [
    {
      title: 'Pages and layout',
      lead: 'Set up the page once, then add, arrange and reuse pages.',
      items: [
        'Document Setup presets: Letter, A4, Poster (1080 × 1440 px), Square (1080 × 1080 px), Story (1080 × 1920 px) and Landscape (1920 × 1080 px), or a custom size',
        'Insert, delete, duplicate and move pages; parent pages, margins and columns, sections',
        'Ruler guides dragged from the rulers, and guide grids',
        'Page backgrounds from any colour or swatch, or none for transparent',
        'File › New from Starter Layout: Editorial, Event, Promotion or Quote',
        'Comments on objects, on exact words or on a point of a page',
      ],
    },
    {
      title: 'Text and threading',
      lead: 'Flow long text through as many frames and pages as it needs.',
      items: [
        'Thread frames by hand: click a frame’s out port, then click or drag the next frame',
        'Shift-click to autoflow: pages and frames are added until the story fits, in one undo step',
        'View › Show Text Threads draws the links between threaded frames',
        'Fit Text to Frame sets the largest type size that fits',
        'A paragraph composer (Knuth–Plass) for even spacing, with hyphenation in English and Spanish',
        'Type on a path, and vertical type for Japanese and Chinese',
      ],
    },
    {
      title: 'Styles and typography',
      lead: 'Format once with styles and keep every page consistent.',
      items: [
        'Paragraph and character styles with Based On and Next Style; numbered and bulleted lists',
        'Make a paragraph style from selected text, edit it, and every paragraph using it updates',
        'Object styles for fills, strokes and text frame options',
        'Drop caps, small caps, footnotes and endnotes',
        'Source Serif 4 is the default text face; Source Sans 3, Inter, Lora, JetBrains Mono, Bricolage Grotesque and fallback fonts for Chinese, Japanese and Korean come with the editor',
      ],
    },
    {
      title: 'Shapes, colour and effects',
      lead: 'Draw, colour and arrange everything on the page.',
      items: [
        'Pen, Pencil, frame, shape, Scissors, Rotate, Scale, Shear and Gradient tools',
        'CMYK and RGB swatches in the Swatches panel; fills, strokes and gradients',
        'Blend modes and effects: drop shadow, inner shadow, outer and inner glow, bevel and emboss, satin, basic, directional and gradient feather',
        'Layers, groups, stacking order, align and distribute, rounded corners and flips from the Properties panel',
        'Place pictures, video and sound into frames, and see each picture’s effective resolution in the Links panel',
      ],
    },
    {
      title: 'Tables',
      lead: 'Build tables inside text frames, set in the same paragraph styles as the rest of the text.',
      items: [
        'Insert a table with body, header and footer rows at the text cursor',
        'Type in cells, add and remove rows and columns, merge and split cells',
        'Turn text into a table and back, sort rows, and set cell insets and alignment',
      ],
    },
    {
      title: 'Sizes and export',
      lead: 'Make one design in every size you need and export them together.',
      items: [
        'The Sizes panel adds alternate layouts at new sizes; each size has its own page background',
        'Export every size as PNG or JPEG in one step',
        'PNG and JPEG at the scale you choose, with transparent PNG backgrounds and JPEG quality',
        'PDF with real, selectable text and embedded font subsets, a page range, bleed and crop marks, and PDF/X-4 or PDF/A-2b when you need them',
        'IDML for InDesign, with images embedded, EPUB and HTML, as new files beside the layout',
      ],
    },
  ],
  formats: [
    { ext: 'klayout', open: true, save: true, note: 'Kition layout’s own file, with its comments. Undo history is not in it, and Kition keeps pictures placed in the editor separately, so hand on a PDF or an IDML.' },
    {
      ext: 'idml',
      open: true,
      save: true,
      exports: true,
      note: 'Opens in the editor as an import (never written in place); File › Save as Kition Layout makes the .klayout to work in, and File › Export writes a new .idml with images embedded. Styles, swatches, layers, parent pages, threaded stories, tables, footnotes, cross-references and index entries go both ways. Notes and liquid layout do not, and an alternate layout arrives as ordinary pages.',
    },
    { ext: 'pdf', open: false, save: true, note: 'Export only: real text with embedded font subsets, page ranges, bleed and marks.' },
    { ext: 'png', open: false, save: true, note: 'Export only: pages or every size, at the scale you choose, optional transparent background.' },
    { ext: 'jpg', open: false, save: true, note: 'Export only: pages or every size, at the scale you choose, with a quality setting.' },
    { ext: 'html', open: false, save: true, note: 'Export only: one self-contained page.' },
    { ext: 'epub', open: false, save: true, note: 'Export only: a reflowable EPUB of the layout\'s text and images.' },
  ],
  prompts: [
    {
      ask: 'Make a 1080 × 1080 square version of this poster for Instagram.',
      does: 'Copies the page with `spread.duplicate`, sets the copy to 1080 × 1080 with `page.set`, moves its objects with `object.transform` and refits the title with `frame.fitText`. The original page stays as it is.',
    },
    {
      ask: 'The programme text doesn’t fit. Fix it without making the type tiny.',
      does: '`layout_check` reports the overset story; the agent enlarges the frame with `object.transform`, adds another with `frame.add` and threads them with `frame.thread`, then checks again.',
    },
    {
      ask: 'Add our brand purple and use it for every heading.',
      does: 'Creates a CMYK swatch with `swatch.add`, puts it in a heading style with `style.paragraph.add`, and applies the style with `style.paragraph.apply`.',
    },
    {
      ask: 'Add a three-column price table with a header row under the intro.',
      does: 'Inserts the table in the intro’s story with `table.insert` (`columns: 3`, `headerRows: 1`) and fills the cells with `table.setCell`.',
    },
    {
      ask: 'Get this flyer ready for the printer.',
      does: 'Runs the preflight with `layout_check`, swaps missing fonts with `font.replace`, changes RGB swatches to CMYK with `swatch.set`, reports images too small for print, and writes the PDF.',
    },
  ],
  agentChecks: [
    'A preflight for overset text, missing fonts, missing glyphs, missing linked graphics, unsupported typography, images under 150 ppi in print documents, empty text frames, and RGB colour in print documents.',
    'Overset text, missing fonts and empty frames come with the exact command that fixes them: `frame.fitText`, `font.replace` or `edit.delete`.',
    'The agent reads every page, frame and story (with an overset flag), and can ask for a picture of the spread to see the result.',
    'Edits can go to a draft, which only you merge or discard. The agent also reads your comments, answers them and resolves them.',
  ],
  switchingFrom: [
    {
      from: 'InDesign',
      line: 'Opens IDML exported from InDesign, with styles, threaded stories, tables and footnotes, and exports IDML to take a layout back. The tools and many shortcuts follow InDesign’s.',
    },
  ],
  limits: [
    'The editor has no books, libraries, tracked changes, conditional text, hyperlinks, buttons and forms, or XML tags. It does not anchor objects in text, and it does not package a layout with its fonts and links.',
    'InDesign .indd files do not open. Save an IDML from InDesign first.',
    'IDML does not carry everything. Linked images are not loaded (embedded ones are), notes and liquid layout are neither imported nor exported, and glow, bevel, satin and gradient feather effects are not written. Check an exported layout in InDesign.',
    'Line breaks can differ from InDesign’s, so imported text can break differently and change the page count. Hyphenation covers English and Spanish only.',
    'The AI works on .klayout files, not on an IDML. Alternate sizes, liquid layout, effects, gradients, contents pages and indexes are yours to make in the editor.',
  ],
  faq: [
    {
      q: 'Can Kition layout open InDesign files?',
      a: 'It opens IDML, the file InDesign saves with File › Save As › InDesign Markup. It does not open .indd files yet.',
    },
    {
      q: 'Can I send my layout back to InDesign?',
      a: 'Yes. File › Export › IDML writes a new .idml beside the layout, with styles, swatches, layers, parent pages, threaded stories, tables, footnotes and images. Notes, liquid layout and some effects are not written, and line breaks can differ once InDesign sets the text again, so check the result there.',
    },
    {
      q: 'What can I export?',
      a: 'PNG, JPEG, PDF with bleed, HTML, IDML for InDesign, and EPUB, from File › Export… or through your AI. Each export is a new file. With alternate sizes, you can export every size as PNG or JPEG at once.',
    },
    {
      q: 'Can I make the same design in several social sizes?',
      a: 'Yes. The Sizes panel adds alternate layouts from presets such as Square (1080 × 1080) and Story (1080 × 1920) or any custom size, each with its own background.',
    },
    {
      q: 'Which fonts can I use?',
      a: 'Source Serif 4 is the default, and Source Sans 3, Inter, Lora, JetBrains Mono and Bricolage Grotesque come with the editor; an AI that works outside the editor does not have Lora and Bricolage Grotesque. If a document asks for a font that is not available, the preflight reports it and the text is drawn with a substitute until you replace it.',
    },
    {
      q: 'Is it free?',
      a: 'Yes, free in the Kition desktop app.',
    },
  ],
  sources: [
    'kition-layout 6c72fcde kit.json (version 0.2.9; klayout edit, idml view; exports pdf, png, jpg, html, idml, epub); README.md; CHANGELOG.md; docs/format.md (no history, no placed file bytes in the .klayout); docs/gaps.md',
    'kition-layout web/src/menus/catalog.ts, web/src/menus/hidden.ts (what the menus show and leave out), web/src/layout.ts (HIDDEN_TOOLS), crates/engine/tools/src/catalog.rs',
    'kition-layout web/src/dialogs/DocumentSetup.tsx (presets), Starters.tsx, TextDialogs.tsx, Effects.tsx; web/src/panels/dock.tsx, Sizes.tsx, Styles.tsx, ObjectStyles.tsx, Swatches.tsx, Links.tsx, properties/Character.tsx, properties/Document.tsx, properties/Table.tsx',
    'kition-layout web/src/App.tsx, web/src/exporting.ts, crates/engine/engine/src/cmd/export_bytes.rs, export_image.rs (the export dialog and file.export)',
    'kition-layout agent/checks.json, agent/guide.md, crates/engine/engine/src/cmd/preflight.rs (checks, fixes, 150 ppi in print documents)',
    'kition-layout crates/engine/compose/src/lib.rs, hyphen/mod.rs, Cargo.toml (Knuth–Plass composer; hyphenation English and Spanish); crates/support/fonts/src/lib.rs, web/src/fonts.ts (fonts); crates/support/color/src/blend.rs',
    'kition-layout crates/formats/idml/src/lib.rs, import.rs, export.rs, tests.rs (what IDML carries); crates/formats/pdf/Cargo.toml',
    'kition-layout web/tests/flow.mjs, web/tests/comments.mjs, web/tests/drafts.mjs',
    'kition-websites content/generated/commands/layout.json (agent and editor-only commands); content/generated/viewer-formats/viewer-formats.json',
    'the published kit over kition mcp, 2026-12-22: every prompt on this page, exports to all six formats, comments in the .klayout, a draft; the published editor engine: IDML round trip with a table and an alternate layout',
  ],
}
