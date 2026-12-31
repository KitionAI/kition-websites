import type { DocPage, DocSection } from './types'
import { guide } from './guide'

// The design kits as Kition Desktop ships them (kits/kits.lock.json). Every statement below
// describes the release commits named here.

const HTML = 'kition-html@75bdafd9'
const PHOTO = 'kition-photo@5451853b'
/** The Mockup kit, which was named Design before. */
const MOCKUP = 'kition-mockup@d8586f2b'
const SDK = 'kition-base@9bf253dc'

const desktopAgent = [
  { label: 'Edit directly and Draft first', path: 'src/features/agent/lib/agentKitEditMode.ts' },
  { label: 'Agent strings (How the agent writes, change card)', path: 'src/i18n/locales/en-US/agent.json' },
  { label: 'Draft review strings', path: 'src/i18n/locales/en-US/workspace.json' },
]

export const DOCS_KIT_DESIGN: DocPage[] = [
  // ---------------------------------------------------------------- HTML
  guide({
    path: 'kits/html/get-started', group: 'html', title: 'Edit .html pages with a live preview in the HTML kit',
    summary: 'The HTML kit puts the source of an .html or .htm page beside a live preview drawn by its own engine, with a check for files that will not load and for script errors.',
    body: [
      { heading: 'What the HTML kit is for', paragraphs: [
        'The HTML kit edits one web page at a time: an `.html` or `.htm` file in your workspace. It is a source editor with a picture of the page beside it. You write the source; you do not edit on the picture.',
        'The editor has two panes side by side. On the left, **HTML source** is a plain text area where you type the page. On the right, **Preview** draws the page with the kit\'s own engine, not a browser; below it, a strip appears while the check finds a problem and lists each one. Scripts in the page run in the preview: a click on the preview is passed to the page, and its timers keep running.',
        'The preview fetches nothing from the network. Files the page links in its own folder or a folder below it (pictures, style sheets, scripts, fonts) are read from the workspace and drawn. A file the workspace does not have, a link that goes above the page\'s folder (`../`) or starts at the root (`/`), and a web address are reported as files that will not load. To be safe, write styles and scripts into the page, and put pictures in as `data:` addresses or inline SVG.',
      ] },
      { heading: 'Create or open a page', steps: [
        'In the sidebar, choose **New page** (+) and pick **HTML** in the **Office** group. Kition creates **Untitled HTML.html** in the workspace and opens it; rename it in the file tree.',
        'To open an existing page, click any `.html` or `.htm` file in the file tree. It opens in the HTML kit, in **Menus** display mode by default.',
        'Type or paste the page into **HTML source**. The preview and the check follow as you type.',
        'Read the strip under the preview when it appears. A missing picture or style sheet shows as `html.resource-unavailable`; a script error as `html.javascript-error`. Fix the source until the strip goes away.',
        'Click the preview to try buttons and toggles. Clicks and time passing change only the preview, never the file.',
        'The kit saves the page by itself a moment after each change; Cmd/Ctrl+S saves at once. It writes only the source you typed.',
      ] },
      { heading: 'Menus and controls', table: { caption: 'What the HTML kit offers at the shipped version', headers: ['Where', 'Item', 'What it does'], rows: [
        ['Edit menu', 'Replace HTML…', 'Replaces the whole page with new source, as one undo step'],
        ['Edit menu', 'Undo / Redo', 'Takes back or reapplies your own last change; the agent\'s changes have their own undo'],
        ['Edit menu', 'Find… (Cmd/Ctrl+F) / Replace… (Cmd/Ctrl+Alt+F)', 'Finds and replaces text in the source'],
        ['File menu', 'New; Send a Copy…, Rename…, Move to…, Show in Finder (macOS) or Show in File Explorer, Version History, Delete', 'Kition\'s own actions on the file'],
        ['File menu', 'Export… (Cmd/Ctrl+Shift+E)', 'Writes an MP4 video of the page (see the export page)'],
        ['File menu', 'Properties…', 'Shows facts about the page, such as its size in bytes'],
        ['Preview pane', 'Click', 'Runs the page\'s click handlers without changing the file'],
        ['Diagnostics strip', 'Code and message', 'Each problem the check found in the current source; the strip shows only while there is one'],
        ['Top bar', 'Comments', 'Comments on a piece of the source or a point of the page; they are kept beside the file, never in it'],
        ['Kition Desktop on macOS', 'File › Save As… (Cmd+Shift+S)', 'Saves the page under another `.html` name in the workspace'],
      ] } },
      { heading: 'What it does not do yet', bullets: [
        'The preview shows the whole page, but always lays it out 640 pixels wide, and there is no control for that width. A page with a layout for narrow windows shows that one; scroll to see the rest of a long or wide page.',
        'It does not load linked files from the web or from outside the page\'s folder; write them into the page or keep them beside it.',
        'You edit the source only: no editing on the preview, and no syntax highlighting.',
        'Only clicks reach the page in the preview: you cannot type into fields, hover over something or open a drop-down list, and date and color inputs are barely drawn. Some browser interfaces are missing for scripts, such as network requests.',
        'The preview\'s own fonts cover Latin, Greek, Cyrillic, Chinese, Japanese and Korean, and a font installed on your computer is used when the page names it. Other characters, such as emoji and Arabic, can show as boxes unless the page brings or names a font that has them.',
        'There is no export to a picture or a PDF, and no printing.',
        'A page can have up to 8 MiB of source.',
      ] },
      { note: { kind: 'info', body: 'Kition Desktop offers two display modes, **Menus** and **Classic**. The HTML kit has two menus, **File** and **Edit**, so both modes show the same few commands.' } },
    ],
    related: ['kits/html/export', 'kits/html/agent', 'kits/overview', 'kits/display-modes'],
    sources: [
      { label: 'HTML kit overview', path: `${HTML}:README.md` },
      { label: 'HTML editor panes and strings', path: `${HTML}:web/src/App.tsx` },
      { label: 'HTML kit menus', path: `${HTML}:web/src/menus.ts` },
      { label: 'Files beside the page', path: `${HTML}:web/src/pageFiles.ts` },
      { label: 'Fonts of the preview', path: `${HTML}:docs/features/native-rendering.md` },
      { label: 'HTML feature list and limits', path: `${HTML}:features.yaml` },
      { label: 'JavaScript in the preview', path: `${HTML}:docs/features/javascript.md` },
      { label: 'HTML kit gaps', path: `${HTML}:docs/gaps.md` },
      { label: 'Create menu groups', path: 'kits/menu.json' },
    ],
  }, 1),
  guide({
    path: 'kits/html/export', group: 'html', title: 'Save, share and export .html pages from the HTML kit',
    summary: 'The HTML kit saves the page as .html and exports it as an MP4 video. This page covers Save, Save As, sharing the file, the video, and how to get a picture of the page.',
    body: [
      { heading: 'The page is the file', paragraphs: [
        'An HTML page is already a format every browser opens, so the HTML kit keeps no format of its own: it saves exactly the source in **HTML source**, nothing more. Clicks in the preview and the passing of time run the page\'s scripts but never change the saved file. The one format it exports is MP4, a video of the page from the moment it loads.',
        'To share the page itself, share the `.html` file. The preview draws files the page links in its own folder, so a page that looks right in the HTML kit may rely on pictures or style sheets beside it. Send those files with the page, or write them into it, so that the page is complete wherever it goes.',
      ] },
      { heading: 'Save a version to share', steps: [
        'Clear the diagnostics strip under the preview first, so the page has no missing files or script errors.',
        'The kit saves by itself a moment after each change; press Cmd/Ctrl+S to save at once.',
        'To keep the current page and branch off a copy on macOS, choose **Save As…** (Cmd+Shift+S) in Kition Desktop\'s File menu and pick a new `.html` name in the workspace. The new file opens after it is written. On Windows and Linux, choose **File › Send a Copy…** and import the saved copy into your workspace.',
        'To hand the page to someone, choose **File › Send a Copy…** in the editor and pick where to save the copy. The page leaves as a `.zip` with its comments. Pictures and style sheets that lie beside the page are not in it: send them too, or write them into the page first.',
        'In the file tree, right-click the file and choose **Show in Finder** to reach it on disk, or **Add to chat** to hand it to the agent.',
        'Open the file in a web browser to check it there before you publish it.',
      ] },
      { heading: 'Export a video of the page', steps: [
        'Choose **File › Export…** (Cmd/Ctrl+Shift+E). The **Export** dialog opens with the format **MP4**.',
        'Set **Duration** in milliseconds (3000 to start with, 60000 at most) and **Fps**, the frames per second (24 to start with, 60 at most). For a long page the most is less, and the dialog says how much.',
        'Under **Save to**, change the name or the folder if you want, then choose **Export**. Without a change, the video goes beside the page.',
      ] },
      { note: { kind: 'info', body: 'The video starts when the page loads, so what you clicked in the preview is not in it. It has the sound of audio and video that start by themselves (`autoplay`).' } },
      { heading: 'Ways to keep or share a page', table: { caption: 'Options for an HTML page', headers: ['Goal', 'Use', 'Note'], rows: [
        ['Keep working on the page', 'Save (Cmd/Ctrl+S)', 'Writes the source as it is in the editor'],
        ['A second version of the page', 'Save As… (Cmd+Shift+S, macOS), or File › Send a Copy… and import the copy', 'Must stay an `.html` or `.htm` file in the workspace'],
        ['An earlier state of the page', 'Version history in the tab menu, or File › Version History', 'Restore this version is one change you can undo'],
        ['A video of the page', 'File › Export…', 'MP4, up to 60 seconds; less for a long page'],
        ['A picture of the page', 'Open the page in a browser and use its own tools', 'The kit exports no PNG or PDF'],
      ] } },
      { heading: 'Known limits', paragraphs: [
        'There is no picture or PDF export for HTML pages and no printing, for you or for the agent. The video shows the page from its top to the end of its content, at most 2880 pixels down, laid out 640 pixels wide as in the preview. A long page makes a large picture, so its video can hold less time: the dialog says the most that **Duration** and **Fps** can be for this page and takes no more.',
        'Version history keeps earlier states of the file: Kition records a version when you save, after an agent edits, and every few minutes while you edit. Use it instead of keeping copies when you only want a way back.',
      ] },
    ],
    related: ['kits/html/get-started', 'kits/html/agent', 'kits/save-and-export', 'kits/version-history'],
    sources: [
      { label: 'HTML kit manifest (MP4 export)', path: `${HTML}:kit.json` },
      { label: 'The page as a video', path: `${HTML}:crates/kition-html-kit/src/movie.rs` },
      { label: 'HTML kit guide for agents (video limits)', path: `${HTML}:agent/guide.md` },
      { label: 'HTML kit menus', path: `${HTML}:web/src/menus.ts` },
      { label: 'Save As in Kition Desktop', path: 'src/features/kits/kition/kitSaveAs.ts' },
      { label: 'Send a Copy in Kition Desktop', path: 'src/features/kits/kition/kitPackages.ts' },
      { label: 'Version history strings', path: 'src/i18n/locales/en-US/history.json' },
    ],
  }, 2),
  guide({
    path: 'kits/html/agent', group: 'html', title: 'Ask the agent to write and fix .html pages',
    summary: 'In the HTML kit the agent rewrites the page source, runs the kit\'s check for missing files and script errors, can click or advance the preview to test a page, and can export it as a video.',
    body: [
      { heading: 'How the agent edits a page', paragraphs: [
        'The agent in Kition Desktop edits an HTML page through the kit\'s own commands. The HTML kit has few: `file.setSource` replaces the whole page as one undo step; `preview.click` clicks the preview at a point; `preview.advance` moves the page\'s clock forward by a `duration` in milliseconds, at most 1000 per call; `edit.undo` and `edit.redo` take back or reapply the agent\'s own last change; `comment.list`, `comment.add`, `comment.reply`, `comment.edit`, `comment.move`, `comment.resolve` and `comment.delete` work with the page\'s comments. The kit has no commands for single elements: the agent sends the full page each time and keeps the parts it did not change.',
        'It reads the page, sends the new source, runs the kit\'s check, fixes what the check reports, then looks at the preview. The agent\'s own check and preview load no linked files, even those beside the page in the workspace (only your editor\'s preview draws them). So the check reports them as missing, and the agent writes pictures into the page as `data:` addresses or inline SVG.',
      ] },
      { heading: 'Example requests', table: { caption: 'Requests and the commands they lead to', headers: ['You ask', 'The agent runs'], rows: [
        ['"Change the headline to Rye season is back"', '`file.setSource` with the edited page'],
        ['"Add a Tickets link under the date"', '`file.setSource`'],
        ['"Why is my logo missing?"', 'The check, which reports `html.resource-unavailable`; then `file.setSource` with the picture written into the page'],
        ['"Fix the script error"', 'The check (`html.javascript-error`), then `file.setSource`'],
        ['"Click the Yearly toggle and tell me what changes"', '`preview.click` at the toggle, then a look at the preview'],
        ['"Show the page three seconds after it loads"', '`preview.advance`, three times with a `duration` of 1000'],
        ['"Undo your last change"', '`edit.undo` for the agent\'s own steps'],
        ['"Make a five-second video of the page"', 'An export to a new `.mp4` beside the page'],
        ['"Make a new landing page"', 'A new `.html` file, then `file.setSource`'],
      ] } },
      { heading: 'Edit directly or draft first, and review', steps: [
        'Open the page and choose **Ask Agent** in the kit\'s top bar to open AI Chat. In the message box, **More options** has **How the agent writes**: **Edit directly** (the default) or **Draft first**.',
        'Describe the change and what must stay as it is, for example the wording of the footer.',
        'With **Edit directly**, watch the source and the preview change. With **Draft first**, the page stays as it is: when "The agent\'s draft is ready for review" appears, choose **Review**, then **Merge** or **Discard**.',
        'Look under the preview after the agent finishes: no diagnostics strip means the check found nothing.',
        'To take a change back, choose **Undo this turn** on the change card under the reply, ask the agent to undo it, or open **Version history** from the tab menu and restore the version before the edit.',
      ] },
      { heading: 'Limits', paragraphs: [
        'The page is one text, so a draft merges only if you did not edit the page while the agent worked on it. Your Undo and the agent\'s are separate: Cmd/Ctrl+Z takes back your own last change, not what the agent edited directly. After you merge a draft, it takes the whole merge back. The agent exports MP4 only, no picture and no PDF.',
      ] },
    ],
    related: ['kits/html/get-started', 'kits/html/export', 'agent/review-changes', 'agent/plan-mode'],
    sources: [
      { label: 'HTML kit guide for agents', path: `${HTML}:agent/guide.md` },
      { label: 'HTML check codes', path: `${HTML}:agent/checks.json` },
      { label: 'HTML kit manifest (what is the editor\'s only)', path: `${HTML}:kit.json` },
      { label: 'HTML kit commands', path: `${HTML}:crates/kition-html-kit/src/lib.rs` },
      { label: 'HTML comment commands', path: `${HTML}:crates/kition-html-kit/src/comments.rs` },
      { label: 'Merging a draft of a page', path: `${HTML}:crates/kition-html-kit/src/kdm_state_tests.rs` },
      ...desktopAgent,
    ],
  }, 3),

  // ---------------------------------------------------------------- Photo
  guide({
    path: 'kits/photo/get-started', group: 'photo', title: 'Edit layered .psd and .psb images in the Photo kit',
    summary: 'The Photo kit is a layered image editor that opens and saves .psd, .psb and .kphoto files, with adjustment layers, masks, type, layer styles and filters.',
    body: [
      { heading: 'What the Photo kit is for', paragraphs: [
        'Photo edits layered images. It opens and saves `.psd` and `.psb` files and its own `.kphoto` format, and a new image is a `.psd`. Your `.psd` stays layered: groups, blend modes, opacity, layer masks, clipping masks, type, shapes, object layers, adjustment layers and fill layers survive saving and opening again. An adjustment layer such as Levels or Hue/Saturation changes a look without touching the pixels, and type stays editable text, Chinese, Japanese and Korean included.',
        'The window has a tool rail on the left, an options bar above the canvas, docked panels on the right and a status bar with the color mode and bit depth, the size in pixels, the layer count and the zoom. The panels are docked in three groups: **Color**, **Swatches**, **Gradients** and **Patterns**; **Properties** and **Adjustments**; **Layers**, **Channels** and **Paths**. **Character**, **Paragraph**, **Navigator**, **History** and others open from the **Window** menu. The menus are File, Edit, Image, Layer, Type, Select, Filter, View, Window and Help, with a **Home** tab after File. Photo opens in **Menus** display mode.',
      ] },
      { heading: 'Create or open an image', steps: [
        'Choose **New page** (+) in the sidebar and pick **Photo** in the **Design** group. Kition creates **Untitled photo.psd** (1920 × 1080) and opens it.',
        'Or click a `.psd`, `.psb` or `.kphoto` file in the file tree to open it in Photo.',
        'Inside the kit, **File › New Image…** opens a dialog with **Preset** (for example Default Photo Size, Square, 4K UHD, A4) and **Background Contents** (White, Black, Background Color, Transparent). **Create** writes the new image beside the current one; open it from the workspace.',
        'Photo saves by itself a moment after each change (not while a dialog is open); Cmd/Ctrl+S saves at once. A `.psd` is saved back as `.psd`. A file that Photo opened flattened or could not read whole is not saved over: choose **File › Save as Kition Image…** or **File › Save As…** to keep your work.',
        'To keep working in Kition\'s own format, choose **File › Save as Kition Image…** on a `.psd`: it writes a `.kphoto` beside it and goes on in that file in the same tab. On a `.kphoto`, **File › Export as PSD…** writes a `.psd` beside it and stays.',
        'To bring in a JPEG, a PNG or another flat picture, choose **File › Place Embedded…**: it becomes a layer of the open image.',
      ] },
      { heading: 'Core tasks', table: { caption: 'Where to find common tasks', headers: ['Task', 'Where'], rows: [
        ['Add a layer', '**Layer › New › Layer…** (Cmd/Ctrl+Shift+N), or **Create a new layer** in the Layers panel'],
        ['Non-destructive color change', '**Layer › New Adjustment Layer › Levels… / Curves… / Hue/Saturation…**'],
        ['Resize the image or the canvas', '**Image › Image Size…** (Cmd/Ctrl+Alt+I), **Image › Canvas Size…** (Cmd/Ctrl+Alt+C)'],
        ['Crop', 'Crop tool (C), or **Image › Crop** (with a selection) / **Trim…**'],
        ['Select', 'Marquee (M), Lasso (L), Object Selection / Quick Selection / Magic Wand (W); **Select › Subject**, **Select › Refine Selection…**, **Select › Modify › Feather…**'],
        ['Hide part of a layer', '**Layer › Layer Mask › Reveal Selection / Hide Selection**, or **Add Layer Mask** in the Layers panel'],
        ['Add text', 'Horizontal Type tool (T); the **Character** and **Paragraph** panels'],
        ['Drop shadow or stroke', '**Layer › Layer Style › Drop Shadow… / Stroke…**'],
        ['Blur, sharpen, noise', '**Filter** menu: Blur, Sharpen, Noise, Distort, Stylize and more'],
      ] } },
      { heading: 'What it does not do yet', bullets: [
        'JPEG, PNG and other flat pictures do not open as documents; place them as layers.',
        'Filter Gallery, Liquify, Vanishing Point, Raw Develop, layer comps and a video timeline are not in the editor. In **Edit › Transform**, Distort, Perspective and Warp work on pixels only: rasterize a type or shape layer first.',
        'The color picker has no CMYK fields, Only Web Colors or Color Libraries. Preferences has only a few settings. There is no printing from the editor.',
        '**Select › Subject** and **Remove Background** work from the picture\'s colors and edges, so a busy photo may need a touch-up by hand.',
        'Indexed, Duotone and Bitmap `.psd` files open flattened and are not saved over, also not by themselves: the editor says so when the file opens. Choose **File › Save as Kition Image…** or **File › Save As…** to keep your work.',
        'A font that is not installed is drawn with a substitute; the file keeps the original name.',
        'A `.psd` stores opacity and fill in steps of 1/255, so 37% comes back as about 36.9%.',
        'Save As keeps the format; use **Save as Kition Image…** or **Export as PSD…** to change it.',
      ] },
    ],
    related: ['kits/photo/export', 'kits/photo/agent', 'kits/overview', 'kits/display-modes'],
    sources: [
      { label: 'Photo kit overview', path: `${PHOTO}:README.md` },
      { label: 'Files Photo places', path: `${PHOTO}:web/src/io/files.ts` },
      { label: 'Photo kit gaps', path: `${PHOTO}:docs/gaps.md` },
      { label: 'Photo editor strings', path: `${PHOTO}:web/src/strings.ts` },
      { label: 'Menu rows left out', path: `${PHOTO}:web/src/menus/hidden.ts` },
      { label: 'File menu rows', path: `${PHOTO}:web/src/App.tsx` },
      { label: 'Menu rows, shortcuts and tool letters', path: `${PHOTO}:web/parity/photo-upstream.json` },
      { label: 'Menu shortcuts the editor answers', path: `${PHOTO}:web/src/menus/photoMenus.tsx` },
      { label: 'Panels shown by default', path: `${PHOTO}:web/src/menus/kitMenus.ts` },
      { label: 'Status bar', path: `${PHOTO}:web/src/PhotoStatus.tsx` },
      { label: 'Create menu groups', path: 'kits/menu.json' },
    ],
  }, 4),
  guide({
    path: 'kits/photo/export', group: 'photo', title: 'Export a .psd as PNG, JPEG, WebP, TIFF or MP4',
    summary: 'Photo exports the flattened image or the selected layer as PNG, JPEG, WebP or TIFF, and an image with a video clip as MP4, from one Export dialog. The layered .psd or .kphoto stays as it is for editing.',
    body: [
      { heading: 'Saving and exporting are different', paragraphs: [
        'Saving keeps the layers. `.psd` is the format to exchange layered images with other people and other image editors; `.kphoto` is the kit\'s own format, for work that stays in Kition. Photo saves by itself a moment after each change, and Cmd/Ctrl+S saves at once. **File › Save as Kition Image…** turns a `.psd` into a `.kphoto`, and **File › Export as PSD…** writes a `.psd` of a `.kphoto`. To save under a new name, choose **File › Save As…**.',
        'Exporting writes a flat picture for a page, a message or a print shop. The **Export** dialog exports the whole image (**Image**) or the selected layer alone (**Selected Layer**), flattened; there is no export of artboards or of one file per layer, and no export presets.',
      ] },
      { heading: 'Export the image', steps: [
        'Open the image and choose **File › Export**, then a format (**PNG…**, **JPEG…**, **TIFF…**, **WebP…** or **MP4…**), or **More Export Options…**. The **Export** dialog opens.',
        'Choose what to export under **Range**: **Image** or **Selected Layer**.',
        'Set the options of the format: a quality for JPEG and lossy WebP, lossless for WebP, and a background color, transparent to start with (white for JPEG and MP4, which have no transparency).',
        'Under **Size by**, choose **Scale** (1×, 2×, 3× or your own), **Width × height**, **Width** or **Height**.',
        'Check the preview and its size in pixels. The file goes into the document\'s folder under the image\'s name; you can change the name in the dialog. Choose **Export**; Kition shows "Exported" with the file\'s name and **Show**.',
      ] },
      { note: { kind: 'tip', body: 'The dialog keeps the last values you used, so the next export of the same kind takes one click. An export never replaces a file: if the name is taken, the new file gets a number.' } },
      { heading: 'Which format to choose', table: { caption: 'Photo export and save formats', headers: ['Format', 'Use it for', 'Keep in mind'], rows: [
        ['PNG', 'Screens, interfaces, anything with transparency', 'Lossless; larger files for photographs'],
        ['JPEG', 'Photographs on the web and in mail', 'No transparency: transparent areas take the background color'],
        ['WebP', 'Smaller web images, with or without transparency', 'Choose lossless or a quality'],
        ['TIFF', 'Print and archiving a flat master', 'Large files; the dialog offers no layered TIFF'],
        ['MP4', 'An image with a short video clip as a layer', 'Place the clip with **File › Place Embedded…** first; without a clip the export stops with a message'],
        ['.psd / .psb', 'Keep editing; exchange layered files', 'Saved, not exported; Export as PSD… makes one from a .kphoto'],
        ['.kphoto', 'Work that stays in Kition', 'Opens only in the Photo kit; Save as Kition Image… makes one from a .psd'],
      ] } },
      { heading: 'Known limits', paragraphs: [
        'The dialog has no choices for metadata or the color profile, and cannot export several sizes at once. There is no printing from the editor. If an export fails, the image itself is unchanged; check that the workspace folder is writable and export again.',
      ] },
    ],
    related: ['kits/photo/get-started', 'kits/photo/agent', 'kits/save-and-export', 'pdf-export-fails'],
    sources: [
      { label: 'Photo export dialog', path: `${PHOTO}:web/src/io/exportOptions.tsx` },
      { label: 'Photo export options', path: `${PHOTO}:web/src/io/exportParams.ts` },
      { label: 'MP4 export of an image with a clip', path: `${PHOTO}:crates/engine/engine/src/file_cmds/movie.rs` },
      { label: 'Files Photo places', path: `${PHOTO}:web/src/io/files.ts` },
      { label: 'Shared export dialog and File menu', path: `${SDK}:packages/kit-editor/src/useExport.tsx` },
      { label: 'Photo editor strings', path: `${PHOTO}:web/src/strings.ts` },
      { label: 'Photo kit manifest (exports)', path: `${PHOTO}:kit.json` },
      { label: 'Save As in Kition Desktop', path: 'src/features/kits/kition/kitSaveAs.ts' },
      { label: 'Photo kit gaps', path: `${PHOTO}:docs/gaps.md` },
    ],
  }, 5),
  guide({
    path: 'kits/photo/agent', group: 'photo', title: 'Ask the agent to edit and export .psd images',
    summary: 'In the Photo kit the agent works on named layers: adjustment layers, masks, type, layer styles, filters, resizing and export, directly or in a draft. Brushwork stays with you.',
    body: [
      { heading: 'How the agent works in Photo', paragraphs: [
        'The agent edits an image through Photo\'s own commands: `layer.*` for layers, masks and layer styles, `text.*` for type, `image.*` for size, crop and looks, `filter.apply` for filters, `arrange.*` for order and alignment. It reads the image first (its size, color mode, bit depth and layers), makes its changes a few at a time, then runs the kit\'s check and looks at a preview. It can also write a PNG, JPEG, TIFF, WebP or MP4 of the image as a new file; it never replaces an existing file.',
        'Coordinates are pixels from the top-left of the canvas, and every layer has its own id. The check reports, among others, layers outside the canvas, empty or hidden layers, text with too little contrast and fonts that were replaced. Name the layer you mean in your request; it removes guesswork.',
      ] },
      { heading: 'Example requests', table: { caption: 'Requests and the commands they lead to', headers: ['You ask', 'The agent runs'], rows: [
        ['"Change −30% to −40% on the sale layer"', '`text.edit` on that type layer'],
        ['"Make the poster teal but keep it editable"', '`layer.add` with a Hue/Saturation adjustment'],
        ['"Resize to 1080 pixels wide"', '`image.imageSize`; for the canvas only, `image.canvasSize`'],
        ['"Crop to the product card"', '`image.crop` with the card\'s rectangle as `frame`'],
        ['"Cut the badge into a circle"', '`layer.setMask` with an ellipse'],
        ['"Add a drop shadow to the headline"', '`layer.setStyle` with a drop shadow'],
        ['"Blur the background layer"', '`filter.apply` with a Gaussian blur on that layer'],
        ['"Add a caption and give me a JPEG"', '`layer.add` with the text, then an export to a new `.jpg`'],
      ] } },
      { heading: 'Edit directly or draft first, and review', steps: [
        'Open the image and choose **Ask Agent** in the kit\'s top bar to open AI Chat. In the message box, **More options** has **How the agent writes**: keep **Edit directly** to watch the agent work on the open image, or choose **Draft first** so the image stays as it is until you merge.',
        'Ask for one bounded change and name the layers it may touch.',
        'With **Draft first**, choose **Review** when "The agent\'s draft is ready for review" appears. The review shows "Document now" beside "With the draft merged" and counts the objects added, changed and removed. Choose **Merge** or **Discard**.',
        'Check the **Layers** panel: an adjustment layer should sit above the layer it changes, and a mask should be on the right layer.',
        'To go back, choose **Undo this turn** on the change card under the reply, ask the agent to undo its change, or restore an earlier state from **Version history** in the tab menu. A merged draft is taken back with one Undo.',
      ] },
      { heading: 'Limits', paragraphs: [
        'The agent does not paint or retouch: brushes, healing and cloning are yours, and so are selections, paths and channels. It works on whole layers, on areas you describe and on masks. A filter or adjustment applied to the pixels cannot be changed later the way an adjustment layer can, so ask for an adjustment layer when you want to keep options open. Cmd/Ctrl+Z takes back your own changes, not what the agent edited directly.',
      ] },
    ],
    related: ['kits/photo/get-started', 'kits/photo/export', 'agent/review-changes', 'agent/plan-mode'],
    sources: [
      { label: 'Photo kit guide for agents', path: `${PHOTO}:agent/guide.md` },
      { label: 'Photo check codes', path: `${PHOTO}:agent/checks.json` },
      { label: 'Photo kit manifest (what is the editor\'s only)', path: `${PHOTO}:kit.json` },
      ...desktopAgent,
    ],
  }, 6),

  // ---------------------------------------------------------------- Mockup
  guide({
    path: 'kits/mockup/get-started', group: 'mockup', title: 'Design websites and apps in .kmockup files and import .fig and .sketch',
    summary: 'The Mockup kit builds website and app designs with frames, auto layout, components, styles, variables and prototypes in .kmockup files, and imports .fig and .sketch files into them.',
    body: [
      { heading: 'What the Mockup kit is for', paragraphs: [
        'Mockup is an interface design editor for websites and apps: screens as frames, auto layout, components and variants, styles and variables, prototyping, and an **Inspect** mode for handing designs to developers. Its format is `.kmockup`, the only format it saves.',
        'Mockup reads `.fig` and `.sketch` files but never writes over them. Click one in the file tree and it opens in Mockup as a best-effort import: layers, auto layout, components, styles, variables and prototype links come across. Choose **File › Save as Kition mockup** to write it as a `.kmockup` beside it and go on editing that file in the same tab. To add a file\'s pages to a design you already have, choose **File › Import…**: the import shows an **Import report** with the counts of pages, layers and images and any **Compatibility notes**, and the original file is unchanged. `.sketch` files are read from Sketch 48 on; an older one is refused with a message.',
      ] },
      { heading: 'Create a design and import a file', steps: [
        'Choose **New page** (+) in the sidebar and pick **Mockup** in the **Design** group. Kition creates **Untitled mockup.kmockup** and opens it in **Menus** display mode.',
        'To start from a `.fig` or `.sketch`, open it from the file tree and choose **File › Save as Kition mockup**. To add one to the open design, choose **File › Import…** and pick the file; read the **Import report**, then **Close**.',
        'Draw a screen with the Frame tool (F), then add shapes (Rectangle R, Ellipse O, Line L), text (Text T) and pictures (**File › Place image…**).',
        'Select a frame and choose **Object › Add auto layout** (Shift+A); set padding and gap in the **Design** panel.',
        'Turn a repeated element into a component with **Object › Create component**; combine states with **Combine as variants**.',
        'Switch the right panel to **Prototype** to link screens, and choose **Present** to try the flow.',
        'Mockup saves by itself a moment after each change; Cmd/Ctrl+S saves at once.',
      ] },
      { heading: 'Main areas', table: { caption: 'The Mockup window', headers: ['Area', 'What is there'], rows: [
        ['Left rail', '**File** tab (pages and layers), **Assets**, **Variables** (Local variables)'],
        ['Canvas', 'Frames, with the size and auto layout handles on the selection'],
        ['Right panel', '**Design** (position, layout, fill, stroke, effects, export) and **Prototype**; **Inspect** in Dev Mode'],
        ['Bottom toolbar', 'Tools, **Comment**, **Resources** (Shift+I), **Actions** (Cmd/Ctrl+K), and the mode switch **Draw** / **Design** / **Prototype** / **Inspect**'],
        ['Menus', 'File, Edit, View, Object, Text, Arrange, Vector, Preferences, Libraries, Help'],
      ] } },
      { heading: 'What it does not do yet', bullets: [
        'A `.kdesign` file made when this kit was called Design does not open as it is: Kition Desktop makes a `.kmockup` file with the same content beside it when you open it, and leaves the old file unchanged. Opening the old file again opens that copy. When no copy can be saved beside it, you can open one that is not saved yet, without the earlier versions, and choose where to keep it.',
        'There is no **Share** button and no live sharing from the editor.',
        'No plug-ins or widgets and no spell check.',
        'HEIC pictures cannot be placed. A video fill plays without sound when you present.',
        'Tables, connectors and similar objects in a `.fig` become the nearest frames, text or vectors, and the Import report lists what changed.',
        'Text is laid out again when a file opens. A font that neither the kit nor your computer has is drawn with a substitute, so lines can break elsewhere.',
      ] },
    ],
    related: ['kits/mockup/export', 'kits/mockup/agent', 'kits/overview', 'file-wont-open'],
    sources: [
      { label: 'Mockup kit overview', path: `${MOCKUP}:README.md` },
      { label: 'Mockup kit gaps', path: `${MOCKUP}:docs/gaps.md` },
      { label: '.fig and .sketch import', path: `${MOCKUP}:docs/parity/file-format-parity.md` },
      { label: 'Mockup menus', path: `${MOCKUP}:crates/engine/engine/src/catalog.rs` },
      { label: 'Mockup tools', path: `${MOCKUP}:web/src/shell/tools.ts` },
      { label: 'Left rail', path: `${MOCKUP}:web/src/shell/LeftRail.tsx` },
      { label: 'Right panel header', path: `${MOCKUP}:web/src/shell/RightHeader.tsx` },
      { label: 'Bottom toolbar', path: `${MOCKUP}:web/src/shell/Toolbar.tsx` },
      { label: 'Menu bar menus', path: `${MOCKUP}:web/src/menus/catalog.ts` },
      { label: 'Keyboard shortcuts', path: `${MOCKUP}:web/src/menus/keymap.ts` },
      { label: 'Import report', path: `${MOCKUP}:web/src/dialogs/FileDialogs.tsx` },
      { label: 'Save as Kition mockup', path: `${MOCKUP}:web/src/menus/saveAsMockup.ts` },
      { label: 'Save As keeps the format', path: 'src/features/kits/kition/kitSaveAs.ts' },
    ],
  }, 10),
  guide({
    path: 'kits/mockup/export', group: 'mockup', title: 'Export a .kmockup as PNG, JPG, SVG, PDF, MP4 or .fig',
    summary: 'Mockup exports layers and frames as PNG, JPG, WebP, SVG, PDF or XML, a prototype as MP4 and the whole file as .fig, from per-layer export settings or the Export dialog.',
    body: [
      { heading: 'Two ways to export', paragraphs: [
        'Every layer can carry **export settings**: in the **Design** panel\'s **Export** section, **Add export setting** adds a row with a **Size** (0.5x to 4x, 512w or 512h), a **Suffix** and a **Format** (PNG, JPG, SVG, PDF, WebP, XML). The row\'s **Export settings** menu adds **Ignore overlapping layers**, and for SVG **Outline text**, **Include id attribute** and **Simplify stroke**. PDF rows have **PDF print settings**: **Bleed** in millimetres, **Crop marks**, **Bleed marks** and **CMYK colour**.',
        '**File › Export** and a format, or **More Export Options…**, opens the **Export** dialog. Under **Range**, choose **Selection**, **This page**, or **Frames** by number (a PDF gives each frame its own page). The formats are PNG, JPG, WebP, SVG, PDF, **XML (Android Vector Drawable)**, **MP4 (prototype)** and **.fig (experimental)**, which is always the whole file and which other apps may not open completely. For pictures, **Size by** is **Scale** or **Fit within frame size**, and a picture of more than about 33 million pixels is scaled down; JPG has a quality; PDF has a **Bleed** in points with **Crop marks**, **Bleed marks** and **CMYK colour**.',
      ] },
      { heading: 'Export a frame for a hand-off', steps: [
        'Select the frame or layers to export.',
        'In the **Design** panel, find **Export** and choose **Add export setting**.',
        'Pick the **Size** and **Format**, and a **Suffix** to tell the files apart.',
        'Open the row\'s **Export settings** for SVG or PDF options, and **Preview** to check the result.',
        'Choose the export button ("Export …"). The files go into the design\'s folder under the layer\'s name; a 2x file gets `@2x` after it.',
        'For a set of screens as one document, choose **File › Export › PDF…** and pick the **Frames** to include.',
      ] },
      { heading: 'Export a prototype as a video', steps: [
        'Choose **File › Export › MP4 (prototype)…**.',
        'Under **Range**, choose **Prototype start** to play the first flow, or **Start at selected frame**.',
        'Set **Duration (ms)** and **Frames per second**, and whether to **Include original sound**, then choose **Export**. The video plays what runs without clicks: timers, transitions and video.',
      ] },
      { heading: 'Which format to choose', table: { caption: 'Mockup export formats', headers: ['Format', 'Use it for', 'Keep in mind'], rows: [
        ['PNG', 'Screens, mock-ups, assets with transparency', 'Add 2x and 3x rows for high-density screens'],
        ['JPG', 'Photographic previews', 'No transparency; choose the quality in the Export dialog'],
        ['WebP', 'Small web assets', 'From export settings or the Export dialog'],
        ['SVG', 'Icons and vector assets', 'Outline text if the font may be missing'],
        ['PDF', 'Review copies and print', 'Bleed and marks in PDF print settings or the Export dialog'],
        ['XML', 'Android Vector Drawable assets', 'Compatibility: Best effort, Exact only, or Ignore unsupported'],
        ['MP4 (prototype)', 'Showing a flow to people who will not click through it', 'From the first flow or the selected frame'],
        ['.fig (experimental)', 'Passing the whole file on', 'Other apps may not open every file'],
        ['.kmockup', 'Further editing', 'Saved by itself'],
      ] } },
      { heading: 'Save As and limits', paragraphs: [
        'Mockup has no **Save a Copy** of its own. On macOS, Kition Desktop\'s **Save As…** (Cmd+Shift+S) saves the design under a new `.kmockup` name; on Windows and Linux, choose **File › Send a Copy…** and import the saved copy into your workspace. To keep a named state without a second file, choose **File › Save to version history…**.',
        'An export never replaces a file: if the name is taken, the new file gets a number. If a font is missing, the export has the substitute you see on the canvas; **Text › Missing fonts…** lists them.',
      ] },
    ],
    related: ['kits/mockup/get-started', 'kits/mockup/agent', 'kits/save-and-export', 'kits/version-history'],
    sources: [
      { label: 'Export dialog', path: `${MOCKUP}:web/src/App.tsx` },
      { label: 'file.export parameters', path: `${MOCKUP}:crates/engine/engine/src/cmd/file.rs` },
      { label: 'Layer export settings', path: `${MOCKUP}:web/src/design/Export.tsx` },
      { label: 'Mockup File menu', path: `${MOCKUP}:crates/engine/engine/src/catalog.rs` },
      { label: 'Mockup kit manifest (exports)', path: `${MOCKUP}:kit.json` },
      { label: 'Format notes', path: `${MOCKUP}:docs/parity/file-format-parity.md` },
      { label: 'Save As in Kition Desktop', path: 'src/features/kits/kition/kitSaveAs.ts' },
    ],
  }, 11),
  guide({
    path: 'kits/mockup/agent', group: 'mockup', title: 'Ask the agent to build screens and components in .kmockup files',
    summary: 'In the Mockup kit the agent adds frames, auto layout, components, styles and text, runs design checks, and exports frames as PNG, JPG, WebP, SVG, PDF or XML, a prototype as MP4, or the whole file as .fig.',
    body: [
      { heading: 'How the agent works in Mockup', paragraphs: [
        'The agent edits a `.kmockup` file with the kit\'s own commands: `node.add` makes frames, text and shapes; `node.set` changes any property of a layer (words, fills, corner radius, auto layout with its padding and gap); `node.reparent` and `node.transform` move layers; `component.*` and `instance.*` work with components; `style.*`, `text.style`, `arrange.*` and `page.*` do what their names say. It reads the pages and layers first, makes its changes, renders the result to look at it, and can export to a new file in any of the kit\'s formats.',
        'Every page and layer has an id, so the agent does not depend on what you have selected. To space things out it sets the padding and gap of an auto layout frame instead of moving its children. The design check reports, among others, missing components or images, broken prototype links, text that overflows and low contrast.',
      ] },
      { heading: 'Example requests', table: { caption: 'Requests and the commands they lead to', headers: ['You ask', 'The agent runs'], rows: [
        ['"Space the cards 24 px apart"', '`node.set` with a gap of 24 on the frame\'s layout'],
        ['"Make this frame a horizontal stack with 16 px padding"', '`node.set` with a horizontal layout and its padding'],
        ['"Make the button a component and place three instances"', '`component.add`, then `instance.add` three times'],
        ['"Add a secondary button as a variant"', '`component.combineVariants`'],
        ['"Make a dark copy of the pricing screen"', '`edit.duplicate`, then `node.set` for the fills and `text.style` for the text'],
        ['"Change the headline to Welcome back"', '`node.set` with the new text'],
        ['"Fix what the check found"', 'The design check, then `node.set` or `edit.delete` for what it named'],
        ['"Export the hero frame as a 2x PNG"', 'An export of that frame to a new `.png`'],
      ] } },
      { heading: 'Edit directly or draft first, and review', steps: [
        'Open the design and choose **Ask Agent** in the kit\'s top bar to open AI Chat. In the message box, **More options** has **How the agent writes**: **Edit directly** or **Draft first**.',
        'Describe the screen or component and what must stay unchanged, for example existing component names.',
        'With **Draft first**, choose **Review** when the draft is ready. The review compares "Document now" with "With the draft merged" and counts objects added, changed and removed; then **Merge** or **Discard**.',
        'Check the result in the **Layers** list and the **Design** panel.',
        'To go back, choose **Undo this turn** on the change card under the reply, or restore an earlier state from **Version history** in the tab menu or **File › Show version history**. A merged draft is taken back with one Undo.',
      ] },
      { heading: 'Limits', paragraphs: [
        'The agent works on `.kmockup` files only; save a `.fig` or `.sketch` as a Kition mockup first. Prototype links, variables, libraries and the code in **Inspect** are yours to make in the editor. Cmd/Ctrl+Z takes back your own changes, not what the agent edited directly.',
      ] },
    ],
    related: ['kits/mockup/get-started', 'kits/mockup/export', 'agent/review-changes', 'agent/plan-mode'],
    sources: [
      { label: 'Mockup kit guide for agents', path: `${MOCKUP}:agent/guide.md` },
      { label: 'Mockup check codes', path: `${MOCKUP}:agent/checks.json` },
      { label: 'Mockup kit manifest (agent and exports)', path: `${MOCKUP}:kit.json` },
      { label: 'Mockup commands', path: `${MOCKUP}:bindings/wasm/agent-commands.json` },
      ...desktopAgent,
    ],
  }, 12),
]
