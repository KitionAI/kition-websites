// sheet: what the kit is, for the Info tab of its showcase page (/showcase/sheet/info). The
// shape and the rules are in index.mjs.

export default {
  id: 'sheet',
  verb: 'Calculate.',
  pitch:
    'Kition Sheet is a spreadsheet that edits .xlsx, .xlsm and .ksheet workbooks. It has its own engine for Excel formulas, plus formatting, tables, charts and PivotTables. Your AI uses the same engine as you: it reads the cells, writes formulas, checks for broken ones, and can leave its changes as a draft for you to review.',
  forWho: 'People who keep budgets, sales figures, lists and reports in Excel files and want an AI to do the spreadsheet work with them.',
  features: [
    {
      title: 'Formulas and functions',
      lead: 'Work with familiar Excel formulas, including dynamic arrays.',
      items: [
        'Excel worksheet functions by name, from SUM and VLOOKUP to XLOOKUP, FILTER, UNIQUE, SORT, VSTACK, GROUPBY and PIVOTBY',
        'Dynamic arrays that spill, LET and LAMBDA, named LAMBDAs, MAP, REDUCE and BYROW',
        'Absolute, relative and mixed references, other-sheet and 3-D references, table references like Table1[Sales]',
        'Defined names at workbook or sheet scope, with a Name Manager and Create from Selection',
        'Trace precedents and dependents, evaluate a formula step by step, show formulas instead of values',
        'Goal Seek, scenarios and data tables for what-if questions',
      ],
    },
    {
      title: 'Formatting',
      lead: 'Make a sheet readable with the formatting Excel users expect.',
      items: [
        'Fonts, sizes, colours, fills and borders, including formatting single characters inside a cell',
        'Number formats: currency, accounting, percent, dates, times, fractions, scientific, or your own code',
        'Alignment, wrapping, indent, text orientation and merged cells',
        'Conditional formatting: cell rules, text rules, duplicates, top/bottom, above average, colour scales, data bars and icon sets',
        'Cell styles, themes, and Format as Table with banded rows and a total row',
      ],
    },
    {
      title: 'Charts and sparklines',
      lead: 'Turn a range into a chart in one step.',
      items: [
        'Column, bar, line, pie, doughnut, area, scatter, bubble, radar and stock charts',
        'Histogram, box and whisker, waterfall, funnel, treemap and sunburst',
        'Combo charts with a line on a secondary axis',
        'Chart titles, axis titles, legend position, quick layouts, colours, Select Data and Switch Row/Column',
        'Trendlines, error bars and axis limits',
        'Line, column and win/loss sparklines inside cells',
      ],
    },
    {
      title: 'Sort, filter and analyse',
      lead: 'Find what matters in a list of rows.',
      items: [
        'Sort by several columns; your AI can also sort by cell colour, font colour or a custom list',
        'AutoFilter and Advanced Filter',
        'Remove duplicates, Text to Columns, Flash Fill, subtotals, grouping and outlines',
        'Data validation with dropdown lists, number, date and length rules, and custom formulas',
        'PivotTables: rows, columns, values and filters, with sum, count, average and other summaries, grouping, sorting and report layouts',
      ],
    },
    {
      title: 'Sheets, review and layout',
      lead: 'Organise a workbook and get it ready to share or print.',
      items: [
        'Insert, delete, rename, move, colour, hide and unhide sheets',
        'Insert, delete, resize, hide and unhide rows and columns; freeze panes',
        'Comments with replies, saved in the .xlsx file, plus notes and sheet and workbook protection',
        'Page setup: margins, orientation, paper size, print area, print titles, scale to fit, headers and footers',
        'Export the workbook, some sheets or the selection as a PDF laid out by your page setup, or a sheet as CSV, a web page or a picture',
      ],
    },
    {
      title: 'Built for your AI',
      lead: 'An agent works through the same commands as the editor, so you can see what it did.',
      items: [
        'Every command has a parameter schema the agent follows',
        'The agent reads values or formulas from any range, and sees a preview of the sheet',
        'A check that finds formula errors, circular references, broken names and merge problems, naming the sheet and cell',
        'Drafts: the agent prepares changes in a draft and leaves your file untouched until you merge it',
      ],
    },
  ],
  formats: [
    { ext: 'ksheet', open: true, save: true, note: 'Kition Sheet workbook' },
    { ext: 'xlsm', open: true, save: true, note: 'Preserves VBA macros without running them' },
    { ext: 'xltx', open: true, save: true, note: 'Excel template: edit the template itself, or start a new .xlsx from it' },
    { ext: 'xls', open: true, save: false, note: 'Open for viewing or save a .ksheet copy to edit' },
    ...['xlsb', 'ods'].map((ext) => ({
      ext, open: true, save: false, note: 'Open for viewing (the values, without formulas) or save a .ksheet copy to edit',
    })),
    { ext: 'xltm', open: true, save: false, note: 'Excel template with macros: open for viewing, or start a new .xlsx from it; the macros are left out' },
    ...['xlt', 'et', 'ett'].map((ext) => ({ ext, open: true, save: false, note: 'Open for viewing' })),
    {
      ext: 'xlsx',
      open: true,
      save: true,
      note: 'Keeps cells, formulas, styles, themes, merges, conditional formatting, validation, tables, comments, names, pictures, PivotTables and charts. What you do not change stays as the file had it where Sheet can keep it; a chart it writes again keeps the settings Sheet has. Form controls, slicers, external links and embedded objects are kept in the file as they were, but cannot be edited',
    },
    { ext: 'pdf', open: false, save: true, note: 'Export only, from File › Export: the workbook, chosen sheets or the selection, laid out by the page setup, as a new file beside the workbook' },
    { ext: 'csv', open: true, save: true, exports: true, note: 'Sheet can read CSV and export the active sheet. Kition Desktop opens CSV in its text viewer.' },
    { ext: 'html', open: false, save: true, note: 'Export only, from File › Export: the active sheet as a web page' },
    { ext: 'png', open: false, save: true, note: 'Export only, from File › Export: the active sheet or the selection as a picture' },
  ],
  prompts: [
    {
      ask: 'Add a Share column to sales.xlsx that divides each region by the total, and format it as a percentage.',
      does: 'Writes the formulas with `range.setValues`, sets a percentage format with `format.set`, then reads the column back with `sheet.read`.',
    },
    {
      ask: 'Sort this list by region, then by revenue from high to low, and turn on filters.',
      does: 'Runs `data.sort` with two keys and turns on AutoFilter with `data.filter`.',
    },
    {
      ask: 'Make a column chart of monthly revenue and put it next to the table.',
      does: 'Runs `drawing.insert` on the range with a column chart, a title and a place beside the table.',
    },
    {
      ask: 'Build a PivotTable of total sales by region and quarter on a new sheet.',
      does: 'Runs `pivot.insert` on the data, then `pivot.addField` to put Region in rows, Quarter in columns and Sales in values.',
    },
    {
      ask: 'Something in this budget shows #DIV/0!. Find it and fix it without deleting the formula.',
      does: 'Runs the check to find the cell, then rewrites it with `range.setValues` as a guarded formula such as =IF(C3=0,"",B3/C3), and checks again.',
    },
  ],
  agentChecks: [
    'Check reports formulas that end in an error (#DIV/0!, #VALUE!, #REF!; #N/A as a warning) and formulas that refer to themselves',
    'Check reports defined names that point nowhere, overlapping merges, merges that hide values, and formulas that read an empty cell past the data',
    'The agent reads back the cells it changed, as values or as formulas, and can ask for a picture of the sheet',
    'Drafts hold the agent\'s changes for you to review; only you can merge them, and the workbook itself stays as it was',
  ],
  switchingFrom: [
    {
      from: 'Microsoft Excel',
      line: 'Opens your .xlsx workbooks and keeps formulas, styles, tables, charts and PivotTables. Saving an .xlsm workbook preserves its VBA macros.',
    },
  ],
  limits: [
    'Form controls, slicers, timelines, external links and embedded objects are kept in the file, but cannot be edited',
    'Chart details that Sheet has no setting for, such as a logarithmic axis or a data table under the chart, are lost when Sheet writes the chart again, for example after you change it or the cells it shows',
    'No PivotCharts, and no calculated fields in PivotTables',
    'No spelling check',
    'Remove password protection before opening an encrypted workbook',
  ],
  faq: [
    {
      q: 'Can I open macro-enabled workbooks (.xlsm)?',
      a: 'Yes. Kition Sheet opens and saves .xlsm files. It preserves the VBA project without running macros.',
    },
    {
      q: 'Will my Excel formulas still work?',
      a: 'Most will. The engine covers most Excel functions, including dynamic arrays, XLOOKUP and LAMBDA. Some are missing, such as GETPIVOTDATA and the FORECAST.ETS family, and the CUBE functions return #N/A.',
    },
    {
      q: 'Can it open old .xls files?',
      a: 'Yes. You can view an .xls workbook and save a .ksheet copy to edit.',
    },
    {
      q: 'Can it open password-protected workbooks?',
      a: 'Not yet. It recognises an encrypted workbook and tells you to remove the password in Excel and try again.',
    },
    {
      q: 'Can my AI change my spreadsheet without me seeing it?',
      a: 'The agent edits through the same commands as the editor, and you see the result in the file. You can also ask the agent to work in a draft, which leaves the file untouched until you merge it.',
    },
    {
      q: 'Can I export a PDF or CSV?',
      a: 'Yes. File › Export writes the workbook, chosen sheets or the selection as a PDF laid out by the page setup, or the active sheet as CSV, a web page or a picture, as a new file next to the workbook. Your AI can export the same way.',
    },
    {
      q: 'What does it cost?',
      a: 'Kition Sheet is free in the Kition desktop app.',
    },
  ],
  sources: [
    'kition-sheet kit.json exports, agent.export; crates/engine/engine/src/cmd/file.rs (file.export: PDF as Print lays it out, one sheet as CSV or HTML)',
    'kition-sheet web/src/exportFile.ts, web/src/App.tsx (File › Export scopes, Save as Kition Sheet)',
    'kition-sheet cases/regressions/issue-export-through-host, issue-export-bytes; bindings/headless/tests/export.rs',
    'kition-sheet kit.json (workbook formats and agent drafts)',
    'kition-sheet README.md (P0 features)',
    'kition-sheet crates/engine/functions/src/*.rs + crates/engine/calc/src/eval.rs SPECIAL_FUNCTIONS (the functions by name; CUBE functions are stubs)',
    'kition-sheet crates/engine/engine/src/cmd/spelling.rs (no word list in a hosted or web session), crates/engine/engine/src/cmd/drawing.rs (trendline, errorBars, axes)',
    'kition-sheet docs/parity/function-parity.md (missing functions, formula language)',
    'kition-sheet crates/engine/engine/src/cmd/*.rs (params of chart.insert, conditionalFormat.apply, data.sort, data.validation, pivot.insert, pivot.addField, data.goalSeek, sparkline.insert)',
    'kition-sheet crates/engine/model/src/features.rs ChartKind; crates/formats/xlsx/src/chart.rs, crates/formats/xlsx/src/chartex.rs, crates/formats/xlsx/src/tests/roundtrip.rs',
    'kition-sheet docs/parity/file-format-parity.md, docs/gaps.md, docs/parity/chart-parity.md',
    'kition-sheet README.md (view-only formats and .xlsm macro preservation)',
    'kition-sheet agent/checks.json, agent/guide.md, cases/sheet.agent.draft/east-update/case.yaml',
  ],
}
