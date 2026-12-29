import { Link, useLoaderData, useParams } from '@kition-websites/ui/routed/router'
import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { MACHINE_FILES, REFERENCE_HREF, commandKit, kitReferenceDescription, kitReferenceHref, type DevCommand, type PublishedCommandKit } from '@kition-websites/content/kits/dev-commands'
import { kitCommandList, kitEditorCommandList, type DevCommandSummary } from '@kition-websites/content/kits/dev-commands-data'
import { CommandList, ReferenceSection, ReferenceShell } from '../dev/Reference'
import { useDocsPath, useDocsText } from '../dev/docs-text'
import NotFound from '@kition-websites/ui/routed/NotFound'

/**
 * Runs when the page is prerendered (and is left out of the browser's bundle): the kit's commands
 * without their schemas, so the page carries only what its list shows.
 */
export function loader({ params }: { params: { kit?: string } }) {
  const kit = commandKit(params.kit ?? '')
  return { commands: kit ? kitCommandList(kit.kit) : null, editor: kit ? kitEditorCommandList(kit.kit) : [] }
}

/** kitReferenceDescription in Chinese. */
const zhKitDescription = (k: PublishedCommandKit) =>
  `AI agent 可以通过 ${k.prefix}_run 用 ${k.name} kit（${k.version}）在 ${k.fileTypes ?? k.extensions.join(', ')} 文件上执行的 ${k.commands} 个命令：每个命令做什么、它的参数和结果。`

function KitReference({ kit, commands, editor }: { kit: PublishedCommandKit; commands: DevCommandSummary[]; editor: DevCommandSummary[] }) {
  const kept = kit.catalogueCommands - kit.commands
  const t = useDocsText()
  const here = useDocsPath()
  return (
    <>
      <Seo
        ogImage={ogImage('dev-docs')}
        title={t(`${kit.name} kit commands — Kition SDK reference`, `${kit.name} kit 命令 — Kition SDK 参考`)}
        description={t(kitReferenceDescription(kit), zhKitDescription(kit))}
        canonical={here(kitReferenceHref(kit.kit))}
        jsonLd={breadcrumbJsonLd([
          { name: 'Developers', url: SITE_URL + '/' },
          { name: t('Docs', '文档'), url: SITE_URL + '/docs' },
          { name: t('Kit commands', 'Kit 命令'), url: SITE_URL + here(REFERENCE_HREF) },
          { name: `${kit.name} kit`, url: SITE_URL + here(kitReferenceHref(kit.kit)) },
        ])}
      />
      <ReferenceShell active={kit.kit} crumbs={[{ label: t('Docs', '文档'), to: '/docs' }, { label: t('Kit commands', 'Kit 命令'), to: REFERENCE_HREF }, { label: `${kit.name} kit` }]}>
        <header className="border-b border-hairline pb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">{t('Reference', '参考')}</p>
          <h1 className="mt-3 text-h2 text-ink md:text-h1">{t(`${kit.name} kit commands`, `${kit.name} kit 命令`)}</h1>
          <p className="mt-4 text-lg leading-relaxed text-white/70">{t(kitReferenceDescription(kit), zhKitDescription(kit))}</p>
          {kit.prefix !== kit.kit && (
            <p className="mt-4 text-base leading-relaxed text-white/70">
              {t(`Until its next release ${kit.name} is published under its old name: the package is `, `在下一次发布之前，${kit.name} 仍以旧名字发布：包名是 `)}<code className="dref-inline">@kition/{kit.prefix}</code>
              {t(', and its tools begin with ', '，工具名以 ')}<code className="dref-inline">{kit.prefix}_</code>{t('.', ' 开头。')}
            </p>
          )}
        </header>

        <ReferenceSection id="how" title={t('How an agent uses them', 'agent 如何使用它们')}>
          <p className="mt-4 text-base leading-relaxed text-white/70">
            <code className="dref-inline">{kit.prefix}_commands</code>{t(' finds commands by keywords; ', ' 按关键词查找命令；')}<code className="dref-inline">{kit.prefix}_run</code>{t(' runs them as steps, ', ' 把它们作为步骤执行，')}
            <code className="dref-inline">{'{ path, steps: [{ command, params }] }'}</code>{t(', then saves the file and answers each step’s result. With the server’s ', '，然后保存文件并回答每一步的结果。使用服务器的 ')}
            <code className="dref-inline">--unified</code>{t(' tools the same commands go through ', ' 工具时，同样的命令经由 ')}<code className="dref-inline">kit_run</code>{t('. Setup: ', '。设置：')}
            <Link to="/docs/agent" className="font-medium text-primary underline underline-offset-4">Agents (MCP)</Link>{t('.', '。')}
          </p>
          {kept > 0 && (
            <p className="mt-4 text-base leading-relaxed text-white/70">
              {t(`The kit’s catalogue has ${kit.catalogueCommands} commands. The other ${kept} are editor commands: Kition keeps them from agents (its manifest’s `, `该 kit 的目录有 ${kit.catalogueCommands} 个命令。另外 ${kept} 个是编辑器命令：Kition 不把它们提供给 agent（其清单中的 `)}
              <code className="dref-inline">agent.editorOnly</code>{t(' in ', '，位于 ')}<code className="dref-inline">kit.json</code>{t(', and what Kition closes in every kit), so ', '；以及 Kition 在每个 kit 中关闭的命令），所以 ')}
              <code className="dref-inline">{kit.prefix}_commands</code>{t(' does not list them. They are listed ', ' 不会列出它们。它们列在')}
              <a href="#editor-commands" className="font-medium text-primary underline underline-offset-4">{t('below', '下面')}</a>{t(', each with what an agent uses instead.', '，每个都注明 agent 应改用什么。')}
            </p>
          )}
        </ReferenceSection>

        <ReferenceSection id="commands" title={t('Commands', '命令')}>
          {/* The list reads only id, title, description and mutates. */}
          <CommandList kit={kit.kit} commands={commands as DevCommand[]} noun={t('commands', '个命令')} />
        </ReferenceSection>

        {editor.length > 0 && (
          <ReferenceSection id="editor-commands" title={t('Editor commands (not offered to agents)', '编辑器命令（不提供给 agent）')}>
            <CommandList kit={kit.kit} commands={editor as DevCommand[]} noun={t('editor commands', '个编辑器命令')} anchor="editor-ns-" />
          </ReferenceSection>
        )}

        <p className="mt-12 border-t border-hairline pt-5 text-xs leading-relaxed text-white/45">
          {t('Generated from ', '生成自 ')}{kit.source.catalogue}, {kit.source.manifest}{t(' and the kit itself (', ' 和 kit 本身（')}{kit.source.kit}{t('). All of them as JSON Lines: ', '）。全部命令的 JSON Lines：')}
          <a href={MACHINE_FILES.commands} className="underline underline-offset-4 hover:text-primary">commands.jsonl</a>.
        </p>
      </ReferenceShell>
    </>
  )
}

export default function ReferenceKit() {
  const { kit = '' } = useParams()
  const { commands, editor } = useLoaderData<typeof loader>()
  const found = commandKit(kit)
  if (!found || !commands) return <NotFound />
  return <KitReference kit={found} commands={commands} editor={editor} />
}
