// motion: what the kit is, for the Info tab of its showcase page (/showcase/motion/info). The
// shape and the rules are in index.mjs.

export default {
  id: 'motion',
  verb: 'Animate.',
  pitch:
    'Motion is a motion graphics editor built around compositions, layers and keyframes, the way After Effects works. It has effects, layer styles, track mattes and a graph editor, and exports the composition as MP4, WebM, GIF, pictures, sound or a Lottie animation. Your AI agent drives the same engine: it can build a title or a whole short video, animate it, check the result and export it.',
  forWho: 'For people who make titles, social clips, product promos and animated graphics, alone or with an AI agent.',
  features: [
    {
      title: 'Compositions and layers',
      lead: 'Build a scene from stacked layers inside a composition with its own size, frame rate and duration.',
      items: [
        'New projects start as a 1920 × 1080 composition at 30 fps',
        'Text, shape, solid, null, adjustment, camera and light layers, and video, sound and picture footage',
        'Shapes as rectangles, rounded rectangles, ellipses, stars and polygons, with solid, linear or radial gradient fills',
        'Parenting, precomposing, splitting, trimming and moving layers in time',
        'Track mattes (alpha, luma and their inverts) and blend modes',
        'Comments on a layer, at a point or at a moment, with replies, kept in the .kmotion file',
      ],
    },
    {
      title: 'Keyframes and easing',
      lead: 'Animate any property with keyframes, then shape the motion between them.',
      items: [
        'Keyframe position, scale, rotation, opacity and effect settings at any time',
        'Easy Ease, Easy Ease In and Out, and hold keyframes',
        'A graph editor for values and speeds, with keys and handles you drag',
        'Named ease curves (snappy, smooth, swift, settle, pop and more) or your own cubic-bezier, and springs with damping, stiffness and mass',
        'Expressions in After Effects syntax: thisComp, thisLayer, wiggle, loopOut, valueAtTime',
      ],
    },
    {
      title: 'Effects and layer styles',
      lead: 'Apply effects and styles to any layer and set their values in the Properties panel.',
      items: [
        'Effects for color correction, blur, distort, generate, stylize, keying and more',
        'Transition effects, including Linear Wipe, Radial Wipe, Iris Wipe, Card Wipe and Venetian Blinds',
        'Layer styles: drop shadow, inner shadow, outer and inner glow, bevel and emboss, satin, color and gradient overlay, stroke',
        'Effects process 32-bit float pixels without clamping',
      ],
    },
    {
      title: 'Text and masks',
      lead: 'Set type, animate it word by word or letter by letter, and cut layers with masks.',
      items: [
        'Text presets such as Blur Slide, Letterpress, Typewriter, Tracking In, Scramble, Digit Roll and Count Up',
        'Range, wiggly and expression selectors on text animators',
        'Chinese, Japanese and Korean text, which animates per character',
        'Masks drawn from vertices, with mask modes, feather and closed or open paths',
      ],
    },
    {
      title: 'Moves and short videos from your AI',
      lead: 'Ask for promo-style motion in one request instead of hand-built keyframes.',
      items: [
        'A beat-timed short video from a list of scenes, with a theme and a soundtrack it makes itself',
        'A clip cut into a beat-synced edit with a title, captions and an end card',
        'Camera moves: push and hover, crane rise, orbit and parallax',
        'Spotlight, a one-pass sheen and a lift shadow that raises cards off the background',
        'Carry transitions (iris, rectangle morph, zoom-through) and shake, handheld, hop and gather moves for layers',
        'Each of these is one undo step',
      ],
    },
    {
      title: 'Preview and export',
      lead: 'Scrub and play the composition in the editor, then render it out.',
      items: [
        'A timeline with layer bars you drag, trim and reorder, sound waveforms, markers and keyframes',
        'Play with sound, step frame by frame and jump to start or end from the keyboard',
        'File › Export… writes the composition, its work area or the current frame: MP4, WebM and GIF movies, PNG and JPEG pictures, WAV sound, Lottie JSON and dotLottie',
        'A Render Queue runs several exports one after another',
        'Renders run from a copy of the project, so the project itself is unchanged',
      ],
    },
  ],
  formats: [
    {
      ext: 'kmotion',
      open: true,
      save: true,
      note: 'Kition motion project: compositions, layers, keyframes, effects, masks, expressions and comments. Footage stays in its own files, named by their path from the project.',
    },
    {
      ext: 'mp4',
      open: false,
      save: true,
      note: 'Export only: the composition as video with its sound. MP4 files can be brought into a project as footage.',
    },
    { ext: 'webm', open: false, save: true, note: 'Export only: the composition as VP9 video. WebM files with VP9 video can be brought in as footage.' },
    { ext: 'gif', open: false, save: true, note: 'Export only: the composition as an animated GIF.' },
    ...['png', 'jpg'].map((ext) => ({ ext, open: false, save: true, note: 'Export only: the current frame as a picture, or numbered pictures of every frame; your AI writes one frame.' })),
    { ext: 'wav', open: false, save: true, note: 'Export only: the sound of the composition.' },
    { ext: 'json', open: false, save: true, note: 'Export only: the composition as a Lottie animation.' },
    { ext: 'lottie', open: false, save: true, note: 'Export only: the composition as a dotLottie file.' },
  ],
  prompts: [
    {
      ask: 'Make a 4-second title card that says "Spring Sale" with a subtitle under it, and export it as an MP4.',
      does:
        'Sets the length with `comp.settings`, adds a background and two text layers with `layer.add`, gives the text a `blurSlide` entrance with `layer.applyTextPreset`, then renders with `motion_export`.',
    },
    {
      ask: 'Fade the Logo layer out: full opacity at 1 second, gone at 2 seconds.',
      does: 'Sets two eased keyframes on the layer’s `transform/opacity` with `prop.set`.',
    },
    {
      ask: 'Give the headline a soft glow and put a drop shadow under the subtitle.',
      does: 'Adds an `outerGlow` and a `dropShadow` with `layer.style.add`, with size, distance and opacity set in the same step.',
    },
    {
      ask: 'Push the camera in on the product shot, then orbit around it a little.',
      does: 'Runs `camera.move` twice, with the `pushHover` and then the `orbit` preset, each aimed at that layer with its own start.',
    },
    {
      ask: 'Make a 12-second launch video for our coffee app from these four lines.',
      does: 'Turns the lines into scenes with `video.storyboard`, which times them to a beat and adds a soundtrack, looks at the frames, then writes the MP4 with `motion_export`.',
    },
  ],
  agentChecks: [
    '`motion_check` finds missing footage, layers whose source, parent or track matte is gone, layers that never show, and empty compositions, with a fix to run where there is one.',
    'The check also gives design advice on the active composition: flat background, no depth, small or thin type, low contrast, text that runs off screen or is covered.',
    '`motion_inspect` lists the layers with their keyframe times and returns the picture at any time, or a contact sheet of a stretch.',
    'The agent can work in a draft; the project file stays as it was, and only you merge or discard the draft.',
  ],
  switchingFrom: [
    {
      from: 'After Effects',
      line: 'Uses the same ideas: compositions, layers, keyframes, Easy Ease, track mattes, precomps, and expressions written in the same syntax. Effect names and parameters follow the After Effects list.',
    },
  ],
  limits: [
    'Does not open After Effects projects (.aep, .aepx), Motion Graphics templates (.mogrt) or .ffx animation presets.',
    'The editor has no tools for motion tracking, paint, puppet pins or rotoscoping.',
    'Older WebM movies with VP8 video cannot be brought in; VP9 WebM, H.264 MP4 and MOV can.',
    'Preview playback skips frames it cannot draw in time, and is silent while you scrub.',
  ],
  faq: [
    {
      q: 'Can it open my After Effects projects?',
      a: 'No. Motion opens and saves its own .kmotion projects. It does not read .aep, .aepx, .mogrt or .ffx files.',
    },
    {
      q: 'What video format does it export?',
      a: 'MP4, WebM and animated GIF. It also writes PNG or JPEG pictures, the sound as WAV, and the animation as Lottie JSON or dotLottie. The render does not change your project.',
    },
    {
      q: 'Do After Effects expressions work?',
      a: 'Expressions use the After Effects syntax and objects, such as thisComp, thisLayer, wiggle, loopOut and valueAtTime. You type them in Motion; it does not read them out of an After Effects project.',
    },
    {
      q: 'What effects does it have?',
      a: 'Color correction, blur, distort, generate, stylize, keying, transition and more, from Gaussian Blur and Glow to Card Wipe. Names and parameters follow After Effects.',
    },
    {
      q: 'Can an AI agent make a motion graphic from a text request?',
      a: 'Yes. The agent creates layers, animates them, applies effects and presets, checks the composition for problems and design issues, and exports an MP4. It can also build a short video from a few lines of text, and work in a draft you review first.',
    },
    {
      q: 'Is it free?',
      a: 'Motion is free in the Kition desktop app.',
    },
  ],
  sources: [
    'kition-motion kit.json (version 0.2.7, formats kmotion, exports mp4, webm, gif, png, jpg, wav, json, lottie)',
    'kition-motion docs/features/effects.md (effect categories, transition effects, 32-bit)',
    'kition-motion crates/support/color/src/blend.rs (blend modes), crates/engine/project/src/styles.rs (layer styles), crates/engine/project/src/props.rs (mask modes)',
    'kition-motion crates/engine/engine/src/commands/promo_ease.rs (ease curves, springs)',
    'kition-motion crates/engine/engine/src/commands/promo_text.rs, crates/engine/engine/presets/text_animators.json (text presets)',
    'kition-motion agent/guide.md (camera.move presets, light.*, transition.*, video.storyboard, video.montage, workflow, export)',
    'kition-motion docs/writing-format.md (value lists for shapes, track mattes, text selectors)',
    'kition-motion crates/engine/expr/Cargo.toml (expression runtime with thisComp, thisLayer, wiggle, loopOut, valueAtTime)',
    'kition-motion bindings/wasm/src/lib.rs (renders from a copy), crates/formats/export/src/encode.rs (H.264 MP4 + AAC)',
    'kition-motion agent/checks.json, bindings/wasm/src/check.rs (check codes, design advice, fixes)',
    'kition-motion cases/motion.agent.draft/title-solid/case.yaml (draft leaves the file unchanged)',
    'kition-motion docs/format.md (footage links relative to the project; comments in the file)',
    'kition-motion web/src/App.tsx, web/src/menus.ts, web/src/timeline/Timeline.tsx, web/src/timeline/GraphEditor.tsx, web/src/properties/PropertiesPanel.tsx, web/src/RenderQueue.tsx, web/src/Transport.tsx (editor)',
    'kition-motion features.yaml motion.editor.timeline-editing, motion.editor.properties, motion.editor.graph, motion.editor.output-formats, motion.editor.render-queue, motion.editor.footage, motion.layer.basics',
    'kition-motion docs/parity/file-format-parity.md (no .aep/.aepx/.mogrt/.ffx reading), docs/gaps.md (VP8, playback)',
    'kition 0.2.7 kit over kition mcp, 2026-12-22 (every prompt, every export format, comments, a draft)',
  ],
}
