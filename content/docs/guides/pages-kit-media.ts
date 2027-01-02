import type { DocPage } from './types'
import { CHECKED_2027010117, guide } from './guide'

// Film, Motion, CAD and Scene as Kition Desktop ships them (kits/kits.lock.json). Every kit fact below
// is from the release commits named here; the File menu, the export dialog and the top bar they share
// are Kition Base's.
const FILM = 'kition-film@fd27ef75'
const MOTION = 'kition-motion@131660ba'
const CAD = 'kition-cad@e0f636cc'
const SCENE = 'kition-scene@078f3ca6'
// Scene as 0.2.2027010117 ships it, for the guide checked against that release.
const SCENE_2027010117 = 'kition-scene@70a3694a'
const SDK = 'kition-base@9bf253dc'

const agentStrings = { label: 'Agent strings (How the agent writes, change card)', path: 'src/i18n/locales/en-US/agent.json' }
const draftReview = { label: 'Draft review strings', path: 'src/i18n/locales/en-US/workspace.json' }
const kitTools = { label: 'Kit tools of the agent', path: 'crates/kition-agent/src/tools/kits.rs' }
const askAgent = { label: 'Ask Agent in a kit\'s top bar', path: 'src/features/workspace/components/WorkspaceAgentChrome.tsx' }
const kitCommon = { label: 'File menu, export dialog and top bar of every kit', path: `${SDK}:docs/platform/sets/common.md` }

