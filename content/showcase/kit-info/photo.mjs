// photo: what the kit is, for the Info tab of its showcase page (/showcase/photo/info). The
// shape and the rules are in index.mjs.

export default {
  id: 'photo',
  verb: 'Retouch.',
  pitch:
    'A layered image editor that opens your PSD and PSB files and saves them back in the same format. Layers, masks, adjustment layers, type, smart objects and layer styles stay editable. Your AI agent can work on the same file and check the result before you look.',
  forWho: 'Photographers, designers and marketers who edit layered images and want an AI agent to help.',
  features: [
    {
      title: 'Layers and masks',
      lead: 'Build images in layers and change any of them later without losing pixels.',
      items: [
        'Blend modes, plus Pass Through for groups',
        'Layer masks, vector masks and clipping masks',
        'Groups, linked layers and layer locks',
        'Object layers, which are smart objects in a PSD, with stack modes such as Median and Mean',
        'Layer styles: Drop Shadow, Stroke, Inner Shadow, Outer and Inner Glow, Color, Gradient and Pattern Overlay, Bevel and Emboss, Satin',
        'Solid colour, gradient and pattern fill layers',
      ],
    },
    {
      title: 'Adjustments and colour',
      lead: 'Correct tone and colour with adjustment layers you can tweak or switch off at any time.',
      items: [
        'Adjustment layers for Levels, Curves, Hue/Saturation, Color Balance, Black & White, Gradient Map and more',
        'Color Lookup that loads .cube, .3dl and .look files',
        'Shadows/Highlights, Match Color, Replace Color, HDR Toning, and Auto Tone, Auto Contrast and Auto Color',
        'Raw Develop corrections for exposure, white balance and detail, through your AI',
        'RGB, CMYK, Lab and Grayscale documents at 8, 16 or 32 bits per channel',
        'Assign and convert ICC profiles, with Proof Colors and Gamut Warning on the canvas',
      ],
    },
    {
      title: 'Selection',
      lead: 'Pick exactly the pixels you want to change.',
      items: [
        'Marquee, Lasso, Polygonal Lasso and Magnetic Lasso',
        'Magic Wand, Quick Selection and Object Selection',
        'Select Subject, Select Sky, Color Range and Focus Area',
        'Expand, contract, feather, smooth and border a selection; save and load it as a channel',
        'Quick Mask mode for painting a selection',
      ],
    },
    {
      title: 'Retouching and painting',
      lead: 'Clean up photos and paint by hand.',
      items: [
        'Spot Healing Brush, Healing Brush, Patch and Smart Move',
        'Smart Fill, which fills a selection from the picture around it',
        'Clone Stamp, Pattern Stamp and Red Eye removal',
        'Dodge, Burn, Sponge, Blur, Sharpen and Smudge brushes',
        'Brush, Pencil and Mixer Brush, with brush presets and settings',
        'Free Transform to scale, rotate, skew and distort',
      ],
    },
    {
      title: 'Filters',
      lead: 'Filter the pixels of a layer, or an object layer, where filters stay editable.',
      items: [
        'Gaussian, Motion, Surface, Lens and other blurs, plus Tilt-Shift, Iris, Field, Spin and Path Blur',
        'Artistic effects such as Watercolor, Film Grain and Poster Edges, through your AI',
        'Unsharp Mask, Smart Sharpen, Reduce Noise, and Dust and Scratches',
        'Lens Correction and Adaptive Wide Angle',
        'Render filters such as Clouds, Lighting Effects and Lens Flare',
      ],
    },
    {
      title: 'Type and output',
      lead: 'Set text on the image and hand off finished files.',
      items: [
        'Horizontal and vertical point and paragraph text, including Chinese, Japanese and Korean',
        'Warp text, OpenType features, spell check, find and replace',
        'Export the image or one layer as PNG, JPEG, TIFF or WebP, from the File menu or through your AI, while the document keeps its layers',
        'Comments on a layer, an area or a point, kept as notes in a PSD',
      ],
    },
  ],
  formats: [
    {
      ext: 'psd',
      open: true,
      save: true,
      note: 'Pixel, type, shape, smart object, adjustment and fill layers open as editable layers, with masks, styles and groups. Data it does not model is written back as it was. Indexed, Duotone and Bitmap files open flattened and are not saved over. New images are .psd files.',
    },
    {
      ext: 'psb',
      open: true,
      save: true,
      note: 'The large-document version of PSD, with the same layer support. An image over 30,000 px or 2 GB is written as PSB, with a warning.',
    },
    {
      ext: 'kphoto',
      open: true,
      save: true,
      note: "Kition's own format, for when you ask for it. The file does not hold the undo history, and it can leave the pixels to Kition, so hand on a PSD.",
    },
    { ext: 'png', open: false, save: true, note: 'Export only, from File › Export… or through your AI: a flattened copy of the image or the selected layer.' },
    { ext: 'jpg', open: false, save: true, note: 'Export only, from File › Export… or through your AI: a flattened copy of the image or the selected layer.' },
    { ext: 'tiff', open: false, save: true, note: 'Export only, from File › Export… or through your AI: a flattened copy of the image or the selected layer.' },
    { ext: 'webp', open: false, save: true, note: 'Export only, from File › Export… or through your AI: a flattened copy of the image or the selected layer.' },
    { ext: 'mp4', open: false, save: true, note: 'Export only, from File › Export… or through your AI: an image with a short video clip as a layer, rendered as video with the clip’s sound.' },
  ],
  prompts: [
    {
      ask: 'Add "Summer sale" in white near the bottom of poster.psd and give me a PNG.',
      does: 'Adds a type layer with `layer.add`, then writes a new poster.png with the export tool. The PSD keeps all its layers.',
    },
    {
      ask: 'Brighten this photo, but keep it reversible.',
      does: 'Adds a Levels adjustment layer with `layer.add`. The pixels underneath stay as they were.',
    },
    {
      ask: 'Blur the background behind the person.',
      does: 'Runs a Gaussian blur with `filter.apply` on everything outside the main subject (`region`: the subject, inverted), then looks at a preview.',
    },
    {
      ask: 'Make a 16:9 film cover from coast.jpg, titled "The Crossing".',
      does: 'Makes a new PSD from the photo, frames it with `image.reframe`, adds an editable colour grade with `image.applyLook` and sets the title with `text.posterLayout`.',
    },
    {
      ask: 'Check this PSD for problems before I send it to the printer.',
      does: 'Runs the check and fixes what it finds, for example showing a hidden layer with `layer.set` or deleting an empty one with `edit.delete`.',
    },
  ],
  agentChecks: [
    'A check that reports smart objects with a missing source, layers off the canvas, empty and hidden layers, substituted fonts, lettering that is clipped or hard to read, and photos enlarged too far. Some findings come with a ready fix.',
    'A description of the canvas (size, colour mode, bit depth, resolution) and every layer, with a preview image.',
    'Drafts: the agent can make its changes in a draft for you to review, and your file stays unchanged until you merge it. Only you can merge.',
    'Exports always go to a new file, so an existing image is never overwritten.',
  ],
  switchingFrom: [
    {
      from: 'Photoshop',
      line: 'Opens your PSD and PSB files with their layers, masks, adjustment layers, type, smart objects and layer styles, and saves them back in the same format.',
    },
  ],
  limits: [
    'The kit opens PSD, PSB and .kphoto files. JPEG, PNG and other flat images can be placed as layers and exported, but do not open as documents.',
    'Raw Develop and the artistic effects run through your AI only: the editor has no window for them yet. Edit › Transform › Warp works on pixel layers; type and shape layers have to be rasterized first. Liquify, layer comps and a video timeline are not in the editor either.',
    'Your AI does not paint or retouch: brushes, healing, cloning and Smart Fill are yours, as are selections, paths and channels. It works on whole layers, on areas and on masks.',
    'Select Subject, Select Sky and Remove Background use classical image analysis, not a trained model. Busy photos may need a manual touch-up.',
    'Indexed, Duotone and Bitmap PSDs open flattened and are not saved over: keep your work with File › Save as Kition Image… or File › Save As…. Duotone inks show as grayscale. Multichannel files open without layers. Fonts that are not installed are drawn with a substitute, and the file keeps the original font name.',
  ],
  faq: [
    {
      q: 'Can I open and edit PSD files without Photoshop?',
      a: 'Yes. Kition photo opens PSD and PSB files with their layers, masks, adjustment layers, type, smart objects and layer styles, and saves them back in the same format. A file it opens flattened or cannot read whole is not saved over. It is free in the Kition desktop app.',
    },
    {
      q: 'Will my layers survive saving back to PSD?',
      a: 'Yes. Layer opacity, fill, blend mode, visibility, names, groups, Levels and Hue/Saturation adjustment layers, layer masks, clipping masks, point text, Drop Shadow and Stroke styles, smart objects and solid fill layers survive a save and reopen. Data the kit does not model is written back as it was.',
    },
    {
      q: 'Can an AI agent edit my images?',
      a: 'Yes. Your agent can read the layer stack, add and change layers, masks, type and adjustments, apply filters, check the result for problems, and export a PNG, JPEG, TIFF or WebP copy. It can also work in a draft so you can review the changes before they reach your file.',
    },
    {
      q: 'Does it support CMYK and 16-bit images?',
      a: 'Yes. RGB, CMYK, Lab and Grayscale documents open with their layers at 8, 16 or 32 bits per channel. You can assign or convert ICC profiles.',
    },
    {
      q: 'Does Select Subject use AI?',
      a: 'Select Subject, Select Sky and Remove Background use classical image analysis on your computer. They do not use a trained model, so busy scenes may need a quick touch-up with a brush on the mask.',
    },
  ],
  sources: [
    'kition-photo 5451853b kit.json, README.md, features.yaml, docs/gaps.md, docs/format.md, docs/parity/target-app-parity.md',
    'kition-photo web/src/menus/hidden.ts (what the menus leave out), web/src/tools/catalog.ts, web/src/panels/AdjustmentsPanel.tsx, web/src/io/exportOptions.tsx',
    'kition-photo crates/formats/io/src/lib.rs, psd_import.rs, psd_export.rs, multichannel_map.rs, adjust_map.rs; crates/formats/io/tests/roundtrip.rs',
    'kition-photo crates/engine/algo/src/segment/subject.rs; crates/engine/engine/src/select_extra_cmds.rs, cutout_cmds.rs, filters.rs; crates/support/color/src/blend.rs',
    'kition-photo bindings/wasm/src/lib.rs, bindings/wasm/src/files.rs',
    'kition-photo agent/checks.json, agent/guide.md, cases/photo.agent.draft/title-layer/case.yaml',
    'kition-websites content/generated/commands/photo.json (agent and editor-only commands); content/generated/viewer-formats/viewer-formats.json',
    'the published kit over kition mcp, 2026-12-22: every prompt on this page, exports, comments in a PSD, a draft; the published editor engine: menus, color modes and bit depths',
  ],
}
