export type TemplateCategory = 'tables' | 'whiteboards'

export interface TemplatePreview {
  headers: string[]
  rows: string[][]
}

export interface TemplateExample {
  slug: string
  title: string
  summary: string
  scenario: string
  input: string[]
  output: string[]
  validation: string[]
}

export interface TemplateAsset {
  category: TemplateCategory
  slug: string
  title: string
  /** One line for the Skill preview wall: what the Skill makes or does. */
  line: string
  description: string
  audience: string
  useWhen: string
  avoidWhen: string
  /**
   * The product source on a public repository's main: a table's .ktable starter in KitionAI/kition,
   * a whiteboard template in the Board kit (KitionAI/kition-board). Omitted where no public file
   * has it; the detail pages then show no "Inspect source" link.
   */
  sourceUrl?: string
  starterUrl?: string
  image?: string
  imageAlt?: string
  structure: string[]
  steps: string[]
  evidence: string[]
  limitations: string[]
  preview: TemplatePreview
  example: TemplateExample
  verifiedOn: string
}

const REPO = 'https://github.com/KitionAI/kition/blob/main/'
const RAW = 'https://raw.githubusercontent.com/KitionAI/kition/main/'
const VERIFIED_ON = '2026-12-24'
const BOARD_TEMPLATES = 'https://github.com/KitionAI/kition-board/blob/main/crates/engine/model/src/presets.rs'

function tableSource(slug: string) {
  return REPO + 'public/onboarding/templates/' + slug + '.ktable'
}

function tableStarter(slug: string) {
  return RAW + 'public/onboarding/templates/' + slug + '.ktable'
}

export const TEMPLATE_CATEGORIES: Record<TemplateCategory, {
  label: string
  description: string
}> = {
  tables: {
    label: 'Table Skills',
    description:
      'Production-ready Kition tables with typed fields, realistic sample records, and reviewable operational state.',
  },
  whiteboards: {
    label: 'Whiteboard Skills',
    description:
      'Editable visual starting points for research, decisions, and process mapping inside the same project context.',
  },
}

