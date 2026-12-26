import type { BlogPost } from './types'

export const POSTS_SEO_TROUBLESHOOTING: BlogPost[] = [
  {
    slug: 'receipt-ocr-missing-fields-review',
    category: 'data-tables',
    date: '2026-09-02',
    updated: '2026-09-02',
    status: 'published',
    searchIndexable: true,
    readingTime: 7,
    author: 'Kition Team',
    title: 'Receipt OCR missing fields: review and recovery checklist',
    excerpt:
      'Find out why a receipt row is incomplete, protect the source image, rerun only the affected fields, and verify financial values before export.',
    body: [
      {
        heading: 'Start by protecting the source record',
        paragraphs: [
          'An incomplete OCR row is a review state, not a reason to discard the receipt. Keep the original image attached, preserve the file name, and avoid replacing already verified values while you diagnose the missing field.',
          'The [Receipt OCR Table template](/skills/tables/receipt-ocr-table) is intentionally structured around one source image per row. Vendor, address, category, structured data, and full OCR text remain separate so one weak result does not have to erase the rest.',
        ],
        bullets: [
          'Confirm the row contains the intended receipt image and not a thumbnail or unrelated attachment.',
          'Open the source at full size before changing the extraction prompt.',
          'Record which fields are missing, incorrect, or internally inconsistent.',
          'Do not export the row while totals, currency, tax, or date remain unverified.',
        ],
      },
      {
        heading: 'Distinguish a missing value from a failed run',
        paragraphs: [
          'A blank result can mean the model found no reliable value, the selected cell was never run, the provider failed, or the prompt did not request the field clearly. These cases need different fixes.',
        ],
        bullets: [
          'If there is no run activity, run the selected field manually.',
          'If the provider timed out or was cancelled, retry after checking the connection; the previous value should remain intact.',
          'If OCR text exists but a typed field is blank, refine only that field’s extraction instruction.',
          'If the source image is unreadable, retain an incomplete status rather than inventing a value.',
        ],
      },
      {
        heading: 'Check image quality before changing the schema',
        paragraphs: [
          'Many extraction problems originate in the attachment rather than the table. Cropped totals, glare, extreme perspective, multiple receipts in one image, and low resolution can all produce incomplete results.',
        ],
        bullets: [
          'Rotate the image so the text is upright.',
          'Use one receipt per attachment where possible.',
          'Include the merchant header and the section containing totals and taxes.',
          'Prefer the original image or PDF page over a compressed chat screenshot.',
        ],
      },
      {
        heading: 'Rerun the smallest possible unit',
        paragraphs: [
          'Do not rerun every AI field when only one value is wrong. Select the affected row and field, preserve the verified cells, and rerun the narrow extraction step. This keeps the review understandable and reduces model cost.',
          'For example, if Vendor Name and Plain Text are correct but Structured Data lacks currency, rerun the structured field with an explicit currency requirement instead of regenerating the vendor and OCR text.',
        ],
      },
      {
        heading: 'Validate structured and financial values',
        bullets: [
          'Compare merchant, address, date, currency, subtotal, tax, and total with the source image.',
          'Check that JSON is syntactically valid before another table or tool uses it.',
          'Do not infer a currency only from the reviewer’s location.',
          'Keep ambiguous categories editable and subject to human approval.',
          'Confirm there is exactly one final record for each source receipt.',
        ],
      },
      {
        heading: 'Keep a short review record',
        paragraphs: [
          'For a repeated receipt process, record the source file, affected fields, visible failure, action taken, reviewer, and final decision. This does not need to become a heavy audit system. A compact note makes it possible to distinguish an unreadable source from a provider failure or a prompt that consistently misses the same value.',
          'Review patterns across several receipts before changing the template for everyone. If one unusual layout fails, handle that row manually. If the same field is missing across clear receipts from several merchants, update and retest the field instruction with a small controlled set. Preserve both successful and incomplete cases so the new instruction is not optimized only for one convenient example.',
        ],
        bullets: [
          'Record the original attachment name and the field that was rerun.',
          'Note whether the prior cell value was preserved, replaced, or corrected manually.',
          'Check the adapted prompt against more than one receipt layout.',
        ],
      },
      {
        heading: 'When to leave the row incomplete',
        paragraphs: [
          'Leave the row visibly incomplete when the source does not contain the requested value, the image cannot support a reliable answer, or the value would affect accounting and cannot be independently checked. A reviewable incomplete record is safer than a plausible fabricated number.',
          'See the [completed ten-receipt example](/skills/tables/receipt-ocr-table) for the expected relationship between attachments, searchable fields, structured output, and the reviewer’s acceptance checks.',
        ],
      },
    ],
    tags: ['receipt OCR', 'AI fields', 'data extraction', 'troubleshooting'],
  },
  {
    slug: 'ai-image-field-attachments-not-loading',
    category: 'data-tables',
    date: '2026-09-02',
    updated: '2026-09-02',
    status: 'published',
    searchIndexable: true,
    readingTime: 7,
    author: 'Kition Team',
    title: 'AI image field attachments not loading: safe troubleshooting steps',
    excerpt:
      'Separate generation failure from attachment rendering, protect prior images, verify model capability, and confirm files still load after Kition restarts.',
    body: [
      {
        heading: 'Identify whether generation or rendering failed',
        paragraphs: [
          'An empty-looking AI image cell can represent two different failures. The model may never have produced an image, or Kition may have stored attachment metadata but failed to render the local file. Check the run result before regenerating anything.',
        ],
        bullets: [
          'No completed run or provider error means generation did not finish.',
          'A completed run with attachment metadata but no preview points to loading or file access.',
          'A preview that disappears only after restart points to persistence or path resolution.',
          'A different record showing the image suggests the problem is row-specific rather than global.',
        ],
      },
      {
        heading: 'Protect existing attachments before retrying',
        paragraphs: [
          'Do not clear the cell simply because the preview is missing. A retry can replace or append output depending on the field behavior. First confirm whether attachment names, counts, or stored values are still present.',
          'The [Thumbnail Generator template](/skills/tables/thumbnail-generator) keeps landscape and vertical outputs in separate fields. That separation makes it easier to retry only the affected format without disturbing approved assets.',
        ],
      },
      {
        heading: 'Check the configured model capability',
        bullets: [
          'Confirm the selected provider and model support image generation rather than text-only output.',
          'Verify the API key, provider connection, and any model-specific access requirements.',
          'Run one selected cell instead of an entire table while diagnosing the connection.',
          'Read the visible error instead of interpreting a blank preview as success.',
        ],
      },
      {
        heading: 'Verify the source fields used by the prompt',
        paragraphs: [
          'A valid image model can still fail when required source fields are empty or the selected row does not contain the expected attachment. Check the concept description, portrait, layout, and other referenced fields on the exact row you ran.',
        ],
        bullets: [
          'Confirm the portrait or product source belongs to the selected record.',
          'Check that prompt field references still match current field names.',
          'Avoid running dependent image fields before their upstream concept or design field is ready.',
          'Use only source images you are permitted to process.',
        ],
      },
      {
        heading: 'Confirm persistence after a successful retry',
        paragraphs: [
          'After one controlled retry succeeds, reload the table, open another record, return to the cell, and restart Kition. The same attachment count and previews should remain associated with the same row.',
        ],
        bullets: [
          'The image renders before and after reload.',
          'The attachment belongs to the intended row and field.',
          'A retry does not create unexpected duplicates.',
          'Previously approved variants remain distinguishable from new results.',
        ],
      },
      {
        heading: 'Capture enough evidence for a reproducible report',
        paragraphs: [
          'If the attachment still does not load, capture the template name, selected record, field name, attachment count, file name, model, provider, and whether the problem survives reload or restart. Do not include API keys or private source images in a public issue.',
          'A useful report says whether another generated attachment loads in the same workspace, whether the affected file exists in the cell metadata, and whether a fresh output on a controlled record behaves differently. Those comparisons help separate a broken local path from a provider failure or a single corrupt result. Keep the failing workspace copy until the issue is understood; deleting the cell can remove the evidence needed to reproduce it.',
        ],
      },
      {
        heading: 'When not to keep retrying',
        paragraphs: [
          'Stop repeated generation when the provider is failing, the source is missing, or the requested output violates model or platform policy. Preserve the previous value, document the visible error, and fix the underlying input or provider issue first.',
          'The [five-video completed example](/skills/tables/thumbnail-generator) shows the expected relationship between source portraits, format-specific titles, generated attachments, and final review.',
          'After recovery, compare the regenerated asset with the original brief rather than accepting it only because the preview now loads. A rendering fix does not validate likeness, text, orientation, or content. Keep the human creative review separate from the technical persistence check, and record which variant was finally selected.',
        ],
      },
    ],
    tags: ['AI image field', 'attachments', 'image generation', 'troubleshooting'],
  },
  {
    slug: 'workflow-field-reference-unresolved',
    category: 'data-tables',
    date: '2026-09-02',
    updated: '2026-09-02',
    status: 'archived',
    searchIndexable: false,
    readingTime: 8,
    author: 'Kition Team',
    title: 'Unresolved workflow field reference: how to repair bindings safely',
    excerpt:
      'Find renamed, missing, or wrong-table field references, rebind them with a sample record, and test without creating a misleading partial result.',
    body: [
      {
        heading: 'What an unresolved field reference means',
        paragraphs: [
          'A Kition workflow template describes fields by their intended names, but the current workspace may use a different schema. A field can be missing, renamed, duplicated in another table, or unavailable because the workflow was created without the expected table context.',
          'The unresolved-field warning is a safety boundary. Do not dismiss it and assume Kition selected the correct replacement.',
        ],
      },
      {
        heading: 'Identify the exact node and table',
        bullets: [
          'Open the workflow and locate the trigger, filter, or action showing the unresolved field.',
          'Confirm which source or target table the node is bound to.',
          'Read the expected field name and type from the template.',
          'Check whether a similarly named field exists in the wrong table.',
        ],
      },
      {
        heading: 'Compare type and meaning, not only the label',
        paragraphs: [
          'A field named Status can represent content status, lead stage, delivery state, or payment status. Rebinding by label alone can produce a workflow that runs successfully but changes the wrong business state.',
        ],
        bullets: [
          'Match the semantic purpose of the field.',
          'Confirm the type supports the trigger, comparison, transform, or write-back.',
          'Check single-select option values used by filters.',
          'Review whether the field is read-only, required, or computed.',
        ],
      },
      {
        heading: 'Repair the binding with a representative sample',
        paragraphs: [
          'Select one record that contains realistic values for every referenced field. Rebind the unresolved source and target fields, then preview the action before enabling the workflow.',
          'For the [Content Idea to Publishing Queue template](/skills/workflows/content-idea-to-publishing-queue), inspect Idea, Channel, Priority, Status, and all Publishing Queue targets. For the [contact normalization template](/skills/workflows/normalize-contact-details), keep original and normalized fields separate.',
        ],
      },
      {
        heading: 'Test the positive and negative branches',
        bullets: [
          'The representative record produces the expected complete result.',
          'A record missing a required field is skipped or fails visibly.',
          'A failed target write creates no partial record.',
          'A source value is never written into an unrelated target field.',
          'Repeating an idempotent transform produces the same result.',
        ],
      },
      {
        heading: 'Document the repaired binding',
        paragraphs: [
          'After the controlled test passes, record the workflow name, node, source table, target table, old unresolved label, selected replacement, and the sample record used for validation. This small change record makes a later schema rename much easier to diagnose.',
          'Do not document only the field name. Include why the replacement has the same meaning and a compatible type. For a single-select filter, note the option value that was tested. For a write-back, record which source values were copied and which target fields changed. For an email body, save a safe preview that shows labels and substitutions without exposing real personal information.',
        ],
        bullets: [
          'Reopen the workflow after reload and confirm the warning remains cleared.',
          'Run one second representative record before enabling recurring execution.',
          'Assign an owner for future schema and workflow changes.',
        ],
      },
      {
        heading: 'Rename fields without breaking future workflows',
        paragraphs: [
          'Before renaming a field, inspect workflows, views, formulas, AI prompts, and links that depend on it. After the rename, reopen each affected workflow and run a controlled sample. Treat a schema change as an operational change, not only a cosmetic edit.',
        ],
      },
      {
        heading: 'Do not enable until the warning is gone',
        paragraphs: [
          'An unresolved reference should not be accepted as a normal production state. Keep the workflow disabled, preserve the configuration, and make the missing dependency visible to the owner. Enable only after field meaning, type, sample values, and the resulting write have all been checked.',
          'After enabling, inspect the first real execution rather than assuming the controlled sample covered every value. Select options, blank text, international phone formats, and unusually long content can expose problems that a convenient test record did not. If the first run differs from the preview, disable the workflow, preserve the run result, and compare the exact source record with the approved sample.',
          'A repaired binding is complete only when it survives reload, another representative record, and the negative branch. The goal is not merely to remove the warning banner; it is to restore an understandable relationship between source data, workflow logic, and the resulting side effect.',
        ],
      },
    ],
    tags: ['workflow fields', 'field binding', 'automation', 'troubleshooting'],
  },
  {
    slug: 'preview-workflow-email-without-sending',
    category: 'data-tables',
    date: '2026-09-02',
    updated: '2026-09-02',
    status: 'archived',
    searchIndexable: false,
    readingTime: 7,
    author: 'Kition Team',
    title: 'Preview a Kition workflow email without sending it',
    excerpt:
      'Inspect the resolved recipient, subject, and body against a sample record while the workflow stays disabled and no email connection is created.',
    body: [
      {
        heading: 'Use preview as a safety boundary',
        paragraphs: [
          'An email workflow combines table data with an external side effect. Preview the resolved message before configuring delivery or enabling the workflow. A successful preview should not send mail, enable the workflow, or create a connection automatically.',
        ],
      },
      {
        heading: 'Choose a representative record',
        bullets: [
          'Use a record that contains every field referenced by the recipient, subject, and body.',
          'Include realistic punctuation, multi-line notes, and optional values.',
          'Avoid real personal data when a controlled example is sufficient.',
          'Confirm the sample comes from the table bound to the trigger.',
        ],
      },
      {
        heading: 'Inspect every resolved field',
        paragraphs: [
          'Read the preview as the recipient will see it. Confirm the To address, subject, labels, spacing, and substituted values. A valid-looking email address in the wrong field is still an incorrect binding.',
        ],
        bullets: [
          'Recipient resolves to the intended address.',
          'Subject describes the actual trigger event.',
          'Body values belong to the selected record.',
          'Missing values are visible rather than silently replaced by unrelated data.',
          'Sensitive fields that are not needed are omitted.',
        ],
      },
      {
        heading: 'Keep the workflow disabled',
        paragraphs: [
          'During preview, the workflow should remain disabled and no SMTP or provider connection should be created automatically. If the workflow already has a connection, preview must still avoid the delivery action.',
          'The Leads Landing Page starter and its notification workflow are documented on the [template page](/skills/tables/leads-landing-page) and [completed example](/examples/leads-landing-page-table-example).',
        ],
      },
      {
        heading: 'Test missing and renamed fields',
        bullets: [
          'Temporarily select a record with one optional value missing.',
          'Confirm a renamed or removed field is reported as unresolved.',
          'Do not accept a different similarly named field as an automatic substitute.',
          'Ensure preview failure leaves the workflow configuration unchanged.',
        ],
      },
      {
        heading: 'Configure delivery only after approval',
        paragraphs: [
          'After the owner approves the resolved message, configure the supported email connection, send to a controlled address, and inspect the delivered result. Only then consider enabling the trigger for live records.',
        ],
        bullets: [
          'Start with one controlled recipient.',
          'Verify sender identity and reply behavior.',
          'Check rate, privacy, and unsubscribe requirements for the use case.',
          'Monitor run history after enabling.',
        ],
      },
      {
        heading: 'Save an approval record for the message template',
        paragraphs: [
          'Before the first controlled send, preserve the workflow name, trigger, selected sample record, resolved recipient pattern, approved subject, required body fields, and reviewer. The purpose is to make later edits reviewable, especially when a form or table schema changes.',
          'Repeat the preview after any change to field names, conditional content, sender identity, recipient rules, or privacy language. A preview approved last month does not validate a newly added field today. If the workflow can notify multiple people, test each recipient rule with synthetic or controlled records and confirm one record cannot unexpectedly resolve to an unrelated address.',
        ],
        bullets: [
          'Keep production delivery disabled during composition review.',
          'Use a controlled address for the first real send.',
          'Record the exact template version that received approval.',
        ],
      },
      {
        heading: 'A preview is not proof of delivery',
        paragraphs: [
          'Preview verifies field resolution and message composition. It does not prove provider authentication, deliverability, spam placement, or the final behavior of attachments and rich formatting. Those checks require a controlled send after the preview is approved.',
          'The controlled send should use the same representative record that was approved in preview. Compare the delivered To address, subject, line breaks, substituted values, sender name, and reply behavior with the saved preview. If the provider changes formatting or removes content, revise the message and repeat the controlled test before enabling live delivery.',
          'Also test what happens when the workflow is retried. A provider timeout can leave uncertainty about whether the message was accepted. The run history should make the outcome visible, and the team should have a policy for avoiding accidental duplicate notifications. Preview cannot answer that question, but it can ensure the retry is at least based on the correct recipient and content.',
        ],
        bullets: [
          'Use a non-production recipient for the first send.',
          'Check provider logs and the received message together.',
          'Keep the workflow disabled until delivery and retry behavior are understood.',
        ],
      },
    ],
    tags: ['workflow email', 'email preview', 'field binding', 'safe automation'],
  },
  {
    slug: 'open-ktable-template-in-kition',
    category: 'getting-started',
    date: '2026-09-02',
    updated: '2026-11-06',
    status: 'published',
    searchIndexable: true,
    readingTime: 6,
    author: 'Kition Team',
    title: 'How to open a .ktable template in Kition',
    excerpt:
      'Download a Kition table starter, keep the original as a clean copy, open it locally, inspect fields and sample records, and replace demo data safely.',
    body: [
      {
        heading: 'What a .ktable file contains',
        paragraphs: [
          'A .ktable file is a local Kition table file. Depending on the starter, it can contain one or more tables, typed fields, views, realistic sample records, and attachment references. It is not a CSV file and should not be opened in a spreadsheet editor.',
        ],
      },
      {
        heading: 'Download from a verified template page',
        paragraphs: [
          'Start from the [Kition Skills catalogue](/skills). Each table page links to the public product source, shows representative fields and values, and provides the matching .ktable starter.',
        ],
        bullets: [
          'Confirm the template title matches the task you intend to perform.',
          'Read the use-when and choose-another-system guidance.',
          'Inspect the completed example before importing your own data.',
          'Download from the verified source link rather than an unknown mirror.',
        ],
      },
      {
        heading: 'Keep one clean original',
        paragraphs: [
          'Before editing, keep an untouched copy of the downloaded file. Work on a duplicate with a clear project name. This gives you a simple way to compare the original schema or restart without downloading again.',
        ],
      },
      {
        heading: 'Open the starter in Kition',
        bullets: [
          'Install or update Kition from the [download page](/download).',
          'Open the downloaded .ktable file through the supported file-opening flow.',
          'Wait for the tables, views, records, and attachments to load.',
          'If the operating system warns about the download, confirm the file came from the public Kition repository.',
        ],
      },
      {
        heading: 'Inspect before replacing sample data',
        paragraphs: [
          'Open every bundled table and note the primary field, field types, select options, views, formulas, and AI prompts. Some starters intentionally use multiple tables, while others hold a single table.',
        ],
        bullets: [
          'Check which fields an AI field or formula depends on.',
          'Open representative sample records and attachments.',
          'Identify values that are demonstrations rather than configuration.',
          'Do not rename fields before checking the formulas, views and AI prompts that use them.',
        ],
      },
      {
        heading: 'Replace demo records safely',
        paragraphs: [
          'Add one real test record before deleting all sample data. Run the primary path, confirm the output remains attached to the correct row, and verify the workspace after reload. Once the adapted table works, remove demonstration records you no longer need.',
        ],
      },
      {
        heading: 'Treat template adaptation as a schema change',
        paragraphs: [
          'A starter is designed to be changed, but field edits can affect views, AI prompts, formulas, links, and completed-example instructions. Rename or remove one field at a time, then reopen the dependent surface and run a controlled record.',
          'Keep a short note of the original field, the new field, the reason for the change, and the features you retested. If several people will use the workspace, agree on status and select-option meanings before importing a large dataset. A technically valid file can still become operationally confusing when two reviewers interpret Progress, Ready, Qualified, or Approved differently.',
        ],
        bullets: [
          'Preserve a clean original starter for comparison.',
          'Test field type changes with representative values.',
          'Check views, formulas and AI fields after every rename.',
          'Reload the workspace before importing the full dataset.',
        ],
      },
      {
        heading: 'If the file does not open',
        bullets: [
          'Confirm the download completed and the file still has the .ktable extension.',
          'Download a fresh copy from the source page to rule out corruption.',
          'Update Kition if the starter uses a newer schema.',
          'Do not convert or edit the file with an unrelated application.',
          'Preserve the failing copy when reporting a reproducible import problem.',
        ],
      },
      {
        heading: 'Next step',
        paragraphs: [
          'After the starter opens, use the completed artifact on its [Skill page](/skills) as the acceptance reference. Adapt fields deliberately, keep source data reviewable, and test AI fields and formulas with a representative record before relying on them.',
          'When the adapted workspace is ready for regular use, save a clean project backup and document the Kition version, important field meanings, and the owner of the template. This small handoff note prevents a reusable starter from becoming an unexplained local file that only one person understands.',
        ],
      },
    ],
    tags: ['ktable', 'table template', 'getting started', 'local workspace'],
  },
]
