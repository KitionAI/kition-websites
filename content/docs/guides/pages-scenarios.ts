import { SCENARIO_DOCS } from '../scenario-docs'
import type { DocPage } from './types'
import { DOCS_SOURCE_SHORT, DOCS_VERIFIED_AGAINST, DOCS_VERIFIED_AT } from './guide'

const englishScenarios = SCENARIO_DOCS.map((scenario) => ({ scenario, copy: scenario.copy.en }))

const SCENARIO_VERIFICATION = {
  owner: 'Kition Docs',
  verifiedAt: DOCS_VERIFIED_AT,
  verifiedAgainst: DOCS_VERIFIED_AGAINST,
  sourceRefs: [
    `KitionAI/kition@${DOCS_SOURCE_SHORT}:public/onboarding/manifest.json`,
    `KitionAI/kition@${DOCS_SOURCE_SHORT}:src/features/onboarding/seedOnboardingPack.ts`,
    `KitionAI/kition@${DOCS_SOURCE_SHORT}:public/onboarding/templates/thumbnail-generator.ktable`,
    `KitionAI/kition@${DOCS_SOURCE_SHORT}:public/onboarding/templates/receipt-ocr-table.ktable`,
    `KitionAI/kition@${DOCS_SOURCE_SHORT}:public/onboarding/templates/batch-product-designer.ktable`,
  ],
} as const

export const DOCS_SCENARIOS: DocPage[] = [
  {
    path: 'scenarios',
    group: 'scenarios',
    order: 1,
    title: 'Real-world scenarios',
    summary: 'Complete Kition workflows for campaign assets, receipt OCR, and product asset pipelines.',
    status: 'published',
    updatedAt: DOCS_VERIFIED_AT,
    ...SCENARIO_VERIFICATION,
    body: [
      {
        heading: 'Start from a real work goal',
        paragraphs: [
          'These guides explain what to prepare, what Kition generates, how the fields work together, what a person must review, and how to adapt the workflow for a team.',
          'Each example is an ordinary, editable `.ktable` file, not a locked demo. They are YouTube & TikTok Thumbnail Generator, Receipt OCR Table, and Batch Product Designer in the optional **Table templates** pack: open Settings › Files & data, click **Open** beside **Sample projects and guides**, then **Import** beside **Table templates**. The files go into the workspace folder `Getting Started/Table templates`.',
        ],
        figure: {
          src: '/media/scenarios/covers/campaign-assets.webp',
          alt: 'Campaign asset workflow shown as an editable Kition table',
        },
      },
    ],
    related: englishScenarios.map(({ scenario }) => `scenarios/${scenario.slug}`),
  },
  ...englishScenarios.map<DocPage>(({ scenario, copy }, index) => ({
    path: `scenarios/${scenario.slug}`,
    group: 'scenarios',
    order: index + 2,
    title: copy.title,
    summary: copy.summary,
    status: 'published',
    updatedAt: DOCS_VERIFIED_AT,
    ...SCENARIO_VERIFICATION,
    body: [
      { heading: 'When to use this scenario', paragraphs: [copy.when] },
      { heading: 'What you provide', bullets: copy.inputs },
      { heading: 'What Kition produces', bullets: copy.outputs, figure: { src: scenario.image, alt: copy.imageAlt } },
      { heading: 'How the workflow runs', bullets: copy.steps },
      { heading: 'What to review', bullets: copy.review },
      { heading: 'Ways to adapt it', bullets: copy.adapt },
    ],
    related: ['scenarios', ...englishScenarios.filter((item) => item.scenario.slug !== scenario.slug).map((item) => `scenarios/${item.scenario.slug}`)],
  })),
]