export const TEMPLATE_ASSETS: TemplateAsset[] = [
  {
    category: 'tables',
    slug: 'task-tracker',
    title: 'Task Tracker Table Template',
    line: 'Owners, progress and due dates for every task.',
    description:
      'Track delivery work with owners, progress, dates, priority flags, status updates, and notes in one editable Kition table.',
    audience: 'Project leads, small product teams, and operations teams replacing an ad-hoc task spreadsheet.',
    useWhen:
      'You need a concrete record of who owns each task, what changed most recently, and whether expected and actual completion dates differ.',
    avoidWhen:
      'Do not use it as a substitute for an issue tracker that requires code review, release automation, or complex dependency graphs.',
    sourceUrl: tableSource('task-tracker'),
    starterUrl: tableStarter('task-tracker'),
    structure: [
      'Task Description and Task Summary — name the work and expected outcome.',
      'Assignee and Progress — make ownership and current state explicit.',
      'Start, Expected, and Actual Completion Date — show plan versus delivery.',
      'Important, Latest Progress Update, and Notes — surface risk and evidence.',
    ],
    steps: [
      'Download the .ktable starter and open it in Kition.',
      'Replace the seeded tasks with the current project backlog.',
      'Assign owners and expected completion dates before changing status.',
      'Create focused views for important, in-progress, and completed work.',
      'Update the latest progress field with evidence, not a repeated status label.',
    ],
    evidence: [
      'The bundled file contains 20 realistic task records and 10 typed fields.',
      'Expected and actual completion dates are separate fields.',
      'The source remains an ordinary local .ktable file.',
    ],
    limitations: [
      'Dependencies are descriptive in this starter rather than enforced.',
      'The table does not send notifications.',
      'The sample dates should be replaced before operational use.',
    ],
    preview: {
      headers: ['Task', 'Assignee', 'Progress', 'Expected', 'Important'],
      rows: [
        ['User Requirement Research', 'Michael', 'In Progress', '2024-11-10', 'Yes'],
        ['Product Feature Design', 'Sarah', 'In Progress', '2024-11-15', 'No'],
      ],
    },
    example: {
      slug: 'task-tracker-table-example',
      title: 'Completed Product Discovery Task Tracker Example',
      summary:
        'See how a 20-row product discovery backlog records ownership, expected delivery, actual completion, and the latest evidence.',
      scenario:
        'A small product team needs one review surface for research, design, testing, and launch preparation without hiding progress inside chat.',
      input: [
        'A backlog of discovery and product design tasks.',
        'Named owners and expected completion dates.',
        'Short progress evidence from the most recent review.',
      ],
      output: [
        'A 20-record task table with typed status and date fields.',
        'Separate expected and actual completion dates.',
        'A filterable important-work flag and current progress note.',
      ],
      validation: [
        'Every active task has an owner and expected date.',
        'Actual completion is not filled before the work is complete.',
        'Latest progress adds evidence instead of repeating the status.',
      ],
    },
    verifiedOn: VERIFIED_ON,
  },
  {
    category: 'tables',
    slug: 'thumbnail-generator',
    title: 'YouTube and TikTok Thumbnail Generator Template',
    line: 'One idea and a portrait in; titles plus 16:9 and 9:16 thumbnails out.',
    description:
      'Turn one content idea and portrait into concise titles plus two original landscape and two vertical thumbnail variants per record.',
    audience: 'Video creators, small media teams, educators, and marketers producing repeatable cross-format creative.',
    useWhen:
      'You want the message, emotion, layout choice, generated titles, and final image variants to stay connected in one row.',
    avoidWhen:
      'Do not publish generated thumbnails without checking likeness, legibility, platform policy, and rights to the source portrait.',
    sourceUrl: tableSource('thumbnail-generator'),
    starterUrl: tableStarter('thumbnail-generator'),
    image: '/media/scenarios/thumbnail-generator.webp',
    imageAlt:
      'Kition thumbnail generator table with source portraits, titles, and generated landscape and vertical images',
    structure: [
      'Key Message and Face Photo — preserve the brief and authorized source image.',
      'Content Type, Core Emotion, Layout, and Hook Strength — constrain creative direction.',
      '16:9 and 9:16 Titles — create format-specific concise copy.',
      '16:9 and 9:16 Thumbnail attachments — keep generated variants beside the brief.',
    ],
    steps: [
      'Open the starter and choose one seeded record or add a new content idea.',
      'Attach a portrait you are permitted to use.',
      'Set content type, emotion, layout, and hook strength.',
      'Run only the title or image cells you want to regenerate.',
      'Review text at final display size and keep the approved variants.',
    ],
    evidence: [
      'The starter includes 5 records and 25 generated media assets.',
      'Landscape and vertical titles are stored separately.',
      'Generated attachments remain associated with the source record after reload.',
    ],
    limitations: [
      'Generated likeness and text require human review.',
      'The AI fields generate titles and images inside the table; they do not publish to a platform.',
      'Results vary by the configured model and provider.',
    ],
    preview: {
      headers: ['Key message', 'Emotion', '16:9 title', '9:16 title', 'Hook'],
      rows: [
        ['Silent studio inside a closet', 'Curious', 'A Studio in a Closet', 'Closet Studio Build', 'Low'],
        ['$30 solar panel desk test', 'Shock', '$30 Solar Desk Test', '$30 Solar Test', 'High'],
      ],
    },
    example: {
      slug: 'thumbnail-generator-table-example',
      title: 'Five-Video Thumbnail Production Example',
      summary:
        'Inspect a finished thumbnail queue with five source ideas, format-specific titles, portraits, and 25 generated assets.',
      scenario:
        'A creator is preparing YouTube and TikTok versions of five videos and wants the brief and approved assets to remain traceable.',
      input: [
        'Five concrete video messages.',
        'One authorized portrait for each record.',
        'Content type, core emotion, layout, and hook-strength choices.',
      ],
      output: [
        'Separate landscape and vertical thumbnail titles.',
        'Two 16:9 and two 9:16 variants per concept.',
        'A reviewable row that preserves the source brief and generated files.',
      ],
      validation: [
        'Titles remain legible at thumbnail size.',
        'The generated image matches the intended record and orientation.',
        'Rejected variants are not confused with the selected deliverable.',
      ],
    },
    verifiedOn: VERIFIED_ON,
  },
  {
    category: 'tables',
    slug: 'receipt-ocr-table',
    title: 'Receipt OCR Table Template',
    line: 'Receipt images beside the vendor, category and text read from them.',
    description:
      'Keep receipt images beside extracted vendor, address, category, structured JSON, and plain OCR text for correction and export.',
    audience: 'Finance operations, bookkeepers, assistants, and small businesses organizing receipt archives.',
    useWhen:
      'You need one reviewable row per source image and want extracted data to remain traceable to the original receipt.',
    avoidWhen:
      'Do not send unreviewed OCR values directly into accounting, reimbursement, or tax systems.',
    sourceUrl: tableSource('receipt-ocr-table'),
    starterUrl: tableStarter('receipt-ocr-table'),
    image: '/media/scenarios/receipt-ocr.webp',
    imageAlt:
      'Kition receipt OCR table showing source receipt images and extracted structured fields',
    structure: [
      'File Name and Receipt Image — preserve source identity and evidence.',
      'Vendor Name, Address, and Category — support filtering and review.',
      'Structured Data — keep machine-readable extracted values.',
      'Plain Text — retain the full OCR result for checking.',
    ],
    steps: [
      'Open the starter or add one row per receipt image.',
      'Attach each source only once and keep a stable file name.',
      'Run the configured extraction fields for the selected row.',
      'Compare vendor, currency, address, totals, and dates with the image.',
      'Correct incomplete values before filtering or exporting the records.',
    ],
    evidence: [
      'The bundled starter contains 10 records and 10 receipt images.',
      'The source attachment remains visible beside every extracted value.',
      'Structured and plain-text outputs are stored separately.',
    ],
    limitations: [
      'Low-resolution, folded, or multilingual receipts may need correction.',
      'The starter demonstrates extraction structure, not accounting compliance.',
      'A malformed receipt should remain a reviewable incomplete row.',
    ],
    preview: {
      headers: ['File', 'Vendor', 'Address', 'Category', 'Currency'],
      rows: [
        ['hearth-and-grain-bakery.jpg', 'HEARTH & GRAIN BAKERY', '88 Tamarind Walk #01-04, Singapore 438912', 'Food', 'SGD'],
        ['lantern-row-bistro.jpg', 'LANTERN ROW BISTRO', '240 Harbor Steps, Bayview, CA 94999', 'Food', 'USD'],
      ],
    },
    example: {
      slug: 'receipt-ocr-table-example',
      title: 'Ten-Receipt OCR Review Example',
      summary:
        'Review a completed ten-record receipt archive where each source image remains attached to structured and plain-text extraction.',
      scenario:
        'An operator needs to turn mixed receipt photos into searchable records while retaining a clear human correction step.',
      input: [
        'Ten receipt images from different merchants.',
        'A defined schema for vendor, address, category, JSON, and OCR text.',
        'A reviewer responsible for ambiguous values.',
      ],
      output: [
        'Ten traceable receipt records.',
        'Searchable merchant and category fields.',
        'Structured JSON and full OCR text beside each source image.',
      ],
      validation: [
        'There is exactly one record per source receipt.',
        'Currency, vendor, address, date, tax, and total are checked when present.',
        'Incomplete records remain visible and do not block valid receipts.',
      ],
    },
    verifiedOn: VERIFIED_ON,
  },
  {
    category: 'tables',
    slug: 'leads-landing-page',
    title: 'Leads Landing Page Table Template',
    line: 'A qualified queue for every form submission.',
    description:
      'Capture form submissions with company context, source, use case, stage, value, and follow-up notes in a qualified lead queue.',
    audience: 'Founder-led sales, small marketing teams, agencies, and operators handling inbound lead forms.',
    useWhen:
      'You need inbound leads kept as structured records that can be qualified, valued, assigned, and followed up.',
    avoidWhen:
      'Do not collect sensitive lead data without an appropriate privacy notice, retention policy, and access controls.',
    sourceUrl: tableSource('leads-landing-page'),
    starterUrl: tableStarter('leads-landing-page'),
    structure: [
      'Company, Contact name, and Work email — identify the prospect.',
      'Company size, Source, Stage, and Use case — support qualification views.',
      'Estimated value — provide a planning signal for prioritization.',
      'Submitted at and Notes — preserve intake timing and important context.',
    ],
    steps: [
      'Open the starter and review the seeded lead stages and sources.',
      'Add new leads as records, or import a CSV export from your form tool.',
      'Require the minimum fields needed for a useful follow-up.',
      'Create views for new, qualified, demo-booked, and closed leads.',
      'Review the follow-up view each day and record the outcome on the lead.',
    ],
    evidence: [
      'The starter includes 8 realistic lead records and 10 typed fields.',
      'Source, stage, company size, and use case are explicitly modeled.',
      'Two views come with it: a Grid of every lead and a Pipeline kanban board.',
    ],
    limitations: [
      'The table is not a consent or privacy-management system.',
      'Estimated value is a planning field, not guaranteed revenue.',
      'The table does not send email.',
    ],
    preview: {
      headers: ['Company', 'Contact', 'Source', 'Stage', 'Est. value'],
      rows: [
        ['Northstar Labs', 'Emma Stone', 'Organic search', 'Demo booked', '$18,000'],
        ['Cedar & Finch', 'Theo Martin', 'Referral', 'Qualified', '$9,000'],
      ],
    },
    example: {
      slug: 'leads-landing-page-table-example',
      title: 'Qualified Inbound Lead Queue Example',
      summary:
        'See eight form submissions organized by source, company size, use case, stage, estimated value, and the next human follow-up.',
      scenario:
        'A small team is replacing form-notification emails with a structured queue that keeps qualification context visible.',
      input: [
        'Eight representative form submissions.',
        'Defined source, stage, and company-size options.',
        'A qualification owner and follow-up process.',
      ],
      output: [
        'A filterable inbound lead queue.',
        'Explicit stage and estimated-value fields.',
        'Notes that explain why each prospect is being prioritized.',
      ],
      validation: [
        'Imported columns map to the intended table fields.',
        'Missing or renamed fields are surfaced before notification.',
        'A test preview uses the selected lead and does not send an email.',
      ],
    },
    verifiedOn: VERIFIED_ON,
  },
  {
    category: 'tables',
    slug: 'sdr-cold-call-manager',
    title: 'SDR Cold Call Manager Table Template',
    line: 'A prioritised call list with attempts, notes and next steps.',
    description:
      'Prioritize outbound accounts, record call attempts, preserve notes, and schedule the next action with territory and owner context.',
    audience: 'Small SDR teams, founder-led outbound programs, and sales operators managing a focused call queue.',
    useWhen:
      'You need a compact operating queue for call priority, stage, attempts, last touch, next call, and handoff notes.',
    avoidWhen:
      'Do not automate dialing or record calls without meeting consent and telecommunications requirements.',
    sourceUrl: tableSource('sdr-cold-call-manager'),
    starterUrl: tableStarter('sdr-cold-call-manager'),
    structure: [
      'Account, Contact, and Phone — identify the call target.',
      'Territory, Priority, and Call stage — create focused queues.',
      'Attempts, Last call, and Next call — preserve effort and timing.',
      'Owner and Call notes — keep responsibility and context visible.',
    ],
    steps: [
      'Replace the seeded accounts with an authorized prospect list.',
      'Assign an owner, territory, and priority before the first attempt.',
      'Update call stage and notes immediately after each interaction.',
      'Set the next call time when another action is required.',
      'Review overdue next-call records without erasing prior attempts.',
    ],
    evidence: [
      'The starter contains 8 call records and 11 typed fields.',
      'Last and next call timestamps are modeled separately.',
      'Attempts and notes remain visible beside stage and priority.',
    ],
    limitations: [
      'The template does not dial, record, or transcribe calls.',
      'Phone data must be collected and used lawfully.',
      'The table does not send reminders.',
    ],
    preview: {
      headers: ['Account', 'Contact', 'Priority', 'Stage', 'Next call'],
      rows: [
        ['Acme Robotics', 'Daniel Ruiz', 'High', 'Ready', '2026-07-28 15:00'],
        ['Bluebird Energy', 'Nora Jensen', 'High', 'Connected', '2026-07-30 09:00'],
      ],
    },
    example: {
      slug: 'sdr-cold-call-manager-table-example',
      title: 'Eight-Account SDR Call Queue Example',
      summary:
        'Inspect a completed outbound queue with territory, priority, attempts, call stage, timestamps, ownership, and contextual notes.',
      scenario:
        'One SDR is handling a small international account list and needs to know exactly who should be called next and why.',
      input: [
        'Eight approved target accounts.',
        'Contact numbers, territory, owner, and priority.',
        'Call results and scheduled next actions.',
      ],
      output: [
        'A prioritized call queue.',
        'A visible history of attempts and last contact.',
        'A dated next action for every active conversation.',
      ],
      validation: [
        'Every active record has an owner and next action.',
        'Attempts increase only after a real attempt.',
        'Notes avoid unsupported personal or sensitive claims.',
      ],
    },
    verifiedOn: VERIFIED_ON,
  },
  {
    category: 'tables',
    slug: 'product-launch-website',
    title: 'Product Launch Website Planner Template',
    line: 'Every launch page section with its owner, assets and go-live date.',
    description:
      'Coordinate website sections, purpose, headlines, owners, asset URLs, mobile readiness, publishing dates, and launch review status.',
    audience: 'Product marketers, designers, founders, and small launch teams building a focused product website.',
    useWhen:
      'You need one row per website section and want copy, assets, ownership, readiness, and dates reviewed together.',
    avoidWhen:
      'Do not treat a Ready status as proof that the deployed page passed accessibility, analytics, legal, and performance checks.',
    sourceUrl: tableSource('product-launch-website'),
    starterUrl: tableStarter('product-launch-website'),
    structure: [
      'Section, Purpose, and Headline — define the content job of each block.',
      'Owner, Status, and Publish date — make responsibility and timing visible.',
      'Asset URL and Mobile ready — connect creative and responsive review.',
      'Notes — keep decisions beside the section.',
    ],
    steps: [
      'Keep one record per meaningful website section.',
      'State the purpose before writing the headline.',
      'Assign an owner and attach or link the approved asset.',
      'Review mobile readiness and content status separately.',
      'Confirm the deployed page before marking the launch complete.',
    ],
    evidence: [
      'The starter contains 7 website-section records and 9 typed fields.',
      'Content purpose, headline, asset, owner, and readiness are separate decisions.',
      'The sample includes Hero and Problem sections with different review states.',
    ],
    limitations: [
      'The template plans a website; it does not deploy one.',
      'Mobile ready is a review signal, not an automated test result.',
      'Asset URLs must remain accessible to the launch team.',
    ],
    preview: {
      headers: ['Section', 'Headline', 'Owner', 'Status', 'Mobile'],
      rows: [
        ['Hero', 'A cleaner home, without the daily effort.', 'Nina Cole', 'Ready', 'Yes'],
        ['Problem', 'Clean floors should not take over your week.', 'Omar Lewis', 'Review', 'Yes'],
      ],
    },
    example: {
      slug: 'product-launch-website-table-example',
      title: 'Seven-Section Product Launch Website Example',
      summary:
        'Review a finished launch plan connecting each site section to its purpose, headline, owner, asset, status, and publish date.',
      scenario:
        'A small team is preparing a product launch page and needs to prevent copy, design, and readiness decisions from drifting across tools.',
      input: [
        'A product positioning brief.',
        'Seven planned website sections.',
        'Owners, asset links, review states, and target dates.',
      ],
      output: [
        'A section-by-section website plan.',
        'Visible copy and asset readiness.',
        'A launch review surface for mobile and publication status.',
      ],
      validation: [
        'Every section has a distinct purpose.',
        'Ready rows have an owner, date, and accessible asset where required.',
        'The live site is checked separately after deployment.',
      ],
    },
    verifiedOn: VERIFIED_ON,
  },
  {
    category: 'tables',
    slug: 'batch-product-designer',
    title: 'Batch Product Designer Table Template',
    line: 'Product concepts into design candidates, views, shots and copy.',
    description:
      'Turn structured product concepts into connected design candidates, orthographic views, feature images, lifestyle shots, style boards, and launch copy.',
    audience: 'Product designers, ecommerce teams, creative studios, and founders testing multiple product directions.',
    useWhen:
      'You want downstream visual and copy assets to remain traceable to the same source concept instead of scattering across prompt histories.',
    avoidWhen:
      'Do not treat generated images as manufacturing specifications, safety evidence, or proof of design feasibility.',
    sourceUrl: tableSource('batch-product-designer'),
    starterUrl: tableStarter('batch-product-designer'),
    image: '/media/scenarios/batch-product-designer.webp',
    imageAlt:
      'Kition batch product designer with structured concepts and connected image and copy outputs',
    structure: [
      'Concept and Description — define the product direction and constraints.',
      'Designs and Orthographic views — store initial candidates and consistent angles.',
      'Feature image, Lifestyle shot, and Style board — create launch contexts.',
      'LinkedIn and Twitter copy — generate channel-specific language beside the brief.',
    ],
    steps: [
      'Select a complete product concept and review its constraints.',
      'Run design candidates before dependent image fields.',
      'Check continuity across orthographic, feature, lifestyle, and style-board outputs.',
      'Edit generated launch copy so it reflects verified product facts.',
      'Keep rejected and approved assets distinguishable.',
    ],
    evidence: [
      'The starter includes 5 concept records and 30 generated images.',
      'Each record connects six images in five fields and two copy outputs to one brief.',
      'HaloFold and MossDrop provide complete, inspectable example rows.',
    ],
    limitations: [
      'Images are concept assets, not engineering drawings.',
      'Claims in generated copy require product and legal review.',
      'Regeneration can change visual identity across dependent fields.',
    ],
    preview: {
      headers: ['Concept', 'Designs', 'Orthographic', 'Lifestyle', 'Copy'],
      rows: [
        ['HaloFold Reading Light', '2 images', '1 view set', '1 image', 'LinkedIn + X'],
        ['MossDrop Indoor Garden', '2 images', '1 view set', '1 image', 'LinkedIn + X'],
      ],
    },
    example: {
      slug: 'batch-product-designer-table-example',
      title: 'HaloFold Product Asset Pipeline Example',
      summary:
        'Trace one fold-flat reading-light brief through design candidates, orthographic views, feature and lifestyle imagery, a style board, and launch copy.',
      scenario:
        'A product team wants a coherent first-pass asset system while preserving the original material and interaction constraints.',
      input: [
        'A HaloFold concept with material, form, lighting, charging, and repairability constraints.',
        'Defined downstream fields for each visual asset type.',
        'Separate channel requirements for LinkedIn and X copy.',
      ],
      output: [
        'Two initial design candidates.',
        'Orthographic, feature, lifestyle, and style-board imagery.',
        'Channel-specific copy attached to the same concept.',
      ],
      validation: [
        'The fold-flat form, recycled aluminum, warm light, and restrained accent remain consistent.',
        'Generated copy does not add unverified performance claims.',
        'Every output belongs to the HaloFold row rather than another concept.',
      ],
    },
    verifiedOn: VERIFIED_ON,
  },
  {
    category: 'tables',
    slug: 'simple-client-crm',
    title: 'Simple Client CRM Table Template',
    line: 'Clients, deal value, relationship health and the next follow-up.',
    description:
      'Track prospects, active clients, deal value, services, relationship health, follow-up dates, notes, and linked quote state.',
    audience: 'Freelancers, consultants, studios, and small service businesses that need a local, understandable client system.',
    useWhen:
      'You need a lightweight relationship and revenue view without adopting a large sales platform.',
    avoidWhen:
      'Do not use it as a replacement for regulated customer-data controls, complex permissions, or enterprise forecasting.',
    sourceUrl: tableSource('simple-client-crm'),
    starterUrl: tableStarter('simple-client-crm'),
    structure: [
      'Clients table — tracks company, contact, stage, value, owner, services, health, and follow-up.',
      'Quotes table — tracks quote amount, status, dates, owner, and client.',
      'Stage, Health, and Status — create focused operational views.',
      'Next follow-up — prevents quiet accounts from disappearing.',
    ],
    steps: [
      'Define the stages that match the real service process.',
      'Import or add only clients you are authorized to track.',
      'Assign an owner, next follow-up date, and relationship health.',
      'Create quote records separately from the main client record.',
      'Review overdue follow-ups and weak-health accounts each week.',
    ],
    evidence: [
      'The starter includes 8 client records and 4 quote records across two tables.',
      'Client relationship state and quote state are modeled separately.',
      'Service tags and health support useful small-team views.',
    ],
    limitations: [
      'The template does not send invoices or collect payments.',
      'Access and retention policies remain the owner’s responsibility.',
      'Deal value and health are human-maintained planning signals.',
    ],
    preview: {
      headers: ['Company', 'Stage', 'Value', 'Health', 'Next follow-up'],
      rows: [
        ['Alpine Goods', 'Active', '$48,000', 'Strong', '2026-08-03'],
        ['Beacon Media', 'Proposal', '$22,000', 'Strong', '2026-07-30'],
      ],
    },
    example: {
      slug: 'simple-client-crm-table-example',
      title: 'Consulting Client CRM and Quote Example',
      summary:
        'See eight client relationships and four quotes separated into operational views for follow-up, health, and revenue review.',
      scenario:
        'A small consultancy wants a local client system that keeps relationship context and quote status visible without an enterprise CRM.',
      input: [
        'Eight representative client and prospect records.',
        'Four active or historical quotes.',
        'Defined stages, health signals, services, owners, and follow-up dates.',
      ],
      output: [
        'A client relationship table.',
        'A separate quote tracking table.',
        'Views for proposals, active clients, weak health, and overdue follow-up.',
      ],
      validation: [
        'Every active client has an owner and next follow-up.',
        'Quote status is not confused with client stage.',
        'Sensitive notes are limited to necessary business context.',
      ],
    },
    verifiedOn: VERIFIED_ON,
  },
  {
    category: 'tables',
    slug: 'restaurant-operations',
    title: 'Restaurant Operations Table Template',
    line: 'Reservations, guest notes, table assignments and private events.',
    description:
      'Coordinate reservations, guest preferences, VIP and dietary notes, table assignments, private events, budgets, rooms, and follow-up.',
    audience: 'Independent restaurants, hospitality teams, event coordinators, and service managers.',
    useWhen:
      'You need reservations and private events in one local workspace while keeping their different fields and review needs separate.',
    avoidWhen:
      'Do not use the sample phone, dietary, or guest data as production data, and apply appropriate privacy and access controls.',
    sourceUrl: tableSource('restaurant-operations'),
    starterUrl: tableStarter('restaurant-operations'),
    structure: [
      'Reservations table — tracks guest, time, party, seating, preferences, status, and table.',
      'Private Events table — tracks host, date, guests, room, budget, menu, and intake identity.',
      'Dietary notes and Menu notes — keep service requirements visible.',
      'VIP and Status fields — support focused service review.',
    ],
    steps: [
      'Review the Reservations and Private Events tables.',
      'Replace sample records and keep only fields the operation genuinely needs.',
      'Create time-based views for the current service and upcoming events.',
      'Review dietary and VIP notes with restricted access.',
      'Update status and table or room assignments during service.',
    ],
    evidence: [
      'The starter includes 8 reservations and 4 private events.',
      'Reservations and events use separate schemas inside one workspace.',
      'Service timing, party size, status, and operational notes are explicit.',
    ],
    limitations: [
      'The template is not a public booking engine or payment processor.',
      'Dietary notes require careful access and retention handling.',
      'Availability conflicts are not automatically prevented by the starter.',
    ],
    preview: {
      headers: ['Guest', 'Time', 'Party', 'Experience', 'Status'],
      rows: [
        ['Aisha Morgan', '2026-08-03 18:00', '2', 'Terrace', 'Confirmed'],
        ['Daniel Kim', '2026-08-03 18:45', '4', 'Dining room', 'Seated'],
      ],
    },
    example: {
      slug: 'restaurant-operations-table-example',
      title: 'Restaurant Reservations and Private Events Example',
      summary:
        'Inspect a two-table service workspace with eight reservations, four private events, dietary notes, room assignments, and visible status.',
      scenario:
        'A restaurant needs the evening reservation list and upcoming private events in one workspace without collapsing them into one awkward schema.',
      input: [
        'Eight reservation records.',
        'Four private-event inquiries or bookings.',
        'Timing, party size, seating, room, budget, and service notes.',
      ],
      output: [
        'A service-ready reservation view.',
        'A separate private-event pipeline.',
        'Visible dietary, VIP, menu, room, and status context.',
      ],
      validation: [
        'Reservation and event records remain in their intended tables.',
        'Dietary notes are visible only to the necessary team.',
        'Room and table assignments are reviewed for conflicts.',
      ],
    },
    verifiedOn: VERIFIED_ON,
  },
  {
    category: 'tables',
    slug: 'business-analytics-dashboard',
    title: 'Business Analytics Dashboard Table Template',
    line: 'Revenue, margin, cash and receivables by period.',
    description:
      'Review revenue, cost, gross margin, cash collected, open receivables, ownership, and period movement in a compact table.',
    audience: 'Founders, finance leads, operators, and small management teams preparing recurring business reviews.',
    useWhen:
      'You need a small, explicit source table for management metrics before writing the narrative review.',
    avoidWhen:
      'Do not treat sample calculations as audited financial statements or connect unverified figures to external reporting.',
    sourceUrl: tableSource('business-analytics-dashboard'),
    starterUrl: tableStarter('business-analytics-dashboard'),
    structure: [
      'Period — defines the reporting window.',
      'Revenue, Cost, and Gross margin — keep headline performance explicit.',
      'Cash collected and Open receivables — separate sales from cash movement.',
      'Owner — identifies the accountable reviewer.',
    ],
    steps: [
      'Define the reporting period convention.',
      'Replace sample figures with values from an approved source.',
      'Keep revenue, cash collected, and receivables separate.',
      'Check gross margin calculation and unit consistency.',
      'Use the table as evidence for a QBR or management report.',
    ],
    evidence: [
      'The starter includes 3 period records and 7 typed fields.',
      'Revenue and cash collected are intentionally separate.',
      'The Q1 and Q2 samples show a visible margin change.',
    ],
    limitations: [
      'The starter does not import from accounting systems.',
      'Gross margin must be verified against the organization’s definition.',
      'The table is a management review surface, not an audit trail.',
    ],
    preview: {
      headers: ['Period', 'Revenue', 'Cost', 'Gross margin', 'Receivables'],
      rows: [
        ['2026 Q1', '$480,000', '$292,000', '39.2%', '$29,000'],
        ['2026 Q2', '$552,000', '$318,000', '42.4%', '$33,000'],
      ],
    },
    example: {
      slug: 'business-analytics-dashboard-table-example',
      title: 'Three-Quarter Business Metrics Example',
      summary:
        'See a compact management dataset that keeps revenue, cost, margin, collections, receivables, and ownership ready for review.',
      scenario:
        'A founder is preparing a quarterly review and wants the narrative to remain connected to a small, inspectable source table.',
      input: [
        'Approved quarterly revenue, cost, cash, and receivable figures.',
        'A consistent gross-margin definition.',
        'A named finance owner.',
      ],
      output: [
        'A three-period metrics table.',
        'Visible period-over-period changes.',
        'A structured source for the management narrative.',
      ],
      validation: [
        'Currency and period units are consistent.',
        'Gross margin is independently checked.',
        'Narrative claims link back to the correct period values.',
      ],
    },
    verifiedOn: VERIFIED_ON,
  },
  {
    category: 'tables',
    slug: 'project-gantt-planner',
    title: 'Project Gantt Planner Table Template',
    line: 'Workstreams with owners, dates, progress and dependencies.',
    description:
      'Plan workstreams with owners, start and end dates, progress, status, and readable dependency notes in a compact project table.',
    audience: 'Project managers, product teams, agencies, and operators coordinating a time-bound delivery.',
    useWhen:
      'You need a straightforward schedule source that can be filtered by owner, workstream, date, progress, and status.',
    avoidWhen:
      'Do not use the starter for critical-path or resource-leveling decisions that require a specialized scheduling engine.',
    sourceUrl: tableSource('project-gantt-planner'),
    starterUrl: tableStarter('project-gantt-planner'),
    structure: [
      'Task and Workstream — define and group scheduled work.',
      'Owner, Start date, and End date — make responsibility and timing explicit.',
      'Progress and Status — separate completion from state.',
      'Dependency — explain the preceding work in readable form.',
    ],
    steps: [
      'List tasks at a reviewable level of detail.',
      'Assign workstream, owner, start date, and end date.',
      'Write dependency names consistently so they can be checked.',
      'Update progress and status during the same review.',
      'Inspect date overlaps and blocked tasks before committing to the plan.',
    ],
    evidence: [
      'The starter includes 3 project-plan records and 8 typed fields.',
      'Research, design, and dependent work are represented.',
      'Progress and status are separate fields.',
    ],
    limitations: [
      'Dependencies are descriptive rather than enforced links.',
      'The template does not calculate a critical path.',
      'Progress percentages require a shared team definition.',
    ],
    preview: {
      headers: ['Task', 'Workstream', 'Owner', 'Dates', 'Progress'],
      rows: [
        ['Customer research synthesis', 'Research', 'Maya Chen', 'Jul 20–29', '90%'],
        ['Interaction design', 'Design', 'Sofia Rivera', 'Jul 27–Aug 7', '35%'],
      ],
    },
    example: {
      slug: 'project-gantt-planner-table-example',
      title: 'Product Delivery Gantt Source Table Example',
      summary:
        'Inspect a project-plan table with research, design, ownership, date ranges, progress, status, and dependency context.',
      scenario:
        'A small product team needs a readable schedule source before presenting the delivery timeline to stakeholders.',
      input: [
        'Three representative delivery tasks.',
        'Workstreams, owners, dates, progress, status, and dependency text.',
        'A shared reporting date for the review.',
      ],
      output: [
        'A filterable project schedule.',
        'Visible task overlap and dependency context.',
        'A source table suitable for a Gantt or timeline view.',
      ],
      validation: [
        'End dates do not precede start dates.',
        'Dependencies refer to a real task.',
        'Progress and status tell a consistent story.',
      ],
    },
    verifiedOn: VERIFIED_ON,
  },
  {
    category: 'whiteboards',
    slug: 'mind-map',
    title: 'Research Mind Map Whiteboard Template',
    line: 'A central topic with branches for research, ideas and questions.',
    description:
      'Start with an editable central topic and connected branches for research, ideas, and open questions on a Kition Board.',
    audience: 'Researchers, product teams, writers, students, and facilitators exploring a question before committing to an outline.',
    useWhen:
      'You need a quick visual model that separates known research, possible ideas, and unresolved questions.',
    avoidWhen:
      'Do not use the visual map as the final evidence record; link important claims back to documents or source notes.',
    sourceUrl: BOARD_TEMPLATES,
    structure: [
      'Central topic — defines the question or subject.',
      'Research branch — collects evidence and known context.',
      'Ideas branch — keeps possibilities separate from facts.',
      'Open questions node — branches from Research and keeps unresolved work visible.',
    ],
    steps: [
      'On a Kition board, choose Insert > From preset… and pick Mind map.',
      'Rename the central topic to one specific research question.',
      'Add source-backed findings under Research.',
      'Add hypotheses under Ideas and unknowns under Open questions.',
      'Link final evidence and decisions to project documents.',
    ],
    evidence: [
      'The built-in template is made of ordinary, editable board shapes and connectors.',
      'Research and Ideas use visually distinct branch colors.',
      'The central topic is the root of the map, so new branches grow from it.',
    ],
    limitations: [
      'The template does not research or validate claims automatically.',
      'Large maps require deliberate grouping and pruning.',
      'Source citations belong in linked notes or documents.',
    ],
    preview: {
      headers: ['Node', 'Role', 'Connector', 'Review question'],
      rows: [
        ['Central topic', 'Research question', 'Root', 'Is the scope specific?'],
        ['Research / Ideas / Open questions', 'Evidence / options / unknowns', 'Curved branches', 'Are facts separated?'],
      ],
    },
    example: {
      slug: 'mind-map-whiteboard-example',
      title: 'AI Research Workspace Mind Map Example',
      summary:
        'See a completed research map that separates evidence, product ideas, and unanswered questions before a written brief.',
      scenario:
        'A product researcher is exploring reviewable AI workspaces and needs to prevent sourced findings from blending with hypotheses.',
      input: [
        'One focused market question.',
        'Three source-backed findings.',
        'Three product ideas and three unresolved questions.',
      ],
      output: [
        'A central research topic.',
        'Separate evidence, idea, and question branches.',
        'Clear handoff points for source notes and the final brief.',
      ],
      validation: [
        'Every factual branch points to a source note.',
        'Ideas are not worded as established facts.',
        'Unanswered questions remain visible at handoff.',
      ],
    },
    verifiedOn: VERIFIED_ON,
  },
  {
    category: 'whiteboards',
    slug: 'flowchart',
    title: 'Approval Process Flowchart Whiteboard Template',
    line: 'An approval process with start, action, decision and finish steps.',
    description:
      'Map a process with editable start, action, decision, revision, and finish nodes connected by elbow connectors.',
    audience: 'Operations teams, product managers, support leads, and anyone documenting a review or approval process.',
    useWhen:
      'You need to show what happens after yes, no, failure, or revision without hiding the loop in prose.',
    avoidWhen:
      'Do not treat the diagram as something that runs: a board draws the process, it does not execute it.',
    sourceUrl: BOARD_TEMPLATES,
    structure: [
      'Start and Finish — define the process boundary.',
      'Process — shows the work performed.',
      'Decision — creates explicit yes and no branches.',
      'Revise and elbow connectors — keep the correction loop visible.',
    ],
    steps: [
      'On a Kition board, choose Insert > From preset… and pick Flowchart.',
      'Rename start, process, decision, revise, and finish nodes.',
      'Write the condition as a question with observable answers.',
      'Label yes and no paths and keep the revision loop visible.',
      'Review the diagram with the people who perform the process.',
    ],
    evidence: [
      'The template contains start, process, decision, revise, and finish nodes.',
      'The no path loops from revision back to the process.',
      'All shapes, labels, and connectors are ordinary, editable board elements.',
    ],
    limitations: [
      'The diagram does not execute actions.',
      'Unlabeled decisions create ambiguous branches.',
      'Complex exception handling may require multiple linked diagrams.',
    ],
    preview: {
      headers: ['Node', 'Shape', 'Outgoing path', 'Purpose'],
      rows: [
        ['Decision', 'Diamond', 'Yes → Finish', 'Approved result'],
        ['Decision', 'Diamond', 'No → Revise → Process', 'Visible correction loop'],
      ],
    },
    example: {
      slug: 'flowchart-whiteboard-example',
      title: 'Content Approval Flowchart Example',
      summary:
        'Inspect a completed editorial approval map with a visible revision loop and an explicit finish condition.',
      scenario:
        'A marketing team needs writers and reviewers to agree on what happens when a draft fails factual or brand review.',
      input: [
        'Start: Draft submitted.',
        'Process: Editorial and factual review.',
        'Decision: Approved for publication?',
        'Revision instructions and finish state.',
      ],
      output: [
        'A readable five-node approval process.',
        'A yes path to scheduled publication.',
        'A no path back through revision and review.',
      ],
      validation: [
        'The decision can be answered with yes or no.',
        'The revision loop returns to the correct review step.',
        'The finish node describes an observable state.',
      ],
    },
    verifiedOn: VERIFIED_ON,
  },
]

