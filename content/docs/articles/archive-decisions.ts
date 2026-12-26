export type ArchivedPostDisposition =
  | 'keep-rewrite'
  | 'merge-redirect'
  | 'opinion-comparison'
  | 'archive'
  | 'remove'

export interface ArchivedPostDecision {
  slug: string
  disposition: ArchivedPostDisposition
  reason: string
  replacementPath?: string
  /** No remove or redirect decision is final until a current 30/90-day URL export is attached. */
  trafficEvidence: 'pending'
}

const MERGE_TARGETS: Record<string, string> = {
  'install-guide': '/docs/install-kition',
  'first-vault': '/docs/open-workspace',
  'top-30-shortcuts': '/docs/keybindings',
  'workspace-structure': '/docs/open-workspace',
  'configure-ai-provider': '/docs/configure-provider',
  'free-vs-pro': '/docs/desktop/free-vs-pro',
  'what-can-ai-agent-do': '/docs/agent/agent-basics',
  'agent-tools-catalog': '/docs/agent/agent-tool-calls',
  'agent-plan-mode': '/docs/agent/plan-mode',
  'agent-hooks-intro': '/docs/agent/agent-permissions',
  'agent-mcp-setup': '/docs/agent/mcp-setup',
  'views-grid-kanban': '/docs/tables/create-view',
  'ai-field-tutorial': '/docs/tables/ai-field-setup',
  'csv-import-export': '/docs/tables/csv-import',
  'field-types-deep-dive': '/docs/tables/field-types',
  'docs-table-linking': '/docs/tables/link-doc-and-table',
  'obsidian-style-editor': '/docs/editor/markdown-basics',
  'wikilinks-101': '/docs/editor/wikilinks-basics',
  'command-palette-guide': '/docs/kits/command-palette',
  'markdown-toolbar': '/docs/editor/markdown-basics',
  'callout-syntax': '/docs/editor/callouts-syntax',
  'embed-tables-in-docs': '/docs/editor/embed-table-in-doc',
  'doc-templates': '/docs/editor/doc-templates',
  'math-mermaid': '/docs/editor/math-and-diagrams',
  'custom-openai-provider': '/docs/providers/custom-provider-setup',
  'common-models-deepseek-qwen-kimi': '/docs/providers/common-models-setup',
}

const KEEP_REWRITE_SLUGS = [
  'migrate-from-obsidian',
  'migrate-from-notion',
  'agent-organize-vault',
  'agent-save-web',
  'agent-weekly-reports',
  'ai-write-blog-flow',
  'system-prompt-principles',
  'personal-crm-with-tables',
  'content-calendar-template',
  'doc-outline-nav',
  'ai-polish-markdown',
  'creator-end-to-end-workflow',
  'xhs-viral-copy-sop',
  'youtube-script-system',
  'newsletter-creation-flow',
  'short-video-creator-system',
  'agent-content-workflow',
  'freelance-writer-clients',
  'developer-notes-replace-notion',
  'tech-docs-snippets',
  'side-project-ideas',
  'researcher-literature-review',
  'student-course-notes',
  'paper-writing-flow',
  'lab-notebook',
  'consultant-client-system',
  'sales-personal-crm',
  'pm-prd-interviews',
  'startup-meeting-action-items',
] as const

const OPINION_COMPARISON_SLUGS = [
  'tables-vs-notion-db',
  'replace-airtable',
  'openai-vs-anthropic',
  'small-team-replace-notion-cost',
  'kition-vs-notion-deep',
  'kition-vs-obsidian-deep',
  'kition-vs-cursor-deep',
  'kition-vs-claude-desktop',
  'kition-vs-chatgpt-desktop',
  'kition-vs-reflect',
  'kition-vs-roam',
] as const

const REMAIN_ARCHIVED_SLUGS = [
  'browser-agent-xhs',
  'subagents-collaboration',
  'tables-github-issues',
  'claude-as-agent-driver',
  'gpt5-as-agent-driver',
  'model-usage-dashboard',
  'choose-model-per-task',
  'wechat-official-matrix',
  'mcp-dev-tools',
  'pr-review-checklist',
  'team-rfc-process',
  'open-source-issue-triage',
  'pdf-retrieval-pipeline',
  'reading-club-collab',
  'kition-zotero-citations',
  'lawyer-case-management',
  'hr-pipeline',
  'workflow-field-reference-unresolved',
  'preview-workflow-email-without-sending',
] as const

const mergeDecisions = Object.entries(MERGE_TARGETS).map(([slug, replacementPath]) => ({
  slug,
  disposition: 'merge-redirect' as const,
  reason: 'This topic is now maintained in the current product documentation.',
  replacementPath,
  trafficEvidence: 'pending' as const,
}))

const rewriteDecisions = KEEP_REWRITE_SLUGS.map((slug) => ({
  slug,
  disposition: 'keep-rewrite' as const,
  reason: 'The user task remains useful, but the article must be rebuilt from current product behavior.',
  trafficEvidence: 'pending' as const,
}))

const comparisonDecisions = OPINION_COMPARISON_SLUGS.map((slug) => ({
  slug,
  disposition: 'opinion-comparison' as const,
  reason: 'Keep only as a dated comparison with current external sources and explicit opinion boundaries.',
  trafficEvidence: 'pending' as const,
}))

const archiveDecisions = REMAIN_ARCHIVED_SLUGS.map((slug) => ({
  slug,
  disposition: 'archive' as const,
  reason: 'The article depends on unshipped, sensitive, or unverified behavior and remains withdrawn.',
  trafficEvidence: 'pending' as const,
}))

export const ARCHIVED_POST_DECISIONS: ArchivedPostDecision[] = [
  ...mergeDecisions,
  ...rewriteDecisions,
  ...comparisonDecisions,
  ...archiveDecisions,
]

const decisionBySlug = new Map(ARCHIVED_POST_DECISIONS.map((decision) => [decision.slug, decision]))

export function archiveDecisionFor(slug: string): ArchivedPostDecision | undefined {
  return decisionBySlug.get(slug)
}