export const DOCS_KIT_MEDIA: DocPage[] = [
  // ------------------------------------------------------------------ Film
  guide({
    path: 'kits/film/get-started', group: 'film',
    title: 'Get started with Film: edit video from .mp4, .mov and .webm clips',
    summary: 'Film is the video timeline editor in Kition Desktop. It keeps a whole edit in one .kfilm project, saves it by itself, and can start a project from an .mp4, .mov or .webm clip; this guide covers its panels and the first cuts.',
    body: [
      {
        heading: 'What Film is for',
        paragraphs: [
          'Film edits video on a multi-track timeline. A project holds bins, sequences, clips, effects, keyframes, markers, titles and the audio mix, all in one `.kfilm` file in your workspace. You cut with Source and Program monitors and a Tools panel, and the AI agent in Kition Desktop works on the same project with the same commands.',
          'Film writes movies as `.mp4`, `.mov` or `.mxf`, and also still frames, sound and timelines for other editors (see the export guide). The footage you use stays as separate files in the workspace; the project points to them and never changes them.',
        ],
        table: {
          caption: 'Files Film works with',
          headers: ['File', 'What Film does with it'],
          rows: [
            ['`.kfilm`', 'Opens, edits and saves the project'],
            ['`.mp4`, `.mov`, `.webm`', 'Starts a new project from the clip (**Edit in Film**)'],
            ['Video, audio and still images (for example `.mov`, `.wav`, `.mp3`, `.png`, `.jpg`), captions (`.srt`, `.vtt`)', 'Imports into a project with File › Import…'],
            ['`.mp4`, `.mov`, `.mxf`; `.png`, `.tif`, `.bmp`, `.gif`; `.wav`, `.aif`; `.edl`, `.xml`, `.fcpxml`, `.otio`, `.aaf`, `.omf`; `.ale`', 'Exports a sequence (or, for `.ale`, the media list) with File › Export'],
          ],
        },
      },
      {
        heading: 'Create or open a project',
        steps: [
          'To start empty, click **New page** (+) in the sidebar and choose **Film** under **Media**. Kition creates `Untitled film.kfilm` (1920 × 1080) and opens it.',
          'To start from a clip, select an `.mp4`, `.mov` or `.webm` file in the file tree. The preview plays it and offers **Edit in Film**.',
          'Choose **Edit in Film**. Kition makes a new project beside the clip, named after it, with the clip on a sequence of the clip\'s own frame size and frame rate. The clip itself is not changed.',
          'To open an existing project, click its `.kfilm` file in the tree. It opens in a tab; Cmd/Ctrl+W closes it.',
          'Film saves the project by itself a moment after each edit: the top bar says **Saved**, and **Save** shows there only while an edit is waiting to be written.',
        ],
      },
      {
        heading: 'The editor at a glance',
        paragraphs: [
          'Film opens in the **Menus** display mode, with the menus File, Edit, Clip, Sequence, Markers, Graphics and Titles, View, Window and Help, and a Home tab with the most used commands, such as **Import**, **New Sequence**, **Insert**, **Overwrite** and **Add Marker**. Exporting is in the File menu (see the export guide). The top bar holds Film\'s workspace menu (also **Window › Workspaces**), which switches between built-in panel layouts such as Editing and Assembly, and Search; at its right end are the save state, **Ask Agent** and **More**, where you choose the display mode.',
        ],
        table: {
          caption: 'Main panels',
          headers: ['Panel', 'Use it to'],
          rows: [
            ['Project', 'See imported media and sequences, organised in bins'],
            ['Source', 'Watch a clip and set its In and Out before you place it'],
            ['Program', 'Watch the sequence; click a clip in the picture to move, scale or rotate it there'],
            ['Timeline', 'Arrange clips on video tracks (V1, V2…) and audio tracks (A1…)'],
            ['Tools', 'Pick the Selection, Ripple Edit, Rolling Edit, Razor, Slip, Slide and other tools'],
            ['Effect Controls', 'Change an applied effect and set keyframes'],
            ['Effects, Markers, Properties, Audio Meters', 'Apply effects and transitions, list markers, set a clip\'s transform and audio, watch levels'],
            ['Audio Track Mixer', 'Set the level of whole tracks (**Window › Audio Track Mixer**)'],
          ],
        },
      },
      {
        heading: 'Core tasks',
        steps: [
          'Bring media in: choose **File › Import…** or drop files on the Project panel ("Drop files here to import them"); files dropped from your computer are written beside the project first. Bring in a file over 1 GB with **File › Import…**: it cannot be dropped. One status message names each file that did not come in and why.',
          'Sequences: a new project has one, **Sequence 01**. For another, choose **New Sequence** on the Home tab (File › New Item › Sequence…).',
          'Place clips: open a clip in the Source monitor and choose **Clip › Insert** or **Clip › Overwrite**, or drag it to the Timeline.',
          'Cut and trim: use the **Razor Tool** (C) or **Sequence › Add Edit**, trim with the **Ripple Edit Tool** (B) or **Rolling Edit Tool** (N), remove a clip and its gap with **Edit › Ripple Delete** (Shift+Delete), and close a gap at the playhead with **Sequence › Close Gap**.',
          'Add transitions: select a cut and choose **Sequence › Apply Video Transition** or **Apply Audio Transition**, or drag one from the Effects panel.',
          'Add a title: choose **Graphics and Titles › New Layer › Text**, type it, then move it in the Program monitor.',
          'Find your place: drag the playhead in the Timeline to see and hear the sequence there (Shift+S turns the sound off and on). The wrench on the Timeline (**Timeline Display Settings**) chooses the pictures on the clips: **Video Head Thumbnails**, **Video Head and Tail Thumbnails** or **Continuous Video Thumbnails**.',
          'Mark the beat: **Markers › Add Marker**, **Mark In** and **Mark Out**; the Markers panel lists them.',
          'Animate: select a clip and set keyframes on its effect values in **Effect Controls**.',
        ],
      },
      {
        heading: 'What Film does not do yet',
        paragraphs: [
          'Film has no multi-camera editing, effect masks, color wheels or video scopes, and it does not turn speech into text. Captions are drawn in the picture, not on the timeline. It does not open the project files of other editors. The playhead is not saved: a reopened project starts at 0.',
          'A video Film cannot decode, such as a `.webm` with VP8, is not imported, and the message names its codec: save it as H.264, HEVC, VP9 or AV1 first. Some transitions are simple stand-ins: Morph Cut is a cross dissolve.',
        ],
      },
    ],
    related: ['kits/film/export', 'kits/film/agent', 'kits/overview', 'kits/display-modes', 'kits/save-and-export'],
    sources: [
      { label: 'Film manifest (formats, imports, menus)', path: `${FILM}:kit.json` },
      { label: 'Film README', path: `${FILM}:README.md` },
      { label: 'Menu rows hidden in this build', path: `${FILM}:web/src/menus/hidden.ts` },
      { label: 'Film gaps', path: `${FILM}:docs/gaps.md` },
      { label: 'Film menus, tools and panels', path: `${FILM}:web/parity/film-upstream.json` },
      { label: 'Film keyboard shortcuts', path: `${FILM}:crates/engine/engine/src/shortcut_presets.rs` },
      { label: 'Film strings', path: `${FILM}:web/src/strings.ts` },
      { label: 'Edit in a kit from a clip', path: 'src/features/workspace/components/kits/kitImports.ts' },
      { label: 'Film\'s top bar and autosave', path: `${FILM}:web/src/App.tsx` },
      { label: 'Create menu groups', path: 'kits/menu.json' },
      kitCommon,
    ],
  }, 1),
  guide({
    path: 'kits/film/export', group: 'film',
    title: 'Export a Film sequence to .mp4 (H.264)',
    summary: 'Film exports a sequence from File › Export: H.264 .mp4, .mov and .mxf movies, still frames, sound, and timelines for other editors, with a preset or your own time span, codec, size, frame rate, bitrate, sound and captions.',
    body: [
      {
        heading: 'Formats and where the file goes',
        paragraphs: [
          '**File › Export** lists one row per format Film writes, then **More Export Options…**; each opens the **Export** dialog, on that format or on the values you used last. Cmd/Ctrl+Shift+E opens it too. Film writes movies (MP4, MOV, MXF), pictures (PNG, TIF and BMP, one numbered file per frame, or an animated GIF), sound (WAV, AIF), timelines for other editors (EDL, XML, FCPXML, OTIO, AAF, OMF) and a media list (ALE). An `.mp4` is H.264 with sound unless you pick another codec.',
          'The file goes into the project\'s folder and is named after the project (`Holiday.kfilm` → `Holiday.mp4`). You can change the name in the dialog; when a file of that name exists, Kition adds a number instead of replacing it. The project itself saves by itself as you edit. To save it under a new name on macOS, choose **Save As…** (Cmd+Shift+S) in Kition Desktop\'s File menu; on every system, **File › Save a Copy…** writes a copy. Footage stays where it is, so keep the project inside the workspace that holds its media.',
        ],
      },
      {
        heading: 'Export a sequence',
        steps: [
          'Choose **File › Export › MP4…** (or another format), or **More Export Options…**. The **Export** dialog opens.',
          'Pick the **Format** and, for a movie, the sequence to export; the active one is listed first, marked "(active)".',
          'Pick a **Preset** if one fits, such as **High Quality 1080p HD** for MP4 or **Apple ProRes 422** for MOV, or set the fields below yourself.',
          'Set the **Time span**: **Entire sequence**, **In to Out** (chosen for you when the sequence has both), **Work area** or **Custom** with a **Start** and **End** in seconds.',
          'For a movie, pick the **Video codec** and its profile: MP4 writes H.264; MOV writes ProRes, DNxHR, APV, Motion JPEG and H.264; MXF writes DNxHR, ProRes and H.264.',
          'Set the picture: **Size** (the sequence\'s own, one from the list, or your own) and **Frame rate**; for MP4 the **Bitrate mode**, **Bitrate** in kbit/s and **Quality**. Then the sound and captions: **Sound**, **Loudness** in LUFS, **Burn in captions** or a **Caption file** (SRT or WebVTT).',
          'Choose **Export**. Film shows "Exporting…" with the percentage and the time left in the status bar, with a button to cancel. When it is done, Kition shows "Exported" with the file\'s name and **Show**.',
        ],
      },
      {
        heading: 'Which settings to choose',
        table: {
          caption: 'Export choices and when to use them',
          headers: ['Choice', 'When to use it'],
          rows: [
            ['MP4 with H.264', 'Review copies, uploads and sharing'],
            ['MOV with ProRes or DNxHR', 'A high-quality master for finishing elsewhere'],
            ['Time span › In to Out', 'Only part of the sequence, such as one scene or a teaser'],
            ['Size 3840 × 2160', 'A UHD master from a UHD sequence'],
            ['Size 1280 × 720 or 960 × 540', 'A smaller file to share or upload quickly'],
            ['Bitrate mode and Bitrate', 'A delivery spec that names a bitrate'],
            ['PNG or TIF with Keep transparency', 'Frames to composite elsewhere'],
            ['WAV or AIF', 'The mix on its own'],
            ['EDL, XML, FCPXML, OTIO, AAF, OMF', 'Passing the cut to another editor; AAF and OMF add choices for the sound media'],
          ],
        },
      },
      {
        heading: 'Known limits',
        paragraphs: [
          'The movie is encoded inside the editor, on one thread, so a long sequence takes a while; keep the tab open until Kition shows "Exported". Clips whose media is offline or outside the workspace render as an offline slate, so fix missing media before a final export.',
          'A timeline file for another editor carries the cut, not every effect: open it in the program you send it to before you rely on it. Graphics presets are not exported from this dialog.',
        ],
        note: { kind: 'tip', body: 'If an export fails, the dialog stays open with your values and says "Export failed:" with the reason. The project is unchanged, so fix the cause and export again.' },
      },
    ],
    related: ['kits/film/get-started', 'kits/film/agent', 'kits/save-and-export', 'pdf-export-fails'],
    sources: [
      { label: 'Export dialog choices', path: `${FILM}:web/src/exportOptions.ts` },
      { label: 'Export progress in the status bar', path: `${FILM}:web/src/App.tsx` },
      { label: 'Film strings', path: `${FILM}:web/src/strings.ts` },
      { label: 'Film manifest (exports)', path: `${FILM}:kit.json` },
      kitCommon,
    ],
  }, 2),
  guide({
    path: 'kits/film/agent', group: 'film',
    title: 'Edit a .kfilm video project with the AI agent',
    summary: 'The agent edits Film projects with the kit\'s own commands: it places and cuts clips, lays music, finds the beat, adds captions and titles, checks for gaps or offline media, and exports the movie, directly or in a draft you review.',
    body: [
      {
        heading: 'How the agent works in Film',
        paragraphs: [
          'The agent does not drive the screen. It reads the project with `film_inspect` (the items, the sequences with their tracks and clips, and on request a picture of a frame), changes it with `film_run`, which runs Film\'s commands, looks for problems with `film_check`, and writes the finished file with `film_export`. It can also make a new `.kfilm`.',
          'It names what it acts on and when: a track, a clip, 3.5 seconds into the sequence. It does not move your playhead or change your selection. If a step fails, Kition takes the steps before it back where it can, and the agent is told what stayed, or that it is not known. `film_export` writes the whole sequence in any format of the Export dialog; as a picture it writes the first frame.',
        ],
      },
      {
        heading: 'Ask the agent to edit a project',
        steps: [
          'Open the `.kfilm` project in its tab, then click **Ask Agent** at the right of the kit\'s top bar to open **AI Chat**. @-mention the project, or use **Add context › Add current document**.',
          'In the message box, choose **More options** and set **How the agent writes**: **Edit directly** lets the agent edit the open project; with **Draft first** it works on a draft you review.',
          'Write the request with times and tracks where you can ("cut V1 at 3.5 s", "music under the whole edit").',
          'Watch the steps in the chat. The agent looks at the frames it changed and runs the check before it finishes.',
          'To take an edit back, choose **Undo this turn** on the change card under the reply. For a draft, the banner says "The agent\'s draft is ready for review": choose **Review**, then **Merge** or **Discard**.',
        ],
      },
      {
        heading: 'Example requests',
        table: {
          caption: 'Requests and the commands they lead to',
          headers: ['You ask', 'The agent runs'],
          rows: [
            ['Start the sequence with two seconds of dark blue', '`item.newColorMatte`, then `timeline.place` on V1 at 0 s'],
            ['Cut V1 at 3.5 seconds', '`timeline.razor` on that track at 3.5 s'],
            ['Close the black gap on V1', '`film_check` reports `film.gap`; its fix is a `timeline.trim` for a gap of a frame or two, a `timeline.move` for a longer one'],
            ['Add a cross dissolve at the second cut', '`transition.add` between the two clips'],
            ['Lay the music under the whole edit, quieter', '`audio.bed` with a `level`'],
            ['Turn the music down while someone speaks', '`audio.bed` with `duck` against the dialogue'],
            ['Cut the shots on the beats of the music', '`audio.detectBeats`, `timeline.place` at those times, `transition.beatCut`'],
            ['Add these three lines as captions', '`caption.newTrack`, then `caption.add` for each line'],
            ['Show me the frame at 12 seconds', '`film_inspect` with a preview at that time'],
            ['Why does one clip show an offline slate?', '`film_check` reports `film.offline-media` or `film.missing-media`'],
            ['Export the film as an MP4', '`film_export` to a new `.mp4`'],
          ],
        },
      },
      {
        heading: 'Drafts and your own edits',
        paragraphs: [
          'With **Edit directly** you see each change as it happens. Cmd/Ctrl+Z takes back your own edits, not the agent\'s; use **Undo this turn**, or restore an earlier state from **Version history**, where the agent\'s versions are marked "Edited by the agent". With **Draft first**, the review shows "Document now" beside "With the draft merged" and counts the objects added, changed and removed. After a merge, one Undo takes the whole merge back.',
          'The agent does not write over your work. If you changed the clip or the time it relies on in the meantime, its write is refused and it reads the project again. Sounds and the music bed are pinned to frames, so ask for picture changes before sound.',
        ],
      },
    ],
    related: ['kits/film/get-started', 'kits/film/export', 'agent/review-changes', 'agent/plan-mode', 'kits/version-history'],
    sources: [
      { label: 'Film agent guide', path: `${FILM}:agent/guide.md` },
      { label: 'Film check codes', path: `${FILM}:agent/checks.json` },
      { label: 'Film manifest (agent)', path: `${FILM}:kit.json` },
      agentStrings,
      draftReview,
      kitTools,
      askAgent,
    ],
  }, 3),

  // ------------------------------------------------------------------ Motion
  guide({
    path: 'kits/motion/get-started', group: 'motion',
    title: 'Get started with Motion: keyframe titles and motion graphics',
    summary: 'Motion is the motion graphics editor in Kition Desktop: text, shape and solid layers on a timeline, keyframes, effects, layer styles and masks, saved by itself as a .kmotion project and rendered to video.',
    body: [
      {
        heading: 'What Motion is for',
        paragraphs: [
          'Motion makes titles, logo stings, lower thirds, animated charts and short promos. A project holds compositions; a composition holds layers; and each layer has properties such as Position, Scale and Opacity that you animate with keyframes. A property\'s keyframe button starts its animation with a keyframe at the current time; once it is animated, changing its value at another time sets a keyframe there.',
          'Motion edits one file type, `.kmotion`. A new project is 1920 × 1080 with one empty composition. Footage you import stays a separate file in the workspace.',
        ],
        table: {
          caption: 'Files Motion works with',
          headers: ['File', 'What Motion does with it'],
          rows: [
            ['`.kmotion`', 'Opens, edits and saves the project'],
            ['`.mp4`, `.webm`, `.gif`, PNG and JPEG sequences or a single frame, `.wav`, Lottie `.json`, dotLottie `.lottie`', 'Renders the active composition with File › Export (see the export guide)'],
          ],
        },
      },
      {
        heading: 'Create or open a project',
        steps: [
          'Click **New page** (+) in the sidebar and choose **Motion** under **Media**. Kition creates `Untitled motion.kmotion` and opens it.',
          'Or click an existing `.kmotion` file in the file tree to open it in a tab.',
          'Set the size, frame rate and length with **Composition › Composition Settings…**, or make another with **Composition › New Composition…** (Cmd/Ctrl+Alt+N).',
          'Motion saves the project by itself a moment after each edit: the top bar says **Saved**, and **Save** shows there only while an edit is waiting. To save under a new name on macOS, choose **Save As…** (Cmd+Shift+S) in Kition Desktop\'s File menu; on every system, **File › Save a Copy…** writes a copy.',
        ],
      },
      {
        heading: 'The editor at a glance',
        paragraphs: [
          'Motion opens in the **Menus** display mode. Its menus are File, Edit, Composition, Layer, Effect, Animation and View, and the Home tab holds the common commands, the **New layer** menu, **Add Keyframe** and the **Effects** menu. Exporting is in the File menu, with the Render Queue. At the right end of the top bar are the save state, **Ask Agent** and **More**, where you choose the display mode.',
        ],
        table: {
          caption: 'Main areas',
          headers: ['Area', 'Use it to'],
          rows: [
            ['Composition view', 'See the frame at the current time; drag layers; show rulers, guides, grid and Title/Action Safe from View'],
            ['Timeline', 'Stack layers, trim their bars, see keyframes, set the work area; switches to show, solo or lock a layer'],
            ['Properties', 'Change the selected layer: Transform, text, shape, effects and layer styles, with a keyframe button per property'],
            ['Project panel', 'Footage and compositions (View › Project Panel)'],
            ['Transport', 'Play / Pause (Space), previous and next frame, go to start or end'],
          ],
        },
      },
      {
        heading: 'Core tasks',
        steps: [
          'Add a layer: **Layer › New › Text**, **Shape Layer**, **Solid…**, **Null Object**, **Adjustment Layer**, **Camera** or **Light**, or the **New layer** menu on the Home tab.',
          'Animate: select a layer, move the current time, and click a property\'s keyframe button in **Properties** (or **Add Keyframe** on the Home tab); then move the time and change the value, and a keyframe is set there. Ease keys with **Animation › Easy Ease**.',
          'Apply an effect: choose it from the **Effect** menu (by category, or **Find Effect…**), then set its parameters in Properties.',
          'Add a layer style: **Layer › Layer Styles › Drop Shadow**, **Outer Glow**, **Stroke** and others.',
          'Mask a layer: **Layer › Mask › New Mask** (Cmd/Ctrl+Alt+Shift+N), then set the mask\'s mode, feather, opacity and expansion in Properties.',
          'Organise: **Layer › Pre-compose** groups layers into a composition; **Layer › Arrange** changes the stack; parent a layer to a null to move them together.',
          'Bring in footage with **File › Import…**.',
        ],
      },
      {
        heading: 'What Motion does not do yet',
        paragraphs: [
          'Motion has no tools for motion tracking, paint, puppet pins or rotoscoping. It does not open the project files or templates of other motion graphics programs.',
          'A `.webm` with VP8 video cannot be brought in; one with VP9, and H.264 `.mp4` and `.mov`, can. Playback skips frames it cannot draw in time and is silent while you scrub.',
        ],
      },
    ],
    related: ['kits/motion/export', 'kits/motion/agent', 'kits/overview', 'kits/display-modes', 'kits/save-and-export'],
    sources: [
      { label: 'Motion manifest (formats, creates, menus)', path: `${MOTION}:kit.json` },
      { label: 'Motion menus', path: `${MOTION}:web/src/menus.ts` },
      { label: 'Motion README', path: `${MOTION}:README.md` },
      { label: 'Motion gaps', path: `${MOTION}:docs/gaps.md` },
      { label: 'Motion\'s autosave', path: `${MOTION}:web/src/App.tsx` },
      { label: 'Home tab', path: `${MOTION}:web/src/HomeTab.tsx` },
      { label: 'Transport', path: `${MOTION}:web/src/Transport.tsx` },
      { label: 'Mask properties', path: `${MOTION}:web/src/properties/PropertyTree.tsx` },
      { label: 'Keyframe buttons', path: `${MOTION}:docs/parity/target-app-parity.md` },
      { label: 'Create menu groups', path: 'kits/menu.json' },
      kitCommon,
    ],
  }, 4),
  guide({
    path: 'kits/motion/export', group: 'motion',
    title: 'Export Motion compositions to .mp4, .webm, .gif, PNG sequences or Lottie',
    summary: 'Motion renders the active composition from File › Export as MP4, WebM, animated GIF, PNG or JPEG sequences or a single frame, WAV sound, Lottie or dotLottie, at a size and frame rate you choose, and can queue several renders.',
    body: [
      {
        heading: 'Formats',
        paragraphs: [
          'Every export renders the active composition and writes new files into the project\'s folder, named after the composition; you can change the name in the dialog. Nothing replaces an existing file, and the `.kmotion` project is not changed. The project itself saves by itself as you edit.',
        ],
        table: {
          caption: 'Export formats in the Export dialog',
          headers: ['Format', 'What you get', 'Use it for'],
          rows: [
            ['MP4', 'One `.mp4` movie: H.264 unless you pick HEVC or AV1', 'Video players, editors, social posts; also Film projects'],
            ['WebM (VP9)', 'One `.webm` movie', 'Web pages'],
            ['Animated GIF', 'One `.gif`', 'Short loops in chats, issues and slides'],
            ['PNG', 'A numbered `.png` per frame in a folder of its own, or the current frame alone; the background can stay transparent', 'Overlays to composite elsewhere, thumbnails and stills'],
            ['JPEG', 'A numbered `.jpg` per frame in a folder of its own, or the current frame alone', 'Frame-by-frame review'],
            ['WAV (sound only)', 'The composition\'s sound as a `.wav`', 'Handing the audio on'],
            ['Lottie (JSON)', 'A vector animation `.json`', 'Web and app animations'],
            ['dotLottie (.lottie)', 'The same animation as one `.lottie` file', 'Players that take dotLottie'],
          ],
        },
      },
      {
        heading: 'Export a composition',
        steps: [
          'Open the composition you want to export so it is the active one.',
          'Choose **File › Export** and the format\'s row (for example **MP4…**), or **More Export Options…**.',
          'Pick what to render under **Range**: **Whole composition**, **Work area**, or for PNG and JPEG the **Current frame**.',
          'Pick the **Size**: a **Scale**, **Full**, **Half**, **Third** or **Quarter** (each shows its pixel size), or **Custom dimensions**; then the **Frame rate**, the **Video codec** for MP4, the **Quality** for JPEG, and the **Background** for PNG (transparent to start with, or a color the frames are flattened onto).',
          'For a PNG or JPEG sequence, the frames go into a new folder beside the project, named after the composition.',
          'Choose **Export**. Motion counts "Rendering frame 12 of 120…"; stopping it writes no file. When it finishes, Kition shows "Exported" with the file\'s name and **Show**.',
        ],
      },
      {
        heading: 'Lottie and the Render Queue',
        paragraphs: [
          'For **Lottie (JSON)** or **dotLottie (.lottie)**, choose **Include expressions** and **Text as shapes** as needed. After exporting, a notice lists what of the composition Lottie could not carry, so you can simplify it.',
          'To render several compositions in a row, choose **Add to Render Queue** in the Export dialog, or **File › Add to Render Queue**, for each; then open **File › Render Queue**: tick each job\'s Render box, change **Job settings…**, and click **Render**. **Stop** stops the current job; **Stop all** stops it and every job after it.',
        ],
      },
      {
        heading: 'Known limits',
        paragraphs: [
          'Rendering happens inside the editor, a little at a time, so long or large compositions take a while. The dialog has no bitrate setting: an H.264 movie is written at 10 Mbit/s, and the agent can export one at another bitrate. An export that needs footage which is missing or cannot be read fails and names the file. Lottie carries vector layers and keyframes, not everything Motion draws, so check its notice.',
        ],
      },
    ],
    related: ['kits/motion/get-started', 'kits/motion/agent', 'kits/save-and-export', 'kits/film/export'],
    sources: [
      { label: 'Export dialog options', path: `${MOTION}:web/src/App.tsx` },
      { label: 'Motion strings', path: `${MOTION}:web/src/strings.ts` },
      { label: 'File menu rows', path: `${MOTION}:web/src/menus.ts` },
      { label: 'Render Queue', path: `${MOTION}:web/src/RenderQueue.tsx` },
      { label: 'file.export parameters (Background)', path: `${MOTION}:bindings/wasm/src/lib.rs` },
      kitCommon,
    ],
  }, 5),
  guide({
    path: 'kits/motion/agent', group: 'motion',
    title: 'Animate a .kmotion project with the AI agent',
    summary: 'The agent builds and animates Motion compositions with the kit\'s own commands: layers, effects, layer styles, text presets, keyframes and camera moves, then checks the result and can render it to a new MP4 or another format Motion exports.',
    body: [
      {
        heading: 'How the agent works in Motion',
        paragraphs: [
          'The agent reads a project with `motion_inspect` (its compositions and layers, what is animated, and on request a picture of a frame), changes it with `motion_run`, which runs Motion\'s commands, looks for problems with `motion_check` (missing footage, broken parents and mattes, type that reads poorly on video), and renders with `motion_export` to a new file: `.mp4`, `.webm`, `.gif`, `.wav`, Lottie `.json` or `.lottie`, or PNG and JPEG pictures: one frame, or a numbered picture for each frame of a time span. It can also make a new `.kmotion`.',
          'The agent gives times in seconds and names the layer and the time of each keyframe, so your current time and selection stay as you left them. When a run fails part-way, Kition takes the steps before back where it can, and the agent is told what stayed, or that it is not known.',
        ],
      },
      {
        heading: 'Ask the agent to animate',
        steps: [
          'Open the `.kmotion` project, click **Ask Agent** at the right of the kit\'s top bar to open **AI Chat**, and @-mention the project or use **Add context › Add current document**.',
          'In the message box, choose **More options** and set **How the agent writes**: **Edit directly** to work in the open project, **Draft first** to review the result before it counts.',
          'Describe the piece: its size and length, the text, the colours and how things should move.',
          'The agent adds layers, animates them, looks at frames and runs the check. Ask it to render when you are happy; the movie is written as a new file in the workspace.',
          'To take an edit back, choose **Undo this turn** on the change card under the reply. For a draft, choose **Review**, then **Merge** or **Discard** in the banner.',
        ],
      },
      {
        heading: 'Example requests',
        table: {
          caption: 'Requests and the commands they lead to',
          headers: ['You ask', 'The agent runs'],
          rows: [
            ['Make a 4-second title card that says Kition on a dark background', '`comp.settings`, then `layer.add` for the background and the text'],
            ['Give the background a gradient and the title a soft glow', '`effect.apply` (a gradient ramp), `layer.style.add` (an outer glow)'],
            ['Bring the title in with a blur slide', '`layer.applyTextPreset`'],
            ['Fade the title out at 2 seconds', '`prop.set` on `transform/opacity` with two keyframes'],
            ['Turn it into a 1080 × 1920 vertical promo', '`comp.settings` with the new width and height'],
            ['Push the camera in on the price', '`camera.move` with a push preset'],
            ['Make a 12-second launch video from these four lines', '`video.storyboard`, which times the scenes to a beat and adds sound'],
            ['Render it as Title.mp4', '`motion_export` to a new `.mp4`'],
          ],
        },
      },
      {
        heading: 'Drafts and review',
        paragraphs: [
          'Cmd/Ctrl+Z takes back your own edits, not the agent\'s. For the agent\'s, use **Undo this turn**, ask the agent to undo its last change, or restore an earlier state from **Version history**. With **Draft first** the banner reads "The agent\'s draft is ready for review", and the review shows "Document now" beside "With the draft merged" with counts of objects added, changed and removed. After a merge, one Undo takes the whole merge back.',
          'If you changed the layer the agent relies on while it worked, its write is refused instead of written over your change. An export never replaces a file: when the name is taken, a numbered name is used.',
        ],
      },
    ],
    related: ['kits/motion/get-started', 'kits/motion/export', 'agent/review-changes', 'agent/plan-mode', 'kits/version-history'],
    sources: [
      { label: 'Motion agent guide', path: `${MOTION}:agent/guide.md` },
      { label: 'Motion check codes', path: `${MOTION}:agent/checks.json` },
      { label: 'Motion manifest (agent export)', path: `${MOTION}:kit.json` },
      { label: 'Agent export tool', path: 'crates/kition-kits/src/tools/export.rs' },
      agentStrings,
      draftReview,
      askAgent,
    ],
  }, 6),

  // ------------------------------------------------------------------ CAD
  guide({
    path: 'kits/cad/get-started', group: 'cad',
    title: 'Get started with CAD: draw and edit .dxf drawings',
    summary: 'CAD is the 2D drafting editor in Kition Desktop. It opens and saves plain .dxf files and its own .kcad, saves by itself, and lets you draw from the Home tab, with the pointer, or by typing commands at the command line.',
    body: [
      {
        heading: 'What CAD is for',
        paragraphs: [
          'CAD draws plans, diagrams, parts and site layouts in two dimensions. Your drawing stays a `.dxf` file: lines, polylines, circles, arcs, text, layers, blocks and dimensions are written to DXF and read back the same. CAD also edits `.kcad`, its own file; with a `.dxf` open, **File › Save as Kition Drawing…** writes the drawing as a `.kcad` beside it and opens that, and the `.dxf` stays as it was. You can work with the pointer, type a command and its coordinates at the command line, or mix both.',
        ],
        table: {
          caption: 'Files CAD works with',
          headers: ['File', 'What CAD does with it'],
          rows: [
            ['`.dxf`', 'Opens, edits and saves the drawing; new drawings are `.dxf` too'],
            ['`.kcad`', 'Opens, edits and saves CAD\'s own file (File › Save as Kition Drawing… makes one from a `.dxf`)'],
            ['`.pdf`', 'Exports model space or a layout (File › Export)'],
            ['`.svg`, `.png`', 'Exports model space or a layout, framed to its extents (File › Export)'],
          ],
        },
      },
      {
        heading: 'Create or open a drawing',
        steps: [
          'Click **New page** (+) in the sidebar and choose **CAD** under **Engineering**. Kition creates `Untitled CAD.dxf` and opens it.',
          'Or click any `.dxf` or `.kcad` file in the file tree; it opens in CAD in a tab.',
          'CAD saves the drawing by itself a moment after each edit: the top bar says **Saved**, and **Save** (Cmd/Ctrl+S) shows there only while an edit is waiting. To save it under a new name on macOS, choose **Save As…** (Cmd+Shift+S) in Kition Desktop\'s File menu; on Windows and Linux, choose **File › Send a Copy…** and import the saved copy into your workspace.',
          'Close the tab with Cmd/Ctrl+W.',
        ],
      },
      {
        heading: 'The editor at a glance',
        paragraphs: [
          'CAD opens in the **Menus** display mode, with the Home tab and the File, Edit, Insert, Format, Tools, Draw, Dimension, Modify and View menus. The **Home** tab holds the Draw, Modify, Annotation, Layers and Utilities groups. To see the tabs as a ribbon, choose **Classic** in **More** at the right end of the top bar; **Ask Agent** sits beside it.',
        ],
        table: {
          caption: 'Main areas',
          headers: ['Area', 'Use it to'],
          rows: [
            ['Drawing area', 'Draw and select; wheel zooms at the pointer, middle-drag pans'],
            ['Command line', '"Type a command": names such as LINE or CIRCLE and their points; the prompt says what comes next'],
            ['Layers panel', 'New Layer, Make Current, and switch a layer On, Freeze or Lock'],
            ['Properties panel', 'See and change what is selected, or the color, layer and linetype new objects get'],
            ['Status bar', 'Model and layout tabs, drafting switches (Grid, Snap, Ortho, Polar, Osnap), Zoom Extents'],
          ],
        },
      },
      {
        heading: 'Core tasks',
        steps: [
          'Draw: choose **Line**, **Polyline**, **Circle** or **Arc** on **Home › Draw** (or Rectangle, Polygon, Ellipse, Spline, Hatch..., Point), then click points or type coordinates.',
          'Modify: select objects, then **Move**, **Copy**, **Rotate**, **Scale**, **Mirror**, **Offset**, **Trim**, **Extend**, **Fillet** or **Erase** on **Home › Modify** or in the **Modify** menu.',
          'Dimension: **Linear**, **Aligned** or **Radius** on **Home › Annotation**; more types are in the **Dimension** menu.',
          'Write text: **Multiline Text** or **Single Line Text** on **Home › Annotation**.',
          'Organise with layers: in the Layers panel, add a layer, make it current, and freeze or lock layers you are not working on.',
          'Reuse symbols as blocks: **Insert › Block...** places a block wherever you need it; every copy follows the block\'s definition.',
          'Navigate: **Zoom Extents** shows the whole drawing; the **View** menu has **Zoom Window**, **Zoom Previous** and **Pan**.',
        ],
      },
      {
        heading: 'What CAD does not do yet',
        paragraphs: [
          'CAD edits `.dxf` and `.kcad`. It does not open DWG: convert the drawing to DXF first. A `.dxf` is saved as ASCII DXF R2000.',
          'Some objects from other programs, such as multilines, their multileaders, 3D solids and regions, are kept in the `.dxf` but not drawn or edited. Some of what those programs add cannot be kept, such as extended data, some dimension settings and the geometry of newer solids: before the first save, CAD lists what it leaves out and offers **Save as Kition Drawing**. A file CAD could not read whole is not saved over, and a notice says what is missing. The file as it was before Kition first wrote it stays under **File before Kition…** in the tab\'s menu. An attached image shows as an empty frame, and SHX fonts are drawn with a substitute.',
          'External references are not loaded, and there is no block editor and no 3D modelling. For 3D scenes, use the Scene kit.',
        ],
      },
    ],
    related: ['kits/cad/export', 'kits/cad/agent', 'kits/overview', 'kits/display-modes', 'kits/save-and-export'],
    sources: [
      { label: 'CAD manifest (formats, display)', path: `${CAD}:kit.json` },
      { label: 'CAD README', path: `${CAD}:README.md` },
      { label: 'Ribbon Home tab', path: `${CAD}:web/src/ribbon/HomeTab.tsx` },
      { label: 'Ribbon tabs', path: `${CAD}:web/src/cad.ts` },
      { label: 'Save as Kition Drawing and autosave', path: `${CAD}:web/src/App.tsx` },
      { label: 'Layers panel', path: `${CAD}:web/src/LayersPanel.tsx` },
      { label: 'Properties panel', path: `${CAD}:web/src/PropertiesPanel.tsx` },
      { label: 'Status bar', path: `${CAD}:web/src/StatusBar.tsx` },
      { label: 'CAD editor strings', path: `${CAD}:web/src/strings.ts` },
      { label: 'Draw commands', path: `${CAD}:crates/engine/engine/src/cmd/draw.rs` },
      { label: 'Modify commands', path: `${CAD}:crates/engine/engine/src/cmd/modify.rs` },
      { label: 'View commands', path: `${CAD}:crates/engine/engine/src/cmd/view.rs` },
      { label: 'CAD gaps', path: `${CAD}:docs/gaps.md` },
      { label: 'Create menu groups', path: 'kits/menu.json' },
      kitCommon,
    ],
  }, 7),
  guide({
    path: 'kits/cad/export', group: 'cad',
    title: 'Export a .dxf drawing to PDF, SVG or PNG',
    summary: 'CAD exports model space or a layout as PDF, SVG or PNG from File › Export with the paper and plot style of a PDF, and through the agent writes the same formats framed to the drawing\'s extents.',
    body: [
      {
        heading: 'What you can export',
        paragraphs: [
          'The `.dxf` file is the drawing itself, and it saves by itself as you edit. For sharing, CAD writes new files and leaves the drawing as it is. It exports three formats: PDF, SVG and PNG.',
        ],
        table: {
          caption: 'Export formats',
          headers: ['Format', 'How', 'When to use it'],
          rows: [
            ['`.pdf` from File › Export', 'Model space or a layout, on the paper and plot style table you name; what you leave unset follows the space\'s page setup', 'Sending a sheet for review or printing'],
            ['`.svg` from File › Export', 'Model space or a layout, framed to its extents', 'Diagrams on the web or in other documents, sharp at any size'],
            ['`.png` from File › Export', 'Model space or a layout, framed to its extents, 2400 × 1600 pixels to start with', 'A quick picture for chat, slides or a ticket'],
          ],
        },
      },
      {
        heading: 'Export from the editor',
        steps: [
          'Open the drawing. Optional: set up a sheet with **File › Page Setup Manager...** (paper, orientation, margins, plot area, scale or fit, plot style table).',
          'Choose **File › Export › PDF…**, **SVG…** or **PNG…**, or **More Export Options…**. The **Export** dialog opens.',
          'Pick the space to export: **Model** or a layout; the one on screen is chosen first.',
          'For a PDF, type or pick the **Paper** (such as A4, A3, Letter or ANSI B) and the **Plot style table** (monochrome.ctb, grayscale.ctb or None). **Fit**, **Landscape**, **Lineweights** and **Plot scale** follow the page setup unless you set them. For a PNG, pick a **Scale**.',
          'Check the file name: the drawing\'s name, followed by the layout\'s for a layout. The file goes into the drawing\'s folder.',
          'Choose **Export**. Kition shows "Exported {name}"; the drawing is not changed by the export.',
        ],
      },
      {
        heading: 'Exports by the agent',
        paragraphs: [
          'You can also ask the agent in AI Chat, for example "export Plan.dxf as Plan.svg". It runs `cad_export`, which writes a new PDF, SVG or PNG framed to the drawing\'s extents and never replaces an existing file (a numbered name is used instead). A PDF made this way is model space fitted to the paper of its page setup.',
        ],
      },
      {
        heading: 'Known limits',
        paragraphs: [
          'Exports frame a space to its extents; there is no choice of window, and a PNG\'s size comes from its **Scale** (1200 × 800 pixels at 1×), not from a pixel size you type. A stray object far from the drawing makes the extents huge and the drawing tiny: the check reports it as `cad.far-outside`, so erase it first. Text whose font is not installed is drawn with a substitute (`cad.font-substituted`). DWG export is not offered.',
        ],
      },
    ],
    related: ['kits/cad/get-started', 'kits/cad/agent', 'kits/save-and-export', 'pdf-export-fails'],
    sources: [
      { label: 'Print and Page Setup', path: `${CAD}:crates/engine/engine/src/cmd/layout.rs` },
      { label: 'Export dialog options', path: `${CAD}:web/src/App.tsx` },
      { label: 'Export formats and PNG size', path: `${CAD}:bindings/wasm/src/lib.rs` },
      { label: 'CAD manifest (exports)', path: `${CAD}:kit.json` },
      { label: 'CAD agent guide (cad_export)', path: `${CAD}:agent/guide.md` },
      kitCommon,
    ],
  }, 8),
  guide({
    path: 'kits/cad/agent', group: 'cad',
    title: 'Draft and fix .dxf drawings with the AI agent',
    summary: 'The agent drafts on the same .dxf you edit: it adds layers, draws, dimensions and moves objects, measures, repairs what the check reports and exports PDF, SVG or PNG, directly or in a draft.',
    body: [
      {
        heading: 'How the agent works in CAD',
        paragraphs: [
          'The agent reads a drawing with `cad_inspect` (model space and each layout, the layers, blocks and styles, and on request a picture), changes it with `cad_run`, which runs CAD\'s commands, looks for damage, stray objects and hidden layers with `cad_check`, and writes a new PDF, SVG or PNG with `cad_export`. It can also make a new `.dxf`.',
          'You type classic command names such as LINE or MOVE at the command line; the agent has commands of its own (`line.add`, `object.move`). It names every object, layer and layout by its id, so it can write a title in Layout1 and move a wall in model space in one run without switching the space you are looking at.',
        ],
      },
      {
        heading: 'Ask the agent to draft',
        steps: [
          'Open the `.dxf` drawing, click **Ask Agent** at the right of the kit\'s top bar to open **AI Chat**, and @-mention the drawing or use **Add context › Add current document**.',
          'In the message box, choose **More options** and set **How the agent writes**: **Edit directly** to let the agent change the open drawing, or **Draft first** to review its work.',
          'Give sizes and places in drawing units ("a 30 × 20 table at 10,10 on a Furniture layer").',
          'The agent draws, measures and runs the check; ask it for a picture of the area it changed.',
          'To take an edit back, choose **Undo this turn** on the change card under the reply. For a draft, use **Review**, then **Merge** or **Discard**.',
        ],
      },
      {
        heading: 'Example requests',
        table: {
          caption: 'Requests and the commands they lead to',
          headers: ['You ask', 'The agent runs'],
          rows: [
            ['Put the furniture on its own green layer and draw a 30 × 20 table', '`layer.add`, then a closed `polyline.add` on that layer'],
            ['Dimension the bottom edge of the table', '`dimension.add` between its two corners'],
            ['Move the table 5 up and 5 right', '`object.move`'],
            ['How far is the table from the wall?', '`object.measure` with the two objects'],
            ['Write "Ground floor" on Layout1', '`text.add` with that layout'],
            ['Why is the furniture not showing?', '`cad_check` reports `cad.hidden-layer`; its fix `layer.set` thaws the layer'],
            ['Check this drawing and repair what is broken', '`cad_check`, then `file.audit` with `fix`'],
            ['Export the plan as an SVG', '`cad_export` to a new `.svg`'],
          ],
        },
      },
      {
        heading: 'Drafts and your own edits',
        paragraphs: [
          'Cmd/Ctrl+Z takes back your own edits, not the agent\'s. For the agent\'s, use **Undo this turn**, ask the agent to undo its last change, or restore an earlier state from **Version history**. With **Draft first** the drawing stays as it is; the review shows "Document now" beside "With the draft merged" with counts of objects added, changed and removed. After a merge, one Undo takes the whole merge back.',
          'If you have moved or changed what the agent relies on since it read the drawing, its write is refused rather than written over your change, and it reads the drawing again.',
        ],
      },
    ],
    related: ['kits/cad/get-started', 'kits/cad/export', 'agent/review-changes', 'agent/plan-mode', 'kits/version-history'],
    sources: [
      { label: 'CAD agent guide', path: `${CAD}:agent/guide.md` },
      { label: 'CAD check codes', path: `${CAD}:agent/checks.json` },
      { label: 'CAD manifest (agent)', path: `${CAD}:kit.json` },
      { label: 'Agent export tool', path: 'crates/kition-kits/src/tools/export.rs' },
      agentStrings,
      draftReview,
      askAgent,
    ],
  }, 9),

  // ------------------------------------------------------------------ Scene
  guide({
    path: 'kits/scene/get-started', group: 'scene',
    title: 'Get started with Scene: 3D scenes with .glb, .fbx and .usd models',
    summary: 'Scene is the 3D editor in Kition Desktop: model with primitives and modifiers, give objects materials, light and animate them, and bring in .glb, .gltf, .obj, .stl, .fbx, .usd or .blend models, all saved in a .kscene file.',
    checked: CHECKED_2027010117,
    body: [
      {
        heading: 'What Scene is for',
        paragraphs: [
          'Scene builds 3D scenes: product shots, simple models, rooms and animated objects. A `.kscene` file holds the objects (meshes, curves, text, lights, cameras, empties and more) with their transforms, materials, modifiers and animation. Lengths are in metres and Z is up.',
          'You can also set up rigid bodies, cloth and soft bodies and build node groups, by hand or with the agent. Rigging with armatures and sculpting are yours to do; the agent has no commands for them.',
        ],
        table: {
          caption: 'Files Scene works with',
          headers: ['File', 'What Scene does with it'],
          rows: [
            ['`.kscene`', 'Opens, edits and saves the scene'],
            ['`.glb`, `.gltf`, `.obj`, `.stl`, `.fbx`, `.usd`, `.usda`, `.usdc`, `.usdz`, `.blend`', 'Brings the model into the open scene with File › Import'],
            ['`.glb`, `.gltf`, `.obj`, `.stl`, `.fbx`, `.usda`, `.usdc`, `.usdz`, `.png`, `.mp4`', 'Exports (see the export guide)'],
          ],
        },
      },
      {
        heading: 'Create a scene and bring in a model',
        steps: [
          'Click **New page** (+) in the sidebar and choose **Scene** under **Engineering**. Kition creates `Untitled scene.kscene` with a cube, a light and a camera, and opens it; or click an existing `.kscene` file.',
          'To use a model file, put it in the workspace first (drop it into the file tree). A `.glb` or `.fbx` file does not open in Scene by itself.',
          'In Object Mode, choose **File › Import…** and pick the model. Scene places it into the open scene. An import that fails says "The import failed", and one that leaves parts of the file out says which. A `.gltf` brings the `.bin` file and the pictures it names when they lie beside it, up to 256 files and 512 MB.',
          'Scene saves by itself a moment after each edit; the top bar says **Saved**. The original file is not changed, and the scene does not need it any more. To give the scene to someone, use **File › Send a Copy…**: Kition keeps the meshes and pictures in the workspace, and the copy carries them.',
        ],
      },
      {
        heading: 'The editor at a glance',
        paragraphs: [
          'Scene opens in the **Menus** display mode with the menus File, Edit, View, Add, Material, Render and Geometry Nodes, plus the menu of the current mode: **Object** in Object Mode, **Mesh** in Edit Mode. **Render › Render Image** (F12) renders the camera\'s view. At the right end of the top bar are the save state, **Ask Agent** and **More**, where you choose the display mode.',
        ],
        table: {
          caption: 'Main areas',
          headers: ['Area', 'Use it to'],
          rows: [
            ['Viewport', 'Look around the scene; its header switches Object Mode, Edit Mode, Sculpt and Weight Paint, and the shading: Wireframe, Solid, Material or Rendered'],
            ['Side panel', 'Outliner (every object), Item (location, rotation, scale, dimensions), Object, Material, Light, Camera and Scene sections'],
            ['Timeline', 'Play, step between keyframes, set the start and end, Insert keyframe and Delete keyframe'],
            ['Curves', 'The graph editor of the selected object\'s animation, with Interpolation (Bézier, Linear, Constant); switch it on in the status bar'],
            ['Toolbar and sidebar', 'Show and hide them with T and N, or in the viewport\'s own **View** menu'],
          ],
        },
      },
      {
        heading: 'Core tasks',
        steps: [
          'Add an object: **Add › Mesh › Cube** (or Plane, UV Sphere, Cylinder, Torus…), **Add › Light › Sun**, **Add › Camera**, or Shift+A in the viewport in Object Mode. New objects appear at the 3D cursor.',
          'Place it: select it in the viewport or the Outliner and set Location, Rotation and Scale in the **Item** section.',
          'Model: switch to **Edit Mode**, select faces, and extrude or inset them from the Mesh menu.',
          'Add a modifier: in Object Mode choose **Object › Add Modifier…** and pick **Subdivision**, **Bevel**, **Mirror**, **Array** or another; change them at any time.',
          'Give it a material: in the **Material** section choose **New material…**, then set Base color, roughness, Transmission and IOR; switch shading to **Material** to see it.',
          'Animate: move to a frame on the Timeline, change the object, and choose **Insert keyframe**.',
          'See the final look: switch shading to **Rendered**, or choose **Render › Render Image** (F12).',
        ],
      },
      {
        heading: 'What Scene does not do yet',
        paragraphs: [
          'You cannot save back to `.blend`, and importing one leaves out images that are not packed in the file and some material nodes, such as sky textures. An `.obj` brings its material names only.',
          'You cannot choose a font for text objects. The built-in ones cover Latin, Greek, Cyrillic, Chinese, Japanese and Korean; emoji and other scripts come out as question marks. The timeline holds no sound: you add sound when you export a video. Motion blur and compositing show only in final renders, not in the viewport.',
        ],
      },
    ],
    related: ['kits/scene/export', 'kits/scene/agent', 'kits/overview', 'kits/display-modes', 'kits/save-and-export'],
    sources: [
      { label: 'Scene manifest (formats, imports, menus)', path: `${SCENE_2027010117}:kit.json` },
      { label: 'Scene README', path: `${SCENE_2027010117}:README.md` },
      { label: 'Add and View menus', path: `${SCENE_2027010117}:web/src/menus.ts` },
      { label: 'Scene strings', path: `${SCENE_2027010117}:web/src/strings.ts` },
      { label: 'Scene gaps', path: `${SCENE_2027010117}:docs/gaps.md` },
      { label: 'Command menus, keys and modes (Import in Object Mode)', path: `${SCENE_2027010117}:bindings/wasm/src/commands.rs` },
      { label: 'Menu order and Object › Add Modifier…', path: `${SCENE_2027010117}:web/src/App.tsx` },
      { label: 'Menus shown per mode', path: `${SCENE_2027010117}:web/src/scene.ts` },
      { label: 'Side panel sections', path: `${SCENE_2027010117}:web/src/SidePanel.tsx` },
      { label: 'Create menu groups', path: 'kits/menu.json' },
      kitCommon,
    ],
  }, 10),
  guide({
    path: 'kits/scene/export', group: 'scene',
    title: 'Export a 3D scene to .glb, .gltf, .fbx, .usdz, .obj, .stl, a .png render or an .mp4',
    summary: 'Scene exports the whole scene or the selected objects from File › Export as glTF, FBX, USD, OBJ or STL, renders the camera\'s view to a PNG with the fast renderer or path tracing, and writes the animation as an MP4.',
    body: [
      {
        heading: 'Choose a format',
        paragraphs: [
          'Export writes a new file into the scene\'s folder, named after it (the dialog lets you change the name and **Choose…** another place), and Kition shows "Exported" with the file\'s name. The `.kscene` file is not changed; it saves by itself as you edit.',
        ],
        table: {
          caption: 'Export formats',
          headers: ['Format (as the dialog names it)', 'Use it for'],
          rows: [
            ['glTF binary (.glb)', 'One self-contained file for web viewers, AR and game engines'],
            ['glTF (.gltf)', 'The same scene as readable JSON, in one file'],
            ['FBX (.fbx)', 'Animation and game tools that take FBX'],
            ['USD text (.usda), USD binary (.usdc)', 'USD pipelines; text to read, binary to keep small. No image files go with them'],
            ['USD package (.usdz)', 'One USD file with its images, for AR on phones'],
            ['Wavefront (.obj)', 'Plain meshes for almost any 3D tool; material names only'],
            ['STL (.stl)', '3D printing; shape only'],
            ['Rendered image (.png)', 'A picture of the scene from the camera'],
            ['MP4', 'The animation seen through the camera, as a video'],
          ],
        },
      },
      {
        heading: 'Export the scene',
        steps: [
          'Open the scene. To export only some objects, select them first.',
          'Choose **File › Export** and the format\'s row, such as **glTF binary (.glb)…** (Cmd/Ctrl+Shift+E), or **More Export Options…**. The **Export** dialog opens.',
          'Pick the **Format** if you want another one.',
          'Choose **Scene**, or **Selected objects** to leave the rest out (only when something is selected). PNG and MP4 always show the camera\'s view; they have a **Scale** and **Samples per pixel side** instead, PNG a **Frame** and an **Engine**, MP4 a **Start**, an **End** and a **Quality**.',
          'Click **Export**. If it fails, the dialog stays open and says "Export failed:" with the reason; the scene is unchanged.',
        ],
      },
      {
        heading: 'Render a picture or a video',
        paragraphs: [
          'Choose **Render › Render Image** (F12) to open the **Render** dialog; it renders through the scene\'s active camera and cannot be chosen while the scene has none. **Fast** renders at once with shadows and ambient occlusion; **Path tracing** traces bounced light and soft shadows a few samples at a time, with **Samples**, **Workers** and **Denoise**. Then click **Save Image**. Both show the camera\'s depth of field and, when you switch it on, motion blur. A volume in a material, light that passes under a surface, coats and sheen show only in path-traced renders.',
          'For a video, choose **Export MP4 (Fast)** in the same dialog, or **File › Export › MP4…**. It plays the frames between the start and end of the timeline. **Add sound to MP4** in the Render dialog puts sound files under it.',
        ],
      },
      {
        heading: 'Known limits',
        paragraphs: [
          'A video is two minutes long at most, and about 50 seconds at 1920 × 1080 and 24 frames per second. Path tracing takes longer the more samples you ask for; the dialog shows the samples done. Modifiers are applied in a `.glb` or `.gltf`; moving, bones and shape keys are kept as animation there, changes of light power, lens and material color are not. Scene does not write `.blend`. Check an exported file in the tool you send it to.',
        ],
      },
    ],
    related: ['kits/scene/get-started', 'kits/scene/agent', 'kits/save-and-export', 'kits/film/get-started'],
    sources: [
      { label: 'Export dialog and Import', path: `${SCENE}:web/src/App.tsx` },
      { label: 'Render dialog', path: `${SCENE}:web/src/RenderDialog.tsx` },
      { label: 'Render Image needs a camera', path: `${SCENE}:bindings/wasm/src/commands.rs` },
      { label: 'Effects of the fast renderer', path: `${SCENE}:docs/features/fast-camera-focus.md` },
      { label: 'Path-traced only effects', path: `${SCENE}:agent/guide.md` },
      { label: 'Scene strings', path: `${SCENE}:web/src/strings.ts` },
      { label: 'Scene manifest (exports)', path: `${SCENE}:kit.json` },
      kitCommon,
    ],
  }, 11),
  guide({
    path: 'kits/scene/agent', group: 'scene',
    title: 'Build and fix .kscene 3D scenes with the AI agent',
    summary: 'The agent models, lights, animates and simulates Scene files with the kit\'s commands, looks at previews from the camera, fixes what the scene check reports, and can export the scene to a model file, a PNG render or an MP4.',
    body: [
      {
        heading: 'How the agent works in Scene',
        paragraphs: [
          'The agent reads a scene with `scene_inspect` (every object with its place, size and material, the materials, the camera, the world and the render size, and on request a picture), changes it with `scene_run`, which runs Scene\'s commands, looks for problems with `scene_check`, and writes a new file with `scene_export`: `.glb`, `.gltf`, `.obj`, `.stl`, `.fbx`, `.usda`, `.usdc`, `.usdz`, or a PNG or MP4 through the scene camera. It can also make a new scene, with a 2 m cube, a point light and a camera.',
          'It works in metres and degrees, with Z up, and in whole frames for animation. It names every object by its id, so your selection, mode, current frame and viewport stay as they were.',
        ],
      },
      {
        heading: 'Ask the agent to build a scene',
        steps: [
          'Open the `.kscene` file, click **Ask Agent** at the right of the kit\'s top bar to open **AI Chat**, and @-mention the scene or use **Add context › Add current document**.',
          'In the message box, choose **More options** and set **How the agent writes**: **Edit directly** to change the open scene, **Draft first** to review the work before it counts.',
          'Describe objects with sizes in metres and where they go; name them so you can refer to them later.',
          'The agent builds the scene, looks at it from the camera and runs the check.',
          'To take an edit back, choose **Undo this turn** on the change card under the reply. For a draft, choose **Review**, then **Merge** or **Discard**.',
        ],
      },
      {
        heading: 'Example requests',
        table: {
          caption: 'Requests and the commands they lead to',
          headers: ['You ask', 'The agent runs'],
          rows: [
            ['Replace the cube with a wooden table: a top and four legs', '`edit.delete`, `material.new`, `mesh.add` for each part, `object.parent`'],
            ['Make Cube, Left and Right blue', '`material.new`, then `object.set` with that `material` on the three'],
            ['Have the Right object rise one metre by frame 48', '`animation.setKey` on its location'],
            ['Pull the top face of Left out by half a metre', '`mesh.extrude` on that face'],
            ['Round the edges of the table top', '`modifier.add` with a bevel'],
            ['Add a sun light', '`light.add` with the sun kind'],
            ['The cube has fallen out of the shot', '`scene_check` reports `scene.outOfShot`; `object.lookAt` aims the camera'],
            ['Do a slow orbit around the product', '`camera.move` with the orbit preset'],
            ['Unwrap the box so the texture fits', '`uv.smartProject`'],
            ['Make the walls brick, with bricks of the same size everywhere', '`material.setTexture`, then `uv.cubeProject` with a `size` in metres'],
            ['Let the bricks slide down the slope and pile up', '`physics.rigidBody.add` for the slope and the bricks, then `physics.bakeToKeys`'],
            ['Drop a cloth over the ball', '`physics.collision.add` on the ball, `physics.cloth.add` on the cloth, then `physics.bakeToKeys`'],
            ['Give the metal patches of rust', '`node.newGroup` on the material, then `node.addNode` and `node.link`'],
            ['Export the table as a .glb', '`scene_export` to a new `.glb` file'],
          ],
        },
      },
      {
        heading: 'Drafts and review',
        paragraphs: [
          'Cmd/Ctrl+Z takes back your own edits, not the agent\'s. For the agent\'s, use **Undo this turn**, ask the agent to undo its last change, or restore an earlier state from **Version history**. With **Draft first** the review shows "Document now" beside "With the draft merged" and counts the objects added, changed and removed. After a merge, one Undo takes the whole merge back. A change you make while the agent works is not written over.',
          'The check reports zero scale, empty or inside-out meshes, faces without area, image materials without UVs, text in characters Scene has no font for, a missing camera or light, meshes outside the camera\'s view, unused materials, and meshes and pictures that are not on this computer.',
          'Rigging, sculpting, shape keys, object constraints, drivers, NLA tracks and compositing are yours to do in the editor; the agent has no commands for them. In a compositing group you have made, it can change the nodes.',
        ],
      },
    ],
    related: ['kits/scene/get-started', 'kits/scene/export', 'agent/review-changes', 'agent/plan-mode', 'kits/version-history'],
    sources: [
      { label: 'Scene agent guide', path: `${SCENE}:agent/guide.md` },
      { label: 'Scene check codes', path: `${SCENE}:agent/checks.json` },
      { label: 'Scene manifest (agent)', path: `${SCENE}:kit.json` },
      agentStrings,
      draftReview,
      kitTools,
      askAgent,
    ],
  }, 12),
]
