// note: what the kit is, for the Info tab of its showcase page (/showcase/note/info). The
// shape and the rules are in index.mjs.

export default {
  id: 'note',
  verb: 'Write.',
  pitch:
    'The Note kit edits plain Markdown files, with the Obsidian syntax you already write: wikilinks, embeds, callouts, properties and block ids. Open a note and save it, and the file is byte for byte the same; an edit changes only the lines it touches. Your AI works on the same file and checks it for dead heading links, unclosed code blocks and uneven tables before you look.',
  forWho: 'People who keep notes, plans and docs as .md files and want an AI to help write and tidy them.',
  features: [
    {
      title: 'Writing and formatting',
      lead: 'A live preview that shows Markdown syntax only on the line you are editing.',
      items: [
        'Bold, italic, strikethrough, inline code, highlights and inline math from the menus, the right-click menu or the keyboard',
        'Six heading levels, plus promote and demote',
        'Bullet, numbered and task lists; indent, outdent and toggle checkboxes',
        'Type / for block commands such as headings, lists, tasks, quote, code, table, callout, math, divider, image, link, wikilink and date',
        'Type # to complete tags already used in the note',
        'HTML pasted from a web page goes in as Markdown',
      ],
    },
    {
      title: 'Wikilinks, callouts and properties',
      lead: 'The syntax of an Obsidian vault reads and draws the way you expect.',
      items: [
        'Wikilinks to notes, headings and blocks; Cmd+click (Ctrl+click on Windows and Linux) opens one, or offers to create a missing note',
        'Callouts (note, tip, warning, danger, example and more), nested callouts included',
        'Front-matter properties edited in place: add, rename, remove, and a date picker for date properties',
        'Mermaid diagrams drawn as diagrams; math drawn as formulas',
        'Footnotes, block ids, %%comments%% and highlights',
        'Code blocks colored by language',
      ],
    },
    {
      title: 'Tables',
      lead: 'Markdown tables you edit as a grid, while the file stays a plain pipe table.',
      items: [
        'Edit cells in place; Tab, Shift+Tab and Enter move between cells',
        'Add rows and columns with buttons at the table edge',
        'Drag a row or column by its grip to move it',
        'Align columns, delete rows and columns from the column menu',
        'Each change rewrites only the table lines it touches',
      ],
    },
    {
      title: 'Organize a note',
      lead: 'Find your way around a long note and reshape it.',
      items: [
        'Outline panel of the note\'s headings',
        'Fold a heading, fold all, fold more and fold less',
        'Find and replace, with regular expressions, and go to line',
        'Move lines up and down, delete a paragraph, sort lines, trim trailing spaces, select a section',
        'Comment threads on the text, with replies and resolve, kept beside the file and never written into the .md',
      ],
    },
    {
      title: 'Pictures and files',
      lead: 'Images, video and audio in your workspace show inside the note.',
      items: [
        'Images linked as ![](path) or ![[file.png]] are drawn from the workspace',
        'Paste or drop an image and Kition keeps it in the workspace; the note holds a link that only Kition draws',
        'Local video and audio play in the note; another Kition file embedded on its own line becomes a card that opens it',
        'If the file changes on disk while you have unsaved edits, Note offers to merge the two',
        'Keeps the file\'s line endings and byte order mark as they were; File > Line endings changes them on purpose',
      ],
    },
    {
      title: 'AI in the editor',
      lead: 'Ask for a rewrite of a selection, then accept or reject it.',
      items: [
        'Improve, shorten or expand the selected text',
        'Nothing changes until you accept; accepting is one undo step',
        'Ask the agent about the note from the AI menu',
        'An agent\'s edits can arrive as a draft you review before they reach the file',
      ],
    },
  ],
  formats: [
    { ext: 'md', open: true, save: true, note: 'Saved byte for byte as read; edits change only the lines they touch.' },
    { ext: 'markdown', open: true, save: true, note: 'Same as .md.' },
    {
      ext: 'html',
      open: false,
      save: true,
      note: 'Export only. One file with its stylesheet and no scripts; math and Mermaid stay as source, raw HTML is kept.',
    },
    {
      ext: 'pdf',
      open: false,
      save: true,
      note: 'Export only, Letter or A4. Draws Latin, Greek, Cyrillic, Chinese, Japanese, Korean and emoji; Arabic, Hebrew, Thai and Hindi show as boxes, and images as labels.',
    },
  ],
  prompts: [
    {
      ask: 'Add a "Risks" section under the launch plan with three risks from the notes above.',
      does: 'Reads the outline with `note_inspect`, then adds the section at the end of the launch plan with `section.insert`.',
    },
    {
      ask: 'Check off "Book the review meeting" and add a task to send the invite.',
      does: 'Finds the line with `text.find`, ticks it with `task.set`, and adds the new item on the next line with `text.replace`.',
    },
    {
      ask: 'In the schedule table, add week 3 as "General availability" and set status to review.',
      does: 'Reads the table with `table.read`, adds the row with `table.insertRow`, and sets the front-matter key with `property.set`.',
    },
    {
      ask: 'Rename "Q3" to "Q4" everywhere in this note.',
      does: 'Runs `text.findReplace` once, which changes every match in the text and leaves the properties at the top of the note alone.',
    },
    {
      ask: 'Fix whatever is wrong with this note.',
      does: 'Runs `note_check`, then repairs what it found, such as a table row with missing cells (`table.format`) or a skipped heading level (`heading.setLevel`).',
    },
  ],
  agentChecks: [
    '`note_check` finds links, embeds and pictures whose file is missing (not a bare [[name]], which may be a note in another folder), links to a missing heading or block, links with no target, unclosed code fences, front matter that is not valid YAML or repeats a key, duplicate block ids, tables with uneven rows, skipped heading levels, and more.',
    '`note_inspect` gives the outline, properties, tables, tasks, links, number of comment threads, word count and a preview image of the page.',
    'Drafts: edits made with draft on go to a copy that only you merge or discard.',
    'Edits can carry the text they expect to replace, so a stale position fails instead of changing the wrong words.',
  ],
  switchingFrom: [
    {
      from: 'Obsidian',
      line: 'Opens the .md files in your vault as they are, with wikilinks, embeds, callouts, properties and block ids. It does not read .obsidian settings, and has no backlinks or graph view yet.',
    },
  ],
  limits: [
    'Arabic, Hebrew, Thai and Hindi text shows as boxes in the editor and in a PDF. The file itself keeps the text.',
    'In a PDF, images become labels, and math and Mermaid show as source.',
    'No backlinks panel, graph view, or note-name autocomplete after [[ yet.',
    'No templates picker, daily notes, separate reading view or source mode; the editor is live preview only.',
  ],
  faq: [
    {
      q: 'Will the Note kit change my Markdown files?',
      a: 'Only where you edit. Opening and saving without an edit gives back the same bytes, including line endings and a byte order mark. An edit changes only the lines it is about.',
    },
    {
      q: 'Can I use it with my Obsidian vault?',
      a: 'Yes. It reads Obsidian\'s Markdown: wikilinks, embeds, callouts, properties, highlights, footnotes and block ids. The files stay plain .md, so Obsidian still opens them. Backlinks, the graph view and .obsidian settings are not supported yet.',
    },
    {
      q: 'Where are comments stored?',
      a: 'Beside the file, in the .kition folder of the workspace. They are never written into the .md, so the file stays clean, and a copy of the .md alone has no comments.',
    },
    {
      q: 'Can my AI edit a note without me checking?',
      a: 'It can, but it can also work in a draft. You then review the change and merge or discard it, as one undo step. Your own Undo leaves the agent\'s steps alone, and the agent\'s undo takes back only its own.',
    },
    {
      q: 'Can I export to PDF or HTML?',
      a: 'Yes, from the File menu. PDF comes in Letter or A4. Notes with images, or in Arabic, Hebrew, Thai or Hindi, export better as HTML.',
    },
    {
      q: 'Does it cost anything?',
      a: 'It is free in the Kition desktop app.',
    },
  ],
  sources: [
    'kition-note kit.json',
    'kition-note README.md',
    'kition-note features.yaml',
    'kition-note docs/gaps.md',
    'kition-note docs/parity/target-app-parity.md',
    'kition-note docs/architecture.md',
    'kition-note docs/format.md',
    'kition-note agent/guide.md',
    'kition-note agent/checks.json',
    'kition-note bindings/wasm/src/commands.rs',
    'kition-note crates/formats/export/src/pdf.rs',
    'kition-note crates/view/view/src/theme.rs (CALLOUT_TYPES)',
    'kition-note web/src/menus.ts',
    'kition-note web/src/SlashMenu.tsx',
    'kition-note web/src/TagMenu.tsx',
    'kition-note web/src/Diagrams.tsx',
    'kition-note web/src/pasteHtml.ts',
    'kition-note web/src/workspaceImages.ts',
    'kition-note web/src/useNote.ts (mergeFile)',
    'kition-note web/src/ai/assist.ts',
    'kition-note web/src/ExportPages.tsx',
    'kition-note web/src/CommentMarks.tsx',
    'kition-note web/src/HostComments.tsx',
    'kition-note web/src/engine.ts (the fonts the editor registers)',
    'kition-note web/src/App.tsx (links, export)',
    'kition-note web/src/fileCards.ts',
    'kition-note web/src/RecordingDialog.tsx',
    'kition-note CHANGELOG.md (table drag handles, properties block, coloured highlights)',
  ],
}
