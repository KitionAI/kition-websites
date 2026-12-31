// pdf: what the kit is, for the Info tab of its showcase page (/showcase/pdf/info). The
// shape and the rules are in index.mjs.

export default {
  id: 'pdf',
  verb: 'Mark up.',
  pitch:
    'Kition PDF opens the PDFs you already have and lets you organize pages, edit text, comment, fill forms and redact. Your AI can rotate pages, fill a form or black out every email address, then check the file and look at the result. Most edits are appended to the original file, so what you did not touch stays as it was; a few, such as applying redaction, write the whole file again.',
  forWho: 'People who review, fill, mark up and clean up PDFs, and want their AI to do the repetitive parts.',
  features: [
    {
      title: 'Pages',
      lead: 'Put pages in order and mark them the way a finished document needs.',
      items: [
        'Rotate, delete, move, duplicate and insert blank pages',
        'Rotate only even or odd pages, or only landscape or portrait ones',
        'Set crop, trim, bleed, art and media boxes',
        'Page labels such as i, ii, iii for front matter or A-1, A-2 for an appendix',
        'Headers and footers with page numbers ("Page 1 of n"), dates and Bates numbers',
        'Text watermarks and colour backgrounds, and remove them again',
      ],
    },
    {
      title: 'Read and edit text',
      lead: 'Find, copy and change the text that is already on the page.',
      items: [
        'Replace the words of a line or a whole paragraph, keeping their position, size and colour; you type them in a dialog, not on the page',
        'Restyle a paragraph: font, bold, italic, size, colour, alignment, spacing, width',
        'Click a page to add new text, and change it later; your AI can set it in any font of your computer',
        'Find text, extract it in reading order, or drag to select; Alt-drag selects a column of a table',
        'Move, rotate, flip or delete images, and move several page objects in one step',
        'Export pages as PNG or JPEG pictures, or the document as a Word file, a web page or plain text',
      ],
    },
    {
      title: 'Comments and review',
      lead: 'Mark up a document the way reviewers expect.',
      items: [
        'Sticky notes, highlights, underline and strikeout, text boxes, rectangles, ovals, lines, arrows and ink, each with its tool beside the page',
        'Your AI also adds what the editor has no tool for yet: polygons, clouds, callouts, squiggly and replace-text marks, and stamps such as Approved, Confidential and Sign Here, with name and time if you want',
        'Reply to comments, resolve them, set a review status, mark with a checkmark, lock or hide them',
        'Comments are saved in the PDF as standard comments',
        'Flatten comments into the page so they print and show in any viewer',
      ],
    },
    {
      title: 'Forms and Fill & Sign',
      lead: 'Fill forms, build them, or sign a page that has no fields.',
      items: [
        'Fill text, check box, radio, combo and list fields in one step',
        'Add text, check box, radio, combo, list and button fields, and signature placeholders',
        'Detect the blanks of a printed form and turn them into named fields',
        'Set tab order and field properties, with built-in formats, validation and calculations',
        'Fill & Sign on forms without fields: text, check, cross, dot, line, date, and a typed signature or initials',
      ],
    },
    {
      title: 'Redaction and clean-up',
      lead: 'Remove what should not leave your hands.',
      items: [
        'Mark an area, a phrase, a list of words or whole pages for redaction',
        'Find phone numbers, emails, credit card numbers, SSNs and dates by pattern',
        'Overlay text or U.S. FOIA and Privacy Act codes on the redaction boxes',
        'Applying redaction removes the text, images, vectors, comments and fields underneath, and a verification pass fails the operation if anything readable remains',
        'Remove hidden information, from metadata and attachments to hidden layers and scripts',
      ],
    },
    {
      title: 'Navigation, accessibility and standards',
      lead: 'Make a document easy to move through and ready to hand over.',
      items: [
        'Add bookmarks, or build them from the tagged headings',
        'Add, edit and delete links, or turn every web address in the text into a link',
        'Accessibility check, automatic fixes for language, title and tab order, and alt text for figures',
        'Check a file against PDF/A-2b or PDF/A-3b, and convert it as far as it can be fixed',
        'Measure distance, perimeter and area at a drawing scale',
        'Choose how the file opens: page layout, zoom, first page and side panel',
      ],
    },
  ],
  formats: [
    {
      ext: 'pdf',
      open: true,
      save: true,
      note: 'Saves your edits on top of the original file, so what you did not touch stays as it was. A few actions, such as applying redaction, rewrite the whole file.',
    },
    { ext: 'png', open: false, save: true, note: 'Export only, from File › Export… or through your AI: the pages you choose, one file a page.' },
    { ext: 'jpg', open: false, save: true, note: 'Export only, from File › Export… or through your AI: the pages you choose, one file a page.' },
    { ext: 'docx', open: false, save: true, note: 'Export only: the paragraphs, tables and pictures as a Word document, with the headers and footers of the pages, not the page layout.' },
    { ext: 'html', open: false, save: true, note: 'Export only: the paragraphs, tables and pictures as a web page, with the headers before the text and the footers after it, not the page layout.' },
    { ext: 'txt', open: false, save: true, note: 'Export only: the text in reading order.' },
  ],
  prompts: [
    {
      ask: 'Pages 3 to 5 of this scan are sideways and the last page is blank. Fix it.',
      does: 'Runs `page.rotate` on pages 3–5 and `page.delete` on the last page, then looks at a preview.',
    },
    {
      ask: 'Fill in this application with my name and address, and tell me if any required field is still empty.',
      does: 'Reads the fields with `form.listFields`, fills them with `form.fill`, then runs the check, which flags any empty required field.',
    },
    {
      ask: 'Redact every email address and phone number in this contract before I send it.',
      does: 'Marks every match with `redaction.mark` using the email and phone patterns, then removes the content with `redaction.apply`.',
    },
    {
      ask: 'Add "Page 1 of n" in the footer and a DRAFT watermark on every page.',
      does: 'Adds the footer with `file.setHeaderFooter` and the watermark with `file.setWatermark`.',
    },
    {
      ask: 'Highlight every mention of "termination" and leave a note on page 7 summarising the clause.',
      does: 'Finds the text with `text.find`, then highlights each match and adds the sticky note with `comment.add`.',
    },
  ],
  agentChecks: [
    'A check that reports missing or damaged page content, a wrong page count, broken links, fonts that are not embedded, comments off the page, empty required fields, invalid choices, text cut off by its field or text box, text over a field\'s length limit, added content off the page, links to other files, scripts, figures without alt text, and restricted permissions. A broken link comes with the command that removes it.',
    'Page previews as PNG images, so the AI can look at what it changed.',
    'Drafts: the AI can make its changes in a draft for you to review while the file itself stays unchanged. Only you can merge it.',
    'Separate undo histories for you and the AI, so you can undo the AI\'s steps without losing your own.',
  ],
  switchingFrom: [
    {
      from: 'Adobe Acrobat',
      line: 'Opens the PDFs you edit in Acrobat, with familiar tools: comments, Fill & Sign, redaction, page labels, Bates numbering and the accessibility check.',
    },
  ],
  limits: [
    'A file you protect with a password here may not open in every PDF reader, and your AI cannot give the password a PDF needs to open: open such a PDF in the editor first, and type its password there.',
    'No combining or splitting files, extracting pages into a new PDF, or digital signing in the kit today. A Word or web page export carries the paragraphs, tables, pictures, headers and footers, not the page layout.',
    'No text recognition: the words in a scanned page cannot be found, edited or redacted by pattern.',
    'Added or edited text does not push the rest of the page down, and text that the original font cannot show falls back to a standard font.',
    'Text you replace and comments you delete can still be recovered from the saved file, because edits are added to the original. Use redaction or Remove Hidden Information before you share something private.',
  ],
  faq: [
    {
      q: 'Can I edit the existing text in a PDF?',
      a: 'Yes. You can replace a line or a whole paragraph: type the new words in a dialog, or ask your AI. The kit keeps its position, size and colour and rewraps the paragraph to its width. If the original font cannot show the new characters, it uses a matching standard font.',
    },
    {
      q: 'Does redaction really remove the text?',
      a: 'Yes. Applying redaction removes the text, images, vector art, comments and form fields under each box. A verification pass fails the operation if anything readable remains, and the saved file no longer contains the content.',
    },
    {
      q: 'Can I fill a PDF form that has no fillable fields?',
      a: 'Yes. Fill & Sign places text, check marks, crosses, dates and a typed signature or initials anywhere on the page. The kit can also detect the blanks of a printed form and turn them into real fields.',
    },
    {
      q: 'Can it digitally sign a PDF?',
      a: 'Not yet. It lists the signatures a file already has, with who signed, when, and whether each signature is valid.',
    },
    {
      q: 'Can I convert a PDF to Word?',
      a: 'Yes. File › Export… writes a .docx with the paragraphs, tables and pictures of the PDF, and its headers and footers, or your AI does it for you. It does not keep the page layout, so expect to tidy up a complex page.',
    },
    {
      q: 'Will saving change parts of my file I did not touch?',
      a: 'No. The kit appends most edits to the original file instead of rewriting it. Only a few actions rewrite the whole file, such as applying redaction, removing hidden information and changing password security. A damaged file whose index had to be rebuilt is also written again when it is saved, or opens read-only when a part of it cannot be read. A signed PDF is never rewritten as a whole.',
    },
  ],
  sources: [
    'kition-pdf kit.json',
    'kition-pdf README.md',
    'kition-pdf docs/writing-format.md',
    'kition-pdf agent/guide.md',
    'kition-pdf agent/checks.json',
    'kition-pdf bindings/wasm/src/lib.rs',
    'kition-pdf bindings/wasm/src/export.rs (PNG, JPEG, text, Word and web page exports)',
    'kition-pdf web/src/ribbon/HomeTab.tsx',
    'kition-pdf web/src/SidePanel.tsx, web/src/pdf.ts',
    'kition-pdf docs/architecture.md (what a save keeps and what a full rewrite drops)',
    'kition-pdf docs/gaps.md (what goes through a dialog, not on the page)',
    'kition-pdf features.yaml',
    'kition-pdf cases/pdf.agent.draft/fill-name/case.yaml',
    'kition-pdf docs/parity/file-format-parity.md',
    'kition-pdf docs/parity/target-app-parity.md',
  ],
}
