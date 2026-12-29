import { KITS } from '../kits/kits'

export interface UseCaseCopy {
  title: string
  tagline: string
  hero: string
  who: string
  problem: string
  solution: string
  input: string
  output: string
  workflow: { title: string; body: string }[]
  review: string[]
  outcomes: string[]
}

export interface UseCase {
  slug: string
  /** The primary kit (an id of content/kits/kits.ts): the folder the page is filed under, /use-cases/<kit>/<slug>. A use case that runs in several kits is filed under the one its work starts in and names the others in `kits`. */
  kit: string
  label: string
  teaser: string
  audience: string
  category: string
  tint: string
  /** A real product screenshot. Entries without one name `kits` and show a drawn kit illustration. */
  image?: string
  /** The screenshot's alt text, or the illustration's label. */
  imageAlt: string
  /** Kit ids (data/kits.ts) the work runs in; the first one is drawn when there is no screenshot. */
  kits?: string[]
  imagePosition?: 'left' | 'center' | 'right'
  layout: 'wide' | 'standard' | 'full'
  copy: UseCaseCopy
}

export const USE_CASES: UseCase[] = [
  {
    slug: 'animate-motion-graphics',
    kit: 'motion',
    label: 'Animate titles and shapes with keyframes',
    teaser:
      'Build a composition from layers, text, masks and effects, let the Agent animate it with keyframes, and export the result as video, GIF or Lottie.',
    audience: 'Motion graphics · Title cards · Short animations',
    category: 'Animation',
    tint: 'bg-tint-lavender',
    kits: ['motion'],
    imageAlt: 'Illustration of a motion graphics composition above a layer timeline with keyframes',
    layout: 'wide',
    copy: {
      title: 'Animate motion graphics with the Agent, keyframe by keyframe',
      tagline: 'An editable composition, not a rendered guess.',
      hero:
        'Open a .kmotion project in the Motion kit, or start a new one. The Agent reads the active composition, its layers and their keyframe times, animates layer properties with keyframes, and the same project exports to MP4, WebM, GIF or Lottie.',
      who:
        'Video creators, marketers, and small teams who make title cards, lower thirds, and short animated pieces and want every layer to stay editable.',
      problem:
        'Generated video is usually a flat file: when a title is wrong or a shot runs long, there is nothing to adjust, so the whole clip is made again. Hand-built motion graphics stay editable, but every keyframe is manual work.',
      solution:
        'The Motion kit keeps the work as a composition of layers, keyframes, effects, masks and text. The Agent edits that same project. With the file open, its changes appear in the editor at once. It can also work in a draft over a conversation, and fix what the kit’s check reports.',
      input: 'A .kmotion project or a new composition, plus the text, shapes, and timing the piece needs.',
      output: 'An editable .kmotion project with its layers and keyframes, and a video, GIF or Lottie file exported from it.',
      workflow: [
        {
          title: 'Open or create the composition',
          body: 'Open a .kmotion file in the Motion kit, or create a new one. The kit’s own editor opens inside the Kition tab.',
        },
        {
          title: 'Let the Agent read it',
          body: 'The Agent reports the active composition, its layers, and their keyframe times before it changes anything.',
        },
        {
          title: 'Animate with keyframes',
          body: 'Ask for the motion you want. The Agent animates layer properties with keyframes, and you keep adjusting the same layers by hand.',
        },
        {
          title: 'Check and render',
          body: 'Run the kit’s check, let the Agent fix what it reports, then export the composition as MP4, WebM, GIF or Lottie.',
        },
      ],
      review: [
        'Play the composition through and check the timing at every cut.',
        'Read every text layer at full size for spelling and legibility.',
        'Watch the exported file before you share it.',
      ],
      outcomes: [
        'The project stays editable after the Agent finishes',
        'Layers and keyframes remain adjustable by hand',
        'One project holds the composition and renders the movie',
        'Your undo and the Agent’s are separate: neither takes back the other’s work',
      ],
    },
  },
  {
    slug: 'cut-video-from-clips',
    kit: 'film',
    label: 'Cut a video from your clips',
    teaser:
      'Start a project from an MP4, MOV or WebM clip, trim and split on the timeline, add titles and transitions, and export the video.',
    audience: 'Video editing · Trailers · Social clips',
    category: 'Video editing',
    tint: 'bg-tint-sky',
    kits: ['film'],
    imageAlt: 'Illustration of a video viewer above a timeline with a split clip and an audio waveform',
    layout: 'standard',
    copy: {
      title: 'Cut video on a real timeline, with the Agent trimming the clips',
      tagline: 'Sequences, tracks and clips the Agent can read.',
      hero:
        'Import an MP4, MOV or WebM clip to start a .kfilm project in the Film kit. The Agent reads the sequences, tracks and clips, trims clips to the time you ask for, and exports the video beside the project.',
      who:
        'Creators, marketers, and teams who cut trailers, demos, and social clips and want each edit to stay adjustable.',
      problem:
        'Rough cuts pass through many hands: a request in chat, an edit in a separate app, a new export for every change. A small fix, such as trimming a clip by a few frames, costs a full round trip.',
      solution:
        'The Film kit keeps the cut as a project of sequences, tracks and clips, with trimming, transitions, titles and audio. The Agent works on the same timeline as you and can work in a draft over a conversation. A split clip with its second half deleted saves as one shorter clip, and the export is written beside the project in your workspace.',
      input: 'One or more MP4, MOV or WebM clips, and the order, length, and titles the cut needs.',
      output: 'An editable .kfilm project and a video exported beside it in the workspace, such as MP4, MOV or MXF.',
      workflow: [
        {
          title: 'Start from a clip',
          body: 'Import an MP4, MOV or WebM clip, and the Film kit starts a new .kfilm project from it.',
        },
        {
          title: 'Let the Agent read the timeline',
          body: 'The Agent reports the sequences, tracks and clips, with their times.',
        },
        {
          title: 'Trim, split, and title',
          body: 'Ask for the cut. The Agent trims the clips; titles, transitions, and audio sit on the same timeline you edit.',
        },
        {
          title: 'Check and export',
          body: 'Run the kit’s check, let the Agent fix what it reports, then export the sequence. The Agent can export it too.',
        },
      ],
      review: [
        'Watch every cut at full speed.',
        'Listen across clip boundaries for jumps in the audio.',
        'Check that titles are spelled correctly and stay on screen long enough to read.',
      ],
      outcomes: [
        'The cut stays an editable project',
        'Each trim is a precise time on the timeline',
        'The export is saved beside its project',
        'You keep editing the same timeline by hand',
      ],
    },
  },
  {
    slug: 'retouch-layered-psd',
    kit: 'photo',
    label: 'Retouch a layered PSD',
    teaser:
      'Open a PSD or PSB, work with layers, adjustments, filters and selections, save as PSD, and export PNG, JPEG, TIFF or WebP.',
    audience: 'Photo retouching · Product images · Composites',
    category: 'Photo editing',
    tint: 'bg-tint-sky',
    kits: ['photo'],
    imageAlt: 'Illustration of a canvas of stacked image layers beside a layers panel',
    layout: 'standard',
    copy: {
      title: 'Retouch layered images without flattening the work',
      tagline: 'Layers stay layers, for you and for the Agent.',
      hero:
        'Open a PSD, PSB or .kphoto file in the Photo kit. The Agent reads the image size, color mode, bit depth and layers, and changes layer properties. The file saves back in its own format, and exports a flat PNG, JPEG, TIFF or WebP copy when you need one.',
      who:
        'Photographers, designers, and marketers who retouch product shots, composites, and campaign images and need the layers kept.',
      problem:
        'Many AI image tools return a single flat picture. Once the layers are gone, a small correction means starting again, and the result no longer fits a PSD-based workflow.',
      solution:
        'The Photo kit edits the layered file itself: layers, adjustments, filters, selections, transforms and type. The Agent acts on the same layer stack, can work in a draft over a conversation, and can fix what the kit’s check reports. New, renamed, and deleted layers save as shown, and the file stays a PSD.',
      input: 'A PSD, PSB or .kphoto file and a description of the retouching you need.',
      output: 'A layered PSD, plus a PNG, JPEG, TIFF or WebP export when a flat copy is needed.',
      workflow: [
        {
          title: 'Open the layered file',
          body: 'Open a PSD, PSB or .kphoto file. The Photo kit’s own editor opens inside the Kition tab.',
        },
        {
          title: 'Let the Agent read the layers',
          body: 'The Agent reports the image size, color mode, bit depth, and layer stack.',
        },
        {
          title: 'Adjust the layers',
          body: 'Ask for the change. The Agent changes layer properties; adjustments, filters, selections, and type stay editable for you.',
        },
        {
          title: 'Save and export',
          body: 'Save the PSD, then export a PNG, JPEG, TIFF or WebP copy for delivery.',
        },
      ],
      review: [
        'Compare the result with the original at 100% zoom.',
        'Check that layer names and order still make sense to the next editor.',
        'Confirm the exported copy has the size and format its destination needs.',
      ],
      outcomes: [
        'The layers survive the edit',
        'The file saves as PSD',
        'Flat exports come from the same file',
        'Agent changes stay adjustable by hand',
      ],
    },
  },
  {
    slug: 'posters-in-every-size',
    kit: 'design',
    label: 'Make one poster in every size',
    teaser:
      'Let the Agent make a poster from your words, turn it into a square post, a story and a link picture, and change the date on all of them at once.',
    audience: 'Events · Shops · Social posts',
    category: 'Posters and social posts',
    tint: 'bg-tint-rose',
    kits: ['design'],
    imageAlt: 'Illustration of one poster design as a portrait page, a square post, and a wide banner',
    layout: 'wide',
    copy: {
      title: 'Make one poster and have it in every size',
      tagline: 'Change the date once, and it changes on every size.',
      hero:
        'Tell the Agent what the poster is for, and it lays out the words, shapes and pictures in the Design kit. From the finished page it makes a square post, a story and a banner. All of them are pages of one .kdesign file, and every word stays editable.',
      who:
        'Event organizers, shops, clubs, teachers, and marketers who need the same announcement in several places.',
      problem:
        'The poster is done, and then it is needed as a square, a banner and a story. When the date moves, there are four files to fix. And when an AI model drew the poster, the date is part of the picture.',
      solution:
        'The Design kit keeps words as words and shapes as shapes. A page made as another size follows the page it came from, so a corrected date or a new brand color reaches every size. The kit’s check finds words that are cut off, too small for a phone or hard to read, and the Agent fixes them.',
      input: 'The exact words, the date and the place, your brand colors, and any pictures you want in it.',
      output: 'An editable .kdesign file with a page for each size, and a PNG, JPEG, SVG or PDF of each.',
      workflow: [
        {
          title: 'Say what it is for',
          body: 'Give the Agent the exact words, the date, the place, and who should read it. Name the one thing people must see first.',
        },
        {
          title: 'Finish one page',
          body: 'The Agent makes the design in one step, looks at a picture of it, and fixes what the check reports. Change anything by hand.',
        },
        {
          title: 'Make the other sizes',
          body: 'Ask for a square post, a story or a link picture. Each new page follows the first one.',
        },
        {
          title: 'Look and export',
          body: 'Look at every size once, then export them as PNG, JPEG, SVG or PDF.',
        },
      ],
      review: [
        'Read every date, time, price, and name against your source.',
        'Open the smallest size on a phone and check that it can be read.',
        'Scan the QR code from an exported picture.',
      ],
      outcomes: [
        'One file holds every size',
        'A corrected word reaches all of them',
        'Words and shapes stay editable',
        'Brand colors change in one place',
      ],
    },
  },
  {
    slug: 'design-app-screens',
    kit: 'mockup',
    label: 'Design app screens with components',
    teaser:
      'Build screens from frames, auto layout and components with the Agent, check them for overflowing text and low contrast, and hand them to developers.',
    audience: 'App screens · Websites · Prototypes',
    category: 'Website and app design',
    tint: 'bg-tint-mint',
    kits: ['mockup'],
    imageAlt: 'Illustration of three app screens linked into a flow, with a shared button component',
    layout: 'wide',
    copy: {
      title: 'Design app screens the Agent can build on',
      tagline: 'Real frames and components, not a picture of a screen.',
      hero:
        'Describe a screen, and the Agent builds it in the Mockup kit from frames, auto layout, text and components. You move, restyle and link the same screens by hand, and developers read sizes, colors and code from the file.',
      who:
        'Product designers, founders, and developers who need screens for a website or an app and want to keep working on them.',
      problem:
        'Generated screens are often a picture or a block of code. Neither has a button you can change once and see change everywhere, so the second screen starts from nothing again.',
      solution:
        'The Mockup kit keeps screens as frames with auto layout, components with variants, and shared styles. The Agent works on the same file: it makes a button a component, places it on other screens, and changes them all through it. The kit’s check finds overflowing text, low contrast and broken links.',
      input: 'What the screen is for, the words on it, and a Figma or Sketch file if you already have one.',
      output: 'An editable file with screens, components and styles, and PNG, SVG or PDF exports of any frame.',
      workflow: [
        {
          title: 'Describe the first screen',
          body: 'Name the screen, its content, and what a person does on it. The Agent builds it from frames with auto layout.',
        },
        {
          title: 'Turn repeats into components',
          body: 'Ask for a button, a card, or a list row as a component with its variants, and use it on the next screens.',
        },
        {
          title: 'Link the screens',
          body: 'Connect the screens in the Prototype panel and present the flow. Links are yours to make in the editor.',
        },
        {
          title: 'Check and hand over',
          body: 'Run the check, fix what it reports, and let developers inspect sizes, colors and code.',
        },
      ],
      review: [
        'Try each screen with the longest real text it has to hold.',
        'Check the contrast of small text and buttons.',
        'Click through the whole flow once.',
      ],
      outcomes: [
        'A changed component changes on every screen',
        'Spacing holds when the text gets longer',
        'Figma and Sketch files can be a starting point',
        'Developers read the same file',
      ],
    },
  },
  {
    slug: 'music-for-a-video',
    kit: 'music',
    label: 'Write music as long as your video',
    teaser:
      'Have the Agent write a backing track as notes, fit it to the length of your video, and export a WAV to put under the picture.',
    audience: 'Videos · Podcasts · Games',
    category: 'Music',
    tint: 'bg-tint-sky',
    kits: ['music', 'film'],
    imageAlt: 'Illustration of a song with sections above rows of clips for drums, bass, and keys',
    layout: 'wide',
    copy: {
      title: 'Write music that is as long as your video',
      tagline: 'The song ends on its own ending, not on a cut.',
      hero:
        'Tell the Agent the mood, the instruments and the length. It writes the song as notes in the Music kit: chords, a bass line, a melody and a beat. When the video gets longer, the song repeats whole phrases and still ends on its ending.',
      who:
        'Video creators, podcasters, game makers, and small teams who need music that fits and that they can change.',
      problem:
        'A finished recording is never as long as the cut. You trim it and fade it, and the last chord is gone. Nobody can take the drums out of the part where someone speaks.',
      solution:
        'The Music kit keeps the song as sections, tracks and patterns of notes, played by instruments that come with it. Fit to length repeats or drops whole phrases and then changes the tempo a little. The Agent measures loudness and balance as numbers. Whether it sounds good is for you to hear.',
      input: 'The length of the video in seconds, the mood, the instruments, and where something should happen.',
      output: 'An editable .kmusic song, and a WAV for the video or a WAV for each track. The last notes ring out a little after the end of the song.',
      workflow: [
        {
          title: 'Say what the music is for',
          body: 'Give the length, the mood, and the moments that matter, such as “drums come in at 8 seconds”.',
        },
        {
          title: 'Listen to the first version',
          body: 'The Agent writes the sections, tracks and patterns. Play it and say what to change.',
        },
        {
          title: 'Fit it to the picture',
          body: 'Ask for the exact length. If it cannot be reached, the Agent tells you which lengths can.',
        },
        {
          title: 'Export and mix',
          body: 'Export the WAV and put it under your film. A file for each track lets you mix them in Film.',
        },
      ],
      review: [
        'Listen to the whole song once, with the video.',
        'Check that the music is quiet enough where someone speaks.',
        'Play the end twice: the last note should ring out.',
      ],
      outcomes: [
        'The song is as long as the picture',
        'Every note can still be changed',
        'New instruments without writing it again',
        'The song you make is yours',
      ],
    },
  },
  {
    slug: 'build-slides-from-pptx',
    kit: 'slide',
    label: 'Build slides from a PPTX file',
    teaser:
      'Open a .pptx or .kslide file and have the Agent add slides with the file’s own layouts and placeholders, then check them as previews.',
    audience: 'Presentations · Reports · Pitches',
    category: 'Presentations',
    tint: 'bg-tint-peach',
    kits: ['slide'],
    imageAlt: 'Illustration of a slide list beside the current slide with a title, placeholders, and a chart',
    layout: 'standard',
    copy: {
      title: 'Build slides with the Agent using your file’s own layouts',
      tagline: 'New slides that follow the layouts already in the file.',
      hero:
        'Open a .pptx or .kslide file in the Slide kit. The Agent reads the slides, the current slide and the selection, builds new slides with the file’s own placeholders, and renders previews you can check. The file saves back in its own format.',
      who:
        'Consultants, founders, analysts, and teams who build presentations from an existing template or an earlier file.',
      problem:
        'Generated presentations often ignore the template: layouts and placeholders drift, and someone rebuilds each slide by hand to make it match.',
      solution:
        'The Slide kit edits slides, layouts, text, shapes, pictures, tables, charts, transitions and animations. The Agent reads the existing slides and reuses what it read, builds slides with the file’s placeholders, and can work in a draft over a conversation. Comments can be added, replied to, and resolved on the same file.',
      input: 'A .pptx or .kslide file with the layouts you use, and the content for the new slides.',
      output: 'The same .pptx or .kslide file with the new slides, built on its layouts and placeholders.',
      workflow: [
        {
          title: 'Open the file',
          body: 'Open a .pptx or .kslide file. The Slide kit’s own editor opens inside the Kition tab.',
        },
        {
          title: 'Let the Agent read the slides',
          body: 'The Agent reports the slides, the current slide, and the selection, and reuses what it read.',
        },
        {
          title: 'Build the new slides',
          body: 'Ask for the content. The Agent builds slides with the file’s placeholders and renders slide previews to check them.',
        },
        {
          title: 'Check and save',
          body: 'Run the kit’s check, let the Agent fix what it reports, and save the file.',
        },
      ],
      review: [
        'Page through the previews and check every slide against its layout.',
        'Proof numbers, names, and chart labels.',
        'Open the saved .pptx where you will present it, and check it there.',
      ],
      outcomes: [
        'New slides follow the file’s layouts',
        'Placeholders are filled instead of rebuilt',
        'Previews make each slide checkable',
        'Comments stay on the same file',
      ],
    },
  },
  {
    slug: 'research-to-report',
    kit: 'note',
    label: 'Build a reviewable competitor brief',
    teaser:
      'Start from a complete evidence pack, run the Agent against the real files, and inspect the tool log and the report before it leaves the workspace.',
    audience: 'Market research · Competitive analysis · Briefings',
    category: 'Research & reporting',
    tint: 'bg-tint-sky',
    imageAlt: 'A Markdown report open in the Note kit',
    kits: ['note'],
    imagePosition: 'center',
    layout: 'wide',
    copy: {
      title: 'Build a reviewable competitor brief from live sources',
      tagline: 'From web evidence to an editable report—with the tool log still visible.',
      hero:
        'Start with a ready-made brief, 15 first-party sources, structured findings, and a final report. Run the same task in Kition, inspect the Agent’s tool log, then review the report before exporting the result.',
      who:
        'Independent consultants, market researchers, small agencies, product marketers, and analysts who need a client-ready deliverable—not a chat transcript.',
      problem:
        'Most research workflows fragment immediately: sources live in browser tabs, notes in one app, data in a spreadsheet, and the final narrative in another document. AI can summarize a page, but the result is difficult to verify, revise, and reuse once the chat ends.',
      solution:
        'Kition keeps web research, source notes, structured records, and the report in one workspace. The Agent can inspect the active context, gather findings, create or edit the document, and leave its tool calls visible. You keep the evidence and the deliverable together, then continue editing them like ordinary project files.',
      input: 'A decision brief, first-party URLs, source notes, structured findings, and the required report format.',
      output:
        'An editable Markdown report, source trail, visible Agent trace, review decisions, and final PDF.',
      workflow: [
        {
          title: 'Define the decision',
          body: 'Start with the question the report must answer, the audience, the source boundaries, and the expected format.',
        },
        {
          title: 'Collect live evidence',
          body: 'Give the Agent the source URLs or a search question. It fetches the pages with its web tools and continues the same task without a copy-paste handoff.',
        },
        {
          title: 'Structure the findings',
          body: 'Save source notes in Markdown or put comparable facts into a typed table so claims, links, dates, and categories stay explicit.',
        },
        {
          title: 'Write the deliverable',
          body: 'The Agent drafts or updates the report in the workspace. Revise the real document and export it when the analysis is ready to share.',
        },
      ],
      review: [
        'Compare the Agent’s completion summary with the recorded tool activity.',
        'Open the cited sources and confirm they support the conclusion.',
        'Separate observed facts from the Agent’s interpretation or recommendation.',
        'Check dates, units, product names, and comparisons before distribution.',
      ],
      outcomes: [
        'Research and writing happen in one project context',
        'The final report remains editable after the Agent finishes',
        'Tool activity and proposed edits remain available for human review',
        'The same research structure can become a repeatable template',
      ],
    },
  },
  {
    slug: 'document-review',
    kit: 'note',
    label: 'Review AI document changes before they stay',
    teaser:
      'Let the Agent edit a draft of the real file, compare it with the document, then merge the draft or discard it.',
    audience: 'Policies · Proposals · Long-form content',
    category: 'Document review',
    tint: 'bg-tint-lavender',
    imageAlt: 'A Markdown note open in the Note kit',
    kits: ['note'],
    imagePosition: 'left',
    layout: 'standard',
    copy: {
      title: 'Let the Agent edit the document—keep the final say',
      tagline: 'AI-assisted writing on the real file, with a review step before anything changes.',
      hero:
        'Ask Kition to simplify a proposal, update a policy, restructure a brief, or apply a set of editorial rules. With “How the agent writes” set to “Draft first”, the Agent edits a draft of the Markdown note and leaves the note itself untouched until you review the draft and merge it or discard it.',
      who:
        'Writers, legal and operations teams, consultants, product teams, and anyone who needs AI speed without surrendering editorial control.',
      problem:
        'Chat-based editing usually produces a second version that must be copied back into the source document. That hides exactly what changed and leaves reviewers comparing two long documents by eye.',
      solution:
        'Kition lets the Agent work on the actual file. With Draft first on, Review shows the document now beside the document with the draft merged, including what was added, changed, and removed. Merge applies the draft as one change you can undo; Discard drops it. Only you can merge or discard. The task trace stays next to the document, so the instruction, tool use, and final content are easy to inspect together.',
      input: 'A Markdown note in the workspace plus a concrete editing goal or review standard.',
      output: 'A reviewed draft, merged into the note or discarded, and an ordinary Markdown file.',
      workflow: [
        {
          title: 'Open the source document',
          body: 'Work in the real Markdown file that the team already owns instead of uploading a detached copy to a chat.',
        },
        {
          title: 'Describe the editing standard',
          body: 'In the message box, open More options and set How the agent writes to Draft first. Then ask for a specific transformation: shorten dense sections, align terminology, add missing structure, or apply a policy checklist.',
        },
        {
          title: 'Review the draft',
          body: 'When the draft is ready, choose Review and compare the document now with the draft merged, section by section.',
        },
        {
          title: 'Merge or discard',
          body: 'Merge the draft when it belongs, or discard it and ask again with a tighter request. Undo takes a merge back in one step.',
        },
      ],
      review: [
        'Confirm that the Agent preserved facts, commitments, names, and numbers.',
        'Discard a draft whose stylistic rewrites change the intended meaning or voice.',
        'Run a final read after merging to catch cross-section inconsistencies.',
      ],
      outcomes: [
        'No copy-paste round trip between chat and document',
        'The note stays unchanged until you merge the draft',
        'One undo takes back a merge you do not want',
        'The final artifact stays portable Markdown',
      ],
    },
  },
  {
    slug: 'receipt-extraction',
    kit: 'table',
    label: 'Turn receipts into structured records',
    teaser:
      'Attach receipt images and extract vendor, address, category, structured JSON, and full OCR text into editable rows.',
    audience: 'Finance operations · Expenses · Document archives',
    category: 'Data extraction',
    tint: 'bg-tint-mint',
    image: '/media/solutions/receipt-ocr.webp',
    imageAlt:
      'Kition receipt OCR table extracting vendor, address, category, structured data, and plain text from receipt images',
    imagePosition: 'left',
    layout: 'standard',
    copy: {
      title: 'Turn receipt images into searchable, reviewable records',
      tagline: 'Keep the source file and extracted data in the same row.',
      hero:
        'Drop receipt photos into an attachment field and use AI fields to extract the merchant, address, expense category, structured values, and full text. Every result remains attached to the source image so it can be checked, corrected, filtered, and exported.',
      who:
        'Finance teams, operators, accountants, assistants, and small businesses that need to organize receipts without building a custom OCR pipeline.',
      problem:
        'Receipt data often starts as a pile of images. Standalone OCR can return text, but the result is disconnected from the source, difficult to correct in bulk, and not ready for filtering, approval, or downstream reporting.',
      solution:
        'A Kition table becomes both the processing queue and the review surface. Typed fields define the data you need, vision-capable AI fields extract it per row, and the original receipt remains visible beside the result. Approved rows can be filtered, summarized, or exported as CSV.',
      input: 'Receipt image attachments and a table schema for the fields your process needs.',
      output: 'Editable records with the source image, extracted values, structured JSON, and OCR text.',
      workflow: [
        {
          title: 'Attach the source files',
          body: 'Create one row per receipt and keep the image in an attachment field as the permanent reference.',
        },
        {
          title: 'Extract typed values',
          body: 'AI fields read the image and fill merchant, address, category, date, totals, tax, JSON, or any schema your process requires.',
        },
        {
          title: 'Review in the table',
          body: 'Compare each value with the receipt, correct ambiguous text, and group or filter records that need attention.',
        },
        {
          title: 'Use the approved data',
          body: 'Export clean rows, summarize expenses with the Agent, or pass approved records into another workflow.',
        },
      ],
      review: [
        'Compare totals, currency, taxes, and line items with the source image.',
        'Correct ambiguous merchant names, dates, and expense categories.',
        'Require human approval before sending extracted values to accounting systems.',
      ],
      outcomes: [
        'Source files and extracted values never lose their relationship',
        'The table doubles as a queue, database, and QA surface',
        'Schemas can be adapted without rebuilding a separate application',
        'Approved records are ready for filtering and export',
      ],
    },
  },
  {
    slug: 'product-asset-pipeline',
    kit: 'table',
    label: 'Build a complete product asset pipeline',
    teaser:
      'Expand one product brief into design candidates, orthographic views, feature imagery, lifestyle shots, style boards, and launch copy.',
    audience: 'Product design · Ecommerce · Launch campaigns',
    category: 'Creative production',
    tint: 'bg-tint-peach',
    image: '/media/solutions/product-asset-pipeline.webp',
    imageAlt:
      'Kition product asset table linking concepts to designs, orthographic views, feature images, lifestyle shots, style boards, and launch copy',
    imagePosition: 'left',
    layout: 'wide',
    copy: {
      title: 'Expand one product brief into a complete asset pipeline',
      tagline: 'Generate related assets as one system instead of one prompt at a time.',
      hero:
        'Write one structured product concept, then let connected AI fields produce design candidates, orthographic presentations, feature imagery, lifestyle shots, style boards, and channel-specific launch copy. Every downstream result stays linked to the source brief.',
      who:
        'Product designers, ecommerce teams, brand studios, founders, and campaign teams exploring several concepts or preparing launch material.',
      problem:
        'A sequence of isolated image prompts quickly drifts. Product geometry changes, materials become inconsistent, approved references get lost, and launch copy lives somewhere else. Regenerating one asset often means reconstructing the context from scratch.',
      solution:
        'Kition makes the table the production system. Source fields hold the brief, early AI fields create design references, and downstream fields use those references to preserve visual continuity. Each cell can be reviewed or regenerated independently without losing the rest of the record.',
      input:
        'A product name and a concrete brief covering geometry, materials, colors, controls, setting, and constraints.',
      output:
        'Linked design candidates, orthographic views, feature and lifestyle images, a style board, and launch copy.',
      workflow: [
        {
          title: 'Write a structured concept',
          body: 'Create one row per product and describe the visual and functional constraints precisely.',
        },
        {
          title: 'Generate design references',
          body: 'The first AI field creates initial candidates that become the reference point for downstream assets.',
        },
        {
          title: 'Expand the asset family',
          body: 'Generate orthographic, feature, lifestyle, and style-board imagery while reusing the selected product references.',
        },
        {
          title: 'Finish the launch package',
          body: 'Create channel-specific copy, review individual cells, and move approved rows into a launch queue or handoff workflow.',
        },
      ],
      review: [
        'Check geometry, materials, colors, and controls for consistency across every asset.',
        'Reject generated logos, dimensions, labels, or unsupported product claims.',
        'Confirm lifestyle scenes are believable and copy stays within channel limits.',
      ],
      outcomes: [
        'One brief drives a coherent family of visual and text assets',
        'Every output remains linked to its source concept',
        'Teams regenerate only the field that needs another pass',
        'Approved assets can move into a visible launch process',
      ],
    },
  },
  {
    slug: 'campaign-assets',
    kit: 'table',
    label: 'Generate campaign assets in batches',
    teaser:
      'Turn a key message and portrait into linked 16:9 and 9:16 creative variants while keeping identity, format, and approval state visible.',
    audience: 'Creators · Social teams · Media operations',
    category: 'Campaign production',
    tint: 'bg-tint-rose',
    image: '/media/solutions/campaign-assets.webp',
    imageAlt:
      'Kition table generating linked landscape and vertical video thumbnail variants from messages, portraits, content types, and emotions',
    imagePosition: 'left',
    layout: 'wide',
    copy: {
      title: 'Generate multi-format campaign assets in batches',
      tagline: 'One content brief, several platform-ready creative options, one review queue.',
      hero:
        'Create one row per story, attach the portrait, choose the content type and intended emotion, then generate landscape and vertical titles with matching visual variants. The brief, settings, outputs, and approval state stay together.',
      who:
        'Content creators, social teams, media operations, agencies, and any group producing repeated creative variants for several channels.',
      problem:
        'Creating channel variants one prompt at a time makes it hard to preserve identity, title accuracy, format constraints, and review status. The creative files arrive, but the production state disappears into chat history and download folders.',
      solution:
        'Kition turns each content idea into a structured record. AI text fields create format-specific titles, image fields generate the matching assets, and table views expose the source message, visual references, outputs, and status side by side. You can compare, regenerate, approve, and hand off at row level.',
      input: 'A specific key message, one portrait, the content type, and the intended emotion.',
      output: 'Landscape and vertical titles plus multiple 16:9 and 9:16 visual variants per row.',
      workflow: [
        {
          title: 'Create the content queue',
          body: 'Use one row per story so the message, owner, channel, due date, and review state are explicit.',
        },
        {
          title: 'Add identity and intent',
          body: 'Attach the portrait and choose the content category, emotional direction, and optional layout controls.',
        },
        {
          title: 'Generate every format',
          body: 'Text fields produce separate landscape and vertical titles; image fields create matching variants for both aspect ratios.',
        },
        {
          title: 'Compare and approve',
          body: 'Review the variants in the same row, regenerate only weak fields, and trigger publishing steps after approval.',
        },
      ],
      review: [
        'Confirm the same recognizable person is preserved across every image.',
        'Check that the intended title appears once and remains readable at mobile size.',
        'Verify vertical compositions avoid platform interface zones and contain no extra logos.',
      ],
      outcomes: [
        'Creative production becomes a visible queue instead of a folder of downloads',
        'Landscape and vertical assets stay connected to the same brief',
        'Regeneration happens per field without losing approved work',
        'Status, owner, and publish date can live beside the assets',
      ],
    },
  },
  {
    slug: 'business-reporting',
    kit: 'table',
    label: 'Analyze business data and draft the report',
    teaser:
      'Keep operating metrics in a typed table, let the Agent calculate and explain the trend, then save the analysis as an editable management document.',
    audience: 'Operations · Finance · Leadership reporting',
    category: 'Business intelligence',
    tint: 'bg-tint-lavender',
    kits: ['table', 'doc'],
    imageAlt: 'Kition table and doc kits',
    imagePosition: 'left',
    layout: 'full',
    copy: {
      title: 'Move from operating data to a decision-ready report',
      tagline: 'The table preserves the numbers. The document preserves the reasoning.',
      hero:
        'Put revenue, cost, margin, collections, receivables, or any operating metrics into a typed Kition table. The Agent can inspect the schema and records, calculate comparisons, identify risks, and write the analysis into a Markdown report in the same workspace.',
      who:
        'Founders, operators, finance teams, business analysts, and managers preparing recurring reviews from a stable set of metrics.',
      problem:
        'Business reviews often split the numbers from the narrative. A spreadsheet holds the data, slides hold the explanation, and a chat tool drafts generic commentary from a pasted sample. Updating the report means rebuilding the context and checking calculations again.',
      solution:
        'Kition keeps structured metrics and the management narrative side by side. The Agent reads the actual table, performs the requested comparisons, and saves the result as a project document. Future reporting periods reuse the same fields, calculation logic, and report structure instead of starting from zero.',
      input: 'A typed table of operating metrics plus the questions leadership needs answered.',
      output: 'A reviewable analysis with comparisons, risks, and next actions grounded in the table.',
      workflow: [
        {
          title: 'Model the operating data',
          body: 'Create explicit fields for periods, values, units, categories, owners, and any formula-driven metrics.',
        },
        {
          title: 'Ask decision-level questions',
          body: 'Prompt the Agent to compare periods, explain variance, flag risk, and state where the available data is insufficient.',
        },
        {
          title: 'Save the reasoning',
          body: 'Write the analysis into a Markdown report with the relevant table values, caveats, conclusions, and recommended actions.',
        },
        {
          title: 'Repeat next period',
          body: 'Add the next records and rerun the same reporting pattern while preserving the previous documents and assumptions.',
        },
      ],
      review: [
        'Recalculate important ratios and period comparisons before sharing the report.',
        'Check that units, currencies, forecasts, and actuals are labeled correctly.',
        'Keep unsupported explanations framed as hypotheses rather than facts.',
      ],
      outcomes: [
        'The narrative stays grounded in the current table',
        'Recurring reports reuse the same structure and review process',
        'Assumptions and caveats remain visible in the final document',
        'Leaders receive a deliverable instead of a transient AI answer',
      ],
    },
  },
  {
    slug: 'receipt-images-to-structured-table',
    kit: 'table',
    label: 'Convert receipt images into a structured review table',
    teaser:
      'Keep each source image beside extracted merchant, address, category, JSON, and OCR text so incomplete values remain correctable.',
    audience: 'Receipt archives · Finance operations · OCR review',
    category: 'Table workflow',
    tint: 'bg-tint-mint',
    image: '/media/solutions/receipt-ocr.webp',
    imageAlt:
      'Kition receipt images beside extracted merchant, category, structured data, and OCR text',
    imagePosition: 'left',
    layout: 'standard',
    copy: {
      title: 'Convert receipt images into a structured review table',
      tagline: 'One source image, one traceable record, one visible correction step.',
      hero:
        'Start with receipt attachments, run the configured extraction fields only for the selected rows, and review merchant, address, category, structured values, and full OCR text beside the original image.',
      who:
        'Bookkeepers, finance operators, assistants, and small businesses that need searchable receipt records without losing the source evidence.',
      problem:
        'A folder of receipt images is difficult to search, while standalone OCR output is easy to separate from the file it came from. Errors then move downstream without a clear review surface.',
      solution:
        'Kition keeps one receipt per row. The attachment remains visible, extracted fields can be corrected directly, and incomplete records stay in the same queue instead of disappearing behind a failed batch.',
      input: 'Receipt image attachments and a defined schema for the fields the reviewer needs.',
      output: 'Traceable table records with source images, extracted values, structured JSON, OCR text, and visible incomplete rows.',
      workflow: [
        {
          title: 'Create one record per receipt',
          body: 'Attach each source image once and preserve a stable file name so the output remains traceable.',
        },
        {
          title: 'Run selected extraction fields',
          body: 'Generate only the merchant, address, category, structured, or OCR cells required for the current review.',
        },
        {
          title: 'Compare with the source',
          body: 'Check currency, vendor, dates, tax, totals, and ambiguous text against the actual image.',
        },
        {
          title: 'Approve or retain as incomplete',
          body: 'Correct reliable values and keep malformed receipts in a visible review state without blocking valid rows.',
        },
      ],
      review: [
        'Require exactly one table record per source receipt.',
        'Verify financial values against the image before export.',
        'Do not allow one malformed receipt to invalidate the completed rows.',
      ],
      outcomes: [
        'Receipt images become searchable records',
        'Source evidence remains attached to extracted values',
        'Incomplete rows stay visible for correction',
        'Approved records can be filtered or exported',
      ],
    },
  },
  {
    slug: 'generate-product-copy-and-images-from-table',
    kit: 'table',
    label: 'Generate product copy and images from one table row',
    teaser:
      'Use a structured concept as the source for design candidates, product imagery, style direction, and channel-specific launch copy.',
    audience: 'Product concepts · Creative production · Launch assets',
    category: 'AI field workflow',
    tint: 'bg-tint-peach',
    image: '/media/solutions/product-asset-pipeline.webp',
    imageAlt:
      'Kition product concept row connected to generated design, lifestyle, style-board, and launch-copy outputs',
    imagePosition: 'center',
    layout: 'wide',
    copy: {
      title: 'Generate product copy and images from one structured table row',
      tagline: 'Keep every downstream asset connected to the same reviewed concept.',
      hero:
        'Write one concrete product concept, generate design candidates before dependent assets, and keep orthographic views, feature imagery, lifestyle shots, a style board, and channel copy attached to the source row.',
      who:
        'Product designers, ecommerce teams, creative studios, and founders developing several related assets from one brief.',
      problem:
        'One-prompt-at-a-time generation loses the relationship between the original constraints and later outputs. Copy can describe a different product than the images, and regenerated assets drift in style.',
      solution:
        'A Kition table makes the concept the source of truth. Each AI field has an explicit job, outputs remain attached to the row, and reviewers can compare visual continuity and unsupported claims before selecting deliverables.',
      input: 'A product concept with form, materials, audience, interaction, and explicit exclusions.',
      output: 'Connected design candidates, product views, launch images, style direction, and edited channel copy.',
      workflow: [
        {
          title: 'Write a constrained concept',
          body: 'State the product form, materials, interaction, audience, and details that generated assets must not add.',
        },
        {
          title: 'Generate the design candidates',
          body: 'Run the upstream design field first and reject concepts that violate the source brief.',
        },
        {
          title: 'Create dependent assets',
          body: 'Generate orthographic, feature, lifestyle, and style-board outputs while keeping the selected design consistent.',
        },
        {
          title: 'Edit the launch copy',
          body: 'Remove unsupported performance claims and make the channel copy match the reviewed visual direction.',
        },
      ],
      review: [
        'Check that every output belongs to the intended concept row.',
        'Treat generated images as concept assets, not engineering evidence.',
        'Verify every factual product claim before publication.',
      ],
      outcomes: [
        'One brief drives a connected asset system',
        'Visual and copy outputs remain traceable',
        'Review happens at the row and field level',
        'Approved assets are easier to reuse',
      ],
    },
  },
  {
    slug: 'generate-youtube-thumbnails-in-batch',
    kit: 'table',
    label: 'Generate YouTube and TikTok thumbnails in a reviewable batch',
    teaser:
      'Keep source portraits, video messages, emotion, layout, titles, and landscape and vertical image variants together.',
    audience: 'Video creators · Social media · Creative review',
    category: 'Batch creative',
    tint: 'bg-tint-sky',
    image: '/media/solutions/campaign-assets.webp',
    imageAlt:
      'Kition batch thumbnail workflow with landscape and vertical creative variants',
    imagePosition: 'center',
    layout: 'standard',
    copy: {
      title: 'Generate YouTube and TikTok thumbnails in a reviewable batch',
      tagline: 'Create multiple formats without losing the message or source portrait.',
      hero:
        'Put one video idea in each row, attach a portrait you are permitted to use, set emotion and layout constraints, then generate separate titles and image variants for 16:9 and 9:16 review.',
      who:
        'Creators, educators, small media teams, and marketers preparing the same content for landscape and vertical platforms.',
      problem:
        'Batch creative becomes chaotic when prompts, portraits, titles, and exported files live in separate tools. It becomes hard to tell which image came from which message or which variant was approved.',
      solution:
        'Kition preserves the brief and all generated outputs in the same row. Format-specific titles are separate, rejected variants remain distinguishable, and a reviewer can check likeness and legibility before publishing.',
      input: 'A video message, authorized portrait, content type, target emotion, layout, and hook strength for each record.',
      output: 'Separate landscape and vertical titles plus reviewable image variants attached to the correct source row.',
      workflow: [
        {
          title: 'Define the message',
          body: 'Write the specific promise of the video rather than a generic topic label.',
        },
        {
          title: 'Attach an authorized portrait',
          body: 'Keep the source image in the same row and confirm the right to use it.',
        },
        {
          title: 'Generate per format',
          body: 'Run landscape and vertical title and image fields separately so each output has an explicit destination.',
        },
        {
          title: 'Review at final size',
          body: 'Check likeness, text legibility, crop, orientation, platform policy, and the selected deliverable.',
        },
      ],
      review: [
        'Confirm portrait rights and acceptable likeness.',
        'Check title legibility at actual thumbnail size.',
        'Keep rejected variants separate from the approved file.',
      ],
      outcomes: [
        'The brief stays attached to every variant',
        'Landscape and vertical outputs remain distinct',
        'Review criteria become explicit',
        'Approved files are easier to hand off',
      ],
    },
  },
  {
    slug: 'build-simple-client-crm',
    kit: 'table',
    label: 'Build a simple client CRM with separate quote tracking',
    teaser:
      'Track relationship stage, services, value, health, owner, follow-up, and quote state without collapsing everything into one table.',
    audience: 'Consultants · Freelancers · Small service teams',
    category: 'CRM operations',
    tint: 'bg-tint-lavender',
    kits: ['table'],
    imageAlt: 'Kition table kit',
    imagePosition: 'left',
    layout: 'standard',
    copy: {
      title: 'Build a simple client CRM with separate quote tracking',
      tagline: 'Keep relationship state and commercial documents connected, but not confused.',
      hero:
        'Use one table for companies, contacts, stage, value, services, health, ownership, and follow-up, and a second table for quote amount, status, dates, and responsibility.',
      who:
        'Freelancers, consultants, studios, and small service teams that need a local client system without enterprise CRM overhead.',
      problem:
        'A single spreadsheet often mixes prospects, active clients, relationship notes, and quote status. Follow-ups disappear, while a sent quote can be mistaken for a healthy active relationship.',
      solution:
        'Kition separates Clients and Quotes inside one workspace. The team can review relationship health and next action independently from the status and validity of a commercial quote.',
      input: 'Authorized client records, stages, services, owners, follow-up dates, relationship health, and quote metadata.',
      output: 'Two connected operational tables with focused views for proposals, active clients, weak health, and overdue follow-up.',
      workflow: [
        {
          title: 'Define the client lifecycle',
          body: 'Choose stages that match the real service process and avoid unnecessary enterprise terminology.',
        },
        {
          title: 'Add the minimum relationship data',
          body: 'Record contact, owner, services, value, health, and next follow-up without collecting irrelevant sensitive data.',
        },
        {
          title: 'Track quotes separately',
          body: 'Keep amount, status, sent date, validity, and owner in the Quotes table.',
        },
        {
          title: 'Review weekly',
          body: 'Use views for overdue follow-up, proposal-stage clients, active accounts, and weak relationship health.',
        },
      ],
      review: [
        'Every active relationship needs an owner and next action.',
        'Quote status must not replace client stage.',
        'Notes should contain only necessary business context.',
      ],
      outcomes: [
        'Client and quote state remain understandable',
        'Overdue follow-ups become visible',
        'Small teams avoid unnecessary CRM complexity',
        'Local records remain editable and portable',
      ],
    },
  },
  {
    slug: 'create-mind-map-for-research',
    kit: 'board',
    label: 'Create a research mind map that separates facts from ideas',
    teaser:
      'Use distinct branches for source-backed findings, possible directions, and unresolved questions before writing the brief.',
    audience: 'Research planning · Product discovery · Writing',
    category: 'Whiteboard planning',
    tint: 'bg-tint-sky',
    imageAlt: 'A mind map on a Kition board',
    kits: ['board'],
    imagePosition: 'center',
    layout: 'standard',
    copy: {
      title: 'Create a research mind map that separates facts from ideas',
      tagline: 'Keep evidence, hypotheses, and unknowns visually distinct.',
      hero:
        'Start from Board’s mind map preset (Insert > From preset), name one focused research question, and place sourced findings, possible directions, and unresolved questions on separate branches.',
      who:
        'Researchers, product teams, writers, students, and facilitators exploring a question before committing to a report or outline.',
      problem:
        'Early research maps often mix observed facts with attractive ideas. Once the visual becomes the outline, unsupported assumptions can move into the final brief as if they were evidence.',
      solution:
        'The preset starts with a central topic and separate Research, Ideas, and Open questions branches. Important factual nodes can point back to source notes or documents in the same project.',
      input: 'One specific research question, source-backed findings, early hypotheses, and unresolved questions.',
      output: 'An editable whiteboard map with clear branches and handoff points to source notes and the final document.',
      workflow: [
        {
          title: 'Narrow the central question',
          body: 'Use one decision or research question rather than a broad topic label.',
        },
        {
          title: 'Add sourced findings',
          body: 'Place observed facts under Research and link important claims to source notes.',
        },
        {
          title: 'Separate ideas and questions',
          body: 'Keep hypotheses under Ideas and unresolved work under Questions.',
        },
        {
          title: 'Create the written handoff',
          body: 'Move accepted structure into a brief without losing the source links and open questions.',
        },
      ],
      review: [
        'Every factual claim must point to a source note.',
        'Ideas must not be phrased as established facts.',
        'Unanswered questions must remain visible at handoff.',
      ],
      outcomes: [
        'Research scope becomes visible',
        'Facts and hypotheses remain distinct',
        'Unknowns are not hidden',
        'The map can feed a sourced brief',
      ],
    },
  },
  {
    slug: 'map-approval-process-with-flowchart',
    kit: 'board',
    label: 'Map an approval process with a visible revision loop',
    teaser:
      'Turn a vague review policy into editable start, action, decision, revision, and finish states with labeled yes and no paths.',
    audience: 'Operations · Editorial review · Process design',
    category: 'Whiteboard workflow',
    tint: 'bg-tint-lavender',
    imageAlt: 'A flowchart on a Kition board',
    kits: ['board'],
    imagePosition: 'left',
    layout: 'standard',
    copy: {
      title: 'Map an approval process with a visible revision loop',
      tagline: 'Show what happens after yes, no, and revision instead of hiding it in prose.',
      hero:
        'Use Board’s flowchart preset (Insert > From preset) to define the process boundary, the work being reviewed, one observable decision, a correction loop, and a finish state.',
      who:
        'Operations teams, product managers, support leads, and editorial teams documenting a repeatable approval process.',
      problem:
        'A written policy may say that work is reviewed and revised without identifying who decides, what approval means, or where rejected work returns. Teams then invent the process during each run.',
      solution:
        'The flowchart preset makes the yes path, no path, and revision loop visible. Native shapes and connectors remain editable, and the diagram can be reviewed with the people who actually perform the process.',
      input: 'A start event, work step, yes-or-no approval condition, revision instruction, and observable finish state.',
      output: 'An editable five-node flowchart with labeled branches and a visible return path.',
      workflow: [
        {
          title: 'Define the boundary',
          body: 'Write an observable start and finish rather than vague labels such as process begins and done.',
        },
        {
          title: 'Name the review work',
          body: 'Describe what the reviewer checks and what evidence is available.',
        },
        {
          title: 'Write one answerable decision',
          body: 'Phrase the diamond as a question with explicit yes and no outcomes.',
        },
        {
          title: 'Keep revision visible',
          body: 'Connect the no path through a correction step and back to the correct review node.',
        },
      ],
      review: [
        'The decision must be answerable with yes or no.',
        'The revision loop must return to the intended review step.',
        'The diagram must not be described as an executable workflow.',
      ],
      outcomes: [
        'Approval criteria become discussable',
        'Rejected work has a defined return path',
        'The finish state becomes observable',
        'The process can later inform automation',
      ],
    },
  },
  {
    slug: 'ai-table-generator',
    kit: 'table',
    label: 'AI table generator: turn text or a spreadsheet into a typed table',
    teaser:
      'Describe the table you need, paste a list, or import a CSV or Excel sheet, and let the Agent build typed fields, records, and views you can keep editing.',
    audience: 'Operations · Research · Small teams',
    category: 'Structured data',
    tint: 'bg-tint-mint',
    imageAlt: 'A typed table in the Kition Table kit',
    kits: ['table'],
    imagePosition: 'left',
    layout: 'standard',
    copy: {
      title: 'AI table generator: turn text or a spreadsheet into a typed table',
      tagline: 'Generate a table you can keep working in, not a one-off grid of text.',
      hero:
        'Ask the Agent for a table in plain words, paste a list, or import a CSV, TSV, or Excel sheet. Kition builds a .ktable file with typed fields, records, and views, and you can export it as CSV or Markdown.',
      who:
        'Anyone who needs a clean table fast: a task tracker from meeting notes, a lead list from a spreadsheet, an inventory from a pasted list, or a comparison for a report.',
      problem:
        'Most AI table generators return a block of text or a picture of a table. The columns have no types, dates and numbers do not sort, and the next change means generating the whole table again.',
      solution:
        'In Kition the Agent works on a real table through the same commands as the editor: it adds fields with a type (text, number, date, single select, checkbox, URL and more), adds and edits records, and creates grid, kanban, gallery, or calendar views. A table check then reports problems such as values a field cannot show or empty required fields.',
      input: 'A description of the columns you need, a pasted list or notes, or a CSV, TSV, XLSX, XLSM, or ODS file.',
      output: 'An editable .ktable with typed fields, records, and views, plus an optional CSV or Markdown export written next to it.',
      workflow: [
        {
          title: 'Describe the table or bring the data',
          body: 'Tell the Agent what one row stands for and which columns you need, or import a spreadsheet: Kition shows the sheet, rows, fields, and sample values first and guesses each column’s type, which you can change before importing.',
        },
        {
          title: 'Let the Agent fill and shape it',
          body: 'The Agent adds typed fields and records. To fill a column for every row, add an AI field that generates, summarizes, extracts, translates, or classifies from other fields.',
        },
        {
          title: 'View it the way you work',
          body: 'Add a filtered grid, a kanban by status, a gallery with cover images, or a calendar by date; each view keeps its own filters, sort, and grouping.',
        },
        {
          title: 'Check and export',
          body: 'Run the table check, fix what it reports, and export the table shown as CSV for other apps or as Markdown for a document.',
        },
      ],
      review: [
        'Every column has the type its values need, so numbers and dates sort correctly.',
        'Values the Agent extracted or generated are checked against the source before the table is shared.',
        'The table check reports no broken links, formula errors, or empty required fields.',
      ],
      outcomes: [
        'A table you can keep editing instead of regenerating',
        'Typed columns that sort, filter, and chart correctly',
        'Several views of the same records',
        'CSV and Markdown exports for other tools',
      ],
    },
  },
]

