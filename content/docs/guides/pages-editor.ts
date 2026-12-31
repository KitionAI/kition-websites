import { guide } from './guide'

/** The Note kit build Kition Desktop ships (kits/kits.lock.json). */
const NOTE = 'kition-note@1386bb40'
const note = (label: string, path: string) => ({ label, path: `${NOTE}:${path}` })
/** The shared kit editor the Note kit is built with (its File menu, export and print). */
const SDK = 'kition-base@9bf253dc'
const sdk = (label: string, path: string) => ({ label, path: `${SDK}:${path}` })

export const DOCS_EDITOR = [
  guide({
    path: 'editor/markdown-basics',
    group: 'note',
    title: 'Write notes in Markdown',
    summary: 'Create a `.md` note, write in live preview, and find each Markdown command in the Note kit’s menus, slash menu, right-click menu and shortcuts.',
    body: [
      {
        heading: 'A note is its Markdown file',
        paragraphs: [
          'Kition Desktop opens `.md` and `.markdown` files in the **Note** kit. A note is the text of its file, byte for byte: opening and saving a note gives back the same bytes, line endings and spacing included, and an edit changes only the characters it is about. Reformatting a whole table or list is always a separate command. Any other Markdown tool can read the file; only pictures you paste or drop in are linked as `kition-asset:` ids that other tools do not know (see below).',
          'The editor is a live preview. Away from the caret you read the note as it looks: headings, links, task boxes, tables, callouts, math and Mermaid diagrams are drawn. On the lines that hold the caret, the Markdown source is shown so you can edit it. There is no separate source mode.',
          'Notes save themselves about a second after your last change. If the file changes on disk while you have it open, the note offers **Merge its changes** and **Keep mine**.',
        ],
      },
      {
        heading: 'Create and write a note',
        steps: [
          'In the sidebar, choose **New page** (+), then **Note** in the **Office** group. Kition creates `Untitled note.md` at the top of the workspace and opens it. To make the note in a folder, use the **+** beside that folder. To start from a template, see [Start a note from a template](/docs/editor/doc-templates).',
          'Type. Start a line with `#` for a heading, `- ` for a list, or `- [ ] ` for a task.',
          'Type `/` at the start of a line or after a space to open the **Blocks** menu, and choose a block such as **Table**, **Callout** or **Math block**.',
          'Select text and use the **Format** menu, the right-click menu, or a shortcut to format it.',
          'Rename the file in the sidebar tree if you want a better name than `Untitled note`.',
        ],
      },
      {
        heading: 'The syntax the Note kit draws',
        paragraphs: [
          'Notes use Obsidian-flavoured Markdown: properties, wikilinks, callouts, tasks, tables, footnotes, math and Mermaid, plus tags and block ids.',
        ],
        table: {
          caption: 'Markdown in a note',
          headers: ['Write', 'You get'],
          rows: [
            ['`#` to `######`', 'Headings, levels 1 to 6'],
            ['`- item`, `1. item`', 'Bulleted and numbered lists'],
            ['`- [ ] task`, `- [x] done`', 'Tasks; click the box to tick it'],
            ['`**bold**`, `*italic*`, `~~strike~~`, `==highlight==`, `` `code` ``', 'Inline formatting'],
            ['`[label](https://…)`, `[[Note name]]`', 'Web links and wikilinks'],
            ['`![alt](picture.png)`, `![[picture.png]]`', 'A picture from the workspace, drawn when it is alone on its line'],
            ['`> quote`, `> [!note]`', 'Quotes and callouts'],
            ['Pipe rows `| a | b |`', 'A table, edited as a grid'],
            ['Front matter between `---` lines', 'Properties, shown as an editable block'],
            ['`%%hidden%%`, `[^1]`, `#tag`, `^block-id`', 'Comments hidden when read, footnotes, tags, block ids'],
          ],
        },
      },
      {
        heading: 'Menus and shortcuts',
        paragraphs: [
          'A note opens in Menus mode, with the menus **File**, **Edit**, **Format**, **Insert**, **View** and **AI**. The **File** menu first says whether the note is saved, then has, in groups: **New**; **Export** (**HTML…**, **PDF…** and **More Export Options…**) and **Print…**; **Send a Copy…**, **Rename…**, **Move to…**, **Show in Finder** (**Show in File Explorer** on Windows and Linux), **Version History** and **Delete**; **Line endings…**; and **Properties…**. In Classic mode (in the note’s top bar, **More** › **Display mode** › **Classic**) they are ribbon tabs, and the **Format** tab is a Markdown toolbar. Right-click the text for **Cut**, **Copy** and **Paste**, then **Add link**, **Add external link**, the **Format**, **Paragraph** and **Insert** submenus, **New Comment**, **Paste as plain text** and **Select all**. After a space, type `#` to pick a tag already used in the note.',
          'Shortcuts use Cmd on macOS and Ctrl on Windows and Linux: **B** bold, **I** italic, **E** inline code, **Shift+K** strikethrough, **Shift+H** highlight, **K** link, **1**–**6** heading level, **Shift+[** and **Shift+]** promote or demote a heading, **Shift+7**, **Shift+8**, **Shift+9** numbered, bulleted or task list, **L** toggle the task box, **]** and **[** indent and outdent, **Shift+.** quote, **Shift+C** code block, **/** hide the selection in a `%%comment%%`, **D** delete the paragraph, **;** add a property, **F** find, **Alt+F** find and replace, **Alt+L** go to a line, **Alt+[** fold the heading, **0** body text (removes the heading).',
        ],
      },
      {
        heading: 'Pictures, comments and the outline',
        bullets: [
          'Paste or drop an image and Kition keeps it in the workspace’s hidden `.kition/objects` folder; the note links it as `![name](kition-asset:…)`. A picture pasted from a web page by its address is downloaded and kept the same way. Other Markdown tools cannot show these pictures: to give the note to someone, use **File › Send a Copy…**, which saves a `.zip` with the note, its pictures as ordinary files, and its comments.',
          'A picture linked by a path, such as `![alt](picture.png)` written by another tool, stays a file beside the note and is read from there.',
          'Right-click a picture for a menu of its own: **Copy**, **Delete**, **Change picture…**, **Save picture as…** and **Copy link**, and **Open picture** when it is linked by a path in the workspace. **Delete** takes the picture out of the note and leaves its file. A note you may only read has no **Delete** and no **Change picture…**.',
          'Select text and press Cmd/Ctrl+Alt+M to start a comment thread. Threads are kept beside the note, never inside the `.md` file (see [Comments](/docs/kits/comments)).',
          '**View › Outline** lists the headings so you can jump between them; **View** also folds and unfolds headings. **View › Full width** lets the text use the whole width of the editor, and **View › Document theme** shows notes light or dark whatever theme Kition has; neither is written into the note.',
        ],
      },
      {
        heading: 'AI in a note',
        paragraphs: [
          'Select text and choose **AI › Improve selection**, **Shorten selection** or **Expand selection**. The model you set up in Kition Desktop writes a suggestion, and the note changes only when you choose **Accept**; **Reject** leaves the text as it was. **AI › Ask the agent…** opens AI Chat with the selection.',
          'The agent in AI Chat edits notes with the Note kit’s own commands. By default it changes the open note directly, and **Undo this turn** on the change card in the chat takes its edits back (Cmd/Ctrl+Z takes back only your own); with **Draft first**, it works on a draft that you review and merge or discard (see [Edit directly or draft first](/docs/agent/plan-mode)).',
        ],
      },
    ],
    related: ['editor/wikilinks-basics', 'editor/callouts-syntax', 'editor/doc-templates', 'agent/plan-mode'],
    sources: [
      note('Note README', 'README.md'),
      note('Note menus', 'web/src/menus.ts'),
      { label: 'How the agent writes', path: 'src/i18n/locales/en-US/agent.json' },
      note('File menu wiring', 'web/src/App.tsx'),
      sdk('File menu rows', 'packages/kit-editor/src/frame/FileMenu.tsx'),
      sdk('File menu groups', 'packages/kit-editor/src/fileMenu.ts'),
      { label: 'The workspace’s File menu commands', path: 'src/features/kits/kition/kitFileServices.ts' },
      note('Engine commands and shortcuts', 'bindings/wasm/src/commands.rs'),
      note('Right-click menu', 'web/src/EditorMenu.tsx'),
      note('Slash menu and strings', 'web/src/strings.ts'),
      note('Autosave', 'web/src/autosave.tsx'),
      note('Pasted images', 'web/src/workspaceImages.ts'),
      { label: 'Where pasted pictures are kept', path: 'src-tauri/src/workspace/assets.rs' },
      { label: 'Send a Copy of a note', path: 'src-tauri/src/workspace/package.rs' },
      note('AI suggestions', 'web/src/ai/assist.ts'),
      { label: 'Create menu layout', path: 'kits/menu.json' },
    ],
  }, 1),
  guide({
    path: 'editor/wikilinks-basics',
    group: 'note',
    title: 'Link notes with wikilinks',
    summary: 'Write `[[target]]` links to notes, headings and blocks, open them from a note, create a missing note from a link, and keep links working after a rename.',
    body: [
      {
        heading: 'Wikilink syntax',
        code: {
          lang: 'markdown',
          body: '[[Project brief]]\n[[Project brief|launch brief]]\n[[Project brief#Risks]]\n[[Project brief#^decision-1]]\n[[#Risks]]\n[[Tables/Projects.ktable]]',
        },
        table: {
          caption: 'Wikilink forms',
          headers: ['Form', 'What it does'],
          rows: [
            ['`[[target]]`', 'Links a workspace file by name or by path'],
            ['`[[target|label]]`', 'Shows a different label; the target stays the same'],
            ['`[[target#Heading]]`', 'Opens the target at that heading'],
            ['`[[target#^block-id]]`', 'Opens the target at the block marked `^block-id`'],
            ['`[[#Heading]]`, `[[#^block-id]]`', 'Jumps to a place in the same note'],
          ],
        },
      },
      {
        heading: 'How Kition finds the target',
        paragraphs: [
          'A target that contains a folder or a file extension is a path. Kition looks for it beside the note first and then from the workspace root; start it with `/` to count only from the workspace root. When the last part has no extension, `.md` is added (`[[plans/Roadmap]]` opens `plans/Roadmap.md`). A target can be any workspace file: `[[Tables/Projects.ktable]]` opens a table in the Table kit.',
          'A bare name such as `[[Project brief]]` matches any workspace file with that name, case ignored. If several files match, Kition takes one in the note’s own folder first, then the one with the shortest path; add the folder or the extension to choose another. Files inside hidden folders are never link targets.',
        ],
      },
      {
        heading: 'Insert and follow a link',
        steps: [
          'Choose **Insert › Wikilink**, or type `/` and choose **Wikilink**, or type `[[` yourself, then type the target’s name between the brackets. Note names are not suggested as you type.',
          'Move the caret off the line. The link is drawn with its label.',
          'Click the link to open the target in a tab. On the line you are editing, where the source is shown, Cmd-click (Ctrl-click on Windows and Linux) instead, or put the caret in the link and press Alt+Enter.',
          'If the target does not exist, the note shows **Note not found** and offers **Create note**. The new note is created beside the current note.',
        ],
      },
      {
        heading: 'Limits to know',
        bullets: [
          'There is no backlinks panel, unlinked-mentions list or graph view.',
          'Renaming or moving a file in Kition Desktop does not rewrite the links to it in other notes. After a rename, update the links by hand, or ask the agent to find and fix them.',
          'The agent’s check of a note reports links and embeds to a file, heading or block that does not exist. A bare name such as `[[Plan]]` that is neither beside the note nor at the top of the workspace is not reported, because the note may be in another folder: click the link to be sure.',
          'Web links (`https://…`) ask **Open this web address?** before they open in your browser.',
        ],
      },
    ],
    related: ['editor/markdown-basics', 'editor/embed-table-in-doc', 'wikilink-broken'],
    sources: [
      note('Link opening', 'web/src/links.ts'),
      note('Link clicks', 'bindings/wasm/src/editor.rs'),
      note('Missing-note dialog strings', 'web/src/strings.ts'),
      note('Link and check conformance file', 'conformance/check-broken-link.md'),
      { label: 'How Kition resolves a kit’s links', path: 'src/features/workspace/components/kits/kitLinks.ts' },
    ],
  }, 2),
  guide({
    path: 'editor/callouts-syntax',
    group: 'note',
    title: 'Callouts',
    summary: 'Turn a blockquote into a colored callout with `[!type]`, fold it to its title, nest one callout in another, and choose from the callout types and their aliases.',
    body: [
      {
        heading: 'Write a callout',
        code: {
          lang: 'markdown',
          body: '> [!warning] Check before launch\n> The pricing page still shows last year’s plans.\n> Every body line starts with `>`.',
        },
        paragraphs: [
          'A callout is a Markdown blockquote whose first line holds `[!type]`. The text after the brackets is its title. Away from the caret, the note draws the callout as a tinted box with its type’s color and icon. A callout without a title shows the name of its type. The type is not case-sensitive, so `[!NOTE]` and `[!note]` are the same.',
          'Because a callout is an ordinary blockquote, the file stays readable in any Markdown tool; how another tool draws it depends on that tool.',
        ],
      },
      {
        heading: 'Insert a callout',
        steps: [
          'Put the caret where the callout should go, or select the lines that should go inside it.',
          'Choose **Insert › Callout** and a kind, such as **Tip** or **Warning**. Or type `/` and choose **Callout**, or right-click and choose **Insert › Callout**: both make a `[!NOTE]` callout.',
          'The note starts a callout of that kind, such as `> [!TIP]`, or puts the selected lines in one.',
          'To change the type later, write another one between the brackets. Type a title after them if you want one.',
        ],
      },
      {
        heading: 'Types and aliases',
        table: {
          caption: 'Callout types',
          headers: ['Type', 'Also written as'],
          rows: [
            ['`note`', '—'],
            ['`abstract`', '`summary`, `tldr`'],
            ['`info`', '—'],
            ['`todo`', '—'],
            ['`tip`', '`hint`, `important`'],
            ['`success`', '`check`, `done`'],
            ['`question`', '`help`, `faq`'],
            ['`warning`', '`caution`, `attention`'],
            ['`failure`', '`fail`, `missing`'],
            ['`danger`', '`error`'],
            ['`bug`', '—'],
            ['`example`', '—'],
            ['`quote`', '`cite`'],
          ],
        },
        paragraphs: ['A type that is not in this list is drawn as a `note` callout.'],
      },
      {
        heading: 'Folded and nested callouts',
        paragraphs: [
          'Write `-` right after the type, as in `> [!tip]- Shortcuts`, and the callout shows only its title until you move the caret into it. The text stays in the file; folding only changes what the note draws, so a folded callout exports and reads like any other.',
          'Start a line inside a callout with `> >` and `[!type]` to put a callout inside another. The inner box is tinted over the outer one, so both stay visible in the light and the dark theme. Each type keeps its own color in the dark theme too.',
        ],
      },
    ],
    related: ['editor/markdown-basics', 'editor/math-and-diagrams'],
    sources: [
      note('Callout types, colors and icons', 'crates/view/view/src/theme.rs'),
      note('Folded callouts', 'crates/view/view/src/lib.rs'),
      note('Callout insert command', 'bindings/wasm/src/commands.rs'),
      note('Insert menu', 'web/src/menus.ts'),
      note('Callout round-trip sample', 'tools/xtask/round-trip/04-callouts.md'),
    ],
  }, 3),
  guide({
    path: 'editor/doc-templates',
    group: 'note',
    title: 'Start a note from a template',
    summary: 'Use the Template Center to start a note from a built-in template, or from your own Markdown files in the `Templates/` folder.',
    body: [
      {
        heading: 'Where note templates live',
        paragraphs: [
          'Note templates belong to Kition Desktop, not to the Note kit. When no tab is open, the home screen (“What will you make?”) has **Note from a template** under **Create a file**. It opens the **Template Center**.',
          'The Template Center lists **Blank document**, the built-in templates in the **Work**, **Planning** and **Personal** categories, and your own templates under **Workspace**. You can search by name. The sidebar’s **New page** (+) › **Note** makes an empty note directly, without the Template Center.',
        ],
        table: {
          caption: 'Built-in note templates',
          headers: ['Category', 'Templates'],
          rows: [
            ['Work', 'Project brief, Meeting notes, Client brief, Team daily report, Brainstorming session, Quarterly business review, Meeting action tracker, Product requirements, Organization chart, System architecture'],
            ['Planning', 'Task tracker, Weekly plan, Product launch plan, OKR plan, Flowchart, Project timeline, Product development swimlane'],
            ['Personal', 'Research notes, Weekly review, Personal daily report'],
          ],
        },
      },
      {
        heading: 'Create a note from a template',
        steps: [
          'Close all tabs (right-click a tab and choose **Close all tabs**), so the home screen shows.',
          'Choose **Note from a template**. The Template Center opens.',
          'Pick a category or search, then choose a template (or **Blank document**).',
          'Kition creates the note at the workspace root, named after the template, fills in its placeholders, and opens it in the Note kit.',
        ],
      },
      {
        heading: 'Add your own templates',
        bullets: [
          'Create a folder named `Templates` at the workspace root. The name and place are fixed; there is no setting for another folder.',
          'Put `.md` files in it, in subfolders if you like. Each file is one template, listed under **Workspace** with its file name.',
          'A new note made from your template takes the template’s file name as its title.',
          'Close and open the Template Center to see templates you just added.',
        ],
      },
      {
        heading: 'Placeholders',
        code: { lang: 'markdown', body: '# {{title}}\n\nCreated {{date}} at {{time}}' },
        paragraphs: [
          '`{{title}}` becomes the new note’s title, `{{date}}` today’s date as `YYYY-MM-DD`, and `{{time}}` the local time as `HH:mm`. `{{cursor}}` is removed; it does not place the caret. Any other `{{…}}` text stays as written.',
          'There is no command to insert a template into a note that is already open. Copy the text from the template file, or ask the agent to add it.',
        ],
      },
    ],
    related: ['editor/markdown-basics', 'tables/create-a-table'],
    sources: [
      { label: 'Template Center dialog', path: 'src/features/workspace/templates/DocumentTemplateLibraryDialog.tsx' },
      { label: 'Built-in templates and placeholders', path: 'src/features/workspace/templates/documentTemplates.ts' },
      { label: 'More built-in templates', path: 'src/features/workspace/templates/extendedDocumentTemplates.ts' },
      { label: 'Workspace templates', path: 'src/features/workspace/templates/workspaceTemplates.ts' },
      { label: 'Where a new note is made', path: 'src/features/workspace/templates/documentCreation.ts' },
      { label: 'Template Center strings', path: 'src/i18n/locales/en-US/workspace.json' },
    ],
  }, 4),
  guide({
    path: 'editor/embed-table-in-doc',
    group: 'note',
    title: 'Embeds and tables in notes',
    summary: 'Edit pipe tables as a grid inside a note, embed workspace pictures, video and sound with `![[…]]`, and link to a `.ktable` table, which a note cannot show inline.',
    body: [
      {
        heading: 'Markdown tables, edited as a grid',
        code: { lang: 'markdown', body: '| Task | Owner | Status |\n| --- | --- | --- |\n| Brief | Ana | Done |' },
        paragraphs: [
          'A pipe table in a note is drawn as a grid. You type in a cell and move between cells with Tab and Shift+Tab. You insert, move, align and delete rows and columns from the table itself. The file stays a plain Markdown table, and each action changes only the lines it is about: edit one cell and only that row changes in the file.',
        ],
        steps: [
          'Choose **Insert › Table**, or type `/` and choose **Table**.',
          'Type in the first cell and press Tab to move to the next one.',
          'Use the add buttons on the table’s bottom and right edges to add rows and columns.',
          'Drag a row or column by its grip to move it.',
          'Open a column’s menu to insert, move, align or delete the column.',
        ],
      },
      {
        heading: 'What `![[…]]` embeds show',
        code: { lang: 'markdown', body: '![[diagram.png]]\n![[Project brief]]\n![[Project brief#Risks]]' },
        table: {
          caption: 'Embeds in a note',
          headers: ['Embed of', 'What you see'],
          rows: [
            ['A PNG, JPEG, GIF, WebP or BMP file in the workspace, alone on its line', 'The picture'],
            ['A video or audio file in the workspace, such as `.mp4`, `.mov`, `.webm`, `.mp3`, `.wav` or `.m4a`, alone on its line', 'A player'],
            ['A note, a heading or a block', 'A link: click it to open the target'],
            ['Another document in the workspace, such as a `.ktable`, `.kmotion` or `.pdf` file', 'Alone on its line, a card that opens the document in its kit; among other text, a link'],
            ['A picture on the web (`https://…`)', 'Not drawn; paste the picture instead, so Kition keeps a copy in the workspace'],
          ],
        },
      },
      {
        heading: 'Tables from the Table kit',
        paragraphs: [
          'A note cannot show a `.ktable` table, a view, a filtered set of records or a single record inline, and it has no embed syntax with view names, filters or record ids. Edit structured data in the Table kit.',
          'Link to the table instead, with a wikilink that includes the extension, such as `[[Tables/Projects.ktable]]`, or put `![[Tables/Projects.ktable]]` alone on a line for a card. Clicking it opens the table file. To bring a table’s records into a note as text, export the table as Markdown and paste the result, or ask the agent to write a summary of the records into the note.',
        ],
      },
    ],
    related: ['editor/wikilinks-basics', 'tables/link-doc-and-table', 'tables/csv-export'],
    sources: [
      note('Note README (tables)', 'README.md'),
      note('Table controls', 'web/src/TableControls.tsx'),
      note('Pictures the note draws', 'crates/view/view/src/lib.rs'),
      note('Pictures, video and audio from the workspace', 'web/src/workspaceImages.ts'),
      note('File cards', 'web/src/fileCards.ts'),
      note('Feature catalogue', 'features.yaml'),
      note('Embed round-trip sample', 'tools/xtask/round-trip/06-embeds.md'),
    ],
  }, 5),
  guide({
    path: 'editor/math-and-diagrams',
    group: 'note',
    title: 'Math and Mermaid diagrams',
    summary: 'Write `$…$` and `$$…$$` math and `` ```mermaid `` code blocks that a note typesets and draws away from the caret, and know how they look in HTML and PDF exports.',
    body: [
      {
        heading: 'Inline and display math',
        code: { lang: 'markdown', body: 'Inline: $E = mc^2$\n\nDisplay:\n$$\n\\int_0^1 x^2 \\, dx = \\frac{1}{3}\n$$' },
        paragraphs: [
          'Inline math sits between single `$` signs. Display math sits between `$$` lines and can span several lines. Both are written in TeX. Away from the caret, the note typesets the formula; move the caret into it to see and edit the source.',
        ],
      },
      {
        heading: 'Mermaid diagrams',
        code: { lang: 'markdown', body: '```mermaid\nflowchart LR\n  Draft --> Review --> Publish\n```' },
        paragraphs: [
          'A fenced code block whose language is `mermaid` is drawn as its diagram when the caret is outside it. The Note kit bundles Mermaid, so drawing needs no network. A diagram that Mermaid cannot read shows Mermaid’s error in its place. Clicking a diagram leaves the caret where it was; its edit button puts the caret at the start of its source.',
          'An HTML block in a note is drawn as HTML in the same way, cleaned of scripts and of anything it would load from the network.',
        ],
      },
      {
        heading: 'Add math or a diagram',
        steps: [
          'For display math, choose **Insert › Math block**, or type `/` and choose **Math block**, and write TeX between the `$$` lines.',
          'For inline math, select the text, right-click, and choose **Format › Maths**.',
          'For a diagram, choose **Insert › Code block**, set the language after the opening fence to `mermaid`, and write the diagram.',
          'Move the caret away and check the result. If a diagram shows an error, simplify it until Mermaid accepts it; quote labels that hold punctuation.',
        ],
      },
      {
        heading: 'In exports',
        table: {
          caption: 'Math and diagrams outside the editor',
          headers: ['Where', 'Math', 'Mermaid'],
          rows: [
            ['The note in Kition', 'Typeset', 'Drawn'],
            ['HTML export', 'TeX source, styled as code', 'Diagram source, as code'],
            ['PDF export and Print', 'TeX source', 'Diagram source'],
            ['Another Markdown tool', 'Depends on the tool', 'Depends on the tool'],
          ],
        },
        paragraphs: [
          'Before a PDF is written, the export dialog counts the formulas and Mermaid diagrams that will show as their source. The TeX and Mermaid text in the `.md` file is the real content; keep it, not a screenshot.',
        ],
      },
    ],
    related: ['editor/export-document', 'editor/markdown-basics'],
    sources: [
      note('Math layout', 'crates/view/view/src/math.rs'),
      note('Mermaid and HTML blocks', 'web/src/Diagrams.tsx'),
      note('Right-click Format menu', 'web/src/EditorMenu.tsx'),
      note('HTML export', 'crates/formats/export/src/html.rs'),
      note('Export dialog strings', 'web/src/strings.ts'),
      note('Note README', 'README.md'),
    ],
  }, 6),
  guide({
    path: 'editor/export-document',
    group: 'note',
    title: 'Export or print a note',
    summary: 'Write a note out as a standalone HTML page or a Letter or A4 PDF, or print it, from the Note kit’s File menu, and check what the PDF cannot draw.',
    body: [
      {
        heading: 'Export a note',
        steps: [
          'Open the note.',
          'Choose **File › Export › HTML…** or **File › Export › PDF…**. The **Export** dialog opens on that format (**File › Export › More Export Options…** opens it too).',
          'For PDF, choose the **Page size**, **Letter** or **A4**. The dialog shows the page count and lists what the pages cannot draw.',
          'Check **Save to** (the document’s folder unless you **Choose…** another) and **File name**.',
          'Choose **Export**. The note confirms with “Exported {name}”.',
          'Open the new file and check it.',
        ],
        paragraphs: [
          'By default the exported file is a new file beside the note, with the note’s name and the new extension; if that name is taken, Kition adds a number. With **Choose…** you can pick an existing file instead, and confirm that it is replaced. There is no Markdown export: the note already is a `.md` file. To save the note itself under another name on macOS, use **Save As…** (Cmd+Shift+S) in Kition’s **File** menu. Windows and Linux have no Save As for a note: right-click the note in the sidebar, choose **Duplicate** and rename the copy.',
          'To print, choose **File › Print…**. The note first asks for the page size (letter or a4; Letter when you leave it empty), then **Print** hands the pages to your system’s print dialog, where you choose the printer.',
        ],
      },
      {
        heading: 'What each format keeps',
        table: {
          caption: 'Note exports',
          headers: ['', 'HTML', 'PDF and Print'],
          rows: [
            ['File', 'One standalone page, styles included, no scripts', 'Letter or A4 pages, made by the Note kit itself'],
            ['Wikilinks, callouts, highlights, tags, footnotes', 'Drawn', 'Drawn'],
            ['Properties and comments', 'Left out', 'Left out'],
            ['Pictures', 'Pasted pictures are written into the page; pictures linked by a path are image tags that point at the files, so keep those files next to the page', 'Shown as labels'],
            ['Embedded notes', 'Links', 'Shown as labels'],
            ['Math and Mermaid', 'Shown as source', 'Shown as source'],
            ['Raw HTML blocks', 'Kept', 'Shown as source'],
            ['Chinese, Japanese, Korean, emoji', 'Shown with your system fonts', 'Drawn'],
            ['Arabic, Hebrew, Thai, Hindi', 'Shown with your system fonts', 'Boxes'],
          ],
        },
      },
      {
        heading: 'What a PDF cannot draw',
        paragraphs: [
          'The PDF sets the text in the note’s own fonts, which hold Latin, Greek, Cyrillic, Chinese, Japanese and Korean letters and emoji. A character they do not have, such as Arabic or Thai, shows as a box; the dialog says how many there are and gives a sample. Pictures and embeds become labels, and math, Mermaid diagrams and HTML blocks show as their source: export HTML when you need pictures.',
          'Export, print and the agent’s preview of a note stay in the light palette even when Kition uses the dark theme. **Print…** prints the same pages as the PDF export.',
        ],
      },
      {
        heading: 'Line endings',
        paragraphs: [
          '**File › Line endings…** changes the note’s own line endings. Use it only when another tool needs LF or CRLF; Kition keeps whatever the file already has.',
        ],
      },
    ],
    related: ['editor/math-and-diagrams', 'kits/save-and-export', 'pdf-export-fails'],
    sources: [
      note('Export dialog (pages and limits)', 'web/src/ExportPages.tsx'),
      note('Export and File menu wiring', 'web/src/App.tsx'),
      note('File menu', 'web/src/menus.ts'),
      note('Export strings', 'web/src/strings.ts'),
      note('Export and print test', 'web/tests/export.mjs'),
      sdk('Export submenu', 'packages/kit-editor/src/frame/FileMenu.tsx'),
      sdk('Print…', 'packages/kit-editor/src/fileMenu.ts'),
      sdk('Export dialog fields', 'packages/kit-editor/src/useExport.tsx'),
      { label: 'Printing with the system’s dialog', path: 'src/features/kits/kition/kitionPrint.ts' },
      { label: 'Save As…', path: 'src-tauri/src/menu.rs' },
      note('HTML export', 'crates/formats/export/src/html.rs'),
      note('PDF export', 'crates/formats/export/src/pdf.rs'),
      note('Feature catalogue (color scheme)', 'features.yaml'),
    ],
  }, 7),
]
