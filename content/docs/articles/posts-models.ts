import type { BlogPost } from './types'

export const POSTS_MODELS: BlogPost[] = [
  {
    slug: 'openai-vs-anthropic',
    category: 'models',
    date: '2026-04-23',
    status: 'archived',
    readingTime: 7,
    author: 'Kition Team',
    title: 'OpenAI Responses vs Anthropic Messages: how to pick',
    excerpt: 'Both wires are mature. The differences live in tool-call patterns, streaming preference, and pricing band.',
    body: [
      {
        heading: 'API shape comparison',
        bullets: [
            'Responses: single endpoint, input is a messages array, tool calls are items',
            'Messages: single endpoint, content is a parts array, tool calls are tool_use parts',
            'Both stream, both multimodal, both with hosted tools',
          ],
      },
      {
        heading: 'Picking guidance',
        bullets: [
            'Want Claude → anthropic_messages',
            'Mostly GPT with a fallback chain → responses',
            'Aggregator / reverse-proxy services → responses (their proxies expose this wire)',
            'Other OpenAI-compatible providers → responses',
          ],
      },
    ],
    related: ['claude-as-agent-driver', 'gpt5-as-agent-driver'],
  },
  {
    slug: 'claude-as-agent-driver',
    category: 'models',
    date: '2026-04-25',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Driving the Kition agent with Claude 4.7',
    excerpt: 'Claude is consistently strong on long context, tool use, and alignment. A solid default for the Kition agent.',
    body: [
      {
        heading: 'Setup cheat-sheet',
        bullets: [
            'Wire: anthropic_messages',
            'Common models: `claude-opus-4-7`, `claude-sonnet-4-6`, `claude-haiku-4-5-20251001`',
            'Recommendation: sonnet for daily, opus for hard tasks, haiku for bulk small ones',
            'Hosted web_search tool available out of the box',
          ],
      },
      {
        heading: 'Tips',
        bullets: [
            'Claude shines in plan-then-act loops — let it outline first',
            'Long context (>100K) holds quality but costs scale fast',
            'Tool calls are reliable and the ack style is friendly',
          ],
      },
    ],
    related: ['openai-vs-anthropic', 'choose-model-per-task'],
  },
  {
    slug: 'gpt5-as-agent-driver',
    category: 'models',
    date: '2026-04-27',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Driving the Kition agent with GPT-5',
    excerpt: 'GPT-5 is rock-solid on structured outputs and multi-step function calls. A great fit for OpenAI-native workflows.',
    body: [
      {
        heading: 'Setup cheat-sheet',
        bullets: [
            'Wire: responses',
            'Common models: `gpt-5`, `gpt-5.1` based on availability',
            'Structured outputs (JSON schema) are first-class',
            'Hosted browsing tool may be available depending on your account',
          ],
      },
      {
        heading: 'Tips',
        bullets: [
            'Strict JSON schema → great for AI Field columns',
            'Multi-step function calls are very stable, perfect for chained tool tasks',
            'Have the agent output a "plan JSON" in plan mode — more reliable than freeform text',
          ],
      },
    ],
    related: ['openai-vs-anthropic', 'ai-field-tutorial'],
  },
  {
    slug: 'custom-openai-provider',
    category: 'models',
    date: '2026-05-01',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Configuring a custom OpenAI-compatible provider',
    excerpt: 'Any endpoint following the Responses shape plugs in. Same for Ollama / vLLM / internal gateways.',
    body: [
      {
        heading: 'A generic template',
        code: {
          lang: 'json',
          body: `{
  "name": "internal-llm",
  "baseURL": "https://llm.internal/v1",
  "apiKey": "...",
  "wire": "responses",
  "defaultModel": "internal-foundation-2026-q1"
}`,
        },
      },
      {
        heading: 'Common integrations',
        bullets: [
            'Ollama: baseURL `http://localhost:11434/v1`',
            'vLLM: ships a `responses` endpoint',
            'Together / Fireworks etc: follow their docs',
            'Internal gateway: wrap to match the responses shape',
          ],
      },
    ],
    related: ['common-models-deepseek-qwen-kimi'],
  },
  {
    slug: 'model-usage-dashboard',
    category: 'models',
    date: '2026-05-03',
    status: 'archived',
    readingTime: 5,
    author: 'Kition Team',
    title: 'Model usage dashboard: cost control in practice',
    excerpt: 'Break usage down by provider / model / vault — spot AI-field black holes and long-context abuse.',
    body: [
      {
        heading: 'What the dashboard shows',
        bullets: [
            'Today / this week / this month spend per provider',
            'Top 10 most expensive agent sessions',
            'AI Field fires + costs',
            'Cumulative cost per vault',
          ],
      },
      {
        heading: 'Common runaway patterns',
        bullets: [
            'A 1000-row AI field without manual-refresh',
            'Long-context (>100K) jobs on the priciest model',
            'Subagent recursion too deep (keep ≤ 2)',
            'PostToolUse hook missing throttle, fires constantly',
          ],
      },
    ],
    related: ['ai-field-tutorial', 'choose-model-per-task'],
  },
  {
    slug: 'choose-model-per-task',
    category: 'models',
    date: '2026-05-05',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Per-task model selection: balancing cost and quality',
    excerpt: 'Not every task needs opus / GPT-5. Give light tasks haiku / mini; reserve opus for hard ones.',
    body: [
      {
        heading: 'A recommendation table',
        bullets: [
            'Summary / translation / rewrite → haiku / mini',
            'AI Field computations → haiku / mini',
            'Long tasks, complex plans → opus / GPT-5',
            'Browser scraping + extraction → sonnet / mid-tier',
            'Code patches → opus / GPT-5',
          ],
      },
      {
        heading: 'How to set this in Kition',
        paragraphs: [
            'In `Settings → Agent → Model routing`, set per-tool / per-task default models. AI Field can be configured separately.',
          ],
      },
    ],
    related: ['model-usage-dashboard', 'agent-plan-mode'],
  },
  {
    slug: 'common-models-deepseek-qwen-kimi',
    category: 'models',
    date: '2026-05-07',
    status: 'archived',
    readingTime: 6,
    author: 'Kition Team',
    title: 'Using common model providers in Kition (DeepSeek, Qwen, Kimi, and more)',
    excerpt: 'Configure commonly used OpenAI-compatible models with a baseURL, API key, wire, and exact model id.',
    body: [
      {
        heading: 'What Kition needs',
        bullets: [
            'A recognizable provider name',
            'The provider’s OpenAI-compatible baseURL',
            'An API key stored through Kition’s secure credential storage',
            'The `responses` wire and the exact model id published by the provider',
          ],
      },
      {
        heading: 'Common provider examples',
        bullets: [
            'DeepSeek: baseURL `https://api.deepseek.com`',
            'Qwen: DashScope OpenAI-compatible endpoint',
            'Kimi: baseURL `https://api.moonshot.cn/v1`',
            'GLM, Doubao, OpenRouter, Together, Groq, and local Ollama endpoints can be configured the same way',
          ],
      },
      {
        heading: 'Before you save',
        bullets: [
            'Copy the exact model id from the provider console or `/models` endpoint',
            'Use **Test** on the provider card before selecting the model as a default',
            'Check tool-call support, context limits, latency, and pricing for the tasks you plan to run',
            'Review the provider’s data handling and compliance terms before sending private content',
          ],
      },
    ],
    related: ['custom-openai-provider', 'configure-ai-provider'],
  },
]
