import { Link } from '@kition-websites/ui/routed/router'
import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { DEV_COMMANDS_SOURCE, MACHINE_FILES, PUBLISHED_COMMAND_KITS, REFERENCE_HREF, UNPUBLISHED_COMMAND_KITS, kitReferenceHref } from '@kition-websites/content/kits/dev-commands'
import { ReferenceSection, ReferenceShell } from '../dev/Reference'
import { useDocsPath, useDocsText } from '../dev/docs-text'

const names = (list: { name: string }[]) => list.map((k) => k.name).join(', ')

export default function Reference() {
  const t = useDocsText()
  const here = useDocsPath()
  const published = names(PUBLISHED_COMMAND_KITS)
  const description = t(
    `Every command an AI agent can run on a Kition kit through <prefix>_run, with its parameters, result and call shape, for ${published}.${UNPUBLISHED_COMMAND_KITS.length ? ' Every other kit lists its commands itself through <prefix>_commands.' : ''}`,
    `AI agent 可以通过 <prefix>_run 在 Kition kit 上执行的每个命令，及其参数、结果和调用形式，覆盖 ${published}。${UNPUBLISHED_COMMAND_KITS.length ? '其他 kit 通过 <prefix>_commands 自己列出它们的命令。' : ''}`,
  )
  return (
    <>
      <Seo
        ogImage={ogImage('dev-docs')}
        title={t('Kit command reference — Kition SDK docs', 'Kit 命令参考 — Kition SDK 文档')}
        description={description}
        canonical={here(REFERENCE_HREF)}
        jsonLd={breadcrumbJsonLd([
          { name: 'Developers', url: SITE_URL + '/' },
          { name: t('Docs', '文档'), url: SITE_URL + '/docs' },
          { name: t('Kit commands', 'Kit 命令'), url: SITE_URL + here(REFERENCE_HREF) },
        ])}
      />
      <ReferenceShell active="kits" crumbs={[{ label: t('Docs', '文档'), to: '/docs' }, { label: t('Kit commands', 'Kit 命令') }]}>
        <header className="border-b border-hairline pb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">{t('Reference', '参考')}</p>
          <h1 className="mt-3 text-h2 text-ink md:text-h1">{t('Kit command reference', 'Kit 命令参考')}</h1>
          <p className="mt-4 text-lg leading-relaxed text-white/70">
            {t('The commands an AI agent runs on a kit’s files: each step of ', 'AI agent 在 kit 的文件上执行的命令：')}<code className="dref-inline">&lt;prefix&gt;_run</code>
            {t(
              ' names one, with its parameters. Each command has a page with what it does, its parameters, its result and how to call it. Generated from the kits, never written by hand.',
              ' 的每一步指定一个命令及其参数。每个命令有一页，说明它做什么、它的参数、它的结果以及如何调用。由 kit 生成，从不手写。',
            )}
          </p>
        </header>

        <ReferenceSection id="published" title={t('Kits in this reference', '本参考包含的 kit')}>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {PUBLISHED_COMMAND_KITS.map((k) => (
              <Link
                key={k.kit}
                to={kitReferenceHref(k.kit)}
                className="group block rounded-2xl border border-hairline bg-canvas p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-card"
              >
                <h3 className="text-h5 text-ink group-hover:text-primary">{t(`${k.name} kit`, `${k.name} kit`)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">
                  {t(`${k.commands} commands for ${k.fileTypes ?? k.extensions.join(', ')}, through `, `${k.commands} 个命令，用于 ${k.fileTypes ?? k.extensions.join(', ')}，通过 `)}<code className="dref-inline">{k.prefix}_run</code>{t(`. Version ${k.version}.`, `。版本 ${k.version}。`)}
                </p>
              </Link>
            ))}
          </div>
        </ReferenceSection>

        {UNPUBLISHED_COMMAND_KITS.length > 0 && (
          <ReferenceSection id="not-published" title={t('Not in this reference yet', '尚未收入本参考')}>
            <p className="mt-4 text-base leading-relaxed text-white/70">
              {names(UNPUBLISHED_COMMAND_KITS)}{t('. These kits are published too, but their command pages are not generated here yet; in a session, ', '。这些 kit 也已发布，但这里还没有生成它们的命令页；在会话中，')}
              <code className="dref-inline">&lt;prefix&gt;_commands</code>{t(' lists each kit’s commands.', ' 会列出每个 kit 的命令。')}
            </p>
          </ReferenceSection>
        )}

        <ReferenceSection id="machine-readable" title={t('For agents and tools', '给 agent 和工具')}>
          <ul className="mt-4 list-disc space-y-2 pl-6 text-base leading-relaxed text-white/70 marker:text-primary">
            <li>
              <a href={MACHINE_FILES.commands} className="font-medium text-primary underline underline-offset-4">commands.jsonl</a>
              {t(': every command above, one JSON object a line (kit, id, title, description, parameter and result schemas, page URL).', '：上面的每个命令，每行一个 JSON 对象（kit、id、标题、描述、参数和结果的 schema、页面 URL）。')}
            </li>
            <li>
              {t('Each page here has a Markdown copy: add ', '这里的每一页都有一份 Markdown 副本：在地址后加上 ')}<code className="dref-inline">.md</code>{t(' to its address.', '。')}
            </li>
            <li>
              <a href={MACHINE_FILES.llms} className="font-medium text-primary underline underline-offset-4">llms.txt</a>{t(': the index of this site for AI readers.', '：本站给 AI 读者的索引。')}
            </li>
            <li>
              {t('In a session, ', '在会话中，')}<code className="dref-inline">&lt;prefix&gt;_commands</code>{t(' searches the same commands by keywords; see ', ' 按关键词搜索同样的命令；见 ')}
              <Link to="/docs/agent" className="font-medium text-primary underline underline-offset-4">Agents (MCP)</Link>{t('.', '。')}
            </li>
          </ul>
        </ReferenceSection>

        <p className="mt-12 border-t border-hairline pt-5 text-xs leading-relaxed text-white/45">
          {t('Generated from the published kits: ', '由已发布的 kit 生成：')}{DEV_COMMANDS_SOURCE}{t(', each kit’s headless package answering its own commands.', '，由每个 kit 的 headless 包回答它自己的命令。')}
        </p>
      </ReferenceShell>
    </>
  )
}
