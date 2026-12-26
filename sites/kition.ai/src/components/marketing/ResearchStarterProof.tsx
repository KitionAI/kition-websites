import { CheckIcon as Check, DownloadIcon as Download, FileArchiveIcon as FileArchive, SearchCheckIcon as SearchCheck } from '@kition/tessera/icons/react'
import { Section } from './Section'

export const RESEARCH_STARTER_ZIP = '/downloads/competitive-research-brief-starter-v1.zip'
export const RESEARCH_STARTER_PDF = '/downloads/competitive-research-brief-starter-v1.pdf'
export const RESEARCH_STARTER_VALIDATION = '/downloads/competitive-research-brief-demo-validation.md'

const CONTENTS = [
  'Research brief and 15-source evidence CSV',
  'Structured findings and editable Markdown report',
  'Agent task, human review checklist, and validation report',
  'Five-page PDF, and the screenshots and demo of the recorded run',
]

const RUN_FACTS = [
  { value: '3', label: 'workspace files changed' },
  { value: '14', label: 'report changes surfaced' },
  { value: '1', label: 'unsupported completion claim caught' },
]

/** What Kition Desktop does now for the same review, as its guides state it. */
const TODAY = [
  { text: 'Each tool call of the run is a step in the chat, with its Input and Output, so its summary can be checked against what it did.', link: 'Read the agent’s steps', href: '/docs/agent/agent-tool-calls' },
  { text: 'The agent’s edits to an existing note, such as the report, arrive as a draft: you compare Document now with With the draft merged, then Merge or Discard.', link: 'Live edits and drafts', href: '/docs/agent/plan-mode' },
  { text: 'Web Fetch reads the pages you name; a site you did not name asks first, with an approval card.', link: 'Research the web with the agent', href: '/docs/agent/web-research' },
]

export function ResearchStarterProof() {
  return (
    <Section tone="soft" padded="lg" className="border-y border-hairline-soft">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-14">
        <div>
          <span className="eyebrow-pill-light">Free audited starter</span>
          <h2 className="mt-5 text-h2 text-ink md:text-h1">
            The Agent said done. The tool log said otherwise.
          </h2>
          <p className="mt-5 text-base leading-8 text-white/65">
            In the recorded run, the Agent said all 15 source URLs had been attempted. The event
            log contained five web-search operations touching three addresses. Because the tool
            trace and the changes to the report stayed visible, the reviewer could verify one
            claim, reject a product-scope error, and correct a source before the report left the
            workspace. The run was recorded with an earlier version of Kition, whose screens the
            starter's screenshots and demo show.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-3">
            {RUN_FACTS.map((fact) => (
              <div key={fact.label} className="rounded-xl border border-white/10 bg-canvas p-4">
                <p className="font-mono text-2xl font-semibold text-primary">{fact.value}</p>
                <p className="mt-2 text-xs leading-relaxed text-white/45">{fact.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={RESEARCH_STARTER_ZIP}
              download
              className="btn-primary"
              data-analytics-placement="research-starter-section"
            >
              <Download className="h-4 w-4" aria-hidden />
              Download the free starter
            </a>
            <a
              href={RESEARCH_STARTER_PDF}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-dark"
              data-analytics-placement="research-starter-pdf"
            >
              Preview the PDF
            </a>
            <a
              href={RESEARCH_STARTER_VALIDATION}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-2 text-sm font-medium text-primary hover:underline"
            >
              Read the run validation
            </a>
          </div>

          <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex items-center gap-3">
              <FileArchive className="h-5 w-5 text-primary" aria-hidden />
              <h3 className="text-base font-medium text-white">Everything needed to inspect or rerun it</h3>
            </div>
            <ul className="mt-4 grid gap-3">
              {CONTENTS.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-white/55">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-canvas p-6">
          <div className="flex items-center gap-3">
            <SearchCheck className="h-5 w-5 text-primary" aria-hidden />
            <h3 className="text-base font-medium text-white">The same review in Kition Desktop today</h3>
          </div>
          <ul className="mt-4 grid gap-3">
            {TODAY.map((item) => (
              <li key={item.text} className="flex gap-3 text-sm leading-relaxed text-white/55">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                <span>
                  {item.text}{' '}
                  <a href={item.href} className="font-medium text-primary hover:underline">{item.link}</a>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}
