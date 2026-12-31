import type { DocPage } from './types'
import { guide } from './guide'

/** Design and Music at the commits Kition Desktop 0.2.2026123007 ships (kits/kits.lock.json). */
const D = 'kition-design@273d4972'
const M = 'kition-music@0e0bb1d8'
const createMenu = { label: 'Create menu groups', path: 'kits/menu.json' }

export const DOCS_KIT_NEXT: DocPage[] = [
  // ---------------------------------------------------------------- Design
  guide({
    path: 'kits/design/get-started', group: 'design', title: 'Make a poster, a cover or a social post with the Design kit',
    summary: 'Pick a size, write on the page, add shapes, pictures and a QR code, and keep your colors and text styles in one place. A design is a .kdesign file whose words and shapes stay editable.',
    body: [
      { heading: 'What the Design kit is for', paragraphs: [
        'Design makes finished pictures with words in them: posters, covers, social posts, banners and cards. A design is a `.kdesign` file in your workspace. A page can have any size up to 20,000 units a side, and everything on a page is a layer: texts, shapes, pictures, QR codes and frames. Words stay words, so a new date is a text edit, not a new picture.',
        'For websites and apps with components and clickable screens, use [Mockup](/docs/kits/mockup/get-started). To retouch or combine photos, use [Photo](/docs/kits/photo/get-started).',
      ] },
      { heading: 'Make your first poster', steps: [
        'Choose **New page** (+) in the sidebar and pick **Design** in the **Design** group. Kition creates **Untitled design.kdesign** and opens it.',
        'Under **What are you making?**, take a ready design (a poster, a logo, a post, a cover, an invitation or a business card) and change its words, or begin with an empty page and pick its size, such as a square post, a story, an article cover or a link picture. **Begin with this page** keeps the 1080 × 1440 page; for any other size, set its **Width** and **Height** under **More settings**.',
        'Choose the Text tool (**T**), click on the page and write the heading. Press Escape when you are done.',
        'Set the font, size, color, bold and alignment in the bar over the page. **More settings** opens all the others, such as the weight and the line spacing.',
        'Add a shape (Rectangle **R**, Ellipse **O**, Line **L**, or **Insert › Shape** for triangles, stars, hearts and arrows) and a picture (**Insert › Image**).',
        'For the date, the place and other facts, draw a frame (**F**) and put the texts in it. Under **More settings**, set **Layers lie** to **In a column** and **Height follows** to **What is in it**: when a text gets longer, the frame makes room.',
        'Design saves by itself a moment after each change.',
      ] },
      { heading: 'Main areas', table: { caption: 'The Design window', headers: ['Area', 'What is there'], rows: [
        ['Menus', 'File, Edit, Insert, Page, Arrange, View'],
        ['Side panel', '**Designs** (ready designs), **Style** (the same words in another arrangement or other colors), **Text**, **Elements** (shapes, icons, a frame, a QR code), **Pictures** and **Layers**, to choose, rename, hide, lock and reorder them'],
        ['Canvas', 'The page. Drag a layer to move it; guides show when it is in line with another'],
        ['Bar over the page', 'The settings people use most for what is selected; **More settings** opens a panel with everything else: position and size, line, corners, shadow and blend mode'],
        ['Pages', 'The pages of the design, with **New page** and **Another size…**'],
      ] } },
      { heading: 'Brand colors and text styles', paragraphs: [
        'Save a color as a brand color and a text\'s look as a text style (**Save as a text style**). Layers that use them follow: change the color or the style once, and every page changes. What you set on one text itself stays its own.',
      ] },
      { heading: 'What it does not do yet', bullets: [
        'There are no comments and no live co-editing.',
        'PSD and PowerPoint files do not come in as layers. Save them as PDF or PNG: those come in as pictures.',
        'Emoji are not drawn: each is an empty box. The fonts that come with the kit have no Chinese serif and no letters for Arabic, Hebrew, Thai or the scripts of India; those need a font installed on your computer.',
        'A line has no arrowheads; the arrow is a shape. A picture is cut with numbers, not by dragging its edges.',
        'Two fingers on a touch screen do not zoom.',
      ] },
    ],
    related: ['kits/design/sizes', 'kits/design/export', 'kits/design/agent', 'kits/overview'],
    sources: [
      createMenu,
      { label: 'Design kit overview', path: `${D}:README.md` },
      { label: 'Design kit gaps', path: `${D}:docs/gaps.md` },
      { label: 'Menus and keys', path: `${D}:web/src/menus.ts` },
      { label: 'Editor strings (sizes, tools)', path: `${D}:web/src/strings/shell.ts` },
      { label: 'Panel strings', path: `${D}:web/src/strings/panels.ts` },
      { label: 'Start, side panel and bar strings', path: `${D}:web/src/strings/make.ts` },
    ],
  }, 1),
  guide({
    path: 'kits/design/sizes', group: 'design', title: 'Make one design in several sizes',
    summary: 'Another size makes a square post, a story or a banner from a finished page. The new pages follow the first: a word or a color changed there changes on all of them, until you change it on one.',
    body: [
      { heading: 'One design, several sizes', paragraphs: [
        'A campaign needs the same design as a poster, a square post, a story and the picture of a link. In Design these are pages of one `.kdesign` file. A page made with **Another size** follows the page it came from: its words, colors and pictures are the first page\'s, placed anew for the new shape.',
      ] },
      { heading: 'Add sizes', steps: [
        'Finish one page first.',
        'Choose **Page › Another size**. The new sizes are made from the page you are on. If that page is itself another size, they are made from the page it follows.',
        'Choose as many sizes as you need. Sizes the design has already say **Already there**. For any other, enter a width and height under **Your own size**.',
        'Click **Make … sizes**. The new pages come after the others, and each says which page it follows.',
        'Look at each new page. If Kition says **Look over the new sizes: some of their layers may need to be moved**, the shape is very different from the first page.',
      ] },
      { heading: 'What follows and what does not', table: { caption: 'How a size follows its first page', headers: ['You change', 'What happens'], rows: [
        ['A word or a color on the first page', 'It changes on every size'],
        ['The place or size of a layer on another size', 'It is that page\'s own; the words still follow'],
        ['A word on another size', 'It is that page\'s own from then on, and no longer follows'],
        ['A layer hidden on a small size', 'It stays on the others'],
      ] } },
      { heading: 'Change a word everywhere', paragraphs: [
        '**Edit › Replace…** (Cmd/Ctrl+Alt+F) finds a word on every page and replaces it without changing anything else, also where a page has words of its own.',
        'Another size places and scales what is there. It does not shorten your words: if a text is too small on the smallest page, shorten it there. Open the smallest export at its real size before you publish it.',
      ] },
    ],
    related: ['kits/design/get-started', 'kits/design/export', 'kits/design/agent'],
    sources: [
      { label: 'Design kit overview', path: `${D}:README.md` },
      { label: 'Other sizes, in the guide for agents', path: `${D}:agent/guide.md` },
      { label: 'Editor strings (sizes)', path: `${D}:web/src/strings/shell.ts` },
      { label: 'Design kit gaps', path: `${D}:docs/gaps.md` },
    ],
  }, 2),
  guide({
    path: 'kits/design/export', group: 'design', title: 'Export a design as PNG, JPEG, SVG or PDF, and bring files in',
    summary: 'File › Export writes this page, all pages or the selected layers as PNG, JPEG, SVG or PDF. SVG files come into a design as layers; PDF, AI and pictures come in as pictures.',
    body: [
      { heading: 'Export a design', steps: [
        'Choose **File › Export** and a format: **PNG**, **JPEG**, **SVG** or **PDF**.',
        'Choose **This page**, **All pages** or **Selection**. For a PNG or an SVG there is also **No background**: the page you are on, without its own color.',
        'For a picture set its **Size**, 2 for twice as many pixels, and for a JPEG its **Quality**.',
        'Export. The design itself is not changed.',
      ] },
      { heading: 'Which format to choose', table: { caption: 'Design export formats', headers: ['Format', 'Use it for', 'Keep in mind'], rows: [
        ['PNG', 'Posts, covers, anything on a screen', 'Keeps transparency'],
        ['JPEG', 'Pictures with photos, smaller files', 'No transparency'],
        ['SVG', 'Drawings for a website or another program', 'One file a page'],
        ['PDF', 'Handing on, printing on an office printer', 'The page\'s own size, without bleed, crop marks or CMYK'],
        ['.kdesign', 'Further editing', 'Saved by itself. To give it to someone, use **File › Send a Copy…**, which puts its pictures with it'],
      ] } },
      { heading: 'Bring files in', paragraphs: [
        '**File › Import** brings a file into the open design. An `.svg` comes in as layers you can change; parts with a mask, a filter or a pattern become a picture of themselves, and some words become shapes. A drawing of more than 5,000 layers comes in as one picture, and a picture the `.svg` only links to is left out. A `.pdf`, and an `.ai` saved with its PDF, comes in as a picture for each page, so its words cannot be changed. PNG, JPEG, WebP and GIF files are pictures. An `.svg` you open from the sidebar opens in Design itself and stays an `.svg` with one page; only what you change in it is written anew.',
        'When a font of the file is not here, Kition names it and another stands in.',
      ] },
      { heading: 'QR codes', paragraphs: [
        'Scan a QR code from the exported picture before you print it. The check reports a code that is too small, too pale or covered, but it does not read the code back.',
      ] },
    ],
    related: ['kits/design/get-started', 'kits/design/sizes', 'kits/save-and-export'],
    sources: [
      { label: 'Design kit manifest (exports)', path: `${D}:kit.json` },
      { label: 'Exports in the editor', path: `${D}:web/src/exports.ts` },
      { label: 'Editor strings (exports, imports)', path: `${D}:web/src/strings/shell.ts` },
      { label: 'Design kit gaps', path: `${D}:docs/gaps.md` },
    ],
  }, 3),
  guide({
    path: 'kits/design/agent', group: 'design', title: 'Ask the agent to make a poster and its other sizes',
    summary: 'In the Design kit the agent makes a whole design in one step, looks at a picture of it, mends what the check reports, makes the other sizes and exports them. You can go on editing every word and shape.',
    body: [
      { heading: 'How the agent works in Design', paragraphs: [
        'The agent works on the same `.kdesign` file with the kit\'s own commands. It writes the words and names an arrangement and a look, and `page.compose` makes a finished page of them; what no arrangement has, such as more texts, shapes, pictures and frames, it adds in the same run. If a step of it fails, Kition takes the steps before it back where it can, and the agent is told what stayed, or that it is not known. Then it runs the check, looks at a picture of the page and mends what is wrong.',
        'What it makes are layers, not a picture: you can change a word by hand afterwards.',
      ] },
      { heading: 'Say what must be exact', paragraphs: [
        'Give the agent the exact words, the date, the place, the size and who it is for, and name the one thing that should be read first. Name the file for each picture you want in it.',
      ] },
      { heading: 'Example requests', table: { caption: 'Requests and the commands they lead to', headers: ['You ask', 'The agent runs'], rows: [
        ['"Make a poster for the autumn market, 10 October, Pier 3"', '`arrangement.list`, then `page.compose` with your words'],
        ['"Also as a square post and a story"', '`page.adapt` for each size'],
        ['"The date is 17 October now"', '`edit.replace` on every page'],
        ['"Use our green #1F5C45"', '`swatch.set`: everything with that color follows'],
        ['"Add a QR code to the sign-up page"', '`code.add`, then the check'],
        ['"Export every size as PNG"', 'An export of each page to a new `.png`'],
      ] } },
      { heading: 'What the check reports', bullets: [
        '**To mend**: words cut off or covered, a QR code a camera cannot read, a missing picture, placeholder words that are still there.',
        '**To look at**: low contrast, words too small for a phone, a soft picture, a missing font, layers outside the page, a layer missing on another size.',
        '**Advice**: a weak heading, uneven spacing, more than three fonts, many colors, a color that is not the brand\'s.',
      ] },
      { heading: 'Edit directly or draft first', paragraphs: [
        'With **Draft first**, the agent works in a draft and your design stays as it is until you merge it. See [Review the agent\'s changes](/docs/agent/review-changes).',
      ] },
    ],
    related: ['kits/design/get-started', 'kits/design/sizes', 'agent/review-changes'],
    sources: [
      { label: 'Design kit guide for agents', path: `${D}:agent/guide.md` },
      { label: 'Design check codes', path: `${D}:agent/checks.json` },
      { label: 'Design kit manifest', path: `${D}:kit.json` },
    ],
  }, 4),

  // ---------------------------------------------------------------- Music
  guide({
    path: 'kits/music/get-started', group: 'music', title: 'Write a song with sections, tracks and patterns in the Music kit',
    summary: 'A .kmusic song has sections, tracks with an instrument, patterns of notes and the clips that play them. Twelve instruments come with the kit, and a song can be made as long as a video.',
    body: [
      { heading: 'What the Music kit is for', paragraphs: [
        'Music writes songs and backing tracks. A song is a `.kmusic` file in your workspace, and it is kept as notes, so you can change a chord, take the drums out of the verse or make it four bars longer. To mix sound under a picture, use [Film](/docs/kits/film/get-started): Music writes, Film mixes.',
        'A **pattern** holds notes. A **clip** plays a pattern on a **track**, again and again when the clip is longer. Change the pattern and every clip that plays it changes; **Make Unique** gives one clip a pattern of its own.',
      ] },
      { heading: 'Write your first song', steps: [
        'Choose **New page** (+) in the sidebar and pick **Music** in the **Media** group. Kition creates **Untitled music.kmusic** and opens it.',
        'Choose a sound to start the song, and add tracks with **Add Track**.',
        'Double-click in a track\'s row to write a pattern there. Draw notes in **Notes**, or click drums in **Steps**.',
        'Drag the end of the clip to repeat the pattern, and move clips where they should play.',
        'Add sections above the tracks and name them, for example Intro, Verse and Ending. For those that may repeat, choose **Repeat to Fit a Length**.',
        'Press Space to listen. **L** turns the loop on and off, **C** the metronome.',
        'Music saves by itself a moment after each change.',
      ] },
      { heading: 'Main areas', table: { caption: 'The Music window', headers: ['Area', 'What is there'], rows: [
        ['Menus', 'File, Edit, View'],
        ['Arrangement', 'The sections, and a row for each track with its clips'],
        ['Notes', 'The notes of the open pattern on a piano roll, with their velocity'],
        ['Steps', 'The drums of a pattern as steps'],
        ['Mixer', 'Volume, pan, mute, solo and sends of each track'],
        ['Sound', 'The instrument of a track, its presets and its effects'],
        ['Automation', 'Values that change over the song, such as the volume'],
      ] } },
      { heading: 'Instruments and recordings', paragraphs: [
        'Eight instruments play recordings of a real one: piano, strings, flute, two-string fiddle, zither, classical guitar, electric bass and drum kit. Four compute their sound: drums, bass, electric piano and synthesizer. A song sounds the same on every computer.',
        'Drop an audio file (WAV, AIFF, MP3, M4A, FLAC or OGG, for example) on the arrangement to play it as it is, or give it to the sampler to play it at the pitch of your notes.',
      ] },
      { heading: 'What it does not do yet', bullets: [
        'It does not record from a microphone and takes no MIDI keyboard. Press **K** to play the chosen track with the letter keys, and **K** again to stop.',
        'There is no singing voice: a song that is sung needs a recording of the singer.',
        'A recording plays at its own speed and pitch. A song holds an hour of recordings at most.',
        'A song with several time signatures is changed by the agent, not by hand.',
        'There are no comments and no live co-editing.',
      ] },
    ],
    related: ['kits/music/export', 'kits/music/agent', 'kits/film/get-started', 'kits/overview'],
    sources: [
      createMenu,
      { label: 'Music kit overview', path: `${M}:README.md` },
      { label: 'Music kit gaps', path: `${M}:docs/gaps.md` },
      { label: 'Menus and keys', path: `${M}:web/src/menus.ts` },
      { label: 'Arrangement strings', path: `${M}:web/src/strings/arrange.ts` },
      { label: 'Notes strings', path: `${M}:web/src/strings/notes.ts` },
      { label: 'Audio files the editor reads', path: `${M}:web/src/recordings/assets.ts` },
    ],
  }, 1),
  guide({
    path: 'kits/music/export', group: 'music', title: 'Export a song as WAV or MIDI, and fit it to a video',
    summary: 'Music writes a song as one WAV, as a WAV for each track, or as a MIDI file. Fit to length repeats or drops whole phrases until the song is as long as your video.',
    body: [
      { heading: 'Make the song as long as the picture', paragraphs: [
        'Run **Fit length** and give the seconds the song should last. Music repeats or drops whole phrases of the sections marked **Repeat to Fit a Length**, and then changes the tempo a little. An intro and an ending stay as they are, so the song still ends on its ending. When it cannot reach the length, it names the lengths it can. The agent does this too: ask it for "42 seconds".',
        'The WAV runs a little longer than that: the last notes and the reverb ring out after the end of the song. When nothing may sound after the picture, fade the end in your film.',
      ] },
      { heading: 'Export', steps: [
        'Listen to the song once from the start.',
        'Choose **File › Export** and **WAV** or **MIDI**.',
        'For a WAV, choose the whole song or a file for each track.',
        'Put the WAV under your film: it carries the song\'s sections and tempo, so a cut can land on a beat.',
      ] },
      { heading: 'Which format to choose', table: { caption: 'Music export formats', headers: ['Format', 'Use it for', 'Keep in mind'], rows: [
        ['WAV', 'A film, a podcast, a finished song', 'The song as it sounds; 512 MB at most for one file'],
        ['WAV for each track', 'Mixing in another program', 'A file for each track or submix that plays into the master'],
        ['MIDI', 'Notes for other music software', 'Notes, tempos, volume and pan; no effects, no automation and no recordings'],
        ['.kmusic', 'Further editing', 'Saved by itself. To give it to someone, use **File › Send a Copy…**, which puts its recordings with it'],
      ] } },
      { heading: 'Bring a MIDI file in', paragraphs: [
        '**File › Import** reads a `.mid` file with its notes, tempos, time signatures, key and markers. When Music cannot have the file\'s tempos or time signatures, it offers to bring in the notes alone, at the tempo of your song. Each track gets the instrument here that is nearest to the one it asks for. You can also drop the file on the editor.',
      ] },
    ],
    related: ['kits/music/get-started', 'kits/music/agent', 'kits/film/export', 'kits/save-and-export'],
    sources: [
      { label: 'Music kit manifest (exports)', path: `${M}:kit.json` },
      { label: 'Exports in the editor', path: `${M}:web/src/exports.ts` },
      { label: 'Music kit overview', path: `${M}:README.md` },
      { label: 'Music kit gaps (MIDI, largest export)', path: `${M}:docs/gaps.md` },
    ],
  }, 2),
  guide({
    path: 'kits/music/agent', group: 'music', title: 'Ask the agent to write a backing track',
    summary: 'In the Music kit the agent writes chords, a bass line, a melody and a beat as notes, fits the song to a length, measures its loudness and exports it. You hear whether it is good.',
    body: [
      { heading: 'How the agent works in Music', paragraphs: [
        'The agent writes the song with the kit\'s own commands: it sets the tempo and the sections, adds tracks with an instrument, writes patterns and places clips, in one run. If a step of it fails, Kition takes the steps before it back where it can, and the agent is told what stayed, or that it is not known. It works with notes, so everything it writes can be changed by hand.',
        'It cannot hear. It looks at a picture of the arrangement and reads loudness, peaks and balance as numbers, which finds faults. Whether the song is good is for you to hear.',
      ] },
      { heading: 'Say what the music is for', paragraphs: [
        'Name the length in seconds, the mood, the instruments and where something should happen, for example "drums come in at 8 seconds". Say what it must not do, such as no melody while someone speaks.',
      ] },
      { heading: 'Example requests', table: { caption: 'Requests and the commands they lead to', headers: ['You ask', 'The agent runs'], rows: [
        ['"A calm 30-second track with piano and soft strings"', '`track.add`, `pattern.add`, `clip.add`, `section.add`, then `song.fit`'],
        ['"Make it 42 seconds"', '`song.fit` with 42 seconds'],
        ['"Softer drums in the chorus"', '`automation.set` on the volume of the drums'],
        ['"Make the second verse different"', '`clip.makeUnique`, then changes to the new pattern'],
        ['"Less like a machine"', '`note.humanize` on the patterns'],
        ['"Is it too loud?"', '`song.measure`, then `track.set`'],
      ] } },
      { heading: 'What the check reports', bullets: [
        'Clips without a pattern, missing recordings, and tracks or a whole song that is silent.',
        'Clipping, and a song that is far too loud or too quiet.',
        'Notes an instrument cannot play, notes that overlap or lie after the end of their pattern, and notes out of the key.',
      ] },
      { heading: 'Edit directly or draft first', paragraphs: [
        'With **Draft first**, the agent works in a draft and your song stays as it is until you merge it. See [Review the agent\'s changes](/docs/agent/review-changes).',
      ] },
    ],
    related: ['kits/music/get-started', 'kits/music/export', 'agent/review-changes'],
    sources: [
      { label: 'Music kit guide for agents', path: `${M}:agent/guide.md` },
      { label: 'Music check codes', path: `${M}:agent/checks.json` },
      { label: 'Music kit manifest', path: `${M}:kit.json` },
    ],
  }, 3),
]
