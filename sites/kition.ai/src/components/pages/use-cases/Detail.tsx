import type { ReactNode } from 'react'
import { ArrowLeftIcon as ArrowLeft, ArrowRightIcon as ArrowRight, CheckIcon as Check, FileInputIcon as FileInput, FileOutputIcon as FileOutput, ShieldCheckIcon as ShieldCheck, UsersIcon as Users } from '@kition/tessera/icons/react'
import { Link, Navigate, useParams } from '@kition-websites/ui/routed/router'
import { ClosingCta } from '../../marketing/ClosingCta'
import { Container } from '@kition-websites/ui/components/Container'
import { KitArt } from '../../marketing/KitArt'
import { Section } from '../../marketing/Section'
import { USE_CASES, getUseCase, useCaseKitPath, useCasePath, type UseCase } from '@kition-websites/content/pages/use-cases'
import { useLocale, SITE_URL } from '@kition-websites/ui/routed/i18n'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import NotFound from '@kition-websites/ui/routed/NotFound'
import { downloadLinkLabel } from '@kition-websites/content/site/desktop-release'
import { kitName, kitPath } from '@kition-websites/content/kits/kits'
import { releaseNote } from '@kition-websites/content/kits/next-release.mjs'
import { mediaSize } from '../../../lib/media-size'

/** A guide link: a portal route through the router, another site (a kit's showcase page) as a plain <a>. */
function GuideLink({ href, path, className, children }: { href: string; path: (value: string) => string; className: string; children: ReactNode }) {
  return href.startsWith('/') ? <Link to={path(href)} className={className}>{children}</Link> : <a href={href} className={className}>{children}</a>
}