const LEGACY_USE_CASE_ALIASES: Record<string, string> = {
  // Vector and Layout left the sites on 2026-12-28.
  'edit-vector-artwork': 'posters-in-every-size',
  'lay-out-pages': 'posters-in-every-size',
  writers: 'campaign-assets',
  researchers: 'research-to-report',
  developers: 'document-review',
  consultants: 'document-review',
  pms: 'business-reporting',
  students: 'research-to-report',
  teams: 'build-simple-client-crm',
  'email-operations': 'build-simple-client-crm',
  'content-idea-to-publishing-queue': 'build-simple-client-crm',
  'normalize-email-domain-and-phone-number': 'build-simple-client-crm',
  agencies: 'product-asset-pipeline',
}

export function getUseCase(slug: string) {
  const canonicalSlug = LEGACY_USE_CASE_ALIASES[slug] ?? slug
  return USE_CASES.find((useCase) => useCase.slug === canonicalSlug)
}

/** A use case's address: /use-cases/<kit>/<slug>. */
export function useCasePath(useCase: Pick<UseCase, 'kit' | 'slug'>) {
  return `/use-cases/${useCase.kit}/${useCase.slug}`
}

/** The list of one kit's use cases: /use-cases/<kit>. */
export function useCaseKitPath(kit: string) {
  return `/use-cases/${kit}`
}

/** The kits that have at least one use case, in the fixed kit order of content/kits/kits.ts. */
export function useCaseKits() {
  return KITS.map((kit) => kit.id).filter((id) => USE_CASES.some((useCase) => useCase.kit === id))
}

/** One kit's use cases, in catalogue order. */
export function useCasesForKit(kit: string) {
  return USE_CASES.filter((useCase) => useCase.kit === kit)
}

export function useCasesForLocale() {
  return USE_CASES.map((useCase) => ({
    slug: useCase.slug,
    kit: useCase.kit,
    label: useCase.label,
    teaser: useCase.teaser,
    audience: useCase.audience,
    category: useCase.category,
    tint: useCase.tint,
    image: useCase.image,
    kits: useCase.kits,
  }))
}
