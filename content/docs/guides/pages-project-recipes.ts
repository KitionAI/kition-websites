import { guide } from './guide'

const desktop = { label: 'Kition Desktop: kits and the agent', path: 'README.md' }
const agentStrings = { label: 'Agent: context and How the agent writes', path: 'src/i18n/locales/en-US/agent.json' }
const history = { label: 'Version history', path: 'src/i18n/locales/en-US/history.json' }
const table = { label: 'Table kit', path: 'kition-table@b62b35b2:README.md' }
const tableStrings = { label: 'Table kit strings', path: 'kition-table@b62b35b2:web/locales/en-US/table.json' }
const note = { label: 'Note kit', path: 'kition-note@1386bb40:README.md' }
const board = { label: 'Board kit', path: 'kition-board@fcd72ba9:README.md' }
const photo = { label: 'Photo kit', path: 'kition-photo@5451853b:README.md' }
const slide = { label: 'Slide kit', path: 'kition-slide@e82df974:README.md' }
const templates = { label: 'Note templates', path: 'src/i18n/locales/en-US/workspace.json' }

export const DOCS_PROJECT_RECIPES = [
  guide({
    path: 'recipes/research-evidence', group: 'recipes', title: 'Build an evidence table for a research report',
    summary: 'Keep sources in a Table, notes in Note and the finished report in Doc, and let the agent collect and check evidence while you decide what it proves.',
    body: [
      {
        heading: 'Why split evidence from the report',
        paragraphs: [
          'A research report is easier to trust when every claim can be traced to a source. In Kition you can keep the sources and what each one says in a table, your working notes in a note, and the report in a Word document. The agent can search, read and fill in records, but you decide which evidence supports which claim.',
          'Everything in this recipe is an ordinary file in your workspace: a `.md` note, a `.ktable` table and a `.docx` document. Put them in one folder for the project.',
        ],
      },
      {
        heading: 'Set it up and collect',
        steps: [
          'Close the open tabs (on the first run, Kition opens the welcome note) so the home screen shows, click **Note from a template** there and choose **Research notes**. Write the question, the scope and the decision the report supports.',
          'Create a table with **New page** (+) › **Table**. Add fields: Claim (Single line text), Source (URL), Title (Single line text), Checked on (Date), Excerpt (Long text) and Status (Single select: To check, Supports, Contradicts, Not relevant).',
          'Open AI Chat. Type `@` and pick the note so the agent knows the question. Ask it to find sources for one claim and add a record for each. Web search works with models that offer it; when the agent wants to fetch a page you did not name, it asks first.',
          'Keep the table open. If you want to see the new records before they land, open **More options** in the AI Chat message box and set **How the agent writes** to **Draft first**. Review the draft, then **Merge** or **Discard**.',
          'Open each source yourself and set **Status**. Correct any excerpt that does not match the page.',
        ],
      },
      {
        heading: 'Suggested fields',
        table: {
          caption: 'Evidence table fields',
          headers: ['Field', 'Type', 'Purpose'],
          rows: [
            ['Claim', 'Single line text', 'The statement the source is about'],
            ['Source', 'URL', 'A way back to the evidence'],
            ['Checked on', 'Date', 'When you last read the source'],
            ['Excerpt', 'Long text', 'What the source actually says'],
            ['Status', 'Single select', 'Your judgement: supports, contradicts or not relevant'],
          ],
        },
      },
      {
        heading: 'Write and check the report',
        paragraphs: [
          'Create a Doc file for the report. Ask the agent, with the table and the note @-mentioned, to draft one section from the records marked Supports, and to name the source after each claim. Read the draft against the table: a claim without a record should not stay in the report.',
          'Use a Kanban view of the table grouped by Status to see what is still to check. When the report is done, export it with File › Export › **PDF…**. Each file’s **Version history** (in the tab menu) keeps the earlier states, so you can see what changed after review.',
        ],
      },
    ],
    related: ['agent/web-research', 'tables/create-a-table', 'tables/create-view', 'agent/plan-mode'],
    sources: [desktop, agentStrings, table, tableStrings, templates, history],
  }, 10),

  guide({
    path: 'recipes/campaign-review', group: 'recipes', title: 'Run a campaign asset review in a table',
    summary: 'Track every campaign image in a Table with its channel, owner and approval state, edit the pictures in Photo, and present the approved set in Slide.',
    body: [
      {
        heading: 'One record per asset',
        paragraphs: [
          'A campaign quickly produces many images in many sizes. When they live only in folders or chat threads, nobody knows which version was approved. A table with one record per asset makes the decision visible: the brief, the channel, the file and who approved it, side by side.',
          'This recipe uses the Table kit for the queue, the Photo kit for the images (`.psd` or `.kphoto`), and the Slide kit for a review deck. The statuses are suggestions; use your team’s own words.',
        ],
      },
      {
        heading: 'Build the review queue',
        steps: [
          'Create a table with **New page** (+) › **Table**. Add fields: Asset (Single line text), Channel (Single select), Owner (Single line text), Image (Attachment), Status (Single select: Draft, Needs review, Changes requested, Approved) and Note (Long text).',
          'Edit each image in Photo, then use File › **Export** to write a PNG, JPEG or WebP at the size the channel needs.',
          'Attach the export to its record in the Image field.',
          'Add a **Gallery** view to compare the images, and a **Kanban** view grouped by Status. Drag a card to another column to change its status.',
          'Write the reason for every “Changes requested” in the Note field, so the next version answers it.',
        ],
      },
      {
        heading: 'What each status means',
        table: {
          caption: 'Suggested review states',
          headers: ['Status', 'Meaning'],
          rows: [
            ['Draft', 'The image is still being made'],
            ['Needs review', 'Ready for someone to check'],
            ['Changes requested', 'A reviewer named a specific correction in Note'],
            ['Approved', 'This exact version is accepted'],
          ],
        },
      },
      {
        heading: 'Let the agent help, and present the result',
        paragraphs: [
          'The agent can do the busy work. With the table @-mentioned, ask it to draft a caption for every approved asset into a new field, or to list records that have no image yet. Choose **Draft first** under **How the agent writes** to review its changes before they land. Drop an image into the message box to have the agent check it against the brief; pictures up to 5 MB go to the model as images.',
          'For the review meeting, create a Slide file, place the approved images on slides, and export it with File › Export › **PDF…**. If an approved image changes later, set its record back to Needs review: an approval belongs to a version, not to an idea. Version history on the Photo file shows what changed since the approval.',
        ],
      },
    ],
    related: ['tables/create-view', 'tables/field-types', 'kits/save-and-export', 'recipes/product-asset-review'],
    sources: [desktop, table, tableStrings, photo, slide, agentStrings],
  }, 11),

  guide({
    path: 'recipes/product-asset-review', group: 'recipes', title: 'Review product images against the product brief',
    summary: 'Keep the product brief in Doc as the reference, check every product image in Photo and a Table against it, and catch details an image shows that the product does not have.',
    body: [
      {
        heading: 'The brief is the reference',
        paragraphs: [
          'A product image makes claims: colors, materials, parts, the number of buttons. Before an image ships, someone has to check those claims against what the product really is. Write the facts down once, in one place, and check every image against them rather than against memory.',
          'In this recipe the brief is a Word document in the Doc kit, the images are Photo files, and a table records what was checked. A concept image can explore ideas; label it as a concept so nobody takes it for the product.',
        ],
      },
      {
        heading: 'Check each image',
        steps: [
          'Create a Doc file for the brief. List the product’s verified facts: name, dimensions, colors, materials and the features a picture may show.',
          'Create a table with fields: Image (Attachment), Use (Single select: Hero, Detail, Social, Concept), Checked against brief (Checkbox), Differences (Long text) and Status (Single select).',
          'Open each image in Photo and compare it with the brief. Correct what you can in its layers and text, then export it with File › **Export**.',
          'Drop the exported image into the message box of AI Chat and @-mention the brief. Ask the agent to list every visible detail that the brief does not support. Read its list; it can miss things or misread them.',
          'Record the differences in the table, tick Checked against brief, and set the status.',
        ],
      },
      {
        heading: 'Checks for every image',
        table: {
          caption: 'Product image checks',
          headers: ['Check', 'Question'],
          rows: [
            ['Identity', 'Is this recognisably the product in the brief?'],
            ['Features', 'Is every visible feature listed in the brief?'],
            ['Text', 'Are names, specifications and prices exactly right and readable?'],
            ['Consistency', 'Do colors and details agree across all images of the set?'],
            ['Fit', 'Does the size and crop suit the place it will appear?'],
          ],
        },
      },
      {
        heading: 'Keep the text editable',
        paragraphs: [
          'Put product names, prices and offers in Photo’s text layers rather than in the picture itself. A text layer is easy to correct when the brief changes, and the agent can change it by name. When the brief changes, open its **Version history** to see what changed, then set the affected records back to unchecked.',
          'When the set is approved, collect the exports for the launch deck in Slide, or hand them over with the brief as described in the handoff recipe.',
        ],
      },
    ],
    related: ['recipes/campaign-review', 'recipes/project-handoff', 'kits/version-history', 'agent/agent-basics'],
    sources: [desktop, photo, table, agentStrings, { label: 'Agent attachments', path: 'crates/kition-agent/src/attachments.rs' }, history],
  }, 12),

  guide({
    path: 'recipes/project-handoff', group: 'recipes', title: 'Hand over a project with its editable files',
    summary: 'Package a finished project so someone else can continue it: a handoff note, the editable kit files, exported copies for reading, and the workspace’s history.',
    body: [
      {
        heading: 'Know what the recipient needs',
        paragraphs: [
          'A reviewer may only need something to read. A colleague who continues the work needs the files they can edit, and a short explanation of what is finished, what is open and where everything is. Decide which case applies before you collect files: sending everything without a guide is almost as unhelpful as sending only a screenshot.',
          'In Kition a project is a folder of ordinary files. The kits save in formats other tools can open where one exists (`.md`, `.docx`, `.xlsx`, `.pptx`, `.psd`), and in their own formats otherwise (`.ktable`, `.kboard`). Doc, Sheet and Slide also edit their own formats, `.kdoc`, `.ksheet` and `.kslide`.',
        ],
      },
      {
        heading: 'Prepare the handoff',
        steps: [
          'Create a note called Handoff. Write the project’s purpose, what is finished, what is open, and who decided what.',
          'Ask the agent to help: @-mention the main files and ask for a list of each file with one line on what it holds. Check the list against the folder and correct it.',
          'Export a readable copy of each main file in a format from the table below. Each kit’s guide says where its export is: in a note, File › Export › **PDF…** or **HTML…**; in a table, File › Export › **CSV…** or **MD…**.',
          'Put the exports in a subfolder such as `exports`, and list them in the handoff note.',
          'To send one document with everything it needs, open it and choose File › **Send a Copy…**. Kition saves one file that holds the document, the pictures and attachments it keeps in the workspace, and, for a Kition format, the media and documents of the workspace it links, up to 1,000 files, 2 GB each and 4 GB together. Hidden files and text files it links, such as notes and web pages, stay behind. Opened or imported in Kition, the copy unpacks again. A note leaves as a `.zip` that shows its attached pictures in any Markdown editor once unzipped; send pictures it links as separate files yourself. A `.docx`, `.xlsx`, `.pptx`, `.pdf` or `.psd` holds its pictures itself, so its copy is the file as it is.',
          'To send the whole project, copy the whole workspace with its hidden `.kition` folder. Pictures pasted into notes and attachments of tables are kept in `.kition/objects/`, so a copy of the project folder alone loses them. The `.kition` folder also holds the version history, files as they were before Kition first wrote over them, and the agent chats: what you removed or redacted since can still be read there.',
          'Open the copy on another computer, or in a second workspace, and check that every file opens.',
        ],
      },
      {
        heading: 'Editable files and readable copies',
        table: {
          caption: 'What to send for each kit',
          headers: ['Kit', 'Editable file', 'Readable copy'],
          rows: [
            ['Note', '`.md`', 'PDF or HTML'],
            ['Table', '`.ktable` (its attachments are kept in the workspace’s `.kition` folder)', 'CSV or Markdown, one file for each table'],
            ['Board', '`.kboard`', 'PNG, SVG or PDF'],
            ['Doc', '`.docx` or `.kdoc`', 'PDF'],
            ['Sheet', '`.xlsx` or `.ksheet`', 'PDF or CSV'],
            ['Slide', '`.pptx` or `.kslide`', 'PDF, PNG or JPEG'],
            ['Photo', '`.psd` or `.kphoto`', 'PNG, JPEG, TIFF or WebP'],
          ],
        },
      },
      {
        heading: 'Exports are not backups',
        paragraphs: [
          'An export is a picture of the work, not the work. A CSV loses the table’s field types, views and attachments; a PNG of a board is a flat picture without its shapes and connectors; a PDF cannot be edited like the document it came from. Always send the editable file next to the copy when the recipient will continue.',
          'Do not send what is not yours to share: provider API keys live in Kition’s data folder, not in the workspace, so copying a workspace does not copy them. The hidden `.kition` folder can hold earlier contents of the documents, with what you removed or redacted: to share only a document as it is now, use **Send a Copy…**. Check the `attachments` folder, where files dropped into chats are kept, before you include it.',
        ],
      },
    ],
    related: ['kits/send-a-copy', 'back-up-a-workspace', 'kits/save-and-export', 'whiteboards/export'],
    sources: [desktop, note, table, board, slide, photo, { label: 'Version history store', path: 'src-tauri/src/workspace/docstore/mod.rs' }, { label: 'Asset store', path: 'src-tauri/src/workspace/assets.rs' }, { label: 'Send a Copy', path: 'src-tauri/src/workspace/package.rs' }, { label: 'Kits in Kition Desktop: assets and Send a Copy', path: 'docs/kits.md' }],
  }, 13),

  guide({
    path: 'recipes/meeting-actions', group: 'recipes', title: 'Turn meeting notes into an action table',
    summary: 'Take notes with the Meeting notes template, let the agent propose one Table record per agreed action as a draft, and review every owner and date before you merge.',
    body: [
      {
        heading: 'Commitments, not sentences',
        paragraphs: [
          'Meeting notes mix ideas, questions and decisions. Not every sentence with a verb is an agreed action, and a guessed owner is worse than none. The aim is a table that holds only what people agreed to do, with a link back to the notes that explain why.',
          'This recipe uses a Note for the notes, a Table for the actions, and the agent set to **Draft first**, so that its proposed records wait for your review.',
        ],
      },
      {
        heading: 'From notes to reviewed actions',
        steps: [
          'Before the meeting, close the open tabs so the home screen shows, click **Note from a template** there and choose **Meeting notes** (or **Meeting action tracker**). Take the notes there, and mark agreed actions clearly, for example as tasks.',
          'Create a table with fields: Action (Single line text), Owner (Single line text), Due (Date), Status (Single select: Open, Done, Dropped) and Source (Single line text, the note’s name and heading).',
          'Open the table in a tab. In the AI Chat message box, open **More options** and set **How the agent writes** to **Draft first**, which applies to open documents. @-mention the note and the table, and ask: “Add one record per agreed action. Leave Owner and Due empty when the notes do not state them.”',
          'When the banner says the agent’s draft is ready, click **Review**. Compare every record with the notes.',
          'Click **Merge** if the draft is right, or **Discard** and ask again more precisely. Undo takes a merge back in one step.',
          'Fill in missing owners and dates yourself, after asking the people concerned.',
        ],
      },
      {
        heading: 'Rules for each field',
        table: {
          caption: 'Action table fields',
          headers: ['Field', 'Rule'],
          rows: [
            ['Action', 'A result someone can check, not a topic'],
            ['Owner', 'The person who agreed, never a guess'],
            ['Due', 'An agreed date, or empty'],
            ['Status', 'One shared set of values for the whole team'],
            ['Source', 'Where in the notes the action was agreed'],
          ],
        },
      },
      {
        heading: 'Keep the table current',
        paragraphs: [
          'Use a Kanban view grouped by Status for the next meeting, and a Calendar view on Due to see what is late. When an action changes or is dropped, change its record and say why in the notes rather than deleting it.',
          'Both files keep a **Version history** (tab menu), with entries marked when the agent edited them, so you can see what the agent added and what people changed later.',
        ],
      },
    ],
    related: ['agent/plan-mode', 'tables/create-view', 'editor/doc-templates', 'recipes/project-handoff'],
    sources: [desktop, agentStrings, { label: 'Draft review', path: 'src/i18n/locales/en-US/workspace.json' }, table, tableStrings, history],
  }, 14),
]
