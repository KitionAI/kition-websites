import { FLAGS } from '../claims/flags'
import { SITE_LINKS } from '../site/site-links'

export interface ChangelogEntry {
  version: string
  date: string
  highlights: string[]
  notes?: string
}

/** One entry per published release of Kition Desktop, newest first (the release notes on GitHub). */
export const CHANGELOG: ChangelogEntry[] = [
  {
    version: '0.2.2027010117',
    date: '2027-01-02',
    highlights: [
      'Slide shows play every transition with its options, Morph and Random among them, and each animation as what it is: a text can come in word by word or letter by letter. The video export plays the same.',
      'In Slide, the animation pane lists a slide’s animations by click. Drag a row to move it, or its bar to set when it plays and how long. Choosing an effect plays it on the slide.',
      'Transitions and animations can have a sound, and audio and video on a slide play in the show. The show passes hidden slides, and plays custom shows and the timings you rehearsed.',
      'Objects you cut, copy or duplicate on a slide keep their animations.',
      'Doc lays out Word documents closer to how their authors see them: table columns, lines of Chinese text, text beside pictures, headers, footnotes and equations.',
      'Doc draws emphasis marks, wavy borders, pictures turned in 3-D and outlines with gradients, saves Quick Parts and AutoText with the document, and opens Markdown files with their formulas, footnotes and task lists.',
      'In Sheet, deleting rows, clearing cells and formatting leave the rows a filter hid as they are, and a combination chart is the same on screen, in a saved .xlsx and opened again.',
      'Sheet’s GROUPBY and PIVOTBY give subtotals and take several functions. PERCENTOF, TRIMRANGE and BAHTTEXT are new.',
      'Excel workbooks and PowerPoint presentations that need a password to open now open: the editor asks for it, and the file stays under it when it is saved.',
      'Doc, Sheet and Slide draw signs such as ✔ and ⚙, Thai and Hindi on every computer.',
      'In Note, Insert › Property adds a text, a list, a number, a checkbox or a date to a note. A right-click on a menu row puts it in the quick access bar or hides it, and Kition keeps the choice.',
      'Scene has hair, suns with a width and brick textures, renders scenes with very many copies of an object, and brings in more of a .blend file.',
      'PDF opens files with Brotli streams, and an export names the pages that could not be read in full.',
      'In Photo, changed contents of object layers are saved into their layers when they close. In Table, date and time fields sort by time. In CAD, Explode keeps elevations and closing edges.',
      'On a Mac, the window stays responsive when you select a file’s name to rename it.',
      'Every kit at 0.2.2027010117, on the Kition SDK 0.2.2027010117.',
    ],
  },
  {
    version: '0.2.2026123007',
    date: '2026-12-30',
    highlights: [
      'Notes, workbooks and presentations show their text as soon as the editor is there, drawn with your system’s fonts until Kition’s own are downloaded. So does a PDF that names a Chinese or Japanese font without holding it.',
      'A .kdesign file made by the earlier Design still opens as a .kmockup copy, and the old file now stays where it is, unchanged.',
      'Design has no AI of its own any more: the AI tab, the box on the start page, Rewrite and pictures from a sentence are gone. Ask the agent, which makes and changes the page with the same commands.',
      'In Note, a right-click on a picture opens a menu for it: copy, delete, change or save it, and open one that is a file of the workspace.',
      'In Doc, comments stay when a tracked move of their text is rejected or a tracked deletion is accepted, and Word Count with text boxes and notes ticked counts those in the selection too.',
      'In Sheet, a move or a paste that would hide a value under a merged cell already there is refused, sorting keeps array formulas whole, and Total Row no longer writes over the cells below the table.',
      'Word, RTF and HTML exports of a PDF keep a line whole when its fonts change, find more of the tables and leave watermarks out; in Word and RTF, headers and footers stay headers and footers.',
      'Text and pictures you added to a PDF keep their place when the page is turned or cropped.',
      'Kition says so when a draft of an AI agent could not be discarded. If you choose Discard in the chat and the agent has changed the draft of a closed file since Kition last listed it, the draft stays and opens for you to review. An open comparison of a draft stays open when a refresh fails.',
      'On Windows, when only an administrator can change the chosen folder, Setup asks for permission if your account is an administrator’s. Otherwise it asks you to choose another folder.',
      'Music brings in a MIDI file, from File › Import… or dropped on the editor.',
      'Scene draws fast renders and MP4 frames with the GPU where it can, and an MP4 export can be cancelled. Opening a .blend file brings in shape keys and the nodes of materials.',
      'Shift+F10 opens the menu of the file tree.',
      'Every kit at 0.2.2026123007, on the Kition SDK 0.2.2026123007.',
    ],
  },
  {
    version: '0.2.2026122908',
    date: '2026-12-29',
    highlights: [
      'All workspace windows are one Kition: macOS shows a single icon in the Dock, whose menu lists the open windows and the recent workspaces.',
      'Opening a workspace that is open already brings its window to the front. Quit closes Kition as a whole: each window with unsaved documents asks first.',
      'Mockup is the new name of Design, for websites and app screens. Design is now an editor for posters and other graphics, and Music is new.',
      'A .kdesign file made by the earlier Design becomes a .kmockup file when you open it, and the old file goes to the Trash.',
      'AI works with your own provider and API key without a Kition account.',
      'AI Chat opens on your last chat, and an agent reads a closed file without opening it in front of you.',
      'Kition brings its own kition command, and a terminal can find it once you allow it.',
      'One button opens or closes every folder of the file tree, and a right-click opens its menu at the pointer.',
      'Pictures in text pasted from a word processor come along, on macOS and Windows.',
      'Undo, Redo and Select All in the macOS Edit menu act on the document, and shortcuts follow the letters of your keyboard layout.',
      'Chats with DeepSeek go on after the model calls two tools at once.',
      'Every kit at its newest release, on the Kition SDK 0.2.2026122901.',
    ],
    notes: 'If you install this version by hand, quit every Kition window first: in earlier versions each window has to be quit separately.',
  },
  {
    version: '0.2.2026122801',
    date: '2026-12-27',
    highlights: [
      'A save never replaces a change its editor has not seen: when another program changed the file meanwhile, the editor says so and keeps your changes.',
      'An open document whose file was moved or deleted asks what to do instead of trying to save.',
      'Kition keeps a file another program made as it was before Kition first saved it: File before Kition, in the tab’s menu, writes a copy of it beside the document.',
      'Quit from the Dock, a logout and a workspace switch ask about documents that are not saved, and Kition quits only once the files it is saving are on the disk.',
      'A document someone sent you with Send a Copy opens from Finder: it is unpacked into the workspace with its linked files, replaces none of yours, and writes nothing outside the workspace.',
      'The assistant overwrites no text file it has not read, and a reply that was cut off is shown as failed instead of finished.',
      'Always allow covers the command it names, not every command of the same program.',
      'Long chats open faster, an open chat shows what another computer added to it, and the chats of a workspace stay with it when its folder moves or several computers share it.',
      'Messages you queued or pasted in AI Chat go back to the composer when the workspace changes.',
      'Settings has a page for the kits: download, update or remove the background program with which other AI apps edit a kit’s files, and see the room it takes.',
      'A PDF made from a document uses the fonts of your computer that its editor shows.',
      'A new scene opens with its first cube.',
      'Every kit at its newest release, on the Kition SDK 0.2.2026122801.',
    ],
  },
  {
    version: '0.2.2026122611',
    date: '2026-12-26',
    highlights: [
      'A document that names a font installed on your computer is shown in that font, in the editors and in what your agent renders.',
      'The kits share one copy of the fonts they bring. One of them that does not come with the app is downloaded the first time a document needs it, and kept.',
      'Taking an agent’s draft over a file that changed since works when its comments changed too, and never replaces an edit you have not reviewed.',
      'Before it saves a file opened from outside the workspace, Kition checks that no other program has changed it, and Duplicate never writes over a file that is there.',
      'The file tree works from the keyboard: Enter and Space open files and folders, and its menus take and give back the focus.',
      'The file tree, the viewer and Send a Copy name your system’s file manager on Windows and Linux.',
      'Chat folders that this computer does not know are kept.',
      'A kit’s own shortcuts stay in the kit when its command cannot run, such as Cmd+R in Slide with nothing selected.',
      'Every kit at its newest release, on the Kition SDK 0.2.2026122601.',
    ],
  },
  {
    version: '0.2.2026122418',
    date: '2026-12-24',
    highlights: [
      'AI Chat keeps a searchable history: chats take their title from the first message, and can be renamed, pinned and deleted, with undo.',
      'The document shown in AI Chat’s composer follows the tab you are in.',
      'Anthropic and Kimi connect with your own key: Settings now reads their model lists.',
      'Presentations of 300 to 500 MB are edited without waits of seconds, and files you import have no size limit.',
      'A Getting Started checklist checks itself off as you work, and tips and a What’s new card point out features; tips can be turned off in Settings.',
      'The home lists your recent files, and the Help menu has Send Feedback.',
      'The Window menu lists every open Kition window, and app shortcuts such as Cmd+Shift+O work inside an open document.',
      'The macOS menu bar follows the interface language, in all six languages.',
      'PDF exports its pages as PNG or JPEG, and the document as Word, a web page or text.',
      'Slide keeps the sound and video settings of a .pptx, Table keeps codes with leading zeros on import, and HTML exports the whole page to MP4 with its CSS animations.',
      'A new document’s first save does not replace a file you have open with unsaved edits.',
      'On Linux, a WebKit fault no longer freezes the window.',
      'Every kit at its newest release, on the Kition SDK 0.2.12.',
    ],
    notes: 'Kition Desktop needs macOS 13.3 or later.',
  },
  {
    version: '0.2.9',
    date: '2026-12-21',
    highlights: [
      'AI Chat ends each turn with a card of the documents it changed: go to a change, compare, or undo the whole turn.',
      'You can write the next message while the agent works; it is sent when the turn ends. A failed turn says why and offers Retry.',
      'Replies can be copied, regenerated or continued in a new chat, and each kit offers its own starters.',
      'Settings is a full page with a search that finds single settings, and has new pages for Notifications and Keyboard shortcuts.',
      'The first launch offers a new workspace, a folder of yours or the sample workspace; no sign-in or AI setup is needed.',
      'Open With opens a file from outside the workspace where it is, instead of copying it in, whatever its size.',
      'Version history, comments kept outside a file and drafts are stored together in .kition/data.',
      'Send a Copy takes a document’s comments along, and a file renamed outside Kition keeps its history and comments.',
      'Every kit at its newest release, on the Kition SDK 0.2.11.',
    ],
  },
  {
    version: '0.2.6',
    date: '2026-12-18',
    highlights: [
      'Agents on this computer (Claude Code, Codex and others) make, open and change kit files through Kition’s tools, and open a closed document themselves instead of asking you.',
      'Open kit editors keep answering agents while their window is in the background.',
      'The French, Spanish, Brazilian Portuguese and Russian interfaces translate the strings that were still in English.',
    ],
  },
  {
    version: '0.2.5',
    date: '2026-12-18',
    highlights: [
      'Switch the agent in the composer: Kition Agent, Codex, or Gemini and Grok over ACP; Claude Code and Codex’s command line run in a terminal in the sidebar.',
      'Settings has an Agents section to pick the default agent and check each one installed.',
      'Each external agent session gets a token that opens Kition’s MCP endpoint only.',
      'The usage statistics switch is under Privacy, which says what is sent.',
      'Updates are read from kition.ai, with GitHub as the fallback.',
      'The onboarding examples Corner bookshop, Ringed planet and Sales dashboard are rebuilt for the 0.2 kits.',
    ],
  },
  {
    version: '0.2.4',
    date: '2026-12-16',
    highlights: [
      'The kits of the Kition SDK 0.2.5 release: Note 0.2.5, Slide 0.2.4, Design, Layout and PDF 0.2.4, the other eleven 0.2.3.',
      'The first run opens sixteen editable examples, one for each kit, and the welcome page leads with the Introducing Kition deck.',
      'An empty workspace shows a tile for every kit that makes files; each tile makes a new file of that kit.',
      'Kition is offered in Open With on macOS and Windows; a file from outside the workspace comes in as a copy.',
      'The agent can use a kit through its open editor, and a turn that reaches its step limit ends with an answer saying what it did and what is left.',
      'A note shows a file it embeds as a card with its kit’s icon and title.',
      'On Linux, image files copied in the file manager paste into a kit as images.',
      'A new kit file or a sidebar action no longer brings back a note whose tab you closed.',
    ],
  },
  {
    version: '0.2.2',
    date: '2026-12-13',
    highlights: [
      'All sixteen kits at 0.2.2 or later (Design and Note 0.2.3), on the Kition SDK 0.2.2.',
    ],
  },
  {
    version: '0.2.1',
    date: '2026-12-09',
    highlights: [
      'The sample project’s board, design and scene files open finished in the 0.2.0 kits.',
      'The kits are the same as in 0.2.0.',
    ],
  },
  {
    version: '0.2.0',
    date: '2026-12-09',
    highlights: [
      'All sixteen kits at 0.2.0, on the Kition SDK 0.2.0: commands, their parameters and what a document reports use one vocabulary across the kits, so an agent learns a word once.',
      'Kition Desktop ships for Intel Macs again.',
      'An image format a kit edits opens in that kit: a vector drawing’s .svg opens in Vector, not in the image viewer.',
      'The file tree shows a file a kit exported without a manual refresh.',
      'On Linux and Windows the window has no native menu bar; macOS keeps its menu.',
    ],
  },
  {
    version: '0.1.5',
    date: '2026-12-05',
    highlights: [
      'Settings: Display changes save at once, with no Save bar, and a theme stays after you close Settings.',
      'Table at 0.1.2.',
      'This release had no build for Intel Macs; 0.2.0 has one again.',
    ],
  },
  {
    version: '0.1.4',
    date: '2026-12-05',
    highlights: [
      'The first run opens a sample project with a file for each of the sixteen kits, shown in the file tree.',
    ],
  },
  {
    version: '0.1.3',
    date: '2026-12-05',
    highlights: [
      'After you sign in in the browser, Kition comes back to the front by itself. The browser page says you are back in Kition, runs no script and keeps an Open Kition button for when Kition is not in front.',
      'On macOS, Kition makes itself the handler of kition:// links again at startup when another app has taken them.',
      'The kits are the same as in 0.1.2.',
    ],
  },
  {
    version: '0.1.2',
    date: '2026-12-05',
    highlights: [
      'All sixteen kits at their new versions: Board, CAD, Design, Doc, Film, HTML, Motion, Note, PDF, Scene, Sheet, Slide, Table and Vector 0.1.1, Layout and Photo 0.1.2.',
      'Community: GitHub, Discord, Reddit and Sponsor at the window’s top left, and in the Help menu (Join the Discord, Kition on Reddit, Star Kition on GitHub, Sponsor Kition).',
      'The sidebar footer: the profile button shows your credit balance.',
      'An account with low credits can keep using Kition Cloud and is offered a top-up, not a sign-in.',
      'Save as a Kition format opens the new file in a tab; Send a Copy packs Kition’s own formats with the files a document links.',
      'The create menu is grouped as Office, Design, Media and Engineering; the sidebar resizes smoothly over kit editors.',
    ],
  },
]

export function getChangelog() {
  return CHANGELOG
}

/**
 * The GitHub release page for an entry, or undefined while the public repo has no releases
 * (FLAGS.githubReleases): the changelog then shows the version without a link.
 */
export function releaseUrl(entry: ChangelogEntry): string | undefined {
  if (!FLAGS.githubReleases) return undefined
  return `https://github.com/${SITE_LINKS.githubApiRepo}/releases/tag/v${entry.version}`
}
