// vector: what the kit is, for the Info tab of its showcase page (/showcase/vector/info). The
// shape and the rules are in index.mjs.

export default {
  id: 'vector',
  verb: 'Illustrate.',
  pitch:
    'Draw logos, icons and illustrations with the Pen, shape tools, Pathfinder and live effects. Vector opens your SVG, Illustrator .ai and EPS files with their layers and editable type, and saves .svg or .kvector files. Your AI agent can draw and edit the same file with you, then check it for problems.',
  forWho: 'Illustrators, brand and logo designers, and anyone who draws icons or graphics as vectors.',
  features: [
    {
      title: 'Drawing and paths',
      lead: 'Draw with the tools and names you already know, then edit every anchor.',
      items: [
        'Selection, drawing, type and reshaping tools on one tool rail, with the usual shortcuts (V, A, P and the rest)',
        'Pen, Curvature, Pencil, Paintbrush, Blob Brush and the Shaper tool',
        'Rectangle, rounded rectangle, ellipse, polygon, star, line, arc, spiral, rectangular and polar grids, and flare',
        'Add, delete and convert anchors; join, average, simplify and reverse paths',
        'Scissors, Knife, Path Eraser and Eraser to cut and erase',
        'Width tool for variable-width strokes, with width profiles',
      ],
    },
    {
      title: 'Combine and reshape',
      lead: 'Build complex shapes from simple ones and bend art into new forms.',
      items: [
        'Pathfinder: Unite, Minus Front, Minus Back, Intersect, Exclude, Divide, Trim, Merge, Crop and Outline',
        'Shape Builder and Region Paint for merging and filling regions',
        'Compound paths and clipping masks',
        'Offset Path, Outline Stroke and Simplify',
        'Envelope Distort (warp, mesh or top object), Pin Warp, and the Warp, Twirl, Pucker, Bloat, Scallop, Crystallize and Wrinkle tools',
      ],
    },
    {
      title: 'Color and paint',
      lead: 'Fill and stroke with solid colors, gradients, meshes and patterns, and convert the colors of whole selections.',
      items: [
        'Swatches with spot and global colors, in color groups',
        'Linear, radial and freeform gradients, gradient meshes and pattern fills',
        'Opacity and blend modes',
        'Several fills and strokes on one object, saved as graphic styles, through your AI',
        'Convert colors to CMYK, RGB or grayscale, and invert, balance, saturate or blend them',
        'Switch a document between RGB and CMYK with a rendering intent',
      ],
    },
    {
      title: 'Type',
      lead: 'Set editable type for posters, logos and labels.',
      items: [
        'Point type, area type and type on a path, horizontal or vertical',
        'Text threaded across several frames',
        'Character and Paragraph panels, and text wrap around objects',
        'Change case, smart punctuation and Create Outlines to turn type into shapes',
      ],
    },
    {
      title: 'Arrange and repeat',
      lead: 'Lay out art across artboards and keep large files organized.',
      items: [
        'Multiple artboards, each with its own name and size',
        'Layers and sublayers you can hide, lock, merge and reorder',
        'Align and distribute to the selection, the artboard or a key object',
        'Move, rotate, scale, reflect and shear, or Transform Each',
        'Repeat art in a radial, grid or mirror pattern, and blend between shapes',
        'Select Same fill, stroke, opacity, font and more',
      ],
    },
    {
      title: 'Live effects and tracing',
      lead: 'Add effects that stay editable, and turn images into paths.',
      items: [
        'Warp styles such as Arc, Flag, Wave and Fisheye',
        'Distort & Transform: Pucker & Bloat, Roughen, Transform, Tweak, Twist and Zig Zag',
        'Drop Shadow, Inner Glow, Outer Glow, Feather, Round Corners and Scribble',
        'Raster filters, including Gaussian Blur, Unsharp Mask, Color Halftone, Stained Glass and brush-stroke looks',
        'An early 3D Revolve effect',
        'Image Trace turns an embedded image into vector paths you can edit',
      ],
    },
  ],
  formats: [
    {
      ext: 'kvector',
      open: true,
      save: true,
      note: 'Vector’s own format. Keeps everything you make in Vector; Kition keeps the pixels of pictures placed in the editor separately, so hand on an .svg.',
    },
    {
      ext: 'svg',
      open: true,
      save: true,
      note: 'Opens with layers, groups, gradients, masks, symbols, patterns and editable text; basic shapes come in as live shapes. New drawings are .svg files, and an SVG Vector wrote saves as itself. An SVG from another program, or one changed outside Vector, opens as artwork and your work saves as a .kvector, never over that SVG. File › Export… writes SVG copies of every artboard, one artboard or the selection.',
    },
    {
      ext: 'ai',
      open: true,
      save: true,
      exports: true,
      note: "Reads Illustrator's layers, groups, clipping, gradients, patterns and editable type. Live effects and brushes come in as their drawn look; files with symbols open from their PDF page, with a warning. Export writes .ai copies that other programs open as plain art.",
    },
    {
      ext: 'eps',
      open: true,
      save: true,
      exports: true,
      note: 'Illustrator EPS opens with its layers; other EPS files run through a built-in PostScript interpreter. CID-keyed Chinese, Japanese and Korean type is not read. Export writes .eps copies.',
    },
    { ext: 'pdf', open: false, save: true, note: 'Export only, from File › Export…: a page per artboard, one artboard, or the selection.' },
    { ext: 'png', open: false, save: true, note: 'Export only, from File › Export…: every artboard (a file each), one artboard or the selection, at the size you choose, with or without a background.' },
    ...['jpg', 'webp', 'gif', 'tiff', 'bmp', 'tga'].map((ext) => ({ ext, open: false, save: true, note: 'Export only, from File › Export…: every artboard, one artboard or the selection as a picture.' })),
    { ext: 'svgz', open: false, save: true, note: 'Export only, from File › Export…: compressed SVG.' },
    ...['psd', 'dxf', 'emf', 'wmf', 'txt'].map((ext) => ({ ext, open: false, save: true, note: 'Export only, from File › Export…: a copy for another program' + (ext === 'txt' ? ' (the text only).' : '.') })),
  ],
  prompts: [
    {
      ask: 'Make a 1080 × 1080 badge: a rounded purple rectangle with "Open Day" centred on it.',
      does: 'Sizes the artboard with `artboard.setProps`, draws the shape with `shape.rectangle`, sets the type with `text.add` and centres both with `arrange.align`.',
    },
    {
      ask: 'Merge these three circles into one shape.',
      does: 'Finds the circles in the drawing and joins them with `object.combine` (`operation: union`), which answers the id of the new shape.',
    },
    {
      ask: 'Change every orange in this logo to our brand blue, #1f5fff.',
      does: 'Reads which objects are orange and gives them the new fill with `object.setProps`, all in one call.',
    },
    {
      ask: 'Turn this logo into a symbol and put a small one on a new square artboard.',
      does: 'Makes the symbol with `symbol.new`, adds the artboard with `artboard.new` and places an instance with `symbol.place`. All instances share one drawing.',
    },
    {
      ask: 'Check this file before I send it to the printer.',
      does: 'Runs the check and fixes what it finds, for example moving art that sits off every artboard back onto it with `object.transform`.',
    },
  ],
  agentChecks: [
    'The check reports missing images, symbols, linked files and graphic styles, art off every artboard, no artboard at all, substituted fonts and missing glyphs, and empty groups, empty text and stray points.',
    'For empty groups, empty text and stray points, the check gives the exact `edit.delete` step that removes them.',
    'The agent can render a preview of the drawing to look at its result, and read every artboard, layer and object with its bounds, fill and stroke.',
    'The agent can work in a draft that leaves your file as it is until you merge it; only you can merge. Its undo takes back only its own steps, never yours.',
  ],
  switchingFrom: [
    {
      from: 'Illustrator',
      line: 'Opens your .ai and EPS files with their layers, groups and editable type, and uses the tool names and menus you know: Pen, Shape Builder, Pathfinder, Envelope Distort, Image Trace.',
    },
  ],
  limits: [
    'Drawings save as .svg or .kvector. Illustrator and EPS files open for viewing; File › Export… writes .ai and .eps copies.',
    'Your AI works on .svg and .kvector drawings, not on .ai or EPS files, and it edits an SVG from another program only in a draft for you to review. Live effects, Image Trace, repeats, blends, envelopes and meshes are yours, in the editor.',
    'Some real-world .ai files open with their layer structure flattened or split into extra layers, and guides are not kept. Large .ai files can be slow to open.',
    'The editor has no panel for symbols or graphic styles yet: your AI makes and applies them. Recolor Artwork, opacity masks, character and paragraph styles, graphs and the perspective grid are not in the editor yet.',
    'Not all raster filters are there yet: the Artistic and Sketch groups and an effect gallery are missing. 3D is limited to an early Revolve effect.',
  ],
  faq: [
    {
      q: 'Can Kition vector open Adobe Illustrator files?',
      a: "Yes. It opens .ai and EPS files and reads Illustrator's own editing data: layers and sublayers, groups, clipping, gradients, patterns and editable type. Live effects and brushes come in as their drawn look, and some files lose part of their layer structure.",
    },
    {
      q: 'Can I save my work as .ai or SVG?',
      a: 'The .ai file opens for viewing and is not changed; your work saves as .svg or .kvector. File › Export… writes copies of every artboard, one artboard or the selection as new files next to the drawing, in SVG, PDF, AI, EPS, PNG and other formats. Your AI can export to the same formats.',
    },
    {
      q: 'Does it work with CMYK and spot colors?',
      a: 'Yes. You can switch a document between RGB and CMYK with a rendering intent, use spot color swatches, and convert selected colors to CMYK, RGB or grayscale.',
    },
    {
      q: 'Can my AI agent draw and edit vector files?',
      a: 'Yes. The agent can draw shapes and paths, set type, place pictures, align objects, combine paths and change colors. It can check the file for problems and look at a preview of the result.',
    },
    {
      q: 'Is Kition vector free?',
      a: 'Yes, it is free in the Kition desktop app.',
    },
  ],
  sources: [
    'kition-vector 9b8ef99c4 kit.json, README.md, features.yaml, docs/gaps.md, docs/format.md, docs/parity/file-format-parity.md, docs/parity/effects-parity.md',
    'kition-vector web/src/menus/hidden.ts (what the menus leave out), web/src/vector.ts (HIDDEN_TOOLS), crates/engine/tools/src/catalog.rs, web/src/HomeTab.tsx, web/src/App.tsx, web/src/layers/LayersPanel.tsx, web/src/artboards/ArtboardsPanel.tsx, web/src/type/TypePanels.tsx',
    'kition-vector web/src/io/exportOptions.ts, web/src/exporting.ts, crates/engine/engine/src/cmd/fileio/export.rs (File › Export… and file.export)',
    'kition-vector bindings/wasm/src/lib.rs, bindings/wasm/src/files.rs, bindings/wasm/agent-commands.json',
    'kition-vector crates/engine/effects/src/lib.rs, crates/engine/engine/src/cmd/rasterfx.rs, crates/support/color/src/blend.rs',
    'kition-vector crates/engine/engine/src/cmd/fileio/tests_aiimport.rs, crates/formats/eps/src/lib.rs (.ai and EPS import)',
    'kition-vector crates/formats/svg/tests/import_live.rs, symbols_layers.rs, import_text.rs, gradients.rs, mask_options.rs, basic_shapes.rs (SVG import)',
    'kition-vector agent/checks.json, agent/guide.md',
    'kition-websites content/generated/commands/vector.json (agent and editor-only commands); content/generated/viewer-formats/viewer-formats.json',
    'the published kit over kition mcp, 2026-12-22: every prompt on this page, exports, a draft, saving SVG files from other programs; the published editor engine: menus, .ai and .eps opening',
  ],
}
