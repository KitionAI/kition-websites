import { guide } from './guide'
import type { DocPage } from './types'

const kitsDoc = { label: 'Kits in Kition (docs/kits.md)', path: 'docs/kits.md' }
const kitFrame = { label: 'Kit frame', path: 'src/features/kits/kition/KitFrame.tsx' }
const workspaceStrings = { label: 'Workspace strings', path: 'src/i18n/locales/en-US/workspace.json' }
const commonStrings = { label: 'Common strings', path: 'src/i18n/locales/en-US/common.json' }

export const DOCS_KITS: DocPage[] = [
  guide({
    path: 'kits/overview',
    group: 'kits',
    title: 'The sixteen kits',
    summary: 'Which kit opens which file, where each kit sits in the create menu, which formats open read-only, and how kits are updated.',
    body: [
      {
        paragraphs: [
          'A kit is one editor. Kition Desktop ships sixteen of them, and each opens the file formats it knows. When you open a file from the sidebar, Kition picks the kit by the file\'s extension. A kit **edits** a format when it opens and saves it in place; it opens some other formats **read-only**, so you can look at them but not save changes to them.',
          'To make a new file, click **New page** (+) in the sidebar. The create menu lists the kits in four groups (Office, Design, Media and Engineering) and makes an empty file, such as "Untitled sheet.xlsx", under a name that is not taken yet.',
        ],
      },
      {
        heading: 'Kits and formats',
        table: {
          caption: 'Each kit, its create menu group, and the formats it opens in Kition Desktop',
          headers: ['Kit', 'Group', 'Edits and saves', 'Opens read-only'],
          rows: [
            ['Note', 'Office', '`.md`, `.markdown`', '—'],
            ['Table', 'Office', '`.ktable`', '—'],
            ['Board', 'Office', '`.kboard`', '—'],
            ['Doc', 'Office', '`.docx`, `.dotx`, `.dotm`, `.kdoc`', '`.html`, `.htm`'],
            ['Sheet', 'Office', '`.xlsx`, `.xlsm`, `.xltx`, `.ksheet`', '`.xls`, `.xlt`, `.xltm`, `.xlsb`, `.ods`, `.et`, `.ett`'],
            ['Slide', 'Office', '`.pptx`, `.potx`, `.kslide`', '`.potm`'],
            ['PDF', 'Office', '`.pdf`', '—'],
            ['HTML', 'Office', '`.html`, `.htm`', '—'],
            ['Photo', 'Design', '`.psd`, `.psb`, `.kphoto`', '—'],
            ['Design', 'Design', '`.kdesign`, `.svg`', '—'],
            ['Mockup', 'Design', '`.kmockup`', '`.fig`, `.sketch`'],
            ['Film', 'Media', '`.kfilm`', '—'],
            ['Motion', 'Media', '`.kmotion`', '—'],
            ['Music', 'Media', '`.kmusic`', '—'],
            ['CAD', 'Engineering', '`.dxf`, `.kcad`', '—'],
            ['Scene (3D)', 'Engineering', '`.kscene`', '—'],
          ],
        },
        bullets: [
          '`.csv` and `.tsv` files open in the [Viewer](/docs/kits/viewer), not in a kit: Kition shows them as text.',
          'An `.svg` opens in Design as one page and is saved as the same `.svg`, with only what you changed written anew. A new design is a `.kdesign` file.',
          'The Design kit of earlier versions is Mockup now. A `.kdesign` file made with it opens in Mockup, as a `.kmockup` copy that Kition saves beside it; the `.kdesign` file itself does not change, and opening it again opens that copy. No kit opens the files of the earlier Vector and Layout kits (`.kvector`, `.klayout`); see [the Viewer](/docs/kits/viewer).',
          'A video file (`.mp4`, `.mov`, `.webm`) opens in the Viewer with **Edit in Film**, which starts a new Film project with the clip on a sequence.',
          'Scene places 3D models (such as `.glb`, `.gltf`, `.obj`, `.stl`, `.fbx`) into a scene; it does not open them on their own.',
        ],
      },
      {
        heading: 'Open a file in its kit',
        steps: [
          'Click the file in the sidebar. Kition opens it in a tab, in the kit that edits its format.',
          'Use the kit\'s own menus or ribbon to work on it. Each kit has its own commands; [Display modes](/docs/kits/display-modes) changes how they are laid out.',
          'Your edits are saved to the file a moment after each change, and the kit\'s top bar says **Saved**. Cmd/Ctrl+S saves at once. See [Save, Save As and export](/docs/kits/save-and-export).',
          'To ask the AI agent about the document, click **Ask Agent** in the kit\'s top bar. It opens AI Chat beside the document.',
          'If the file cannot be opened, Kition says "Could not open …" with the reason and offers **Try again**. The file has not been changed.',
        ],
      },
      {
        heading: 'How kits are updated',
        paragraphs: [
          'Kits are part of Kition Desktop. Each release of the app contains one build of every kit, so you do not add, remove or update a single kit: updating the app updates all of them (see [Update Kition Desktop](/docs/desktop/app-update)). Settings › **Kits** lists them. What you can download, update and remove there is a kit\'s **background program**, which other AI apps and commands use to edit files that are not open in Kition.',
          'If a document was saved by a newer kit than yours, Kition shows "This document was edited with a newer {kit}. Update to keep editing." with **Check for updates** or **Install update**. Until you update, the parts your kit does not know stay as they are and cannot be edited.',
        ],
      },
    ],
    related: ['kits/display-modes', 'kits/save-and-export', 'kits/viewer', 'file-wont-open', 'desktop/app-update'],
    sources: [
      { label: 'Kits that ship with the app', path: 'kits/kits.lock.json' },
      { label: 'Create menu groups', path: 'kits/menu.json' },
      { label: 'File formats Kition knows itself', path: 'src/services/workspaceFormats.ts' },
      { label: 'Kit catalog', path: 'src/lib/kitCatalog.ts' },
      workspaceStrings,
      { label: 'Doc manifest', path: 'kition-doc@477a963f:kit.json' },
      { label: 'Sheet manifest', path: 'kition-sheet@0dbbabaa:kit.json' },
      { label: 'CAD manifest', path: 'kition-cad@e0f636cc:kit.json' },
      { label: 'Mockup manifest', path: 'kition-mockup@d8586f2b:kit.json' },
      { label: 'Design overview', path: 'kition-design@273d4972:README.md' },
      { label: 'Music manifest', path: 'kition-music@0e0bb1d8:kit.json' },
      { label: 'Film manifest', path: 'kition-film@fd27ef75:kit.json' },
      { label: 'Scene manifest', path: 'kition-scene@078f3ca6:kit.json' },
      { label: 'Saving by itself', path: 'kition-sheet@0dbbabaa:web/src/App.tsx' },
    ],
  }, 1),

  guide({
    path: 'kits/display-modes',
    group: 'kits',
    title: 'Display modes: Menus and Classic',
    summary: 'Switch a kit between the compact Menus layout and the full Classic ribbon, and see which mode each kit opens in.',
    body: [
      {
        paragraphs: [
          'Every kit has a top bar with its tabs (such as File, Home, Insert) and its document actions. Kition Desktop offers two ways to show the tabs:',
        ],
        bullets: [
          '**Menus**: the tabs open as drop-down menus or a drop-down ribbon panel, which leaves more room for the document.',
          '**Classic**: the full ribbon stays open under the tabs.',
        ],
      },
      {
        heading: 'Change the mode',
        steps: [
          'Open a document in the kit.',
          'Click **More** (…) at the right end of the kit\'s top bar.',
          'Under **Display mode**, choose **Menus** or **Classic**. The mode in use is checked.',
          'Open another document of the same kit: it opens in the mode you just chose.',
        ],
        paragraphs: [
          'Each kit keeps its own choice, so you can use Classic in Sheet and Menus in Photo. The choice is kept by Kition on this computer; it is not written into your documents, and a file you send to someone else does not carry it. When the window is too narrow for Classic, the kit shows Menus for the time being; widen the window to get Classic back.',
        ],
      },
      {
        heading: 'The mode each kit opens in',
        paragraphs: ['Until you choose, an editable document opens in the default mode of its kit.'],
        table: {
          caption: 'Default display mode per kit',
          headers: ['Default', 'Kits'],
          rows: [
            ['Menus', 'Board, CAD, Design, Film, HTML, Mockup, Motion, Music, Note, Photo and Scene'],
            ['Classic', 'Doc, PDF, Sheet and Slide'],
          ],
        },
        bullets: ['Table has menus only, no ribbon, so its **More** menu has no **Display mode**.'],
      },
      {
        heading: 'Good to know',
        bullets: [
          'A document shown read-only, such as a past version in [Version history](/docs/kits/version-history), opens in Menus.',
          'The size of Kition\'s own interface is a different setting: **UI zoom** and **UI density** in Settings › Appearance.',
        ],
      },
    ],
    related: ['kits/overview', 'kits/find-zoom-comments', 'ui-tour', 'settings'],
    sources: [
      kitFrame,
      kitsDoc,
      { label: 'Display mode rows in the More menu', path: 'kition-base@9bf253dc:packages/kit-editor/src/frame/ModeButton.tsx' },
      { label: 'Board manifest', path: 'kition-board@fcd72ba9:kit.json' },
      { label: 'CAD manifest', path: 'kition-cad@e0f636cc:kit.json' },
      { label: 'Doc manifest', path: 'kition-doc@477a963f:kit.json' },
      { label: 'Design manifest', path: 'kition-design@273d4972:kit.json' },
      { label: 'Music manifest', path: 'kition-music@0e0bb1d8:kit.json' },
      { label: 'Note manifest', path: 'kition-note@1386bb40:kit.json' },
      { label: 'Table manifest', path: 'kition-table@b62b35b2:kit.json' },
      { label: 'UI zoom and density in Settings', path: 'src/i18n/locales/en-US/settings.json' },
    ],
  }, 2),

  guide({
    path: 'kits/save-and-export',
    group: 'kits',
    title: 'Save, Save As and export',
    summary: 'How kits save to your file, how Save As works, what each kit exports, what else is in the File menu, and what happens to unsaved edits.',
    body: [
      {
        paragraphs: [
          'Every kit saves the document by itself, a moment after each change: the kit writes your edits to the document\'s own file and its top bar says **Saved**. Kition also records versions while you edit, so you can [go back](/docs/kits/version-history) to one of them.',
        ],
      },
      {
        heading: 'Save and Save As',
        paragraphs: ['To save now, press Cmd/Ctrl+S, or click **Save** in the kit\'s top bar while it shows unsaved changes. On macOS you can also save the document under another name:'],
        steps: [
          'Choose **File › Save As…** in the menu bar at the top of the screen, or press Cmd+Shift+S.',
          'In **Save to the workspace**, enter a **File name** and choose a folder. The name must keep the document\'s format; Save As writes inside the workspace only.',
          'If a file of that name exists, Kition warns "A file named … is already in this folder. Saving replaces it." Click **Save** to confirm. If that file is open with unsaved edits, Kition does not replace it: save or close it first.',
          'Kition writes the file and opens it.',
        ],
        bullets: ['Windows and Linux have no menu bar, so this Save As is not there. Use **File › Save a Copy…** in the kits that have it (see below), **File › Save As…** in Photo, or, for a note, right-click it in the sidebar and choose **Duplicate**.'],
      },
      {
        heading: 'Unsaved changes',
        bullets: [
          'Closing a tab before the kit has saved by itself asks **Save**, **Don’t save** or **Cancel**. Closing the window asks once for all such documents.',
          'If a save fails (a full disk, or no permission to write the file, for example), Kition tells you why and your changes stay in the editor. Fix the cause and save again.',
          'If the file changes on disk while you have unsaved edits, the kit offers **Keep my edits** or **Load the new version**.',
        ],
      },
      {
        heading: 'Export',
        paragraphs: [
          'Exports are in each kit\'s **File** menu, under **Export**: one row per format, such as **PDF…**, and **More Export Options…**. The first format has Cmd/Ctrl+Shift+E where the kit does not use that key. HTML has one format, so its row is **Export…**. An export the kit writes straight into the workspace is a new file: if its name is taken, Kition adds a number (for example `Report 2.pdf`) instead of replacing the file. When a kit asks where to save, Kition\'s picker lets you choose a workspace folder or **Save to this computer**, and warns before it replaces a file.',
        ],
        table: {
          caption: 'The formats each kit exports',
          headers: ['Kit', 'Exports'],
          rows: [
            ['Note', 'HTML, PDF'],
            ['Table', 'CSV, Markdown'],
            ['Board', 'PNG, SVG, PDF'],
            ['Doc', 'PDF, PNG, Word (`.docx`)'],
            ['Sheet', 'PDF, CSV, HTML, PNG, Excel (`.xlsx`), `.xltx` template'],
            ['Slide', 'PDF, PNG, JPEG, MP4, PowerPoint (`.pptx`), plain text'],
            ['PDF', 'PNG, JPEG, plain text, Word (`.docx`), HTML'],
            ['HTML', 'MP4: the page as a video with its animations and sound, up to 60 seconds. A large page or a high frame rate allows less; the export dialog says how much'],
            ['Photo', 'PNG, JPEG, TIFF, WebP, MP4'],
            ['Design', 'PNG, JPEG, SVG, PDF'],
            ['Mockup', 'PNG, JPEG, WebP, SVG, PDF, XML, `.fig`, MP4'],
            ['Film', 'Video (MP4, MOV, MXF), GIF, stills (PNG, TIFF, BMP), audio (WAV, AIFF), and edit lists (EDL, XML, FCPXML, OTIO, AAF, OMF, ALE)'],
            ['Motion', 'MP4, WebM, GIF, PNG, JPEG, WAV, JSON, Lottie'],
            ['Music', 'WAV, for the song or for each track, and MIDI'],
            ['CAD', 'PDF, SVG, PNG'],
            ['Scene', 'glTF (`.glb`, `.gltf`), OBJ, STL, FBX, USD (`.usda`, `.usdc`, `.usdz`), PNG, MP4'],
          ],
        },
      },
      {
        heading: 'Other File commands',
        paragraphs: ['The **File** menus of the kits are alike. Which rows you see depends on what the kit can do.'],
        bullets: [
          '**New** opens the create menu, the one behind **New page** (+) in the sidebar.',
          '**Send a Copy…** saves one file to give to someone else, with the pictures and other attachments the document needs. See [Send someone a copy](/docs/kits/send-a-copy).',
          '**Rename…**, **Move to…**, **Show in Finder**, **Version History** and **Delete** do the same as the file\'s commands in the sidebar.',
          '**Save a Copy…** (in Doc, Sheet, Slide, Film and Motion) writes a copy and leaves the open document as it is. Doc writes a `.docx`, Sheet normally an `.xlsx`, Slide a `.kslide`, and Film and Motion their own format.',
          '**Import…** (in Table, Design, Mockup, Film, Motion, Music and Scene) brings files or pictures into the document.',
          '**Print…** is in Note only: the note asks for the page size, then your system\'s print dialog opens. To print from another kit, export a PDF and print it from your PDF reader.',
          '**Properties…**, in every kit, shows facts about the document, such as its name and size, and in some kits its title, author and other properties.',
        ],
      },
    ],
    related: ['kits/overview', 'kits/version-history', 'kits/send-a-copy', 'editor/export-document', 'kits/design/export', 'whiteboards/export', 'pdf-export-fails'],
    sources: [
      kitFrame,
      { label: 'Save As in kits', path: 'src/features/kits/kition/kitSaveAs.ts' },
      { label: 'File menu rows from the workspace', path: 'src/features/workspace/lib/documentFileActions.ts' },
      { label: 'Native File menu', path: 'src-tauri/src/menu.rs' },
      kitsDoc,
      workspaceStrings,
      { label: 'The kits\' File menu', path: 'kition-base@9bf253dc:packages/kit-editor/src/frame/FileMenu.tsx' },
      { label: 'Saving by itself', path: 'kition-base@9bf253dc:packages/kit-editor/src/frame/Autosave.tsx' },
      { label: 'Note manifest (exports, printing)', path: 'kition-note@1386bb40:kit.json' },
      { label: 'Photo manifest (exports)', path: 'kition-photo@5451853b:kit.json' },
      { label: 'PDF manifest (exports)', path: 'kition-pdf@42c6cd6e:kit.json' },
      { label: 'Mockup manifest (exports)', path: 'kition-mockup@d8586f2b:kit.json' },
      { label: 'Design manifest (exports)', path: 'kition-design@273d4972:kit.json' },
      { label: 'Music manifest (exports)', path: 'kition-music@0e0bb1d8:kit.json' },
      { label: 'HTML manifest (exports)', path: 'kition-html@75bdafd9:kit.json' },
      { label: 'Sheet manifest (exports)', path: 'kition-sheet@0dbbabaa:kit.json' },
      { label: 'Scene manifest (exports)', path: 'kition-scene@078f3ca6:kit.json' },
      { label: 'Film manifest (exports)', path: 'kition-film@fd27ef75:kit.json' },
      { label: 'Motion manifest (exports)', path: 'kition-motion@131660ba:kit.json' },
    ],
  }, 3),

  guide({
    path: 'kits/send-a-copy',
    group: 'kits',
    title: 'Send someone a copy',
    summary: 'Give a document to someone else as one file, with the pictures you added to it and its comments.',
    body: [
      {
        paragraphs: [
          'A document in your workspace can depend on things that are not in its file. Kition keeps the pictures you add to a board or a note in the workspace\'s hidden `.kition` folder, and a film project points to its clips. If you attach the bare file to a message, those stay behind. **File › Send a Copy…** puts them together in one file; what goes along depends on the kind of document (see the table below).',
        ],
      },
      {
        heading: 'Send a copy',
        steps: [
          'Open the document in Kition Desktop. It must be a file in your workspace.',
          'In the kit\'s own **File** menu, choose **Send a Copy…**. Kition saves your last edits first, so the copy is the document as you see it.',
          'Choose where to save the copy, for example your desktop or a shared folder.',
          'When Kition says "Saved …", click **Show in Finder** to get to the file, and send it the way you send any other file.',
        ],
        paragraphs: ['If an attachment cannot be found, Kition still makes the copy and says how many attachments are not in it.'],
      },
      {
        heading: 'What the copy is',
        table: {
          caption: 'The copy of each kind of document',
          headers: ['Document', 'The copy', 'What is in it'],
          rows: [
            ['A Kition format, such as `.kdoc`, `.ksheet`, `.kslide`, `.kboard`, `.ktable`, `.kmockup` or `.kfilm`', 'One file with the same name and ending', 'The document with its comments, its pictures and other attachments, and the media and documents of the workspace it links to, such as a film\'s clips (up to 1,000 files, 2 GB each and 4 GB together). Hidden files and text files it links to, such as notes and web pages, stay behind'],
            ['A note (`.md`) or an HTML page', 'A `.zip` file', 'The file, its attached pictures in an `assets` folder, and its comments'],
            ['`.docx`, `.xlsx`, `.pptx`, `.pdf`, `.psd`', 'The file as it is', 'These files hold their own pictures and comments'],
            ['`.svg`', 'The file as it is', 'The file'],
            ['`.dxf`', 'The file as it is, or a `.zip` file when it has comments', 'The file, and its comments'],
          ],
        },
      },
      {
        heading: 'What stays behind',
        bullets: [
          'The [version history](/docs/kits/version-history), the agent\'s drafts and your chats. The other person gets the document as it is, not how it came about.',
          'For a note or an HTML page: pictures and style sheets it links to as separate files, and other notes. Send those files too, in the same folders.',
        ],
        note: { kind: 'warn', body: 'Comments can go along. Read them, and delete those the other person should not see, before you send the copy. In a PDF, a deleted comment or replaced text can still be recovered from the file: apply redactions or use **Remove hidden information / Sanitize** on a copy, and check the saved PDF before you send it.' },
      },
      {
        heading: 'Open a copy you were sent',
        bullets: [
          '**With Kition Desktop**: drag the file from your file manager into the sidebar, a `.zip` copy too, or open a copy in a Kition format with Kition from your file manager. Kition unpacks it: the document appears in your workspace with its pictures and comments. The files that came with a document in a Kition format, such as a film\'s clips, are put back at their places where possible, and an identical file that is there already is used. When another file has the place, or the place is outside the workspace, the one that came goes into a folder beside the document whose name ends in "files", and Kition asks you to choose it again in the document.',
          '**Without Kition**: a `.zip` copy opens anywhere; the note or page inside shows its pictures in any program that reads the format. `.docx`, `.xlsx`, `.pptx`, `.pdf` and `.psd` copies are ordinary files. Kition formats need Kition Desktop: for someone who does not have it, [export](/docs/kits/save-and-export) a PDF or another format instead.',
        ],
      },
    ],
    related: ['kits/save-and-export', 'kits/comments', 'back-up-a-workspace', 'editor/export-document'],
    sources: [
      kitsDoc,
      { label: 'Send a Copy', path: 'src/features/kits/kition/kitPackages.ts' },
      { label: 'Packing and unpacking a copy', path: 'src-tauri/src/workspace/package.rs' },
      { label: 'Files that come into a workspace', path: 'src-tauri/src/workspace/files.rs' },
      workspaceStrings,
      { label: 'Send a Copy in the kits\' File menu', path: 'kition-base@9bf253dc:packages/kit-editor/src/frame/FileMenu.tsx' },
    ],
  }, 4),

  guide({
    path: 'kits/find-zoom-comments',
    group: 'kits',
    title: 'Find, zoom and comments',
    summary: 'Where to find text, how to zoom and how to start a comment, since each kit has its own commands and shortcuts for these.',
    body: [
      {
        paragraphs: [
          'Find, zoom and comments belong to each kit, so the menus and shortcuts differ from kit to kit. The keys below are written for macOS; on Windows and Linux use Ctrl instead of Cmd.',
        ],
      },
      {
        heading: 'Find and replace',
        paragraphs: [
          'Most kits share one find bar. **Find…** (Cmd+F) opens it; **Replace…** (Cmd+Alt+F, or Ctrl+H on Windows and Linux) opens it with a replace field in kits that can replace. Find Next is Cmd+G or F3, Find Previous Cmd+Shift+G or Shift+F3. When one of the kit\'s own commands already uses a key, the key stays the kit\'s: choose Find… from the kit\'s menu instead. **Keyboard Shortcuts…** in the top bar\'s **More** menu lists the keys of the kit you are in.',
        ],
        table: {
          caption: 'Find in each kit',
          headers: ['Kit', 'Find', 'Replace'],
          rows: [
            ['Note', 'Edit › Find…, Cmd+F', 'Edit › Replace…, Cmd+Alt+F'],
            ['Doc, Sheet, Design, Mockup, CAD, HTML', 'Find…, Cmd+F', 'Replace…, in the same bar'],
            ['PDF, Motion', 'Find…, Cmd+F', '—'],
            ['Table', 'Edit › **Search records**, in the table shown', '—'],
            ['Photo', 'Edit › Find and Replace Text…', 'In the same dialog'],
            ['Film', 'Find…, Cmd+F, in the project panel\'s menu', '—'],
          ],
        },
        bullets: ['Board, Music, Scene and Slide have no Find command.'],
      },
      {
        heading: 'Zoom',
        paragraphs: [
          'Kits that show pages or a canvas have their own zoom: Board, CAD, Design, Doc, Film, HTML, Mockup, Motion, Music, PDF, Photo, Scene, Sheet and Slide. Look for the zoom control or the View menu in the kit; Cmd+= zooms in, Cmd+- zooms out and Cmd+0 fits, unless the kit uses those keys for its own commands. In Note, Cmd+0 turns a heading into body text. **UI zoom** in Settings › Appearance scales Kition\'s own interface instead.',
          'Pictures in the Viewer have buttons for zoom too. The button between **Zoom out** and **Zoom in** shows **Fit** or the current percentage; click it to switch between fitting the picture to the tab and showing it at its actual size.',
        ],
      },
      {
        heading: 'Comments',
        paragraphs: [
          'Every kit but Design and Music has comments. Select what the comment is about and press Cmd+Alt+M, or open **Comments** in the kit\'s top bar and click **New Comment**. [Comments](/docs/kits/comments) explains how to answer, resolve and find them, and which files carry their comments with them.',
        ],
      },
    ],
    related: ['kits/comments', 'kits/overview', 'kits/display-modes', 'kits/viewer'],
    sources: [
      { label: 'Shared find, zoom and comment keys', path: 'kition-base@9bf253dc:packages/kit-editor/src/sharedKeys.ts' },
      { label: 'Find bar and its availability', path: 'kition-base@9bf253dc:packages/kit-editor/src/shellHabits.tsx' },
      { label: 'Comments in every kit', path: 'kition-base@9bf253dc:packages/kit-editor/src/useComments.tsx' },
      { label: 'Note menus', path: 'kition-note@1386bb40:web/src/menus.ts' },
      { label: 'Note keys', path: 'kition-note@1386bb40:web/src/App.tsx' },
      { label: 'Table menus', path: 'kition-table@b62b35b2:web/src/menus.ts' },
      { label: 'Sheet editor (find)', path: 'kition-sheet@0dbbabaa:web/src/App.tsx' },
      { label: 'PDF commands', path: 'kition-pdf@42c6cd6e:crates/engine/engine/src/commands.rs' },
      { label: 'UI zoom in Settings', path: 'src/i18n/locales/en-US/settings.json' },
      { label: 'HTML editor (find)', path: 'kition-html@75bdafd9:web/src/App.tsx' },
      { label: 'CAD commands', path: 'kition-cad@e0f636cc:bindings/wasm/agent-commands.json' },
      { label: 'Photo find', path: 'kition-photo@5451853b:crates/engine/engine/src/edit_menu_cmds.rs' },
      { label: 'Film project menu', path: 'kition-film@fd27ef75:web/src/panels/projectMenus.tsx' },
      { label: 'Motion menus', path: 'kition-motion@131660ba:web/src/menus.ts' },
      { label: 'Design menus and keys', path: 'kition-design@273d4972:web/src/menus.ts' },
      { label: 'Music menus and keys', path: 'kition-music@0e0bb1d8:web/src/menus.ts' },
    ],
  }, 5),

  guide({
    path: 'kits/comments',
    group: 'kits',
    title: 'Comments',
    summary: 'Add, answer, resolve and find comments in a document, let the agent work through them, and know which files carry their comments with them.',
    body: [
      {
        paragraphs: [
          'Every kit has comments, except Design and Music for now. A comment belongs to a place in the document, such as a few words, a cell or a layer, and never changes the document\'s content. A comment and its replies are a thread. In the shortcuts below, use Ctrl instead of Cmd on Windows and Linux.',
        ],
      },
      {
        heading: 'Add a comment',
        steps: [
          'Select what the comment is about: words, a cell, a shape.',
          'Press Cmd+Alt+M, or click **Comments** in the kit\'s top bar and then **New Comment**.',
          'If nothing is selected, most kits with a canvas ask "Click where the comment goes". Click the place, or press Escape to cancel.',
          'Type the comment and click **Send**.',
        ],
        table: {
          caption: 'Where a comment can go',
          headers: ['Kit', 'Places'],
          rows: [
            ['Note', 'Words, or the whole note'],
            ['Table', 'A cell, a record or a field'],
            ['Board', 'An element, or a spot on the board'],
            ['Doc', 'Words. A comment can also suggest other words, which you accept or reject'],
            ['Sheet', 'A cell. A note (**New Note**) is a different thing: a remark without replies'],
            ['Slide', 'A slide, a shape, or a spot on the slide'],
            ['PDF', 'A sticky note on the page, or highlighted text'],
            ['HTML', 'Words of the source, or a spot on the page'],
            ['Photo', 'An area or a spot of the image'],
            ['Mockup', 'A layer, or a spot. The comment tool is **C**; **Shift+C** shows or hides comments'],
            ['Film', 'A clip, or a moment of the sequence'],
            ['Motion', 'A layer, a spot, or a moment'],
            ['CAD', 'An object, or a point of the drawing'],
            ['Scene', 'An object, or the whole scene'],
          ],
        },
      },
      {
        heading: 'Answer, resolve and find',
        bullets: [
          'The **Comments** button shows how many threads are open. It opens and closes the panel with the threads.',
          'In a thread, type a reply and click **Send**. **Edit** changes a comment of your own, and **Delete** removes one.',
          '**Resolve** puts a finished thread away; it stays in the document. Choose **Resolved** or **All** at the top of the panel to see it, and **Reopen** to continue it.',
          'Doc, Sheet, Slide and PDF can also show only **Mine**, search the comments, sort them **In document order** or **Newest first**, and step to the previous or next one. Mockup can search and sort.',
          'When the commented thing is deleted, the thread stays and says "Its place was deleted".',
          'You can write a name as `@Name`. It is plain text: Kition Desktop has no list of people and notifies nobody.',
        ],
      },
      {
        heading: 'What the agent can do',
        paragraphs: [
          'Comments are a good way to tell the agent what to change, place by place. Write them in the document, then ask in AI Chat: "Work through the open comments in this document. Make each change, reply with what you did, and resolve the thread."',
        ],
        bullets: [
          'In every kit that has comments, the agent can read them, add them, reply, edit its own, resolve threads, move a thread to another place, and delete comments.',
        ],
      },
      {
        heading: 'Where comments are kept',
        paragraphs: ['Most formats have a place for comments, so they are saved in the document\'s own file. Three kinds of files have none; Kition keeps their comments beside the file, in the workspace\'s hidden `.kition` folder.'],
        table: {
          caption: 'Which files carry their comments',
          headers: ['Files', 'Where the comments are', 'When you send the file itself'],
          rows: [
            ['`.docx`, `.xlsx`, `.pptx`, `.pdf`, `.psd` and all Kition formats', 'In the file', 'The comments go with it'],
            ['`.md`, `.html`, `.dxf`', 'Beside it, in the workspace', 'The other person gets the file without comments'],
          ],
        },
        bullets: [
          'To send a note, a page or a drawing with its comments, use **File › Send a Copy…** (see [Send someone a copy](/docs/kits/send-a-copy)).',
          'Before you give a file to someone outside, check its comments: they can read what is in the file, resolved threads included.',
          'When you back up or move the workspace, copy the `.kition` folder with it (see [Back up a workspace](/docs/back-up-a-workspace)).',
        ],
      },
    ],
    related: ['kits/find-zoom-comments', 'kits/send-a-copy', 'agent/agent-basics', 'back-up-a-workspace'],
    sources: [
      { label: 'Comments in every kit', path: 'kition-base@9bf253dc:packages/kit-editor/src/useComments.tsx' },
      kitsDoc,
      { label: 'Note manifest (comments beside the file)', path: 'kition-note@1386bb40:kit.json' },
      { label: 'HTML manifest (comments beside the file)', path: 'kition-html@75bdafd9:kit.json' },
      { label: 'CAD manifest (comments of a DXF)', path: 'kition-cad@e0f636cc:kit.json' },
      { label: 'Doc comment commands', path: 'kition-doc@477a963f:crates/engine/engine/src/cmd/review.rs' },
      { label: 'Table comments', path: 'kition-table@b62b35b2:web/src/editor/table/components/GridComments.tsx' },
      { label: 'PDF commands', path: 'kition-pdf@42c6cd6e:crates/engine/engine/src/commands.rs' },
      { label: 'Mockup keys', path: 'kition-mockup@d8586f2b:crates/engine/engine/src/keymap.rs' },
      { label: 'Packing a copy with its comments', path: 'src-tauri/src/workspace/package.rs' },
    ],
  }, 6),

  guide({
    path: 'kits/viewer',
    group: 'kits',
    title: 'The Viewer for other files',
    summary: 'Files that no kit edits, such as pictures, video, audio and plain text, open read-only in the Viewer, with ways to open them elsewhere.',
    body: [
      {
        paragraphs: [
          'A workspace can hold any file. When you open a file that no kit edits, Kition shows it in the **Viewer**, in a tab like any other file. The Viewer never changes the file; its toolbar shows the file\'s name, its kind and **Read only**.',
          'Kition picks the Viewer by the file\'s extension. Pictures, video, audio and plain text are kinds Kition shows itself, so they open in the Viewer even when a kit could read them: a `.csv` opens as text. An `.svg` opens in Design; if Design cannot open it, Kition shows the picture read-only. A file Kition does not recognise opens in the Viewer as a card.',
          'Because nothing is edited, a Viewer tab has no Save, no unsaved changes and no version history. To change such a file, open it in the app made for it with **Open in system**, or turn a video into a Film project with **Edit in Film**.',
        ],
      },
      {
        heading: 'What the Viewer shows',
        table: {
          caption: 'Files the Viewer shows, and how',
          headers: ['File', 'Extensions', 'What you get'],
          rows: [
            ['Pictures', '`.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`', 'The picture, with **Zoom out**, **Fit** / **Actual size**, **Zoom in** and **Copy image**'],
            ['Video', '`.mp4`, `.mov`, `.webm`', 'A player, and **Edit in Film**'],
            ['Audio', '`.mp3`, `.wav`, `.m4a`', 'A player'],
            ['Text', '`.txt`, `.json`, `.csv`, `.tsv`', 'The text as it is; only the first 512 KB of a large file'],
            ['Formats only earlier versions of Kition opened', '`.kvector`, `.klayout`, `.ai`, `.eps`, `.idml`', 'A card saying that Kition no longer opens such files and that this one is unchanged, with the place of the file and **Show in Finder** (**Show in File Explorer** on Windows, **Show in File Manager** on Linux)'],
            ['Anything else', '—', 'A card saying "In-app preview is not supported yet", with **Open in system**'],
          ],
        },
      },
      {
        heading: 'Edit a video in Film',
        steps: [
          'Open the video file from the sidebar. It opens in the Viewer.',
          'Click **Edit in Film** in the toolbar.',
          'Kition makes a new Film project beside the video, named after it, with the clip on a sequence of the clip\'s own size and frame rate.',
          'The new project opens in Film. The video file itself is never changed.',
        ],
      },
      {
        heading: 'Other ways to use the file',
        paragraphs: ['A file the Viewer cannot show is still useful in Kition: the agent can read it when you mention it in a chat, and you can move, rename or delete it from the sidebar like any other file.'],
        bullets: [
          '**Open in system** opens the file in the app your computer uses for that kind of file.',
          '**Show in Finder** shows the file in your file manager.',
          'You can still @-mention the file in AI Chat so the agent can read it.',
          'Right-click a picture for its **Copy image** menu.',
        ],
        note: { kind: 'info', body: 'The Viewer shows text without syntax colours, and pictures zoom only with the toolbar buttons, not by pinching or dragging.' },
      },
    ],
    related: ['kits/overview', 'kits/find-zoom-comments', 'file-wont-open', 'agent/agent-basics'],
    sources: [
      { label: 'Viewer', path: 'src/features/workspace/components/WorkspaceFileViewerPane.tsx' },
      { label: 'Edit in Film button', path: 'src/features/workspace/components/kits/KitImportButtons.tsx' },
      { label: 'Project from a clip', path: 'src/features/workspace/components/kits/kitImports.ts' },
      { label: 'File formats Kition knows itself', path: 'src/services/workspaceFormats.ts' },
      workspaceStrings,
      { label: 'Film manifest (imports)', path: 'kition-film@fd27ef75:kit.json' },
    ],
  }, 7),

  guide({
    path: 'kits/version-history',
    group: 'kits',
    title: 'Version history',
    summary: 'Kition records versions of kit documents as you work. Look at one, compare it with the document, and restore it as one change you can undo.',
    body: [
      {
        paragraphs: [
          'Kition keeps a version history for each kit document you edit, except a file that needs a password to open: make a copy of such a file before you edit it. It records a version when you save, before and after the agent edits, and every few minutes while you edit. The list shows when each version was recorded, by whom (**You** or **Agent**), and a label:',
          'The history is stored on this computer, in the workspace\'s hidden `.kition/data` folder. It is separate from your files: deleting that folder loses the history, and the comments, drafts and earlier files kept there, never the text in your files.',
        ],
        table: {
          caption: 'The labels in the version list',
          headers: ['Label', 'The version was recorded'],
          rows: [
            ['**Saved**', 'When you saved the document'],
            ['**Edited by the agent**', 'After the agent changed the document'],
            ['**Edited by a script**', 'After a script (Run script…) changed the document'],
            ['**Autosaved**', 'While you edited, every few minutes'],
            ['**Opened**', 'When the document was opened'],
          ],
        },
        bullets: ['Kition keeps up to 200 versions of a document, and up to 512 MB of them; beyond that it removes the oldest first.'],
      },
      {
        heading: 'See and restore a version',
        steps: [
          'Open the document.',
          'Right-click its tab and choose **Version history**, or choose **File › Version History** in the kit.',
          'Choose a version in the list. The kit shows it read-only, in Menus mode, so you can look before you decide.',
          'Above the version, switch between **Preview** (the version itself), **Changes in this version** (what it changed since the version before it) and **Compare with current** (what changed from it to the document as saved). A comparison counts what was added, changed and removed, and lists the text changes and the other changes.',
          'Click **Restore this version** to bring it back, or **Close** to leave the document as it is.',
          'Kition says **Version restored**. The restore is one change, so you can undo it like any edit. The kit saves it to the file by itself.',
        ],
      },
      {
        heading: 'When the history is read-only',
        paragraphs: [
          'Only one Kition records the history of a workspace. If the same folder is already open in Kition on another computer, your window shows "Version history is read-only in this window". It does not record versions, but your edits are still saved to your files. When the other Kition closes the workspace, yours says "This window now keeps the workspace\'s version history."',
        ],
      },
      {
        heading: 'Good to know',
        bullets: [
          '**Version history** appears in the tab menu only for an open kit document whose kit keeps versions. Files in the Viewer have none.',
          'If the list says "No versions yet", edit or save the document first. A file that needs a password to open has none.',
          'When Kition first writes over a file that another program made, it normally keeps the file as it was; it keeps none when that save adds a password to open. You find it under **Before Kition** below the versions, or with **File before Kition…** in the tab menu; **Save a Copy** puts it beside your file. Make your own copy before a risky edit.',
          'Changes the agent just made have a shorter way back: **Undo this turn** on the change card in the chat. **Compare** there opens this history at **This AI turn** (see [Review what the agent changed](/docs/agent/review-changes)).',
          'Some documents cannot be compared; the pane then says "This document\'s versions cannot be compared." **Preview** and **Restore this version** still work.',
          'To keep the history when you back up or move a workspace, copy the `.kition` folder with it (see [Back up a workspace](/docs/back-up-a-workspace)). It also holds, in `.kition/objects`, the pictures you add to notes, boards and other documents.',
        ],
      },
    ],
    related: ['kits/save-and-export', 'agent/review-changes', 'back-up-a-workspace', 'open-workspace'],
    sources: [
      { label: 'Version history strings', path: 'src/i18n/locales/en-US/history.json' },
      { label: 'Version history dialog', path: 'src/features/history/DocumentHistoryDialog.tsx' },
      { label: 'Read-only history notice', path: 'src/features/history/DocumentHistoryHost.tsx' },
      { label: 'Comparing versions', path: 'src/features/history/HistoryComparePane.tsx' },
      { label: 'Version History in a kit\'s File menu', path: 'src/features/workspace/lib/documentFileActions.ts' },
      { label: 'Tab menu', path: 'src/features/workspace/components/WorkspaceTabStrip.tsx' },
      { label: 'Version store', path: 'src-tauri/src/workspace/docstore/mod.rs' },
      kitFrame,
    ],
  }, 8),

  guide({
    path: 'kits/extensions-and-scripts',
    group: 'kits',
    title: 'Extensions and scripts',
    summary: 'Install extensions that add commands and panels to kit documents, and run a workspace .mjs script on the open document without network access.',
    body: [
      {
        paragraphs: [
          'Extensions add commands, and sometimes side panels, to kit documents. Scripts are single `.mjs` files in your workspace that you run once on the document in front. Both work through the document\'s object model, so they change it the same way the kit\'s own commands do.',
          'Every extension and script runs in a sandbox. An extension gets only the permissions it declares, and a script "cannot reach the network". An extension works on documents of the kits it is made for.',
        ],
      },
      {
        heading: 'Install an extension',
        steps: [
          'Put the extension in your workspace: its folder (with `extension.json`), or a `.zip` of it.',
          'Open Settings › **Extensions**.',
          'Under **Install from the workspace**, enter the workspace path of the folder, its `extension.json` or the `.zip` (for example `extensions/title-case`), and click **Install**.',
          'Check the entry under **Installed**: its version, the kits it is for, its **Commands** and its **Permissions**.',
          'Open a document of one of those kits and press Cmd/Ctrl+K (or Cmd/Ctrl+. inside the kit) to find the extension\'s commands and its "Show panel: …" items.',
        ],
        paragraphs: ['Use the switch on an entry to turn the extension off and on, and **Remove** to uninstall it. Kition keeps installed extensions in its own storage, not in the workspace.'],
      },
      {
        heading: 'Permissions',
        table: {
          caption: 'What an extension may ask for',
          headers: ['Shown as', 'What it allows'],
          rows: [
            ['Read the document', 'Read the open document through its object model'],
            ['Change the document', 'Make changes to the open document'],
            ['Run kit commands', 'Run the kit\'s own commands'],
            ['Connect to {site}', 'Reach that one web address; no other'],
          ],
        },
        note: { kind: 'warn', body: 'Install extensions only from people you trust, and read their permissions first. **Change the document** lets an extension edit any part of the document it runs on.' },
      },
      {
        heading: 'Run a script',
        steps: [
          'Save a `.mjs` file in your workspace, for example `scripts/review.mjs`.',
          'Open the kit document you want it to work on.',
          'Press Cmd/Ctrl+K and choose **Run script…**.',
          'Enter the **Script path in the workspace** and click **Run**. Kition reports "Ran {name}" or what failed.',
        ],
        paragraphs: ['The script\'s default export receives `ctx`; `ctx.document.run` gives it the object model. This script adds "Reviewed: " to the first paragraph of a Doc document and returns the new text:'],
        code: {
          lang: 'js',
          body: `export default async function (ctx) {
  return ctx.document.run(async (context) => {
    const body = context.root.body.load()
    await context.sync()
    const first = body.at(0)
    first.text.insert(0, 'Reviewed: ')
    first.load(['text'])
    await context.sync()
    return { kit: ctx.document.kitId, text: first.text.toString() }
  })
}`,
        },
      },
    ],
    related: ['kits/command-palette', 'kits/version-history', 'settings', 'agent/agent-permissions'],
    sources: [
      { label: 'Extensions settings', path: 'src/features/settings/sections/ExtensionsSettings.tsx' },
      { label: 'Extension service', path: 'src/features/extensions/extensionService.ts' },
      { label: 'Extension storage', path: 'src/features/extensions/extensionStore.ts' },
      { label: 'Extension tests', path: 'e2e/extensions.spec.ts' },
      { label: 'Settings strings', path: 'src/i18n/locales/en-US/settings.json' },
      commonStrings,
      kitsDoc,
    ],
  }, 9),

  guide({
    path: 'kits/command-palette',
    group: 'kits',
    title: 'Command palette',
    summary: 'Open Kition\'s command palette with Cmd/Ctrl+K, or Cmd/Ctrl+. inside a kit, to reach any settings page, help, extension commands and Run script.',
    body: [
      {
        paragraphs: [
          'Kition\'s command palette is a short list of actions that work anywhere in the app. It is separate from each kit\'s own menus and shortcuts: it does not list a kit\'s commands such as Bold or Insert Table. Those stay in the kit\'s menus or ribbon, and in the kit\'s own **Commands** palette: press Cmd/Ctrl+Shift+P inside a kit and type part of a command\'s name.',
          'What the palette adds is a way to reach Kition itself, its settings and your extensions without leaving the keyboard. Type part of a name to narrow the list.',
        ],
      },
      {
        heading: 'Open it',
        bullets: [
          'Press **Cmd/Ctrl+K** when the focus is outside a kit (the sidebar, the home screen, the Viewer).',
          'Press **Cmd/Ctrl+.** anywhere, including inside a kit editor. Inside a kit, Cmd/Ctrl+K belongs to the kit; Doc, Sheet and Slide, for example, use it to insert a link.',
        ],
      },
      {
        heading: 'What it lists',
        table: {
          caption: 'Command palette items',
          headers: ['Group', 'Item', 'What it does'],
          rows: [
            ['Navigation', '**Back to workspace**', 'Closes the palette and returns to the current view'],
            ['Navigation', '**Open settings**', 'Opens Settings'],
            ['Navigation', '**New workspace**', 'Opens the workspace launcher, to make a workspace folder or open another one'],
            ['Help', '**Send feedback**, **Keyboard shortcuts**, **Check for updates**, **Documentation**, **Changelog**', 'Opens the form, the settings page or the web page of that name, or looks for a new version'],
            ['Help', '**Getting Started**, **Getting Started: …**, **Reopen Onboarding…**', 'Shows the first things to try, takes you to one that is still to do, or goes back to the sample workspace'],
            ['Help', '**Join the Discord**, **Kition on Reddit**, **Star Kition on GitHub**, **Sponsor Kition**', 'Opens that page in your browser'],
            ['Settings', '**Settings: …**', 'Opens that settings page, or the setting itself for the ones people change most, such as the theme, the language or the default agent'],
            ['Extensions', 'Commands of your extensions', 'Runs the command on the kit document shown now'],
            ['Extensions', '**Show panel: …**', 'Opens an extension\'s side panel next to the kit'],
            ['Extensions', '**Run script…**', 'Runs a workspace `.mjs` script on this document'],
          ],
        },
        paragraphs: [
          'The Extensions group appears only while a kit document is shown, and lists only extensions that are turned on and made for that kit. Its commands work on that document, the one in the front tab, so switch tabs first if you want them to act on another document.',
          'Kition\'s own shortcuts, such as Cmd/Ctrl+. for the palette, Cmd/Ctrl+, for Settings and Cmd/Ctrl+W to close the tab, work inside a kit too, unless a command of the kit has the same keys. The kit saves itself with Cmd/Ctrl+S.',
        ],
      },
      {
        heading: 'Use it',
        steps: [
          'Press Cmd/Ctrl+K, or Cmd/Ctrl+. in a kit document, to open the palette.',
          'Type to filter the items, or move through them with the Up and Down arrow keys.',
          'Press Enter to run the highlighted item, or click it.',
          'Press Escape to close the palette without running anything.',
        ],
      },
      {
        heading: 'Related shortcuts',
        bullets: [
          'Cmd/Ctrl+, opens Settings directly; Cmd/Ctrl+Shift+O opens **Switch workspace**.',
          'A kit\'s own commands are in its menus or ribbon; see [Find, zoom and comments](/docs/kits/find-zoom-comments) for the ones that differ most between kits.',
          'You can change Cmd/Ctrl+K and other shortcuts of Kition itself in Settings › Keyboard shortcuts; Cmd/Ctrl+. and Cmd/Ctrl+, are fixed. All of them are listed in [Keyboard shortcuts](/docs/keybindings).',
        ],
      },
    ],
    related: ['kits/extensions-and-scripts', 'keybindings', 'ui-tour', 'settings'],
    sources: [
      { label: 'Command palette', path: 'src/app/CommandPalette.tsx' },
      { label: 'Navigation and Help items', path: 'src/app/commandPaletteItems.ts' },
      { label: 'Kition\'s shortcuts inside a kit', path: 'src/features/kits/kition/kitAppShortcuts.ts' },
      { label: 'Palette shortcuts', path: 'src/app/Shell.tsx' },
      { label: 'Settings in the palette', path: 'src/features/settings/search/useSettingsPaletteItems.ts' },
      { label: 'Extension palette items', path: 'src/features/extensions/public.ts' },
      { label: 'A kit\'s own Commands palette', path: 'kition-base@9bf253dc:packages/kit-editor/src/sharedKeys.ts' },
      kitFrame,
      commonStrings,
    ],
  }, 10),
]
