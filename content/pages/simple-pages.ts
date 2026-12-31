import { SITE_LINKS } from '../site/site-links'

export interface Section {
  title: string
  body: string
  /** Optional links shown under the body. */
  links?: { href: string; label: string }[]
}

export interface SimplePageContent {
  eyebrow: string
  title: string
  subtitle: string
  sections: Section[]
}

export const SIMPLE_PAGES: Record<string, SimplePageContent> = {
  'why-kition': {
    eyebrow: 'Why Kition',
    title: 'You and your agent, on the same file',
    subtitle:
      'Kition is sixteen professional editors, one for each kind of file. You, your AI agent and your code work on the same file, with the same engine and the same commands.',
    sections: [
      {
        title: 'The same file, not a copy',
        body: 'Open a `.docx`, `.xlsx`, `.pptx`, `.psd` or `.dxf` file and your agent works in that file. There is nothing to paste into a chat and put back together afterwards. You keep editing, and the file saves in its own format.',
      },
      {
        title: 'The agent uses real commands',
        body: 'Your agent reads the document itself, not a screenshot: this paragraph, that cell, this layer. It then runs the same commands as the editor’s menus. Each call is checked before it runs. If a step in a run fails, the steps before it are taken back. If that fails too, the agent is told.',
      },
      {
        title: 'The kit checks the work',
        body: 'Each kit is a full editor with its own engine. It recalculates the formulas, lays out the pages and renders the picture. Your agent can then ask what is wrong, such as text that overflows its box, and fix it.',
      },
      {
        title: 'You decide',
        body: 'Let the agent edit directly and watch each change land. Or choose **Draft first**, compare the draft with your file, and merge it or discard it. Only you can merge. Its undo and yours stay separate.',
      },
      {
        title: 'The model and the agent are your choice',
        body: 'Use Kition Cloud, your own provider key, or an agent already on your computer, such as Codex or Claude Code. The same kits also work in Claude Code, Codex, Cursor and other agents without the app.',
        links: [{ href: '/agents', label: 'Kition in your agent' }],
      },
      {
        title: 'The files are yours',
        body: 'They stay in a folder you choose, in their own format. You can edit without an account. If you use a remote model, its provider receives your prompts and may receive content from your files.',
        links: [{ href: '/security', label: 'Security' }],
      },
      {
        title: 'Open source, on an open protocol',
        body: 'The app, the sixteen kits and the Kition SDK are open source under Apache-2.0. Agents reach the kits through KHP, the Kit Harness Protocol, which anyone can implement for another agent or another kind of file.',
        links: [{ href: '/khp', label: 'How it is built' }],
      },
    ],
  },
  about: {
    eyebrow: 'About',
    title: 'About Kition — the open pro suite for AI',
    subtitle:
      'Sixteen professional editors in one free desktop app, used by you and your AI agent on the same files.',
    sections: [
      {
        title: 'Who we are',
        body: 'Kition makes the open pro suite for AI: sixteen professional editors, called kits, for office, design, media and engineering files. You, your AI agent and your code work on the same file, with the same engine and the same commands. The app, the kits and the SDK are open source, so you can read the code and check what each release changed. The kits also work outside the app: in Claude Code, Codex, Cursor or DeepSeek Harness, and in other products through the Kition SDK.',
        links: [
          { href: '/agents', label: 'Kition in your agent' },
          { href: 'https://developer.kition.ai', label: 'Kition SDK' },
          { href: SITE_LINKS.githubOrg, label: 'Source on GitHub' },
        ],
      },
      {
        title: 'What we believe',
        body: 'An agent should work on your real files, with the tools a professional uses, where you can watch and take back what it does. You choose the model and the agent, and the files stay yours.',
      },
      {
        title: 'Product principles',
        body: 'Useful: every feature should shorten real work. Transparent: you can see what the agent read, what it ran and what it changed. Honest: we describe what has shipped, not what is planned. Pragmatic: solve real problems, do not stack features.',
      },
      {
        title: 'Get in touch',
        body: 'Feedback, partnerships, hiring — write us at support@kition.ai. We read every email.',
      },
    ],
  },
  security: {
    eyebrow: 'Security',
    title: 'What Kition stores, sends and lets an agent do',
    subtitle:
      'Where your files and keys are kept, when anything leaves your computer, and how you stay in control of an agent’s changes.',
    sections: [
      {
        title: 'Where your files are',
        body: 'Your files live in the workspace folder you choose. Version history, drafts, and comments that a file’s format cannot hold are kept beside them, in the folder’s hidden `.kition/data`, and your agent chats in its hidden `.kition/agents`: both go along when you share the whole folder. Provider credentials, account sessions, logs, caches, and device preferences live outside the workspace, in Kition’s application data. Nothing is uploaded until you use a feature that needs the network, such as Kition Cloud, another model provider, or web search and fetch; those send the data they need.',
      },
      {
        title: 'Your model keys',
        body: 'Kition Desktop keeps your provider keys as plain text files in its application data, outside the workspace. They are not encrypted and do not use the system keychain. Protect your computer and its disk, use keys with a spending limit, and revoke a key with the provider if it leaks.',
      },
      {
        title: 'What an agent did, and what it may do',
        body: 'The Agent timeline shows every tool call with its input, output and errors, along with plan updates, saved results and requests to run a shell command. Shell commands can pause for approval. With **Draft first**, the agent’s edits to a document wait in a draft that only you can merge. There is no per-tool permission screen. An agent on your computer, such as Codex or Claude Code, is its own program with its own sign-in and its own permissions.',
      },
      {
        title: 'What connects to the network',
        body: 'Update checks, your Kition account and Kition Cloud, other model providers, web search and fetch, and services you connect. To limit them, use Kition’s proxy settings, your firewall, your provider’s own limits, and accounts with only the access they need.',
      },
      {
        title: 'Report a vulnerability',
        body: 'Email security@kition.ai, the contact in our security.txt. We reply within two working days and follow standard coordinated disclosure practice. English or Chinese is fine.',
        links: [
          { href: '/.well-known/security.txt', label: 'security.txt' },
          { href: 'mailto:security@kition.ai', label: 'security@kition.ai' },
        ],
      },
    ],
  },
  privacy: {
    eyebrow: 'Legal',
    title: 'Privacy policy',
    subtitle:
      'Last updated December 28, 2026. This policy explains what the desktop app and the kition.ai website collect, when network requests occur, and how analytics works.',
    sections: [
      {
        title: 'What we collect',
        body: 'Kition keeps workspace content local by default. Data leaves the device when you use a networked feature: Kition Cloud, a bring-your-own AI provider, the Agent’s web search and fetch tools, updates, account/billing services, or feedback. The destination depends on the feature you choose.',
      },
      {
        title: 'Desktop app: an install ID, no usage analytics',
        body: 'Kition Desktop sends no usage analytics: it does not report which features you use or which files you have. It does send an install ID to kition.ai, so that Kition can count active installs. The ID goes with each update check (at launch and every 6 hours while **Auto-check** is on, and when you check by hand) and with requests to your Kition account, such as when you sign in. It is 64 characters made from your computer’s machine ID with a one-way function: it stays the same when you reinstall Kition, and nobody can turn it back into the machine ID.',
      },
      {
        title: 'Desktop app: what is kept with the install ID, and how to turn it off',
        body: 'An update check also names the app version, the operating system, the processor type and the update channel. Kition keeps them with the install ID, together with the days the ID was seen. When you are signed in, Kition links the ID to your account. The ID is on by default. To turn it off, open Settings › Privacy in the app and turn off **Include an anonymous install ID**: update checks and your account then work without it, and Kition records nothing about the install. When kition.ai does not answer, the app looks for updates on GitHub, and never sends the ID there.',
      },
      {
        title: 'AI provider privacy',
        body: 'Bring-your-own-provider requests go to the endpoint you configure and are subject to its policies. Kition Cloud requests go through Kition’s hosted service and consume Kition credits. In both cases, review the context tray and do not send content the selected service should not receive.',
      },
      {
        title: 'Website analytics: Google Analytics 4',
        body: 'With your consent, kition.ai loads Google Analytics 4 (Google LLC) to count visits, see which pages and downloads people use, and measure sign-ups and purchases, so we can improve the site. Google Analytics sets `_ga` and `_ga_<id>` cookies (Google’s default lifetime is up to two years) and receives the page address, referrer, browser and device details, and your IP address, which Google uses to estimate a coarse location. Event data is kept for the retention period set on our Google Analytics property, at most 14 months. Google may process this data outside your country. Nothing loads before you accept.',
      },
      {
        title: 'Website analytics: Kition events and visitor cookie',
        body: 'With your consent, the site also sends the same page and button events to Kition’s own server, together with UTM and invite parameters from the link you followed, and sets a `kition_visitor_id` cookie: a random identifier that lasts 180 days and lets us count returning visitors and attribute sign-ups. If you are signed in, events are linked to your Kition account. Without consent, no events are sent and no visitor cookie is set.',
      },
      {
        title: 'Your choice and opting out',
        body: 'The first time you visit, a banner asks whether you accept analytics. Decline keeps only functional storage. Change your choice at any time with Cookie settings at the bottom of every page; declining after accepting stops Google Analytics on the page and deletes the visitor and Google Analytics cookies. You can also block cookies in your browser or install Google’s opt-out add-on (tools.google.com/dlpage/gaoptout).',
      },
      {
        title: 'Functional storage',
        body: 'Without any consent the site uses only what it needs to work: your analytics choice (`kition_analytics_consent`) and theme preference (`kt-theme`) in your browser’s local storage, and, when you sign in to the Kition console, a session cookie. No advertising cookies and no cross-site tracking.',
      },
      {
        title: 'Contact',
        body: 'Privacy questions and requests to access or delete data: support@kition.ai.',
      },
    ],
  },
  terms: {
    eyebrow: 'Legal',
    title: 'Terms of service',
    subtitle:
      'Last updated December 2, 2026. These terms cover the services Kition runs: Kition Account, Kition Cloud and the kition.ai websites.',
    sections: [
      {
        title: 'Open-source license',
        body: 'Kition Desktop, the sixteen kits and the Kition SDK are open source under the Apache License 2.0. That license, in the LICENSE file of each repository, governs how you use, copy, modify and redistribute their code; these terms do not restrict it. The Apache License does not grant rights to the Kition name or logo. Kition One has its own license, free for up to 10 concurrent connections.',
      },
      {
        title: 'Kition Account and Kition Cloud',
        body: 'An account is optional: the desktop app and the kits work without one. If you create an account or buy Kition Cloud credits, you agree to use the service lawfully, keep your sign-in secure, and not abuse or overload it. We may suspend an account that does.',
      },
      {
        title: 'Your data',
        body: 'You retain all rights to the contents of your files. We claim no ownership over your notes, tables, or files.',
      },
      {
        title: 'Responsibility for AI calls',
        body: 'Bring-your-own-provider requests go from the desktop runtime to the configured endpoint; Kition Cloud requests use Kition’s hosted service. Generated content can be wrong, and completed commands, file changes, table writes, web requests, or external actions remain your responsibility to review.',
      },
      {
        title: 'Disclaimer',
        body: 'We do our best to make Kition stable, secure, and pleasant to use, but no software is perfect. To the maximum extent allowed by law, Kition is not liable for indirect damages, data loss (back up!), or consequences of AI outputs.',
      },
      {
        title: 'Changes',
        body: 'These terms may change. Material changes will be announced in-app or by email.',
      },
      {
        title: 'Jurisdiction',
        body: 'Disputes will be resolved amicably where possible; otherwise in the courts of Kition’s registered jurisdiction.',
      },
    ],
  },
  contact: {
    eyebrow: 'Contact',
    title: 'Talk to the people who build Kition',
    subtitle:
      'Help with the app, Kition One for your team, a partnership or a security report: write to the right address below.',
    sections: [
      {
        title: 'Help and feedback',
        body: 'Questions, bug reports, feature requests and billing: support@kition.ai. Or open Settings › Help & feedback inside the app.',
      },
      {
        title: 'Kition One for your team',
        body: 'Early access, sizing, a security questionnaire or a quote: sales@kition.ai. Tell us how many people would edit at the same time and where you would run it.',
        links: [{ href: 'https://one.kition.ai/demo', label: 'Book a demo' }],
      },
      {
        title: 'Partnerships, integrations and press',
        body: 'Putting the kits in your product, working together, or writing about Kition: sales@kition.ai.',
      },
      {
        title: 'Security disclosure',
        body: 'Found a vulnerability? security@kition.ai, as listed in our security.txt. We reply within two working days.',
        links: [{ href: '/.well-known/security.txt', label: 'security.txt' }],
      },
      {
        title: 'Hiring',
        body: 'We hire engineers who care about desktop apps, Rust, TypeScript, and AI systems. Send your CV to support@kition.ai. Remote-friendly.',
      },
      {
        title: 'Community',
        body: 'Join GitHub Discussions to trade workflow recipes, ask for help, and propose improvements. Chat with us on Discord, follow r/Kition on Reddit and @KitionAI on X, or browse the source on GitHub.',
        links: [
          { href: SITE_LINKS.githubDiscussions, label: 'Discussions' },
          { href: SITE_LINKS.discord, label: 'Discord' },
          { href: SITE_LINKS.reddit, label: 'Reddit' },
          { href: SITE_LINKS.x, label: 'X' },
          { href: SITE_LINKS.githubOrg, label: 'GitHub' },
        ],
      },
    ],
  },
}

export function getSimplePage(slug: string): SimplePageContent | undefined {
  return SIMPLE_PAGES[slug]
}