const USE_CASE_GUIDES: Record<string, Array<{ label: string; description: string; href: string }>> = {
  'animate-motion-graphics': [
    {
      label: 'See the Motion kit',
      description: 'What the kit does and the file formats it opens and saves.',
      href: kitPath('motion'),
    },
    {
      label: downloadLinkLabel('Download Kition'),
      description: 'The Motion kit ships inside the desktop app, with nothing else to install.',
      href: '/download',
    },
  ],
  'cut-video-from-clips': [
    {
      label: 'See the Film kit',
      description: 'What the kit does and the file formats it opens and saves.',
      href: kitPath('film'),
    },
    {
      label: downloadLinkLabel('Download Kition'),
      description: 'The Film kit ships inside the desktop app, with nothing else to install.',
      href: '/download',
    },
  ],
  'retouch-layered-psd': [
    {
      label: 'See the Photo kit',
      description: 'What the kit does and the file formats it opens and saves.',
      href: kitPath('photo'),
    },
    {
      label: downloadLinkLabel('Download Kition'),
      description: 'The Photo kit ships inside the desktop app, with nothing else to install.',
      href: '/download',
    },
  ],
  'posters-in-every-size': [
    {
      label: 'See the Design kit',
      description: 'What the kit does and the file formats it opens and saves.',
      href: kitPath('design'),
    },
    {
      label: 'Make one design in several sizes',
      description: 'How other sizes follow the first page, and what stays their own.',
      href: '/docs/kits/design/sizes',
    },
    {
      label: downloadLinkLabel('Download Kition'),
      description: releaseNote('design') ?? 'The Design kit ships inside the desktop app, with nothing else to install.',
      href: '/download',
    },
  ],
  'design-app-screens': [
    {
      label: 'See the Mockup kit',
      description: 'What the kit does and the file formats it opens and saves.',
      href: kitPath('mockup'),
    },
    {
      label: 'Get started with Mockup',
      description: 'Frames, auto layout, components and prototypes, step by step.',
      href: '/docs/kits/mockup/get-started',
    },
    {
      label: downloadLinkLabel('Download Kition'),
      description: releaseNote('mockup') ?? 'The Mockup kit ships inside the desktop app, with nothing else to install.',
      href: '/download',
    },
  ],
  'music-for-a-video': [
    {
      label: 'See the Music kit',
      description: 'What the kit does and the file formats it opens and saves.',
      href: kitPath('music'),
    },
    {
      label: 'Fit a song to a video',
      description: 'Fit length, WAV and MIDI export, and bringing a MIDI file in.',
      href: '/docs/kits/music/export',
    },
    {
      label: downloadLinkLabel('Download Kition'),
      description: releaseNote('music') ?? 'The Music kit ships inside the desktop app, with nothing else to install.',
      href: '/download',
    },
  ],
  'build-slides-from-pptx': [
    {
      label: 'See the Slide kit',
      description: 'What the kit does and the file formats it opens and saves.',
      href: kitPath('slide'),
    },
    {
      label: downloadLinkLabel('Download Kition'),
      description: 'The Slide kit ships inside the desktop app, with nothing else to install.',
      href: '/download',
    },
  ],
  'research-to-report': [
    {
      label: 'Web research',
      description: 'Let the Agent search the web and fetch source pages for the report.',
      href: '/docs/agent/web-research',
    },
    {
      label: 'Agent basics',
      description: 'Understand how plans, tools, project context, and artifacts work together.',
      href: '/docs/agent/agent-basics',
    },
    {
      label: 'Wikilinks',
      description: 'Keep reports connected to source notes and related project knowledge.',
      href: '/docs/editor/wikilinks-basics',
    },
  ],
  'document-review': [
    {
      label: 'Markdown basics',
      description: 'Create portable documents the Agent can read and update directly.',
      href: '/docs/editor/markdown-basics',
    },
    {
      label: 'Agent tool calls',
      description: 'Inspect the actions the Agent takes while it works on project files.',
      href: '/docs/agent/agent-tool-calls',
    },
    {
      label: 'Export to PDF',
      description: 'Turn the approved Markdown document into a shareable deliverable.',
      href: '/docs/editor/export-document',
    },
  ],
  'receipt-extraction': [
    {
      label: 'Complete receipt OCR scenario',
      description: 'See the inputs, generated fields, review points, and ways to adapt the table.',
      href: '/docs/scenarios/receipt-ocr',
    },
    {
      label: 'Set up AI fields',
      description: 'Configure text, structured, and vision-assisted outputs per record.',
      href: '/docs/tables/ai-field-setup',
    },
    {
      label: 'Export table data',
      description: 'Move approved records into another finance or reporting system.',
      href: '/docs/tables/csv-export',
    },
  ],
  'product-asset-pipeline': [
    {
      label: 'Complete product asset scenario',
      description: 'Follow the full brief-to-design-to-launch-copy production chain.',
      href: '/docs/scenarios/product-asset-pipeline',
    },
    {
      label: 'Set up AI fields',
      description: 'Connect downstream text and image generation to structured source fields.',
      href: '/docs/tables/ai-field-setup',
    },
    {
      label: 'Structured data tables',
      description: 'Learn how records, views, filters, attachments, and fields fit together.',
      href: '/showcase/table/info',
    },
  ],
  'campaign-assets': [
    {
      label: 'Complete campaign asset scenario',
      description: 'See the ready-to-adapt landscape and vertical creative workflow.',
      href: '/docs/scenarios/campaign-assets',
    },
    {
      label: 'Set up AI fields',
      description: 'Generate format-specific titles and imagery from the same source row.',
      href: '/docs/tables/ai-field-setup',
    },
    {
      label: 'Create table views',
      description: 'Build separate production, review, and approval views over the same records.',
      href: '/docs/tables/create-view',
    },
  ],
  'business-reporting': [
    {
      label: 'Structured data tables',
      description: 'Model metrics as typed, editable records with views and formulas.',
      href: '/showcase/table/info',
    },
    {
      label: 'Table field types',
      description: 'Choose explicit types for dates, numbers, categories, links, and calculations.',
      href: '/docs/tables/field-types',
    },
    {
      label: 'Embed a table in a document',
      description: 'Keep the source metrics visible beside the final management narrative.',
      href: '/docs/editor/embed-table-in-doc',
    },
  ],
  'receipt-images-to-structured-table': [
    {
      label: 'Receipt OCR template',
      description: 'Inspect the real fields, starter file, source records, and known limits.',
      href: '/skills/tables/receipt-ocr-table',
    },
    {
      label: 'Missing-field checklist',
      description: 'Recover incomplete rows without overwriting verified values.',
      href: '/blog/receipt-ocr-missing-fields-review',
    },
  ],
  'generate-product-copy-and-images-from-table': [
    {
      label: 'Batch product template',
      description: 'Open the five-concept starter and inspect its connected output fields.',
      href: '/skills/tables/batch-product-designer',
    },
    {
      label: 'Set up AI fields',
      description: 'Configure field prompts and run only the outputs that need regeneration.',
      href: '/docs/tables/ai-field-setup',
    },
  ],
  'generate-youtube-thumbnails-in-batch': [
    {
      label: 'Thumbnail template',
      description: 'Download the five-record starter with landscape and vertical output fields.',
      href: '/skills/tables/thumbnail-generator',
    },
    {
      label: 'Attachment troubleshooting',
      description: 'Separate image generation failure from local attachment rendering.',
      href: '/blog/ai-image-field-attachments-not-loading',
    },
  ],
  'ai-table-generator': [
    {
      label: 'Import a CSV or spreadsheet',
      description: 'Preview the sheet, check the guessed column types, and import into a new or existing table.',
      href: '/docs/tables/csv-import',
    },
    {
      label: 'Field types',
      description: 'Choose the type each column needs so values sort and filter correctly.',
      href: '/docs/tables/field-types',
    },
    {
      label: 'Set up AI fields',
      description: 'Fill a column for every row by generating, extracting, or classifying from other fields.',
      href: '/docs/tables/ai-field-setup',
    },
    {
      label: 'Everything the Table kit does',
      description: 'Fields, linked tables, views, dashboards, formats, and AI commands.',
      href: '/showcase/table/info',
    },
  ],
  'build-simple-client-crm': [
    {
      label: 'Simple client CRM template',
      description: 'Inspect the separate Clients and Quotes table schemas.',
      href: '/skills/tables/simple-client-crm',
    },
  ],

  'create-mind-map-for-research': [
    {
      label: 'Research mind-map template',
      description: 'Inspect the editable topic, evidence, idea, and question branches.',
      href: '/skills/whiteboards/mind-map',
    },
    {
      label: 'Research to report',
      description: 'Move source-backed structure into a reviewable written brief.',
      href: '/use-cases/note/research-to-report',
    },
  ],
  'map-approval-process-with-flowchart': [
    {
      label: 'Approval flowchart template',
      description: 'Inspect editable start, action, decision, revision, and finish nodes.',
      href: '/skills/whiteboards/flowchart',
    },
    {
      label: 'Review AI document changes',
      description: 'Apply a visible approval process to additions, deletions, and rewrites.',
      href: '/use-cases/note/document-review',
    },
  ],
}

