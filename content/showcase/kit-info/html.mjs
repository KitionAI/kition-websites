// html: what the kit is, for the Info tab of its showcase page (/showcase/html/info). The
// shape and the rules are in index.mjs.

export default {
  id: 'html',
  verb: 'Publish.',
  pitch:
    'Edit a web page as HTML source and see it rendered beside you as you type. The preview comes from a renderer built into the kit, not a browser, so it runs offline and never reaches the network. Your AI can read the page, rewrite it, check it for missing files and script errors, and look at the result.',
  forWho:
    'People who keep single-page HTML files, such as flyers, reports, one-page sites and generated pages, and want an AI to edit them safely.',
  features: [
    {
      title: 'Source and live preview',
      lead: 'Write HTML on the left and see the rendered page on the right.',
      items: [
        'A plain source editor with find and replace, next to a rendered preview of the same page',
        'The preview updates as you type; Cmd/Ctrl+S saves',
        'Undo and redo for every change, from you or your AI',
        'Comment threads on the source text or a spot on the rendered page, kept beside the file, never in it',
        'If the file changes on disk, you choose: keep your edits or load the saved version',
      ],
    },
    {
      title: 'HTML and CSS rendering',
      lead: 'A Rust engine lays out and paints the page without a browser or a GPU.',
      items: [
        'Flexbox, grid (including subgrid and template areas), floats and multi-column layout',
        'Gradients, shadows, borders, blend modes, clip paths, transforms and SVG',
        'Custom properties, cascade layers, :has(), container queries and media queries',
        'Tables, lists, counters, right-to-left text and vertical writing',
        'Bundled fonts for Latin, Chinese, Japanese and Korean, and the fonts installed on your computer when the page names them',
        'CSS animations and transitions, in the preview and in the exported MP4',
      ],
    },
    {
      title: 'Scripts that run in the preview',
      lead: 'JavaScript on the page runs inside the kit, so buttons, timers and canvas drawings show up.',
      items: [
        'Scripts written in the page, including ES modules and import maps',
        'DOM and CSS changes, events, timers and requestAnimationFrame',
        'Canvas 2D drawing: paths, gradients, transforms, clipping, text and images',
        'Click the preview to trigger the page\'s handlers; timers and animations run in real time',
        'Scripts cannot read your files or reach the network, and runaway loops are stopped',
      ],
    },
    {
      title: 'Problems you can see',
      lead: 'A diagnostics line under the preview lists what the page needs and the kit could not do.',
      items: [
        'Linked files that are missing, or outside the page’s folder',
        'Script errors, with the message and line',
        'CSS filter and backdrop-filter effects the renderer does not draw',
      ],
    },
    {
      title: 'Your file stays your file',
      lead: 'The saved page is exactly the source text, nothing added.',
      items: [
        'Saves back byte for byte, including a byte order mark, CRLF line endings and non-ASCII text',
        'Clicks and timers in the preview never change the saved file',
        'Undo is kept per person and per agent, so your AI can take back only its own steps',
      ],
    },
    {
      title: 'Movies and pictures of a page',
      lead: 'Export the page as a video, or draw it with the kition-html program.',
      items: [
        'File > Export writes an MP4 of the whole page, from the moment it loads, with the sound of autoplay audio and video: up to 60 seconds, less for a long page',
        'kition-html render writes a PNG of the page at the size and scale you choose',
        'kition-html preview draws the page in your terminal in true color or ASCII',
        'A dark mode switch and a folder of fonts and images you supply',
        'Reads the page from a file or standard input, up to 16 MiB',
      ],
    },
  ],
  formats: [
    {
      ext: 'html',
      open: true,
      save: true,
      note: 'Saved as the exact source text',
    },
    {
      ext: 'htm',
      open: true,
      save: true,
      note: 'Same as .html',
    },
    { ext: 'mp4', open: false, save: true, note: 'Export only: the page as a video from the moment it loads, with the sound of its autoplay audio and video. Up to 60 seconds, less for a long page.' },
  ],
  prompts: [
    {
      ask: 'Make the headline on index.html dark blue.',
      does: 'Reads the source with `html_inspect`, sends the edited page with `file.setSource`, then runs `html_check` and looks at the preview.',
    },
    {
      ask: 'Add a "Tickets" link under the date on the concert page.',
      does: 'Inserts the link into the source and replaces the page with `file.setSource` as one undo step, leaving the rest untouched.',
    },
    {
      ask: 'poster.html shows a broken image. Fix it.',
      does: '`html_check` names the picture it cannot load; the agent writes the picture into the page as a data: URL, draws one as SVG, or drops the link, and checks again until the list is empty.',
    },
    {
      ask: 'Click the "Show prices" button and tell me what appears.',
      does: 'Runs `preview.click` at the button\'s position and reads the rendered preview; the saved file does not change.',
    },
    {
      ask: 'Undo what you just changed.',
      does: 'Runs `edit.undo`, which takes back the agent\'s last source change and keeps your own edits.',
    },
  ],
  agentChecks: [
    '`html_check` reports linked files it cannot load, script errors, and CSS filters and backdrop filters that are not drawn',
    '`html_inspect` with a preview returns the rendered page, or one element of it, as an image, so the agent can look before it reports back',
    '`preview.click` and `preview.advance` let the agent test buttons and timers without touching the saved file',
    'An agent\'s edits can go to a draft of the page that only you merge or discard',
  ],
  switchingFrom: [],
  limits: [
    'The preview is its own engine, not a browser, and it lays every page out 640 pixels wide, so you cannot see how a page looks on a wide screen',
    'The editor is a plain text editor: no syntax highlighting, no visual drag-and-drop editing',
    'The preview loads linked pictures, stylesheets, scripts and fonts from the page’s own folder and below it, not from above it or from the internet; an agent\'s own preview and check load no linked files at all',
    'You cannot type into the rendered page or open its drop-downs, date and colour inputs are barely drawn, and some browser APIs are missing, such as network requests, Shadow DOM and document.write',
  ],
  faq: [
    {
      q: 'Does the HTML kit use a browser to show the page?',
      a: 'No. It renders the page with its own engine, built in Rust on open-source projects such as Blitz, Stylo and Vello. It needs no browser, GPU or network.',
    },
    {
      q: 'Will it change my HTML when I save?',
      a: 'No. The saved file is the source text you see, byte for byte. Clicking the preview or letting its timers run does not change the file.',
    },
    {
      q: 'Does JavaScript run?',
      a: 'Yes, inside the kit. Scripts, modules, events, timers and canvas drawing run in the preview. They cannot read your files or reach the internet, and each session has limits that stop runaway loops. Some browser APIs are missing.',
    },
    {
      q: 'How close is the preview to a browser?',
      a: 'Close for simple pages, not exact. Some layout and text details differ, and every page is laid out 640 pixels wide. Treat the preview as a draft, and check the page in a browser before you publish it.',
    },
    {
      q: 'How does my AI edit a page?',
      a: 'It reads the whole source, changes it, and writes it back with file.setSource as one undo step. Then it runs the check and looks at the preview. There are no per-element commands; the source is the document.',
    },
    {
      q: 'What does it cost?',
      a: 'The HTML kit is free in the Kition desktop app.',
    },
  ],
  sources: [
    'kition-html web/src/pageFiles.ts (the editor\'s preview loads files from the page\'s folder and below)',
    'kition-html crates/kition-html-kit/src/movie.rs (MP4 with sound)',
    'kition-html README.md',
    'kition-html docs/features/javascript.md',
    'kition-html docs/features/editor.md',
    'kition-html kit.json',
    'kition-html web/src/App.tsx',
    'kition-html agent/guide.md',
    'kition-html agent/checks.json',
    'kition-html docs/writing-format.md',
    'kition-html features.yaml',
    'kition-html docs/gaps.md',
    'kition-html docs/parity/target-app-parity.md',
    'kition-html cases/html.preview.movie/sound/case.yaml',
    'kition-html crates/kition-html-kit/src/lib.rs',
    'kition-html apps/kition-html/src/main.rs',
    'kition-html docs/attribution.md',
  ],
}
