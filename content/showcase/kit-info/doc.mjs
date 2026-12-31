// doc: what the kit is, for the Info tab of its showcase page (/showcase/doc/info). The
// shape and the rules are in index.mjs.

export default {
  id: 'doc',
  verb: 'Draft.',
  pitch:
    'Kition Doc is a word processor for Word documents. It opens .docx files, lays them out in pages, and saves them back as .docx. Your AI edits the same document you see, with the same commands as the ribbon, and can leave its changes as a draft for you to review.',
  forWho: 'People who write reports, letters, papers and contracts in Word files and want an AI to help draft, format and clean them up.',
  features: [
    {
      title: 'Text and formatting',
      lead: 'Format characters and paragraphs with the controls of a full word processor.',
      items: [
        'Font, size, colour, highlight, bold, italic, underline styles, strikethrough, sub- and superscript, small caps and character spacing',
        'Alignment, indents, line and paragraph spacing, tabs, borders and shading',
        'Bullets, numbering and multilevel lists, including Chinese counting and enclosed-circle numbering',
        'Right-to-left paragraphs and East Asian typography settings',
        'Find and replace with case, whole-word and regular-expression options',
        'Format painter, change case and clear formatting',
      ],
    },
    {
      title: 'Styles and themes',
      lead: 'Keep a document consistent by working with styles instead of one-off formatting.',
      items: [
        'Apply, create, modify, update and delete paragraph and character styles',
        'Ask your AI which formatting comes from the style and which is direct',
        'Document themes, theme colours and theme fonts',
        'Style sets and document-wide paragraph spacing presets',
        'Watermarks, page colour and page borders',
      ],
    },
    {
      title: 'Pages and layout',
      lead: 'Set up the page and see the document as it prints.',
      items: [
        'Paper size, orientation and margins per section',
        'Page, column and section breaks, and 1 to 12 text columns',
        'Headers and footers, with a different first page and odd and even pages',
        'Page numbers in several formats, and line numbers',
        'Print Layout, Web Layout and Read Mode views, and a Navigation Pane that lists the headings',
      ],
    },
    {
      title: 'Tables, pictures and drawings',
      lead: 'Build tables and place objects on the page.',
      items: [
        'Insert tables, add and delete rows and columns, merge and split cells, and turn text into a table or back',
        'Table styles, borders, shading, header rows that repeat on every page, sorting and =SUM(ABOVE)-style formulas',
        'Pictures with crop, size, brightness and contrast, recolour, styles and alt text',
        'Shapes, text boxes, WordArt and connectors, with text wrapping, alignment and grouping',
        'Charts, including those already in a Word file: change the type, data and titles',
        'Pen, pencil and highlighter ink on the page',
      ],
    },
    {
      title: 'References and long documents',
      lead: 'Handle the parts of a long document that take the most time by hand.',
      items: [
        'Tables of contents, tables of figures and indexes that rebuild from the document',
        'Citations and a bibliography in APA, MLA, Chicago or IEEE style',
        'Footnotes, endnotes, numbered captions, bookmarks and cross-references',
        'Equations typed in linear format or LaTeX',
        'Mail merge for letters, envelopes and labels from CSV recipients',
        'Form fields (Word content controls) that your AI can add, read and fill in',
      ],
    },
    {
      title: 'Review',
      lead: 'Work through edits and feedback before a document goes out.',
      items: [
        'Track changes, then accept or reject them one at a time or all at once',
        'Comments with replies and resolve, saved in the .docx file',
        'Compare two versions and see the differences as tracked changes',
        'English spell check with suggestions, plus simple grammar checks such as repeated words and "a" versus "an"',
        'Word count for the document or the selection',
      ],
    },
  ],
  formats: [
    { ext: 'kdoc', open: true, save: true, note: 'Kition Doc document' },
    ...['html', 'htm'].map((ext) => ({
      ext, open: true, save: false, note: 'Open for reading in Doc. Use the HTML kit to edit the source.',
    })),
    {
      ext: 'docx',
      open: true,
      save: true,
      note: 'Text, styles, lists, tables, sections, headers and footers, notes, comments, tracked changes, fields, content controls, charts and equations are read and written. SmartArt and embedded objects are shown and saved back as they were, but cannot be edited.',
    },
    ...['dotx', 'dotm'].map((ext) => ({
      ext, open: true, save: true, note: `Word template${ext === 'dotm' ? ' with macros, which are kept and never run' : ''}: edit the template itself, or start a new .docx from it`,
    })),
    { ext: 'pdf', open: false, save: true, note: 'Export only, from File › Export: the whole document, the current page or a page range as Kition Doc lays out its pages, written as a new file beside it.' },
    { ext: 'png', open: false, save: true, note: 'Export only, from File › Export: the current page as a picture, written as a new file beside the document.' },
  ],
  prompts: [
    {
      ask: 'Make every section title in this report a Heading 1 and add a table of contents at the top.',
      does: 'Reads the document, gives each title the Heading 1 style with `paragraph.set`, then adds a paragraph at the top with `paragraph.insert` and the contents with `toc.insert`.',
    },
    {
      ask: 'Add a two-column table after the second paragraph listing each region and its sales.',
      does: 'Adds a paragraph in the right place with `paragraph.insert`, then puts in the table, with the text of every cell, with `table.insert`.',
    },
    {
      ask: 'Replace "Acme Ltd" with "Acme Group" everywhere and turn on track changes first so I can review it.',
      does: 'Turns on `change.track`, then runs `edit.replace` with `all: true` and reports how many places changed.',
    },
    {
      ask: 'Switch the page to A4 landscape with 2 cm margins and add page numbers at the bottom centre.',
      does: 'Sets the paper size, orientation and margins with `page.pageSetup`, then adds the number with `pageNumber.insert`.',
    },
    {
      ask: 'As a draft, rewrite the conclusion to be shorter. Don’t touch the file until I approve.',
      does: 'Rewrites the conclusion in a draft with `text.insert`, then marks the draft ready for you to merge or discard. Your file stays as it was.',
    },
  ],
  agentChecks: [
    'A document check that reports broken links and cross-references, field errors, missing pictures and notes, empty headings, uneven table rows, text cut off by its text box or table row, objects off the page, missing alt text, substituted fonts and unresolved tracked changes. For some, such as a broken link or a field error, it names the command that fixes the problem.',
    'The page count and word count, and a picture of the pages when it asks for one.',
    'Drafts: the AI can work on a copy. You see the differences, and only you can merge or discard them.',
    'Undo is scoped: the AI undoes its own edits, not yours.',
  ],
  switchingFrom: [
    {
      from: 'Microsoft Word',
      line: 'Opens your .docx files and saves them as .docx, keeping styles, lists, tables, comments and tracked changes.',
    },
  ],
  limits: [
    'Convert older .doc, .rtf and .odt files to .docx before opening them in Doc.',
    'SmartArt and embedded objects from other files are shown and kept, but cannot be edited. Fine chart formatting, such as the look of one label or data point, is also kept but cannot be changed.',
    'Legacy form fields are kept in the file but cannot be filled in, and a content control around a whole table cell is not kept on save.',
    'Page layout is not an exact match for Word, and Doc does not hyphenate words, so long or complex files can break pages differently. PDF and PNG exports follow Doc’s own pages.',
    'Your AI cannot compare two files or load a mail merge list; you can do both in the editor. It changes a picture by putting a new one in its place.',
  ],
  faq: [
    {
      q: 'Can I open Word documents without Microsoft Word?',
      a: 'Yes. Kition Doc opens .docx files on its own and saves them back as .docx. It is free in Kition Desktop.',
    },
    {
      q: 'Will my tracked changes and comments survive?',
      a: 'Yes. Tracked insertions, deletions and formatting changes, and comments with their replies, are read and written back to the .docx. Moves are read as a deletion and an insertion.',
    },
    {
      q: 'Can I open .doc files from older versions of Word?',
      a: 'Not in the app today. Kition Doc opens .docx files. Save older .doc files as .docx first.',
    },
    {
      q: 'Can I export a PDF?',
      a: 'Yes. File › Export writes the document, or the pages you choose, as a PDF, or the current page as a PNG picture, as a new file next to the document. Your AI can export the same way.',
    },
    {
      q: 'Does it handle Chinese, Japanese and Korean text?',
      a: 'Yes. East Asian and Latin fonts are chosen separately, and East Asian line height, punctuation compression and Chinese list numbering follow Word’s settings. Lines can still break in different places than in Word.',
    },
    {
      q: 'What can the AI do in a document?',
      a: 'Most of what you can do in the editor: typing, formatting, styles, tables, charts, references, form fields, review and more. It can also check the document for problems and work on a draft for you to review.',
    },
  ],
  sources: [
    'kition-doc kit.json exports (pdf, png through file.export), agent.export; crates/engine/engine/src/cmd/file.rs (file.export: PDF of the document, PNG of one page, base64)',
    'kition-doc web/src/App.tsx (File › Export: document, current page or range; the Chart Design tab)',
    'kition-doc cases/regressions/issue-export-through-host, issue-export-bytes; bindings/headless/tests/export.rs',
    'kition-doc kit.json (formats, menus, agent drafts, headless features)',
    'kition-doc bindings/wasm/src/commands.json',
    'kition-doc web/src/doc.ts, web/src/ribbon/HomeTab.tsx, web/src/ribbon/ViewTab.tsx, web/src/ribbon/ReviewTab.tsx (what the ribbon offers)',
    'kition-doc bindings/wasm/src/files.rs (file commands kept from agents)',
    'kition-doc docs/parity/file-format-parity.md, docs/parity/layout-parity.md (DOCX read/write coverage, PDF export, layout)',
    'kition-doc docs/gaps.md, features.yaml (feature status: views, hyphenation, content controls, chart formatting)',
    'kition-doc agent/checks.json, agent/guide.md (check codes, workflow)',
    'kition-doc cases/doc.agent.draft/costs-paragraph/case.yaml (drafts)',
    'kition-doc crates/engine/proof/src/lib.rs (spelling and grammar)',
    'kition-sdk docs/platform/sets/agent.md (A12–A14 drafts, scoped undo)',
  ],
}
