// slide: what the kit is, for the Info tab of its showcase page (/showcase/slide/info). The
// shape and the rules are in index.mjs.

export default {
  id: 'slide',
  verb: 'Present.',
  pitch:
    'Kition slide opens your PowerPoint files and saves them back as .pptx, with masters, layouts, themes, transitions and animations kept. ' +
    'Edit slides yourself with a ribbon you already know, or ask your AI to build and fix them with the same commands. ' +
    'It is free in the Kition desktop app.',
  forWho: 'People who make and present slides, and want their AI to do the slide work in real .pptx files.',
  features: [
    {
      title: 'Slides and layouts',
      lead: 'Build the structure of a talk and keep it organized.',
      items: [
        'New slides from the file’s own masters and layouts (Title Slide, Title and Content, Blank and the rest)',
        'Duplicate, move, hide and delete slides; group them into sections',
        'Turn a plain-text outline into slides: one slide per line, indented lines become bullets',
        'Speaker notes on every slide',
        'Slide Master view: add, rename and delete layouts, insert placeholders',
      ],
    },
    {
      title: 'Text and formatting',
      lead: 'Format text the way you do in PowerPoint.',
      items: [
        'Font, size, colour, highlight, bold, italic, underline, strikethrough, super- and subscript, case and spacing',
        'Text shadow and outline, WordArt with warped text, and Format Painter',
        'Alignment, bullets, numbering, list levels, line spacing, columns and right-to-left text',
        'Autofit that shrinks text to fit its box, plus wrap and inner margins',
        'An accessibility check',
      ],
    },
    {
      title: 'Shapes, pictures and media',
      lead: 'Put anything on a slide and arrange it precisely.',
      items: [
        'Preset shapes, freeform paths and connectors; resize, rotate, flip and adjust them',
        'Fill, outline, shadow, glow, soft edges and reflection; merge shapes (union, combine, fragment, intersect, subtract)',
        'Pictures with crop, colour corrections and alt text',
        'Audio and video clips with trim, fades, volume, looping, autoplay and poster frames; they play in the editor’s media pane',
        'Align, distribute, group, order and lock objects',
      ],
    },
    {
      title: 'Tables and charts',
      lead: 'Show numbers on the slide without leaving the file.',
      items: [
        'Tables: insert and delete rows and columns, merge and split cells, borders, shading and table styles',
        'Charts: column, bar, line, pie, doughnut, area, scatter and stacked types',
        'Edit a chart’s categories and series data, and change its type',
        'Chart elements including trendlines and error bars, and series on a secondary axis',
      ],
    },
    {
      title: 'Design, transitions and animations',
      lead: 'Give the slides a consistent look and motion.',
      items: [
        'Built-in themes, plus colour schemes, font schemes, backgrounds and slide size',
        'Design Ideas: preview the current slide in each theme and apply one',
        'Slide transitions, including Morph, with options, duration and auto-advance timing',
        'Animation effects (entrance, emphasis, exit and motion paths) with timing, options and Animation Painter',
        'Headers, footers, slide numbers and dates',
      ],
    },
    {
      title: 'Present and review',
      lead: 'Show the slides and collect feedback.',
      items: [
        'Slide show from the start or the current slide, with a presenter panel beside it (next slide and speaker notes)',
        'Transitions, animations, sound and video play in the show, which can go on by itself with rehearsed timings, passes hidden slides and plays custom shows',
        'Comments with replies and resolve, saved in the .pptx file',
        'Export the slides, or some of them, as a PDF, an MP4 video, or PNG or JPEG pictures, or a .kslide as a PowerPoint file, from File › Export',
      ],
    },
  ],
  formats: [
    {
      ext: 'pptx',
      open: true,
      save: true,
      note: 'Masters, layouts, themes, text, shapes, pictures, tables, charts, notes, comments, transitions and animations are read and written back; parts it does not model are kept as they were.',
    },
    {
      ext: 'kslide',
      open: true,
      save: true,
      note: 'Kition slide’s own format; keeps everything the editor models.',
    },
    { ext: 'potx', open: true, save: true, note: 'PowerPoint template: edit the template itself, or start a new .pptx from it' },
    { ext: 'potm', open: true, save: false, note: 'PowerPoint template with macros: open for viewing, or start a new .pptx from it; the macros are left out' },
    { ext: 'pdf', open: false, save: true, note: 'Export only, from File › Export: slides, notes pages or handouts, written as a new file next to the slides.' },
    { ext: 'png', open: false, save: true, note: 'Export only: the current slide, a range or every slide (one file each), at the size you choose.' },
    { ext: 'jpg', open: false, save: true, note: 'Export only: the current slide, a range or every slide (one file each), at the size you choose.' },
    { ext: 'mp4', open: false, save: true, note: 'Export only: the slides as a timed video, with their embedded video and sound.' },
    { ext: 'txt', open: false, save: true, note: 'Export only: an outline of the slides’ text.' },
  ],
  prompts: [
    {
      ask: 'Turn this outline into slides: one slide per topic, bullets underneath.',
      does: 'Runs `slide.fromOutline` with the outline text, then `slide.notes` if you want speaker notes on each slide.',
    },
    {
      ask: 'Add a results slide after slide 3 with a column chart of quarterly revenue.',
      does: 'Adds the slide with `slide.new` on the file’s Title Only layout and puts the chart in with `drawing.insert` using your categories and series.',
    },
    {
      ask: 'Apply the Harbor theme and use Fade on every slide.',
      does: 'Sets the theme with `theme.set`, then `transition.set` and `transition.applyAll` for every slide.',
    },
    {
      ask: 'Fix anything that overflows or sits off the slide, and add alt text to the pictures.',
      does: 'Runs the check, shrinks text to fit its box with `drawing.text`, moves shapes back onto the slide with `drawing.transform` and writes descriptions with `shape.altText`.',
    },
    {
      ask: 'Write short speaker notes for every slide, then hide the backup slides at the end.',
      does: 'Writes each slide’s notes with `slide.notes` and hides the backup slides with `slide.hide`.',
    },
  ],
  agentChecks: [
    'The check reports missing or unreadable pictures and media, text that overflows its box, shapes off the slide, fonts that are not installed, effects too large to draw, empty placeholders and pictures without alt text; many come with a ready fix.',
    'The agent can ask for a picture of any slide and look at what it made.',
    'Inspecting a slide returns design advice: low contrast, text too small to read when presented, weak title hierarchy, sparse slides and loose alignment, each with the commands that change it.',
    'Work can go into a draft for you to review; your file stays unchanged until you merge it, and only you can.',
  ],
  switchingFrom: [
    {
      from: 'PowerPoint',
      line: 'Opens your .pptx files and saves them back as .pptx, keeping masters, layouts, themes, notes, transitions and animations.',
    },
  ],
  limits: [
    'Legacy .ppt, macro-enabled .pptm and .odp files do not open.',
    'Presenter view is a panel on the same screen as the slide, without a timer, and the slide show has no pen, laser pointer or magnifier.',
    'The spelling check only knows a short list of common English misspellings.',
    'Waterfall, funnel, treemap, sunburst, histogram and box charts from another program show as a picture: you can move and resize them, and they stay charts in the file, but their data cannot be edited.',
  ],
  faq: [
    {
      q: 'Can I open and save PowerPoint .pptx files?',
      a: 'Yes. Kition slide opens .pptx and saves back to .pptx. You can also save in its own .kslide format.',
    },
    {
      q: 'Can it open old .ppt files or .pptm files with macros?',
      a: 'No. It opens .pptx and .kslide slides, and .potx and .potm templates. Save older files as .pptx in PowerPoint first. Macro-enabled .pptm files do not open.',
    },
    {
      q: 'Will my slides look the same as in PowerPoint?',
      a: 'Close, not always identical. The biggest differences come from fonts you do not have installed; Kition uses metric-compatible stand-ins for Calibri, Cambria, Arial, Times New Roman and Courier New, and the check tells you when a font was substituted. Some chart layouts and text effects still differ.',
    },
    {
      q: 'Can my AI build slides for me?',
      a: 'Yes. In Kition, your AI uses the same commands as the editor: it adds slides from your layouts, writes text, inserts charts and tables, applies themes and transitions, checks the result and fixes what the check reports. It can work in a draft you review first.',
    },
    {
      q: 'Can I export slides as PDF, video or images?',
      a: 'Yes. File › Export writes the slides as a PDF or an MP4 video, or the current slide, a range or every slide as PNG or JPEG, as new files next to the slides. Your AI can export the same way.',
    },
    {
      q: 'Does it have presenter view?',
      a: 'Yes, as a panel beside the slide with the next slide and your speaker notes. Transitions and animations play in the slide show, step by step as you click, with their sounds and the slides’ video, and the show can go on by itself with the timings you rehearsed.',
    },
  ],
  sources: [
    'kition-slide kit.json exports (pdf, png, jpg, txt through file.export), agent.export; crates/engine/engine/src/cmd/file.rs (file.export without path returns base64 data for a single file)',
    'kition-slide web/src/App.tsx, web/src/exportFiles.ts (File › Export: PDF, MP4, PNG and JPEG of the deck, the current slide or a range)',
    'kition-slide cases/slide.file.export/export-bytes/case.yaml; web/tests/flow.mjs',
    'kition-slide kit.json (formats and exports)',
    'kition-slide README.md, features.yaml (feature status)',
    'kition-slide bindings/wasm/src/files.rs (file.save/saveAs kslide|pptx; file.export pdf|png|jpg|txt)',
    'kition-slide crates/engine/engine/src/cmd/file.rs (file.export params: pdf layout slides|notes|handouts, perPage 1, 2, 3, 4, 6 or 9)',
    'kition-slide crates/formats/pdf/src/lib.rs (raster slide artwork + text layer, links, bookmarks)',
    'kition-slide crates/engine/model/src/anim.rs (transitions and animation effects)',
    'kition-slide crates/engine/model/src/theme.rs (built-in themes); crates/engine/engine/src/cmd/design.rs',
    'kition-slide crates/engine/engine/src/cmd/insert.rs (chart.type, chart.data, chart.options, image.insert), crates/engine/engine/src/cmd/drawing.rs (charts: trendline, errorBars, secondary), crates/engine/engine/src/cmd/review.rs (the spelling word list)',
    'kition-slide crates/engine/engine/src/cmd/merge.rs (shape.merge ops); cmd/slide.rs (slide.fromOutline, slide.notes, sections)',
    'kition-slide crates/formats/format/src/lib.rs (outline_to_slides: unindented line = slide, tab-indented = bullet)',
    'kition-slide crates/formats/pptx/tests/roundtrip.rs, comments.rs (every transition/animation survives; modern + legacy comments)',
    'kition-slide agent/checks.json, agent/guide.md, bindings/wasm/src/check.rs (diagnostic codes and fixes)',
    'kition-slide crates/engine/engine/src/design.rs (design advice: contrast, size, hierarchy, coverage, alignment)',
    'kition-slide cases/slide.agent.draft/closing-slide/case.yaml (draft leaves file unchanged)',
    'kition-slide features.yaml slide.editor.slideshow, slide.show.animations; CHANGELOG.md 0.2.2027010100 (transitions, media, custom shows, timings and hidden slides in the show); docs/gaps.md (no pen, laser pointer or magnifier)',
    'kition-slide web/src/DesignIdeas.tsx (theme previews of current slide)',
    'kition-slide docs/attribution.md (metric-compatible font stand-ins); web/src/chartSeries.ts (trendlines and error bars in the editor)',
    'kition-slide docs/parity/file-format-parity.md, docs/gaps.md (no .ppt/.pptm/.odp, no chartex); CHANGELOG.md 0.2.2026123020 (presentations with a password to open)',
  ],
}