const REMOVED_SKILL_REDIRECTS: Record<string, string> = {
  'tables/email-inbox-sync': '/skills/tables',
}

const REMOVED_EXAMPLE_REDIRECTS: Record<string, string> = {
  'email-inbox-sync-table-example': '/skills',
}

/** Where a removed Skill's old URL now points, if it was removed. */
export function removedSkillRedirect(category: string, slug: string): string | undefined {
  return REMOVED_SKILL_REDIRECTS[category + '/' + slug]
}

/** Where a removed Skill example's old URL now points, if it was removed. */
export function removedExampleRedirect(slug: string): string | undefined {
  return REMOVED_EXAMPLE_REDIRECTS[slug]
}

export function assetsByCategory(category: TemplateCategory): TemplateAsset[] {
  return TEMPLATE_ASSETS.filter((asset) => asset.category === category)
}

export function getTemplateAsset(category: string, slug: string): TemplateAsset | undefined {
  if (!(category in TEMPLATE_CATEGORIES)) return undefined
  return TEMPLATE_ASSETS.find((asset) => asset.category === category && asset.slug === slug)
}

export function getTemplateExample(slug: string): TemplateAsset | undefined {
  return TEMPLATE_ASSETS.find((asset) => asset.example.slug === slug)
}

/**
 * How many Skills the catalogue has (D33): pages show this count, computed from the catalogue at
 * build time, never a target number.
 */
export function skillCount(category?: TemplateCategory): number {
  return category ? TEMPLATE_ASSETS.filter((asset) => asset.category === category).length : TEMPLATE_ASSETS.length
}

/** A Skill's page (D30: the catalogue moved from /templates to /skills; Go 301s the old paths). */
export function templatePath(asset: TemplateAsset): string {
  return '/skills/' + asset.category + '/' + asset.slug
}

/** Where a Skill's example page was; the examples were removed on 2026-12-10 (owner) and 301 to the Skill. */
export function examplePath(asset: TemplateAsset): string {
  return '/examples/' + asset.example.slug
}

/** The kit each category of Skill drives (kit ids in content/kits/kits.ts). */
export const CATEGORY_KIT: Record<TemplateCategory, 'table' | 'board'> = {
  tables: 'table',
  whiteboards: 'board',
}

/** The short Skill name for tiles: the title without the trailing "Table/Workflow/Whiteboard Template". */
export function skillName(asset: TemplateAsset): string {
  return asset.title.replace(/\s+(?:(?:Table|Workflow|Whiteboard)\s+)?Template$/, '')
}
