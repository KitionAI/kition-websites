// mockup: what the kit is, for the Info tab of its showcase page (/showcase/mockup/info). The
// shape and the rules are in index.mjs.

export default {
  id: 'mockup',
  verb: 'Prototype.',
  pitch:
    'Design websites, app screens and click-through prototypes on an infinite canvas. Build with frames, auto layout, components with variants, styles and variables, then wire screens together and present them. Your AI works on the same file: it reads the layers, builds and changes screens, and checks the result for overflowing text, low contrast and broken links.',
  forWho: 'Product and UI designers, and the people who hand designs to developers.',
  features: [
    {
      title: 'Frames, shapes and vectors',
      lead: 'Lay out screens with frames and draw everything inside them.',
      items: [
        'Frames with device presets, sections, groups, masks and slices',
        'Rectangles, ellipses, polygons, stars, lines and arrows',
        'Pen and pencil, with point editing: bend, cut, lasso, eraser and width tools',
        'Boolean union, subtract, intersect and exclude, plus flatten and Shape Builder',
        'Variable-width strokes with width profiles, and brush strokes',
        'Align, distribute, tidy up and round layers to whole pixels',
      ],
    },
    {
      title: 'Auto layout',
      lead: 'Frames that size and space their contents for you.',
      items: [
        'Horizontal, vertical and grid auto layout',
        'Padding, gap and alignment on the frame; children hug, fill or stay fixed',
        'Grid tracks sized as fixed, hug or fill',
        'Suggest auto layout: picks the direction that fits what you have already placed',
        'Layout grids on frames',
      ],
    },
    {
      title: 'Components, styles and variables',
      lead: 'Build a design system once and reuse it everywhere.',
      items: [
        'Components and component sets with variants',
        'Component properties: boolean, text, instance swap, variant and slot',
        'Instances keep their overrides; swap, reset or detach them',
        'Paint, text, effect and grid styles',
        'Color, number, string and boolean variables in collections with modes, bound to layer properties',
        'Variables import from JSON and export as JSON, CSS or Dart; publish a file as a library and use it in other files',
      ],
    },
    {
      title: 'Fills, text and effects',
      lead: 'Style every layer the way it will ship.',
      items: [
        'Solid, linear, radial, angular and diamond gradient, image, looping video and pattern fills',
        'Blend modes, including pass-through',
        'Drop shadow, inner shadow, layer blur, background blur, noise, texture and glass effects',
        'Text styles, bulleted and numbered lists, case, decoration and text on a path',
        'Image adjustments (exposure, contrast, saturation, temperature and more) with presets',
      ],
    },
    {
      title: 'Prototyping',
      lead: 'Turn static screens into a flow you can click through.',
      items: [
        'Triggers: click, hover, press, drag, mouse enter, leave, down and up, after delay, key press',
        'Actions such as navigate, back, scroll to, overlays, open link, change to, set variable and conditionals',
        'Transitions such as Smart Animate, push and slide',
        'Preset easings, custom bezier curves and springs',
        'Named flows and a player that presents them',
      ],
    },
    {
      title: 'Developer handoff',
      lead: 'Dev Mode shows developers what they need to build the screen.',
      items: [
        'Inspect properties, colors and assets of any layer',
        'Code for a layer in CSS, HTML, React, Vue, Tailwind, SwiftUI, Jetpack Compose, ArkUI and Leptos, in px or rem',
        'Measurements, annotations and links to dev resources',
        'Mark frames ready for development and compare what changed',
        'Version history: save a version and go back to it',
      ],
    },
  ],
  formats: [
    {
      ext: 'kmockup',
      open: true,
      save: true,
      note: 'The native format, with pages, layers, components, styles, variables and prototypes. Undo history is not in it, and Kition keeps pictures and video placed in the editor separately.',
    },
    {
      ext: 'fig',
      open: true,
      save: true,
      exports: true,
      note: 'Opens read-only, best effort: layers, auto layout, components and instances, styles, variables and prototype links come across. Saving to .fig is an experimental export, and other apps may not open every file.',
    },
    {
      ext: 'sketch',
      open: true,
      save: false,
      note: 'Opens read-only, best effort, for files from Sketch 48 and newer: artboards, symbols as components with overrides, shared styles, Color Variables and prototype links. Older files are refused with a message to resave them.',
    },
    {
      ext: 'svg',
      open: false,
      save: true,
      note: 'Exports layers as SVG. SVG files can also be imported into a design as editable shapes and text.',
    },
    { ext: 'png', open: false, save: true, note: 'Exports layers or pages at 1x, 2x, 3x or a scale of your own, up to 33 million pixels: a larger picture is scaled down. PNG, JPG, GIF and WebP images can be placed in a design.' },
    { ext: 'jpg', open: false, save: true, note: 'Exports layers or pages as JPEG, at the same sizes as PNG.' },
    { ext: 'webp', open: false, save: true, note: 'Exports layers or pages as WebP, at the same sizes as PNG.' },
    { ext: 'pdf', open: false, save: true, note: 'Exports frames as PDF, with optional bleed, crop marks, bleed marks and CMYK color.' },
    { ext: 'xml', open: false, save: true, note: 'Exports layers as an Android Vector Drawable.' },
    { ext: 'mp4', open: false, save: true, note: 'Exports a prototype as video, from its first flow or a frame you choose, with its timers, transitions and video.' },
  ],
  prompts: [
    {
      ask: 'Make a primary button with the label "Get started", 24 px side padding, and turn it into a component.',
      does: 'Creates an auto layout frame with its padding and label using `node.add`, styles the text with `text.style`, then runs `component.add`.',
    },
    {
      ask: 'Add a secondary button as a variant and put both on the settings screen.',
      does: 'Builds the second button, joins the two with `component.combineVariants`, places instances with `instance.add` and changes their labels with `edit.replace`.',
    },
    {
      ask: 'Make a dark copy of the pricing screen.',
      does: 'Copies the screen with `edit.duplicate`, changes its fills with `node.set` and its text colors with `text.style`, then runs the kit check to find text with too little contrast.',
    },
    {
      ask: 'Put our product clip behind the title and give me a four-second video.',
      does: 'Fills a layer with the clip using `image.place`, sets the title over it, and exports the frame as an MP4 with the clip looping.',
    },
    {
      ask: 'Check this screen for problems and fix what you can.',
      does: 'Runs the kit check, fixes what it found, such as text too tall for its box or a layer off whole pixels with `node.set` and a leftover empty frame with `edit.delete`, and checks again.',
    },
  ],
  agentChecks: [
    'Finds text that overflows or is cut off, contrast under WCAG AA, layers off whole pixels or outside their clip, and empty frames and components',
    'Finds missing components, images, styles, variables and fonts, and prototype links or flows that point at layers no longer there',
    'Each finding names the layer and its page, so the agent can fix it and check again',
    'Renders a preview of a page or a single layer so the agent can look at what it made. Its edits can go to a draft, which only you merge or discard',
  ],
  switchingFrom: [
    {
      from: 'Figma',
      line: 'Opens your .fig files with layers, auto layout, components, variants, variables and prototype links, best effort.',
    },
    {
      from: 'Sketch',
      line: 'Opens .sketch files from Sketch 48 and newer, with symbols as components, shared styles, Color Variables and prototype links.',
    },
  ],
  limits: [
    'A .kdesign file made when this kit was called Design does not open as it is: Kition Desktop makes a .kmockup file with the same content beside it when you open it, and leaves the old file unchanged. Opening the old file again opens that copy.',
    'Prototype links, variables, libraries and Dev Mode code are yours to make in the editor; the AI does not. It works on .kmockup files, not on a .fig or .sketch.',
    '.fig and .sketch files open read-only, best effort; save them as a .kmockup file to edit. Export to .fig is experimental.',
    'Text is laid out again on open, and a font that neither the kit nor your computer has is drawn with a substitute, so text can wrap differently; the check reports substituted fonts.',
    'HEIC images cannot be placed, video fills play without sound in the player, and plug-ins do not run.',
    'Connectors, tables and other whiteboard layers in .fig files come in as the closest frames, text and vectors, with a warning.',
  ],
  faq: [
    {
      q: 'Can I open Figma files?',
      a: 'Yes, .fig files open read-only on a best-effort basis: pages, layers, auto layout, components and instances, styles, variables and prototype links come across. Anything left out is listed in a warning. Save the file as a .kmockup file to edit it.',
    },
    {
      q: 'Can I open Sketch files?',
      a: 'Yes, files saved by Sketch 48 and newer. Symbols become components with their overrides, and shared styles, Color Variables and prototype links come across. Older Sketch files are refused with a message asking you to resave them in a newer Sketch.',
    },
    {
      q: 'Can I save back to .fig?',
      a: 'There is an experimental .fig export in the Export dialog. It writes layers, components, instances, styles, variables and prototype interactions, but other apps may not open every exported file. Your work stays in .kmockup.',
    },
    {
      q: 'Does it support auto layout, variants and variables?',
      a: 'Yes. Auto layout runs horizontally, vertically or as a grid. Components can have variants and boolean, text, instance-swap, variant and slot properties. Variables can be color, number, string or boolean, with modes such as light and dark.',
    },
    {
      q: 'Can I build clickable prototypes?',
      a: 'Yes. Add interactions with triggers such as click, hover and after delay, and actions that include conditionals and setting variables. Choose a transition such as Smart Animate, group screens into flows and present them in the player.',
    },
    {
      q: 'How much does it cost?',
      a: 'Mockup is free in the Kition desktop app.',
    },
  ],
  sources: [
    'the kit was renamed from Design to Mockup on 2026-12-28 (repository kition-mockup, ids kit.mockup and .kmockup); the evidence below is the kit as released before, under its old name',
    'kition-mockup d8586f2b kit.json ( kdesign edit, fig and sketch view; exports png, jpg, webp, svg, pdf, xml, fig, mp4); README.md; docs/format.md (no history, no image bytes in the file)',
    'kition-mockup docs/writing-format.md, docs/gaps.md, docs/parity/file-format-parity.md (.fig, .sketch, HEIC, MP4), docs/parity/collaboration-parity.md (no branches)',
    'kition-mockup crates/support/color/src/blend.rs, crates/support/color/src/lib.rs; crates/engine/doc/src/proto.rs, props.rs, styles.rs (triggers, actions, transitions, easings, effects, variable types)',
    'kition-mockup agent/checks.json, agent/guide.md (checks, tools, what an agent does not do here)',
    'kition-mockup web/src/menus/catalog.ts, invoke.ts, saveAsDesign.ts; web/src/App.tsx, web/src/design/Export.tsx (export); web/src/left/VariablesWindow.tsx, Libraries.tsx; web/src/paint/PaintPicker.tsx, StrokeSettings.tsx; web/src/prototype/Player.tsx; web/src/dev/DevPanel.tsx, store.ts, VersionHistory.tsx',
    'kition-mockup crates/formats/format/src/fig/, crates/formats/format/src/sketch/ (importers; sketch/tests.rs, the refusal of older files)',
    'kition-websites content/generated/commands/design.json (agent and editor-only commands, under the kit’s released name); content/generated/viewer-formats/viewer-formats.json',
    'the published kit over kition mcp, 2026-12-22: every prompt on this page, exports to all eight formats, a draft, HEIC and .fig refused; the published editor engine: menus, .fig opening',
  ],
}
