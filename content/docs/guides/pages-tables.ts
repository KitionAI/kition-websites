import { guide } from './guide'

/** The Table kit build Kition Desktop ships (kits/kits.lock.json). */
const TABLE = 'kition-table@b62b35b2'
const table = (label: string, path: string) => ({ label, path: `${TABLE}:${path}` })
const strings = table('Table editor strings', 'web/locales/en-US/table.json')

export const DOCS_TABLES = [
  guide({
    path: 'tables/create-a-table',
    group: 'table',
    title: 'Create a table',
    summary: 'Make a `.ktable` file from the sidebar or the home screen, learn what one file holds, and add more tables to it: a blank one, one from a spreadsheet, or one from a set of files.',
    body: [
      {
        heading: 'One file, many tables',
        paragraphs: [
          'The **Table** kit edits `.ktable` files. One `.ktable` file holds one or more tables with their typed fields and records, the views over them, and dashboards. The file is a ZIP archive (`application/vnd.kition.table+zip`) holding the document’s content as JSON, and none of its history. Attached files and images are not inside it: Kition keeps them in the workspace’s hidden `.kition` folder, and the file refers to them. To hand the file to someone with its attachments, use **File › Send a Copy…**, which packs them together (see [Send a copy](/docs/kits/send-a-copy)).',
          'The file’s tables and dashboards are listed in the **Tables and dashboards** panel on the left of the editor; click one to show it. The panel can be hidden (**View › Tables and dashboards** shows it again); while it is hidden, the start of the toolbar has a menu to switch between them. In the panel, double-click a table to rename it, or use its menu to rename or delete it; a file keeps at least one table. A dashboard is renamed or deleted by the agent: ask it in AI Chat.',
          'To see fields, views and dashboards filled with data before you build your own, add the ready-made **Table templates**: open **Settings › Files & data**, find **Sample projects and guides** under **Sample data**, choose **Open**, then **Import** next to Table templates. They go into `Getting Started/Table templates` in the open workspace. A new workspace also has `Sales pipeline.ktable` in `Getting Started/Examples`.',
        ],
      },
      {
        heading: 'Create a table file',
        steps: [
          'In the sidebar, choose **New page** (+), then **Table** in the **Office** group. With no tab open, you can also choose **Table** under **Create a file** on the home screen.',
          'Kition creates `Untitled table.ktable` in the current folder and opens it.',
          'The file starts with one table named **Table**: a **Title** field (the primary field), a **Status** single select with To do, In progress and Done, and a **Notes** long text field, shown in a grid view named **All**, with 10 empty records to type into.',
          'Choose **Add record** to add rows, and rename the file in the sidebar tree.',
          'Change the fields to suit your data: open a column’s menu and choose **Edit field**, or use **Add field**.',
        ],
      },
      {
        heading: 'Add another table to the same file',
        table: {
          caption: 'Ways to add to a table file',
          headers: ['Command', 'What it adds'],
          rows: [
            ['**Insert › New table…**, or **New table** in the Tables and dashboards panel', 'A blank table at once: Title, Status (Not started, In progress, Done) and Notes fields, a **Grid view**, and 10 empty records.'],
            ['**File › Import…**', 'A table made from a CSV, TSV, Excel or ODS file, after a preview of its fields; see [Import CSV, TSV, Excel or ODS](/docs/tables/csv-import).'],
            ['**File › New Table from Files…**', 'One record for each file you choose, with fields that the AI model designs and fills.'],
            ['**Insert › New dashboard**', 'A starter dashboard over the table shown.'],
          ],
        },
      },
      {
        heading: 'Undo and history',
        paragraphs: [
          'Undo and Redo in the editor take back changes to records, fields and views. The file saves by itself as you work, and Kition Desktop records versions of it while you edit; choose **File › Version History** (or right-click the tab and choose **Version history**) to go back to an earlier state.',
        ],
      },
    ],
    related: ['tables/field-types', 'tables/create-view', 'tables/csv-import', 'kits/version-history'],
    sources: [
      table('Table README', 'README.md'),
      table('Starter table of a new file', 'crates/engine/api/src/tables.rs'),
      table('Tables and dashboards panel, menus', 'web/src/TableTabs.tsx'),
      table('Menu rows', 'web/src/menus.ts'),
      table('Attachments in the workspace', 'web/src/editor/table/lib/assetAttachments.ts'),
      table('A blank table', 'web/src/blankTable.ts'),
      strings,
      { label: 'Create menu layout', path: 'kits/menu.json' },
      { label: 'Getting Started samples', path: 'public/onboarding/manifest.json' },
      { label: 'Send a Copy packs a document with its attachments', path: 'src-tauri/src/workspace/package.rs' },
      { label: 'The kits’ File menu', path: 'kition-base@9bf253dc:packages/kit-editor/src/frame/FileMenu.tsx' },
    ],
  }, 1),
  guide({
    path: 'tables/field-types',
    group: 'table',
    title: 'Field types',
    summary: 'Pick the type of a field: plain values, choices, attachments, links between tables, lookups, rollups, formulas, buttons and system fields, and know which ones stay empty.',
    body: [
      {
        heading: 'Every field has a type',
        paragraphs: [
          'A field is a column of a table. Its type decides what a cell can hold, how it is edited, which filters it offers, and whether it can group records. You choose the type when you add a field and can change it later in **Edit field**. Each table has one primary field, which names its records.',
        ],
        table: {
          caption: 'Field types',
          headers: ['Type in the editor', 'Holds'],
          rows: [
            ['Single line text', 'A single line of text'],
            ['Long text', 'Multiple lines; **Show as** Text or Markdown'],
            ['Number', 'A number; the footer sums and averages up to three number fields'],
            ['Rating', 'A score shown as stars'],
            ['Checkbox', 'Yes or no'],
            ['Single select', 'One option from a list, with colors'],
            ['Multiple select', 'Several options from a list'],
            ['Date', 'A calendar date, with a **Date format**'],
            ['Date and time', 'A date with a time'],
            ['URL', 'A web address, opened from the cell'],
            ['Attachment', 'Files and images, kept in the workspace’s hidden `.kition` folder'],
            ['Document link', 'The path of a workspace file, as text'],
            ['User', 'One or more names'],
            ['Link to record', 'Links to records of another table, or the same table'],
            ['Lookup', 'Values of a field of the linked records'],
            ['Rollup', 'A summary of the linked records’ values'],
            ['Formula', 'A value computed from other fields with + - * / and `if`, `concat`, `upper`, `lower` and `len`; no comparisons and no dates'],
            ['Button', 'A button on each record that opens a web or mail address'],
            ['Auto number, Created time, Last modified time, Created by, Last modified by', 'System fields; see below'],
          ],
        },
      },
      {
        heading: 'Add or change a field',
        steps: [
          'Choose **Add field** in the toolbar or **Insert › New field**, or open a column’s menu and choose **Insert left** or **Insert right**.',
          'Enter the **Name** and pick the **Type**.',
          'Fill in what the type needs: options for a select, the expression for a formula. For links, lookups and rollups, see below.',
          'Under **Advanced fields**, add a description or a **Column color**, or turn on **Read only** under **Validation rules**.',
          'Save. If you close the panel with changes, it asks **Save changes?**; choose **Discard** to drop them.',
        ],
      },
      {
        heading: 'Links, lookups and rollups',
        paragraphs: [
          'A **Link to record** field connects records across tables in the same file. A two-way link shows the same links from both tables. A **Lookup** shows a field of the linked records, and a **Rollup** summarises them, for example the total hours of a person’s linked tasks. Both update when the linked records change, and both are read only.',
          'The field panel has no choice for the target table of a link, or for the link and the field that a lookup or rollup reads. Ask the agent in AI Chat to add these fields and name what they should read, for example “add a link from Tasks to People, and a lookup of the person’s email”.',
        ],
      },
      {
        heading: 'Fields that stay empty',
        note: {
          kind: 'warn',
          body: 'Auto number, Created time, Last modified time, Created by and Last modified by can be added, but Kition does not fill them in: their cells stay empty. Use a Date or User field that you fill yourself if you need the value.',
        },
        paragraphs: [
          'AI is not a field type. You set it up on a Single line text, Long text or Attachment field, which keeps its type and can still be edited by hand. There are no separate email or phone types; use Single line text or URL.',
          'Changing a field’s type changes how its stored values are read and shown. Check a few records after a type change, especially dates, numbers, selects and formulas, and use Undo if the result is wrong.',
        ],
      },
    ],
    related: ['tables/create-a-table', 'tables/ai-field-setup', 'tables/link-doc-and-table'],
    sources: [
      table('Field type list', 'web/src/editor/table/lib/tableEditorShared.tsx'),
      table('Field types in the file', 'web/src/editor/types/dataDocument.ts'),
      table('Cells by type', 'web/src/editor/table/components/TableEditorCells.tsx'),
      table('Derived and system fields', 'crates/engine/file/src/kdm/model.rs'),
      table('Footer sums', 'web/src/editor/table/hooks/useGridSummary.ts'),
      table('Field panel', 'web/src/editor/table/components/TableFieldConfigPanel.tsx'),
      table('Agent commands (fields)', 'agent/commands.json'),
      strings,
    ],
  }, 2),
  guide({
    path: 'tables/create-view',
    group: 'table',
    title: 'Views and dashboards',
    summary: 'Show the same records as a grid, kanban board, gallery or calendar list, manage each view’s settings, and read the live dashboards a table file can hold.',
    body: [
      {
        heading: 'Four kinds of view',
        paragraphs: [
          'A view is a way of showing a table’s records. Each view keeps its own filter, sorts, groups, hidden fields and layout settings; the records are shared. Deleting a view never deletes records.',
          'Drag a kanban card to another column to change its group value; this works when the group field is editable. The calendar view is a list ordered by date, not a month grid; records without a date are marked **No date**. There is no form view.',
        ],
        table: {
          caption: 'View types',
          headers: ['View', 'Shows', 'Needs'],
          rows: [
            ['**Grid**', 'Rows and columns, for editing many records', '—'],
            ['**Kanban**', 'Cards in columns, one column per value of the group field', 'A Single select, Checkbox or Single line text field to group by'],
            ['**Gallery**', 'Cards with a cover', 'Optionally a cover field: Attachment, URL or Single line text'],
            ['**Calendar**', 'Records listed in date order', 'A Date or Date and time field'],
          ],
        },
      },
      {
        heading: 'Create and manage a view',
        steps: [
          'Choose **Add view** (+) beside the view’s name in the toolbar, or **Insert › New view**, and pick **Grid view**, **Gallery view**, **Kanban view** or **Calendar view**.',
          'The new view starts with its own settings; it does not copy the current view’s filter or sorts.',
          'Set it up from the toolbar: **Filter**, **Sort**, **Group**, field visibility, **Row height**, **Freeze columns**, or **Gallery cover**.',
          'Click the view’s name in the toolbar to switch to another view, or to **Rename view**, **Duplicate view** (which copies its settings) or **Delete view**. A table must keep at least one view.',
        ],
      },
      {
        heading: 'Dashboards',
        paragraphs: [
          'A dashboard shows counts, charts and record lists over one table’s records, laid out on a grid. It is listed under **Dashboards** in the Tables and dashboards panel and stays live as records change; its header names the table it reads (“Live from …”) and counts its records. Choose **Customize layout** to move and resize its widgets, then **Finish layout**; **Refresh** reloads it.',
          '**Insert › New dashboard** makes a starter dashboard over the table shown. The editor cannot add a widget or choose what one counts: ask the agent in AI Chat for the dashboard you want. The sample `Business Analytics Dashboard.ktable` among the Table templates shows a finished one.',
        ],
      },
    ],
    related: ['tables/filter-sort-group', 'tables/create-a-table', 'agent/agent-basics'],
    sources: [
      table('View tabs and view menu', 'web/src/editor/table/components/TableEditorToolbarHeader.tsx'),
      table('Kanban, gallery and calendar', 'web/src/editor/table/components/TableEditorViews.tsx'),
      table('Group and cover fields', 'web/src/editor/table/hooks/useTableEditorDerivedState.ts'),
      table('Dashboard editor', 'web/src/editor/dashboard/components/DashboardEditor.tsx'),
      table('New dashboard', 'web/src/TableTabs.tsx'),
      table('Agent commands (dashboards)', 'agent/commands.json'),
      strings,
    ],
  }, 3),
  guide({
    path: 'tables/filter-sort-group',
    group: 'table',
    title: 'Filter, sort and group',
    summary: 'Narrow a view with AND/OR filter conditions, order it by several fields, group it by a select, checkbox or text field, and search its records.',
    body: [
      {
        heading: 'Filter a view',
        steps: [
          'Choose **Filter** in the toolbar, or open a column’s menu and choose **Filter by this field**.',
          'Choose **Add condition**, then a field, an operator and a value.',
          'To combine conditions, set **Combine with** to **and** or **or**. Choose **Add condition group** for one nested group with its own and/or.',
          'The view updates as you edit; there is no Apply button. Remove a condition with **Remove condition**.',
        ],
        paragraphs: [
          'Filters nest at most two levels: the top group and one level of groups inside it. There is no “not” group; use negative operators such as **is not**, **does not contain**, **is none of** or **has none of**.',
        ],
      },
      {
        heading: 'Operators by field type',
        table: {
          caption: 'Filter operators',
          headers: ['Field types', 'Operators'],
          rows: [
            ['Single line text, Long text, URL', 'is, is not, contains, does not contain, is empty, is not empty'],
            ['Number, Rating, Auto number', 'is, is not, >, ≥, <, ≤, is empty, is not empty'],
            ['Date, Date and time, Created time, Last modified time', 'is, is not, is within, is before, is after, is on or before, is on or after, is empty, is not empty'],
            ['Single select, User, Created by, Last modified by', 'is, is not, is any of, is none of, is empty, is not empty'],
            ['Multiple select', 'has any of, has all of, is exactly, is not exactly, has none of, is empty, is not empty'],
            ['Checkbox', 'is (checked or unchecked)'],
            ['Attachment', 'is empty, is not empty'],
            ['Document link, Link to record, Lookup, Rollup, Formula, Button', 'Not filterable'],
          ],
        },
      },
      {
        heading: 'Sort',
        paragraphs: [
          'Choose **Sort**, pick a field and a direction (for example A → Z, 1 → 9, or Earliest → Latest), and choose **Add another sort** for more. The first sort decides the order; the next one breaks ties. **Clear all** removes every sort. While a grid view is sorted or grouped, you cannot drag rows to reorder them.',
        ],
      },
      {
        heading: 'Group and search',
        paragraphs: [
          'Choose **Group** (or **Group by this field** in a column’s menu) to group records by a Single select, Checkbox or Single line text field. Add more groups with **Add another group** for nested group headers; in a grid, group headers fold. Kanban columns come from the first group field.',
          'Use **Search records** in the toolbar to find records by their values. The footer shows how many records the view shows, and the sum and average of up to three Number fields over those records.',
        ],
      },
    ],
    related: ['tables/create-view', 'tables/field-types'],
    sources: [
      table('Filter operators', 'web/src/editor/table/filter/operators.ts'),
      table('Filter groups', 'web/src/editor/table/filter/components/FilterGroupRow.tsx'),
      table('Groupable fields', 'web/src/editor/table/hooks/useTableEditorDerivedState.ts'),
      table('Filtering in the engine', 'crates/engine/arrange/src/filter.rs'),
      table('Footer sums', 'web/src/editor/table/hooks/useGridSummary.ts'),
      strings,
    ],
  }, 4),
  guide({
    path: 'tables/ai-field-setup',
    group: 'table',
    title: 'AI fields',
    summary: 'Set up an AI action on a text or attachment field, run it for one cell or a whole view through the model you configured in Kition Desktop, and make a table from a set of files.',
    body: [
      {
        heading: 'How AI fields run',
        paragraphs: [
          'An AI field is an ordinary Single line text, Long text or Attachment field with an AI action set up on it. The Table kit builds the request from the record, Kition Desktop runs it on your own AI provider, and the answer is written into the cell. The table file never holds a key. Each run uses your provider’s tokens or your Kition credits.',
          'Text actions use the model you picked for your current provider in AI Chat, unless the field names a model of its own. Image actions need an image model from one of your providers; without one, the run fails and the cell shows the error. If no model is set up at all, the editor shows **AI is not set up** with **Set up AI**, which opens Settings.',
        ],
        table: {
          caption: 'AI actions',
          headers: ['Field type', 'Actions'],
          rows: [
            ['Single line text, Long text', 'Generate text, Summarize, Extract, Translate, Classify, Customize'],
            ['Attachment', 'Generate image, Customize image'],
          ],
        },
      },
      {
        heading: 'Set up an AI field',
        steps: [
          'Open the field’s column menu, choose **Edit field**, and turn on **Enable AI** in the **AI** section.',
          'Choose an **Action**. Summarize, Extract, Translate and Classify read a **Source field**; Translate also needs a **Target language**, and Classify its **Categories (one per line)**.',
          'For Generate text and Customize, write a **Prompt**; it supports `{{Field name}}` placeholders that take each record’s values. For images, set **Aspect ratio**, **Resolution**, **Quality** and **Variants**.',
          'If the source is an Attachment field, your model must be vision-capable (“This action requires a vision-capable model”).',
          'Save the field, then run it on one record and read the result before running more.',
        ],
      },
      {
        heading: 'Run it',
        bullets: [
          'One cell: choose **Regenerate** in the cell.',
          'One record: right-click it and choose **Regenerate AI fields**.',
          'A column: open the column menu and choose **Generate**. It runs for the records the view shows, in view order, at most 100 per run and three at a time, then reports “{field}: {n} generated” or how many failed.',
          'Automatically: turn on **Auto-regenerate on source change** (or **Auto-regenerate columns**) and new records or changes to the source field run the action. New AI fields start with it off; leave it off until the prompt gives good results.',
        ],
      },
      {
        heading: 'A table from files',
        paragraphs: [
          '**File › New Table from Files…** makes a new table with one record per file. Choose up to 50 files (50 MB each, 100 MB together), describe what you want from them, for example “archive these receipts with the merchant, the date and the total”, and choose **Make the table**. The model designs the fields, and AI fields are filled from the files. The files’ names and contents are sent to your AI model, and the files are kept in the workspace’s hidden `.kition` folder. If the model cannot design the table, a plain design with Summary and Detected Date fields is used; cells it could not fill can be run again from their column menu.',
        ],
        note: {
          kind: 'warn',
          body: 'Check the results on a few records before you rely on a large run. Undo does not remove files that a “from files” run already stored in the workspace.',
        },
      },
    ],
    related: ['tables/field-types', 'providers/switch-default-model', 'agent/agent-cost-control'],
    sources: [
      table('AI configuration panel', 'web/src/editor/table/components/aiConfig/AIConfigPanel.tsx'),
      table('AI runs through the host', 'web/src/aiFields.ts'),
      table('Batch limits', 'web/src/editor/table/hooks/useTableRecordActions.ts'),
      table('Table from files', 'web/src/fromFiles.ts'),
      table('Feature catalogue', 'features.yaml'),
      strings,
      { label: 'How Kition runs a kit’s model call', path: 'src/features/kits/kition/kitGenerate.ts' },
    ],
  }, 5),
  guide({
    path: 'tables/csv-import',
    group: 'table',
    title: 'Import CSV, TSV, Excel or ODS',
    summary: 'Turn a CSV, TSV, Excel or ODS file into a new table in an open `.ktable` file, or add its rows to a table: preview it, set each column’s field type, and check the result.',
    body: [
      {
        heading: 'What you can import',
        paragraphs: [
          '**File › Import…** and dropping a file from your file manager onto the table both take all the formats below.',
        ],
        table: {
          caption: 'Import formats',
          headers: ['File', 'Notes'],
          rows: [
            ['`.csv`, `.tsv`', 'Text in UTF-8, UTF-16 with a byte-order mark, GB18030 or Windows-1252. When the file is in one of the last two, a warning in the dialog says so: check that the text looks right. Comma, tab or semicolon separators are detected; quoted commas, quotes and line breaks are kept; a byte-order mark is not taken as text; blank rows are dropped.'],
            ['`.xlsx`, `.xlsm`, `.xls`', 'One sheet per import, cell values only: formatting and formulas are not brought over, and macros in an `.xlsm` are not run.'],
            ['`.ods`', 'One sheet per import, cell values only, as for Excel workbooks.'],
          ],
        },
      },
      {
        heading: 'Import a file',
        steps: [
          'Open the `.ktable` file and choose **File › Import…**.',
          'Pick the file. The **Import spreadsheet** dialog shows its format, rows, fields, sample values and any **Import warnings**.',
          'For a workbook with several sheets, choose the **Sheet to import**. Enter a **New table name**.',
          'Under **Field mapping**, check each field’s name and **Field type**: Text, Long text, Number, Date, Date and time, Single select, Multi select, Checkbox or URL.',
          'Choose **Import**. The editor reports “Imported {rows} records across {fields} fields” and shows the new table.',
        ],
      },
      {
        heading: 'How types are guessed',
        paragraphs: [
          'The importer suggests Checkbox, Number, Date and time, Date, URL, Long text or Single select from the values, and Text otherwise. A column of only `true`/`false` or `yes`/`no` becomes a checkbox. A column of codes that a number would change, such as `01000`, `+8613800138000` or a 19-digit card number, becomes Text, so nothing in it is lost. Check the suggested types, above all for mixed date formats, and change the ones that are wrong before you choose **Import**.',
        ],
      },
      {
        heading: 'Into an existing table',
        paragraphs: [
          '**File › Import…** always makes a new table. To bring a file’s rows into a table you already have, drag the CSV, TSV, Excel or ODS file from your file manager onto the table (not onto an attachment field). The import dialog opens with **Write mode**: **Append to current table** adds the rows, **Replace current table** deletes every record of the table first, and the dialog says so. The agent can import files too, but it cannot choose the field types; import the file yourself when a suggested type is wrong. If the result of your own import is wrong, one Undo (Cmd/Ctrl+Z) takes the whole import back and brings the replaced records back. To take back an import the agent made, ask the agent to undo it. Check the record count, and keep the source file until you have.',
        ],
      },
    ],
    related: ['tables/create-a-table', 'tables/csv-export', 'csv-import-fail'],
    sources: [
      table('File › Import…', 'web/src/TableTabs.tsx'),
      table('Import dialog', 'web/src/editor/table/components/TableFileImportDialog.tsx'),
      table('Import in the editor', 'web/src/fileImport.ts'),
      table('File parsing and type guessing', 'crates/formats/import/src/parse.rs'),
      table('Agent commands (import)', 'agent/commands.json'),
      strings,
    ],
  }, 6),
  guide({
    path: 'tables/csv-export',
    group: 'table',
    title: 'Export a table to CSV or Markdown',
    summary: 'Write the table on screen, or every table, to a new CSV or Markdown file beside the `.ktable` file from **File › Export**, and know what the file leaves out.',
    body: [
      {
        heading: 'Export a table',
        steps: [
          'Open the `.ktable` file and show the table you want.',
          'Choose **File › Export › CSV…** or **File › Export › MD…** (Markdown), or press Cmd/Ctrl+Shift+E. The **Export** dialog opens on that format.',
          'Under **Range**, choose **This table** or **All tables**. On a dashboard only **All tables** is offered; **All tables** writes one file per table.',
          'Check the **File name** and choose **Export**. The editor confirms with “Exported {name}” (or the number of files). The new file is in the same folder as the `.ktable` file.',
        ],
        paragraphs: [
          'The file is named after the document, for example `Projects.csv` for `Projects.ktable`. When the document holds more than one table, the name also says which, for example `Projects - Tasks.csv`. Kition never replaces an existing file; it picks another free name.',
        ],
      },
      {
        heading: 'What the file holds',
        table: {
          caption: 'Export contents',
          headers: ['Included', 'Left out'],
          rows: [
            ['One column per field, in field order, titles as the header row', 'Field types, formulas, link settings and AI settings'],
            ['Every record, including fields hidden in the view', 'The view’s filter, sorts and groups: the export is the whole table'],
            ['Links, users and attachments as their display text; several values joined with commas', 'The attached files themselves'],
            ['Markdown: a pipe table; line breaks in a cell as `<br>`', 'Other tables, views and dashboards of the file'],
          ],
        },
        paragraphs: [
          'Values are written as text: numbers as plain digits, checkboxes as `true` or `false`, and empty cells as empty. In the Markdown file, a `|` inside a cell is escaped as `\\|`, so the table stays valid; you can paste it straight into a note, where it becomes an editable grid.',
          'CSV is written as UTF-8 with a byte-order mark, so spreadsheet programs read accented and non-Latin text. If another app shows it wrongly, import the file into it as UTF-8 instead of opening it directly.',
        ],
        note: {
          kind: 'warn',
          body: 'An export is a snapshot of values, not a backup. To keep the full structure, copy the `.ktable` file itself.',
        },
      },
      {
        heading: 'Exporting part of a table',
        paragraphs: [
          'There is no export of only the filtered or selected records, and no JSON or XLSX export. To share a subset, export the table and filter the file elsewhere, or ask the agent in AI Chat to write the records you need into a note.',
        ],
      },
    ],
    related: ['tables/csv-import', 'kits/save-and-export', 'back-up-a-workspace'],
    sources: [
      table('Export options (this table or all tables)', 'web/src/App.tsx'),
      table('Export file name', 'web/src/exportFile.ts'),
      table('CSV and Markdown writers', 'crates/engine/api/src/records.rs'),
      table('Exports in the manifest', 'kit.json'),
      strings,
    ],
  }, 7),
  guide({
    path: 'tables/link-doc-and-table',
    group: 'table',
    title: 'Link notes and tables',
    summary: 'Point a table at a note with a Document link field, point a note at a table with a wikilink, and keep both kinds of link right when files move.',
    body: [
      {
        heading: 'Two one-way links',
        paragraphs: [
          'Notes and tables are separate files, and they point at each other with ordinary links. A link is a path, not a live connection: nothing is copied or kept in step, and there is no backlinks list on the other side.',
        ],
        table: {
          caption: 'Links between notes and tables',
          headers: ['From', 'To', 'How'],
          rows: [
            ['A table record', 'A note or any workspace file', 'A **Document link** field holding its path, such as `Projects/Launch v2.md`'],
            ['A note', 'A table file', 'A wikilink with the extension, such as `[[Projects.ktable]]`'],
            ['A table record', 'Another record', 'A **Link to record** field (inside the same `.ktable` file)'],
          ],
        },
      },
      {
        heading: 'Link a record to a note',
        steps: [
          'In the table, choose **Add field**, name it (for example “Brief”), and choose the type **Document link**.',
          'In a record’s cell, type the note’s workspace path, such as `Projects/Launch v2.md`.',
          'The cell shows the path. To open the note, find it in the sidebar tree; the cell does not open the file.',
          'Repeat for the other records. If a note is later renamed or moved, type its new path into the cell.',
        ],
      },
      {
        heading: 'Link a note to a table',
        steps: [
          'In the note, type `[[`, the table file’s path or name with `.ktable`, and `]]`, for example `[[Projects.ktable]]`. A path without a leading `/` is looked up beside the note first, then from the workspace root.',
          'Move the caret off the line, then click the link. The table file opens in the Table kit.',
          'Choose the table or dashboard you need in the Tables and dashboards panel. A link cannot open a particular table, view or record of the file.',
        ],
      },
      {
        heading: 'When files move',
        paragraphs: [
          'Renaming or moving a note does not update Document link values that hold its path, and renaming a `.ktable` file does not update wikilinks to it. After a rename or move, update the links by hand, or ask the agent to find and fix them. A note cannot show a table’s records inline; see the guide on embeds and tables in notes.',
        ],
      },
    ],
    related: ['tables/field-types', 'editor/wikilinks-basics', 'editor/embed-table-in-doc'],
    sources: [
      table('Document link cells', 'web/src/editor/table/components/TableEditorCells.tsx'),
      table('Table editor in the kit page', 'web/src/App.tsx'),
      { label: 'Note link opening', path: 'kition-note@1386bb40:web/src/links.ts' },
      { label: 'How Kition resolves a kit’s links', path: 'src/features/workspace/components/kits/kitLinks.ts' },
      strings,
    ],
  }, 8),
]
