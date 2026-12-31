// cad: what the kit is, for the Info tab of its showcase page (/showcase/cad/info). The
// shape and the rules are in index.mjs.

export default {
  id: 'cad',
  verb: 'Engineer.',
  pitch:
    'A 2D drafting editor for DXF drawings, with a command line that takes command names and short aliases. Draw, modify, dimension, hatch and organise layers and blocks on a canvas, or ask your AI to do it on the same drawing. It is an early preview for everyday 2D drafting: objects of other programs it does not model stay in the file, but you cannot see or edit them.',
  forWho: 'Drafters, makers and engineers who work in 2D DXF drawings and want an AI that can read and edit them.',
  features: [
    {
      title: 'Drawing',
      lead: 'The 2D geometry a drafter reaches for every day, drawn with the mouse or typed at the command line.',
      items: [
        'Lines, polylines, rays, construction lines and 3D polylines',
        'Circles (centre-radius, 2-point, 3-point, tangent-tangent-radius), arcs in every standard variant, ellipses, elliptical arcs and splines',
        'Rectangles, polygons, donuts, helices, revision clouds and wipeouts',
        'Points, divide and measure, centre marks and centre lines',
        'Hatch with built-in patterns (ANSI, brick, earth, grass, solid fill and more), gradient fill, boundary and region',
      ],
    },
    {
      title: 'Modify',
      lead: 'Change existing geometry the way a CAD user expects.',
      items: [
        'Move, copy, rotate, scale, mirror, stretch and align',
        'Offset, trim, extend, fillet, chamfer, break, join, lengthen, blend and reverse',
        'Rectangular, polar and path arrays',
        'Grips for move, stretch, rotate, scale and mirror; quick select and find',
        'Explode, delete duplicate objects (OVERKILL), draw order and groups',
        'Undo and redo; an AI undo takes back only its own steps',
      ],
    },
    {
      title: 'Dimensions and annotation',
      lead: 'Measure and label a drawing with associative dimensions and text.',
      items: [
        'Linear (horizontal, vertical, rotated), aligned, radius, diameter, angular, 3-point angular, arc length and ordinate dimensions',
        'Continue, baseline and quick dimensions; dimension spacing, text moves and overrides',
        'Dimension styles you can create, rename, set current and override',
        'Single-line and multiline text with text styles, leaders, multileaders and their styles',
        'Tables with merged cells, and table styles',
        'Comments on an object or at a point, with replies, kept in the .kcad file or beside the .dxf',
      ],
    },
    {
      title: 'Layers, linetypes and properties',
      lead: 'Keep a drawing organised and control how each object looks.',
      items: [
        'A layers panel to add, rename and delete layers, set the current one, turn layers on, off, frozen or locked, and set colour, linetype and lineweight',
        'Layer tools: isolate, freeze, lock, match, merge, delete, and saved layer states',
        'Built-in linetypes (dashed, center, hidden, phantom, dot and others) with linetype scale',
        'Colour (index and true colour), lineweight, transparency and match properties',
        'A properties panel for the selection: layer, colour, linetype, lineweight and transparency, and each object’s geometry, text or pattern',
      ],
    },
    {
      title: 'Blocks, layouts and constraints',
      lead: 'Reuse parts, set up sheets, and lock down design intent.',
      items: [
        'Define blocks, insert them, write them out, and purge unused ones',
        'Attribute definitions, attribute editing and syncing, and the block attribute manager',
        'Paper-space layouts on tabs, with viewports, page setup and plot style tables',
        'Geometric constraints (coincident, parallel, perpendicular, tangent, equal, fix and more) and dimensional constraints',
      ],
    },
    {
      title: 'Drafting aids and inquiry',
      lead: 'Place points precisely and ask the drawing questions.',
      items: [
        'Grid, snap, ortho, polar tracking, object snaps and object snap tracking from the status bar',
        'Dynamic input at the cursor, and typed point entry, including FROM, midpoint between two points and .x/.y point filters',
        'Distance, ID point, list, area, count, mass properties and a calculator',
        'Units, limits and system variables (SETVAR, GETVAR)',
      ],
    },
  ],
  formats: [
    { ext: 'kcad', open: true, save: true, note: 'Kition CAD drawing, with its comments' },
    {
      ext: 'dxf',
      open: true,
      save: true,
      note:
        'Reads ASCII DXF from R12 on and binary DXF from R13 on; saves ASCII DXF R2000. Common 2D objects, layers, linetypes, styles, blocks, dimensions, hatches, groups and named views keep through save and reopen. Object types it does not model (MLINE, MULTILEADER, 3D solids, regions, proxies) are written back but not drawn. A multileader you add is saved as a leader with its text.',
    },
    { ext: 'pdf', open: false, save: true, note: 'Export only, from File › Export…: the drawing with a page setup.' },
    { ext: 'svg', open: false, save: true, note: 'Export only, from File › Export…: the drawing framed to its extents.' },
    { ext: 'png', open: false, save: true, note: 'Export only, from File › Export…: the drawing as a picture, 2400 × 1600 pixels or at a scale you choose.' },
  ],
  prompts: [
    {
      ask: 'Put every circle in plan.dxf on a new green layer called Holes.',
      does: 'Lists the circles with `object.query`, makes the layer with `layer.add`, then moves them to it with `object.set`.',
    },
    {
      ask: 'Add a horizontal dimension along the bottom edge of the rectangle.',
      does: 'Reads the corner points with `object.query` and places a linear `dimension.add` between the two on that edge.',
    },
    {
      ask: 'Draw a flange: a 100 mm circle with six 8 mm bolt holes evenly spaced on an 80 mm circle.',
      does: 'Draws the circles with `circle.add` and spreads the bolt hole round the centre with a polar `object.array`.',
    },
    {
      ask: 'Check this drawing and fix anything that is broken.',
      does: 'Runs `cad_check`, repairs the database findings with `file.audit` and erases the zero-length lines and blank text it reports with `edit.delete`.',
    },
    {
      ask: 'As a draft for me to review, add a 50 x 20 title box in the bottom-right corner with the text "Rev A".',
      does: 'Draws a closed `polyline.add` and a `text.add` in a draft, leaving the drawing itself unchanged until you merge it.',
    },
  ],
  agentChecks: [
    'A drawing check for missing layers, linetypes, styles and blocks, dangling references, duplicate handles, zero-length or degenerate objects, unresolved external references, stray far-away objects, hidden layers, substituted fonts, empty text and overridden dimension text.',
    'Many findings come with the exact command that fixes them; `file.audit` with `fix: true` repairs every database finding at once.',
    'A rendered picture of the drawing, so the AI can look at what it drew before it answers.',
    'Drafts: the AI can work in a draft across several messages while your drawing stays as it was; only you merge or discard it.',
  ],
  switchingFrom: [
    {
      from: 'AutoCAD',
      line: 'Opens and saves DXF files, and takes commands such as LINE, TRIM and OFFSET, and aliases such as L, C and PL, at a command line.',
    },
  ],
  limits: [
    'Open and save .kcad and .dxf drawings only. Convert DWG to DXF first. DXF is always saved as R2000 ASCII.',
    'Object types the editor does not model, such as MLINE, other programs’ MULTILEADER, 3D solids and regions, are kept in a DXF but not drawn or edited. What a save leaves out, such as other programs’ extended data and some dimension settings, is listed before the first save, and a file CAD could not read whole is not saved over.',
    'SHX fonts are drawn with a substitute, and an attached image shows as an empty frame.',
    'No external references (xrefs can be read but not loaded), block editor, dynamic blocks or 3D modelling.',
  ],
  faq: [
    {
      q: 'Can it open DWG files?',
      a: 'No. Kition CAD opens and saves .kcad and .dxf drawings. Save a DWG as DXF in the program that made it first.',
    },
    {
      q: 'Will AutoCAD open the DXF files it saves?',
      a: 'It saves ASCII DXF R2000, a version AutoCAD and most CAD programs read.',
    },
    {
      q: 'Is anything lost when I open and save someone else’s drawing?',
      a: 'It can be. Common 2D objects, layers, styles, blocks, dimensions and hatches are kept, and object types it does not model, such as multilines and 3D solids, are written back as they were read. What the save leaves out, such as other programs’ extended data and some dimension settings, is listed before the first save, and a file CAD could not read whole is not saved over. 3D meshes become 3D faces.',
    },
    {
      q: 'Does it have a command line?',
      a: 'Yes. It takes command names such as LINE, TRIM, OFFSET and DIMLINEAR, and short aliases such as L and C. Your AI edits the same drawing with a set of commands of its own.',
    },
    {
      q: 'Can it do 3D?',
      a: 'No. It is a 2D drafting tool. 3D faces and 3D polylines in a DXF are kept, but there is no 3D modelling or 3D view.',
    },
    {
      q: 'What does it cost?',
      a: 'It is free in the Kition desktop app.',
    },
  ],
  sources: [
    'kition-cad kit.json (formats: kcad and dxf; exports pdf, svg, png; agent prefix cad)',
    'kition-cad bindings/wasm/src/lib.rs (DXF support; PNG size and scale)',
    'kition-cad crates/formats/io/src/dxf_read.rs (entity types read; others kept as Unknown)',
    'kition-cad crates/formats/io/src/dxf_write.rs (R2000 AC1015; Unknown written back with its tags; MLeader written as LEADER+MTEXT; VIEW/UCS/GROUP/true colour written)',
    'kition-cad crates/formats/dxf/src/lib.rs (ASCII and binary parse; UTF-8, else the code page the file names)',
    'kition-cad crates/formats/io/tests/tables_objects_roundtrip.rs, crates/formats/io/tests/passthrough_image_roundtrip.rs, crates/formats/io/tests/unknown_entities_roundtrip.rs',
    'kition-cad crates/engine/doc/src/entity.rs (dimension kinds), crates/engine/doc/src/library.rs (linetypes, hatch patterns)',
    'kition-cad crates/engine/engine/src/pointmod.rs (FROM, M2P, point filters)',
    'kition-cad crates/render/render/src/lib.rs (images drawn as a crossed frame)',
    'kition-cad agent/checks.json, agent/guide.md (check codes, tools, undo scope)',
    'kition-cad cases/cad.agent.draft (draft leaves the file unchanged)',
    'kition-cad web/src/App.tsx (autosave), web/src/LayersPanel.tsx, web/src/PropertiesPanel.tsx, web/src/StatusBar.tsx, web/src/DynamicTooltip.tsx, web/src/CommentPins.tsx (panels, drafting modes, comments)',
    'kition-cad docs/gaps.md, docs/format.md, docs/parity/file-format-parity.md (code pages, meshes, SHX, xrefs)',
    'kition 0.2.6 kit over kition mcp, 2026-12-22 (every prompt, every export, a DXF with unmodelled objects saved and read back)',
  ],
}
