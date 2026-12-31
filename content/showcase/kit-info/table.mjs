// table: what the kit is, for the Info tab of its showcase page (/showcase/table/info). The
// shape and the rules are in index.mjs.

export default {
  id: 'table',
  verb: 'Organize.',
  pitch:
    'Table keeps structured records in one .ktable file: typed fields, links between tables, and grid, kanban, gallery and calendar views. Bring in a CSV, TSV or Excel sheet and it guesses each column\'s type for you. Your AI agent can read, add and reshape records in the same file, then check it for broken links and bad values.',
  forWho:
    'People who track tasks, clients, leads or inventory in tables and want their AI to work on the data with them.',
  features: [
    {
      title: 'Typed fields',
      lead: 'Each column has a type, so values stay clean and sort the right way.',
      items: [
        'Single line and long text, number, rating, checkbox, URL, date, and date and time',
        'Single and multiple select with colored options',
        'Attachments, with an image preview that zooms and rotates',
        'User, document link and button fields; a button opens a web or mail address',
        'Formula fields with + - * /, if, concat, upper, lower and len',
        'Read-only fields, column colors and field descriptions',
      ],
    },
    {
      title: 'Linked tables',
      lead: 'One file can hold several tables that point at each other.',
      items: [
        'Link to record fields that pick rows from another table by searching',
        'Lookup fields that show a value from the linked records',
        'Rollup fields that sum, average, count, take the min or max, or join linked values',
        'A sidebar with the tables and dashboards: add either one there, and rename or delete a table',
      ],
    },
    {
      title: 'Views',
      lead: 'Look at the same records four ways, each view with its own settings.',
      items: [
        'Grid, kanban, gallery and calendar views; rename, duplicate or delete a view',
        'Filters with nested and/or groups, from "contains" to "is on or before"',
        'Multi-level sort and group, hidden fields, column widths and order',
        'Row height in four sizes, frozen columns, and record search',
        'Drag kanban cards between columns; pick a cover field for gallery cards',
      ],
    },
    {
      title: 'Working with records',
      lead: 'The grid behaves like a spreadsheet, and each record opens on its own.',
      items: [
        'Insert several records above or below, duplicate, delete, or select many at once',
        'A record drawer with every field, previous and next buttons, and a link to copy',
        'Per-record change history: who changed which field, when, from what to what',
        'Column menu to insert, sort, group, filter, freeze up to, hide or delete a field',
        'A footer with record counts and the sum and average of a number column',
        'Comment threads on a cell, a range, a record or a field, saved in the file',
      ],
    },
    {
      title: 'Import and export',
      lead: 'Bring data in from spreadsheets and take it back out as text.',
      items: [
        'File > Import and dropping a file on the table take CSV, TSV, XLSX, XLSM, XLS and ODS',
        'See the sheets, rows, fields and sample values first. Column types are inferred: text, long text, number, checkbox, date, date and time, URL, single select; codes such as 00123 stay text',
        'Change any inferred type before importing; make a new table, or append to or replace the one shown; one Undo takes the whole import back',
        'File > Export writes the table shown, or every table, as new CSV or Markdown files beside the document',
        'In a file with several tables, the new file\'s name says which table it holds',
        'Your AI exports the same way with `table_export`, in the open editor or without it',
      ],
    },
    {
      title: 'Dashboards, files and AI fields',
      lead: 'Chart your data, turn a pile of files into records, and let a model fill columns.',
      items: [
        'File > New Table from Files makes one record per file, and a model sets up the fields to fill from them',
        'Dashboards with number, bar, line, pie and table widgets that you drag and resize',
        'AI on text fields: generate, summarize, extract, translate, classify or a custom prompt from other fields',
        'AI on attachment fields: generate or customize images',
        'AI runs on the model you set up in Kition; the kit never holds a key or calls the network itself',
      ],
    },
  ],
  formats: [
    {
      ext: 'ktable',
      open: true,
      save: true,
      note: 'Native file: one ZIP holding the document’s content (its tables, typed fields, records, comments, views and dashboards) and none of its history.',
    },
    {
      ext: 'csv',
      open: false,
      imports: true,
      save: true,
      note: 'Imported into a new or existing table, not edited in place. Read as UTF-8, UTF-16 with a byte-order mark, GB18030 or Windows-1252. Export writes one table as a new .csv beside the document, from the File menu or your AI, one column per field; links, users and attachments become their display text.',
    },
    {
      ext: 'tsv',
      open: false,
      imports: true,
      save: false,
      note: 'Imported into a new or existing table with the same encodings and type inference as CSV.',
    },
    {
      ext: 'xlsx',
      open: false,
      imports: true,
      save: false,
      note: 'One sheet per import, cell values only; formatting and formulas are not brought over. XLSM, XLS and ODS files import the same way.',
    },
    {
      ext: 'md',
      open: false,
      save: true,
      note: 'Export only, from the File menu or your AI: one table as a Markdown table in a new .md file beside the document, line breaks in cells written as <br>.',
    },
  ],
  prompts: [
    {
      ask: 'Add a task "Book the venue" with status To do, and move task 1 to In progress.',
      does: 'Reads the fields and records with `file.read`, then runs `record.add` and `record.set` in one `table_run`.',
    },
    {
      ask: 'Make an "Open work" view that hides everything marked Done, sorted by title.',
      does: 'Creates the view with `tableView.add`, which takes its filter and its sort order in the same step.',
    },
    {
      ask: 'Import leads.xlsx as a new table called Leads.',
      does: 'Imports the sheet as a new table with `file.import`, which infers each column\'s type, and names it with `table.set`.',
    },
    {
      ask: 'Add a Priority number field and a dashboard that counts tasks by status.',
      does: 'Adds the field with `field.add` and builds the dashboard and its bar chart with `dashboard.add`.',
    },
    {
      ask: 'Which clients have not been contacted this month? Give me the list as Markdown.',
      does: 'Adds a filtered view with `tableView.add`, reads its records with `file.read`, and answers with a Markdown list.',
    },
  ],
  agentChecks: [
    '`table_check` reports broken links and lookups, formula errors, formulas naming missing fields, values a field type cannot show, select values that are not options, empty required fields, duplicate primary values, and dashboards on missing tables.',
    'Many findings come with a fix the agent can run as its next step, such as adding a missing select option or turning the text "5" in a number field into the number 5.',
    '`table_inspect` draws a PNG preview of the table, a field or the exact cell a finding points at.',
    'An agent\'s edits go into the file, or into a draft that only you merge or discard. Its steps undo separately from yours.',
  ],
  switchingFrom: [
    {
      from: 'Airtable',
      line: 'Import the CSV you export from a base. Columns come back as numbers, dates, checkboxes, URLs or selects; linked records and attachments arrive as plain text.',
    },
    {
      from: 'Excel and Google Sheets',
      line: 'Import an .xlsx or CSV sheet into a table and pick each column\'s type before it lands. Formatting and formulas stay behind; the values come over.',
    },
  ],
  limits: [
    'Auto number, created time, last modified time, created by and last modified by fields can be added, but do not fill in values yet.',
    'Formulas are basic: arithmetic, if, concat, upper, lower and len. No comparisons and no date functions.',
    'The calendar view is a list of records ordered by a date field, not a month grid you can drag on.',
    'No XLSX export: a table goes out as CSV or Markdown.',
    'In the editor you cannot choose the table a link points at, the source of a lookup or rollup, or add widgets to a dashboard. Your AI can set all of these.',
  ],
  faq: [
    {
      q: 'Can Table open my Excel file?',
      a: 'It imports one sheet of an .xlsx file into a table: values, not formatting or formulas. To edit the workbook itself, open it in the Sheet kit.',
    },
    {
      q: 'Can my AI answer comments on a table?',
      a: 'Yes. It can read the threads on cells, records and fields, start one, answer, resolve, move and delete them. It writes under its own name and can change the words of its own comments only.',
    },
    {
      q: 'What is a .ktable file?',
      a: 'One file that holds all your tables, records, comments, views and dashboards. Kition keeps the record history, and the files you attach in the app, beside it in the workspace. It sits in your workspace like any other file, and a new one is called "Untitled table.ktable".',
    },
    {
      q: 'How do I get my data out?',
      a: 'Choose File > Export and write the table you are looking at, or all of them, as CSV or Markdown. The new files land next to the .ktable, and each field becomes a column. Your AI can export any table the same way.',
    },
    {
      q: 'Which AI model fills AI fields?',
      a: 'The one you set up in Kition. The kit builds the prompt from the record and writes the answer back; the app runs the model with your own settings.',
    },
    {
      q: 'What does it cost?',
      a: 'Table is free in the Kition desktop app.',
    },
  ],
  sources: [
    'kition-table README.md',
    'kition-table kit.json',
    'kition-table features.yaml',
    'kition-table docs/gaps.md',
    'kition-table agent/guide.md',
    'kition-table agent/checks.json',
    'kition-table agent/commands.json',
    'kition-table bindings/wasm/src/check.rs',
    'kition-table bindings/wasm/src/lib.rs',
    'kition-table crates/engine/file/src/source.rs',
    'kition-table crates/engine/file/src/computed.rs',
    'kition-table crates/engine/api/src/records.rs',
    'kition-table crates/engine/api/src/csvutil.rs',
    'kition-table crates/formats/import/src/parse.rs',
    'kition-table crates/formats/import/src/write.rs',
    'kition-table web/src/editor/types/dataDocument.ts',
    'kition-table web/src/editor/table/lib/tableEditorShared.tsx',
    'kition-table web/src/editor/table/filter/operators.ts',
    'kition-table web/src/editor/table/components/TableEditorViews.tsx',
    'kition-table web/src/editor/table/components/TableFileImportDialog.tsx',
    'kition-table web/src/editor/table/components/aiConfig/AIConfigPanel.tsx',
    'kition-table web/src/editor/dashboard/components/DashboardEditor.tsx',
    'kition-table docs/format.md',
    'kition-table CHANGELOG.md (comments are saved in the .ktable)',
    'kition-table web/src/menus.ts',
    'kition-table web/src/fromFiles.ts',
    'kition-table web/src/assets.ts',
    'kition-table web/src/editor/table/lib/importFiles.ts',
    'kition-table web/src/editor/table/components/TableFieldConfigPanel.tsx',
    'kition-table web/src/editor/table/components/GridComments.tsx',
    'kition-table web/src/aiFields.ts',
    'kition-table web/locales/en-US/table.json',
    'kition-table bindings/wasm/src/export.rs (file.export: csv or md, one table, bytes for the host to write)',
    'kition-table web/src/exportFile.ts, web/src/TableTabs.tsx (File > Export: CSV or Markdown, this table or all, beside the document)',
    'kition-table kit.json (exports csv, md through file.export; agent.export)',
  ],
}