export default function UseCaseDetail() {
  const { kit, slug } = useParams<{ kit: string; slug: string }>()
  const { t, path } = useLocale()
  const useCase = slug ? getUseCase(slug) : undefined
  if (!useCase) return <NotFound />
  if (useCase.slug !== slug || useCase.kit !== kit) return <Navigate to={path(useCasePath(useCase))} replace />

  const copy = useCase.copy
  // The same kit's use cases first, then the others in catalogue order.
  const related = [
    ...USE_CASES.filter((item) => item.slug !== useCase.slug && item.kit === useCase.kit),
    ...USE_CASES.filter((item) => item.kit !== useCase.kit),
  ].slice(0, 3)
  const kitLabel = kitName(useCase.kit)
  const guides = USE_CASE_GUIDES[useCase.slug] ?? []
  const soonNote = releaseNote(useCase.kit)

  return (
    <>
      <Seo
        title={useCase.slug === 'product-asset-pipeline' ? 'Product asset pipeline: from brief to reviewed visuals' : `${copy.title} — Kition`}
        description={copy.hero}
        jsonLd={breadcrumbJsonLd([
          { name: t.meta.siteName, url: SITE_URL + path('/') },
          { name: t.pageLabels.useCases, url: SITE_URL + path('/use-cases') },
          { name: `${kitLabel} use cases`, url: SITE_URL + path(useCaseKitPath(useCase.kit)) },
          { name: copy.title, url: SITE_URL + path(useCasePath(useCase)) },
        ])}
      />

      <section className="relative overflow-hidden bg-navy-ink text-white">
        <div className="pointer-events-none absolute inset-0 bg-aurora opacity-45" />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid bg-dotgrid-mask" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[60vh] bg-spotlight" />

        <Container className="relative py-14 md:py-20">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/55">
            <Link to={path(useCaseKitPath(useCase.kit))} className="inline-flex items-center gap-2 hover:text-white">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              {kitLabel} use cases
            </Link>
            <Link to={path('/use-cases')} className="hover:text-white">All use cases</Link>
            <a href={kitPath(useCase.kit)} className="hover:text-white">About the {kitLabel} kit</a>
          </nav>

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-14">
            <div>
              <span className="eyebrow-pill">{useCase.category}</span>
              <h1 className="mt-6 text-h1 leading-[1.05] text-white md:text-display-lg">
                {copy.title}
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-white/75">{copy.hero}</p>
              {soonNote && <p className="mt-4 text-sm leading-relaxed text-white/60">{soonNote}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={path('/download')} className="btn-primary">
                  {downloadLinkLabel('Download Kition')}
                </Link>
                {guides[0] && (
                  <GuideLink href={guides[0].href} path={path} className="btn-outline-dark">
                    {guides[0].label}
                  </GuideLink>
                )}
              </div>
            </div>

            <ProductFrame useCase={useCase} priority />
          </div>
        </Container>
      </section>

      <Section tone="canvas" padded="md">
        <div className="grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 md:grid-cols-3">
          <AtAGlanceItem icon={Users} label="Best for" body={copy.who} />
          <AtAGlanceItem icon={FileInput} label="Input" body={copy.input} />
          <AtAGlanceItem icon={FileOutput} label="Output" body={copy.output} />
        </div>
      </Section>

      <Section tone="soft" padded="lg" className="border-y border-hairline-soft">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-white/40">
              The operational gap
            </p>
            <h2 className="mt-4 text-h2 text-ink">Why this work breaks across separate tools</h2>
            <p className="mt-5 text-base leading-8 text-white/60">{copy.problem}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
              What Kition changes
            </p>
            <h2 className="mt-4 text-h2 text-ink">Keep the source, the Agent, and the result together</h2>
            <p className="mt-5 text-base leading-8 text-white/60">{copy.solution}</p>
          </div>
        </div>
      </Section>

      <Section tone="canvas" padded="lg">
        <div className="grid gap-8 lg:grid-cols-[minmax(260px,0.55fr)_minmax(0,1.45fr)]">
          <div>
            <span className="eyebrow-pill-light">How it works</span>
            <h2 className="mt-5 text-h2 text-ink md:text-h1">A complete, reviewable workflow.</h2>
            <p className="mt-5 text-base leading-relaxed text-white/60">
              The goal is not a clever prompt. It is a visible chain from source material to an
              approved artifact that can be reused.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {copy.workflow.map((step, index) => (
              <div key={step.title} className="rounded-xl border border-white/10 bg-white/[0.035] p-6">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 font-mono text-xs text-primary">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>
                <h3 className="mt-6 text-h5 text-white">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/55">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="soft" padded="lg" className="border-y border-hairline-soft">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-xl border border-warning-border bg-warning-background p-7 md:p-8">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-warning" aria-hidden />
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-warning-foreground">
                Human review
              </p>
            </div>
            <h2 className="mt-5 text-h3 text-ink">Check this before the work moves forward</h2>
            <ul className="mt-6 space-y-4">
              {copy.review.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-white/65">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-white/10 bg-canvas p-7 md:p-8">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-primary">Outcome</p>
            <h2 className="mt-5 text-h3 text-ink">What remains after the Agent finishes</h2>
            <ul className="mt-6 grid gap-3">
              {copy.outcomes.map((item) => (
                <li key={item} className="flex gap-3 rounded-lg border border-white/10 bg-white/[0.025] p-4 text-sm leading-relaxed text-white/65">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {guides.length > 0 && (
        <Section tone="canvas" padded="lg">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)]">
            <div>
              <span className="eyebrow-pill-light">Build this use case</span>
              <h2 className="mt-5 text-h2 text-ink">Use the product guides, then adapt the workflow.</h2>
              <p className="mt-5 text-base leading-relaxed text-white/60">
                Start from the documented Kition objects and keep only the fields, review points,
                and automation your process actually needs.
              </p>
            </div>
            <div className="grid gap-4">
              {guides.map((guide) => (
                <GuideLink
                  key={guide.href}
                  href={guide.href}
                  path={path}
                  className="group flex items-center justify-between gap-6 rounded-xl border border-white/10 bg-white/[0.035] p-5 hover:border-white/20 hover:bg-white/[0.05]"
                >
                  <div>
                    <h3 className="text-base font-medium text-white">{guide.label}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/50">{guide.description}</p>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" aria-hidden />
                </GuideLink>
              ))}
            </div>
          </div>
        </Section>
      )}

      {related.length > 0 && (
        <Section tone="soft" padded="lg" className="border-t border-hairline-soft">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="eyebrow-pill-light">More use cases</span>
              <h2 className="mt-5 text-h2 text-ink">See what else the worklayer can hold.</h2>
            </div>
            <Link
              to={path('/use-cases')}
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              View every use case
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {related.map((item) => (
              <RelatedSolution key={item.slug} useCase={item} path={path} />
            ))}
          </div>
        </Section>
      )}

      <ClosingCta />
    </>
  )
}

function ProductFrame({ useCase, priority = false }: { useCase: UseCase; priority?: boolean }) {
  if (!useCase.image) {
    return (
      <figure className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] p-2 shadow-[0_24px_90px_-28px_rgba(86,69,212,0.55)]">
        <div className="aspect-[16/10] overflow-hidden rounded-lg">
          <KitArt kit={useCase.kits?.[0] ?? ''} label={useCase.imageAlt} />
        </div>
      </figure>
    )
  }
  return (
    <figure className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] p-2 shadow-[0_24px_90px_-28px_rgba(86,69,212,0.55)]">
      <div className="flex items-center gap-1.5 px-3 pb-2 pt-1">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
        <span className="ml-2 truncate text-xs text-white/35">Kition workspace</span>
      </div>
      <div className="overflow-hidden rounded-lg bg-[#171920]">
        <img
          src={useCase.image}
          alt={useCase.imageAlt}
          {...mediaSize(useCase.image)}
          className="block h-auto w-full"
          loading={priority ? 'eager' : 'lazy'}
        />
      </div>
    </figure>
  )
}

function AtAGlanceItem({
  icon: Icon,
  label,
  body,
}: {
  icon: typeof Users
  label: string
  body: string
}) {
  return (
    <div className="bg-canvas p-6 md:p-7">
      <Icon className="h-5 w-5 text-primary" aria-hidden />
      <p className="mt-5 text-xs font-medium uppercase tracking-[0.14em] text-white/40">{label}</p>
      <p className="mt-3 text-sm leading-relaxed text-white/65">{body}</p>
    </div>
  )
}

function RelatedSolution({
  useCase,
  path,
}: {
  useCase: UseCase
  path: (value: string) => string
}) {
  return (
    <Link
      to={path(useCasePath(useCase))}
      className="group overflow-hidden rounded-xl border border-white/10 bg-canvas hover:border-white/20"
    >
      <div className="aspect-[16/10] overflow-hidden border-b border-white/10 bg-[#171920]">
        {useCase.image ? (
          <img
            src={useCase.image}
            alt=""
            {...mediaSize(useCase.image)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.015]"
            loading="lazy"
          />
        ) : (
          <KitArt kit={useCase.kits?.[0] ?? ''} label={useCase.imageAlt} />
        )}
      </div>
      <div className="p-5">
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-primary">
          {useCase.category}
        </p>
        <h3 className="mt-3 text-h5 text-white">{useCase.label}</h3>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
          See use case
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </Link>
  )
}
