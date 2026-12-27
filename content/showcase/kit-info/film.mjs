// film: what the kit is, for the Info tab of its showcase page (/showcase/film/info). The
// shape and the rules are in index.mjs.

export default {
  id: 'film',
  verb: 'Cut.',
  pitch:
    'A video editor with a multi-track timeline, the trimming tools editors expect, video transitions, effects and an audio track mixer. Drop in an MP4, MOV or WebM clip to start a project, cut it yourself or ask your AI, and export a movie, stills, sound or a timeline for another editor. Your AI edits the same project with commands of its own, and can put its changes in a draft for you to review first.',
  forWho: 'Creators and editors who cut social videos, promos and short films, and want an AI that can do the edits too.',
  features: [
    {
      title: 'Timeline and tracks',
      lead: 'Build a sequence on video and audio tracks, the way a non-linear editor works.',
      items: [
        'Video tracks V1, V2… and audio tracks A1, A2…, with track targeting, mute, solo and lock',
        'Place, move, nudge and razor clips; Add Edit cuts linked clips at one time',
        'Nest clips and sequences, group and link clips, and close gaps',
        'Snap clips to other clips’ edges, the playhead, markers and In and Out',
        'Sequence markers with names, comments, colours and durations, plus In and Out points',
        'Comments on a clip or at a moment, with replies, pinned to the timeline and the picture and kept in the .kfilm file',
      ],
    },
    {
      title: 'Trimming and speed',
      lead: 'Tighten an edit frame by frame with the tools in the Tools panel.',
      items: [
        'Selection, Ripple, Rolling, Slip and Slide edits',
        'Rate Stretch, Speed/Duration and frame holds',
        'Frame sampling or frame blending for smoother speed changes',
        'Trim mode for working edit points',
        'Scene edit detection to cut a long clip at its shot changes',
      ],
    },
    {
      title: 'Transitions and effects',
      lead: 'Dissolves, wipes and effects, organised in folders like an editor’s Effects panel.',
      items: [
        'Video transitions, from dissolves, slides and wipes to lights, blurs, grunge and distort',
        'Audio crossfades: constant power, constant gain and exponential fade',
        'Video effects for blur and sharpen, distort, keying, noise and grain, perspective, stylize and transform',
        'Colour effects: tint, brightness and contrast, ASC CDL, vignette and a video limiter',
        'Keyframe any effect parameter in Effect Controls, with interpolation',
        'Adjustment layers apply effects to all the tracks below',
      ],
    },
    {
      title: 'Titles and captions',
      lead: 'Add text, shapes and captions on top of the picture.',
      items: [
        'Horizontal and vertical text, rectangles, ellipses, polygons and pen shapes',
        'Align, distribute and arrange layers in a title',
        'Chinese, Japanese and Korean text in titles and captions',
        'Caption tracks, added by your AI, with a track style (font size, colour, box, outline, position)',
        'Captions burned into the export when you choose it, or written beside it as SRT or WebVTT',
      ],
    },
    {
      title: 'Audio',
      lead: 'Mix dialogue, music and sound effects inside the same project.',
      items: [
        'Clip gain, clip volume keyframes, track volume and pan',
        'An Audio Track Mixer with a fader, pan, mute and solo for each track, and meters for the mix',
        'Audio effects, from EQ and compression to noise reduction, reverb and pitch',
        'Beat detection on a music clip, with beat times and tempo',
        'A music bed under the whole film, with fades, in one request to your AI',
      ],
    },
    {
      title: 'Import and export',
      lead: 'Bring in common media and render a finished file.',
      items: [
        'Open an MP4, MOV or WebM clip to start a new project around it',
        'Import video, audio and still images into a project (PNG, JPEG, WebP, GIF, TIFF, WAV, AIFF, MP3, M4A, FLAC, OGG and more)',
        'Built-in decoders for H.264, HEVC, VP9, AV1, ProRes, DNxHR and MPEG-2 video',
        'Generate colour mattes, black video, bars and tone, and counting leaders',
        'Export the whole sequence, In to Out, the work area or a span of your own, next to the project: MP4, MOV and MXF movies, stills, GIF and sound',
      ],
    },
  ],
  formats: [
    { ext: 'kfilm', open: true, save: true, note: 'The native project: sequences, tracks, clips, effects, keyframes, titles, captions, comments and mix are saved; the playhead position is not.' },
    { ext: 'mp4', open: true, save: true, exports: true, note: 'Opening an MP4 starts a new .kfilm project from the clip; Export writes the sequence as video with sound.' },
    { ext: 'mov', open: true, save: true, exports: true, note: 'Opening a MOV starts a new .kfilm project from the clip; Export writes the sequence as a QuickTime movie.' },
    { ext: 'webm', open: true, save: false, note: 'Opening a WebM starts a new .kfilm project from the clip.' },
    { ext: 'mxf', open: false, save: true, note: 'Export only: the sequence as an MXF movie.' },
    ...['png', 'tif', 'bmp'].map((ext) => ({ ext, open: false, save: true, note: 'Export only: the sequence as numbered still pictures; your AI writes its first frame.' })),
    { ext: 'gif', open: false, save: true, note: 'Export only: the sequence as an animated GIF.' },
    ...['wav', 'aif'].map((ext) => ({ ext, open: false, save: true, note: 'Export only: the sound of the sequence.' })),
    ...['edl', 'xml', 'fcpxml', 'otio', 'aaf', 'omf'].map((ext) => ({ ext, open: false, save: true, note: 'Export writes the timeline, to continue in another editor; File › Import brings one into a project.' })),
    { ext: 'ale', open: false, save: true, note: 'Export only: an Avid Log Exchange list of chosen media.' },
  ],
  prompts: [
    {
      ask: 'Make a 2-second dark blue title card and put it at the start of the timeline.',
      does: 'Creates a colour matte with `item.newColorMatte`, places it on V1 at 0 s with `timeline.place`, then runs the check to confirm the sequence has no problems.',
    },
    {
      ask: 'Find the black gaps on the first video track and close them.',
      does: 'Runs `film_check`, which reports each gap with its time, and runs the fix that comes with it: `timeline.trim` for a gap of a frame or two, `timeline.move` for a longer one.',
    },
    {
      ask: 'Cut the clips on the beat of the music and add a whip transition with a whoosh on each cut.',
      does: 'Reads the beats with `audio.detectBeats`, places the clips on them with `timeline.place`, then runs `transition.beatCut` to centre a whip and its whoosh on every cut.',
    },
    {
      ask: 'Put the music under the whole video, quieter, and dip it when people talk.',
      does: 'Lays the music from the first frame to the end with `audio.bed`, which also turns it down while someone speaks.',
    },
    {
      ask: 'Add these three lines as captions and export the film with them burned in.',
      does: 'Adds a caption track with `caption.newTrack` and each line at its time with `caption.add`, then writes the movie with `film_export` and its burn-in option.',
    },
  ],
  agentChecks: [
    '`film_check` reports clips pointing at missing project items or offline media, clips that read past the end of their footage, empty sequences, black gaps on the first video track, disabled clips and missing fonts',
    'Disabled clips and most gaps come with a ready fix (`clip.set`, `timeline.trim`, `timeline.move`) the agent can run as given',
    'Inspect: the agent reads the project items, tracks and clips, and gets the picture at any time or a contact sheet of a stretch',
    'Drafts: the agent can make its changes in a draft while the project file stays as it was; only you merge or discard it',
  ],
  switchingFrom: [
    {
      from: 'Premiere Pro',
      line: 'Exports a timeline as EDL, AAF, OMF, OTIO or Final Cut XML for another editor. Projects themselves do not open here.',
    },
    {
      from: 'CapCut',
      line: 'Beat cuts, captions, sound effects and a music bed are each one request to your AI.',
    },
  ],
  limits: [
    'The editor has no multi-camera editing, effect masks, colour wheels or video scopes, and it draws captions in the picture but not on the timeline.',
    'It does not open Premiere Pro, CapCut or other editors’ project files. It exports timelines as EDL, AAF, OMF, OTIO and Final Cut XML. Speech-to-text transcription is not included.',
    'An export renders on one thread, so long films take a while.',
    'WebM clips with VP8 video cannot be imported; VP9 and AV1 ones can. Some transitions are simple stand-ins: Morph Cut is a cross dissolve, and the Smart Tools and Text transitions do not analyse content.',
  ],
  faq: [
    {
      q: 'Is Kition film free?',
      a: 'Yes. It is free in the Kition desktop app.',
    },
    {
      q: 'What video files can I edit?',
      a: 'Open an MP4, MOV or WebM file to start a project, or import video, audio and stills into an existing one. The built-in decoders read H.264, HEVC, VP9, AV1, ProRes, DNxHR and MPEG-2 video.',
    },
    {
      q: 'How do I export my video?',
      a: 'Choose File › Export…, then the format, the part of the sequence and the options. Kition film renders it and saves the file next to the project. Your AI can export the same formats, always the whole sequence.',
    },
    {
      q: 'Can an AI edit my video?',
      a: 'Yes. Your AI reads the timeline, places, trims and cuts clips, adds transitions, titles, captions and audio, checks the project for problems, and can work in a draft you review before the file changes. Masks, nesting and mixer automation are not among its commands.',
    },
    {
      q: 'Can I open my Premiere Pro or CapCut projects?',
      a: 'No. Kition film opens its own .kfilm projects and starts new projects from MP4, MOV and WebM clips.',
    },
    {
      q: 'Does it support Chinese, Japanese and Korean titles?',
      a: 'Yes. Titles and burned-in captions show all three, in the editor and in the pictures and movies your AI renders outside it, and Chinese captions wrap correctly.',
    },
  ],
  sources: [
    'kition-film kit.json (formats, creates, exports, imports mp4/mov/webm project-from-clip, headless program kition-film)',
    'kition-film README.md and docs/gaps.md (features, playhead not saved, interchange partial)',
    'kition-film features.yaml film.editor.no-dead-ends and web/src/menus/hidden.ts (panels and menu rows that are not drawn)',
    'kition-film docs/parity/target-app-parity.md (feature status)',
    'kition-film crates/engine/project/src/vtransition.rs (video transition folders), crates/engine/project/src/effect.rs (effect folders, crossfades)',
    'kition-film crates/render/render/src/transitions/mod.rs (Morph Cut is a cross dissolve; Smart Tools / Text are procedural stand-ins)',
    'kition-film web/src/exportOptions.ts (formats, time span, numbered stills, burn in or sidecar captions)',
    'kition-film web/src/tools/catalog.ts (the Tools panel), web/src/timeline/snap.ts (snap targets), web/src/timeline/ClipMenu.tsx (clip menu), web/src/dialogs/clipStructure.ts (nest, multi-camera not built)',
    'kition-film web/src/panels/EffectControls.tsx (keyframes, no masks), web/src/panels/AudioTrackMixer.tsx (faders, pan, mute, solo), web/src/timeline/TimelinePanel.tsx (caption tracks not drawn)',
    'kition-film agent/checks.json and agent/guide.md (check codes and fixes, agent commands, what an agent is refused)',
    'kition-film cases/film.agent.draft/red-matte/case.yaml (draft leaves the file unchanged)',
    'kition-film docs/features/captions.md (caption track style, burn-in); CHANGELOG.md (comments in the .kfilm, audio.bed, beat detection)',
    'kition-film web/src/engine.ts (the font the editor loads for CJK), crates/engine/captions/src/burn.rs (wrapping between CJK characters)',
    'kition-film crates/engine/engine/Cargo.toml (whisper feature off by default and in wasm builds)',
    'kition 0.2.7 kit over kition mcp, 2026-12-22 (every prompt, every export format, imports, comments, a draft)',
  ],
}
