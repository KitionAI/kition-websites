import { Link, useLoaderData, useParams } from '@kition-websites/ui/routed/router'
import { SITE_URL } from '@kition-websites/ui/site'
import { ogImage } from '@kition-websites/seo/og'
import { Seo, breadcrumbJsonLd } from '@kition-websites/ui/routed/seo'
import { MACHINE_FILES, REFERENCE_HREF, commandHref, commandKit, kitReferenceHref, type DevCommand, type EditorCommand, type PublishedCommandKit } from '@kition-websites/content/kits/dev-commands'
import { commandPage } from '@kition-websites/content/kits/dev-commands-data'
import { ReferenceCode, ReferenceSection, ReferenceShell, SchemaTable } from '../dev/Reference'
import { Inline, inlineText } from '@kition-websites/ui/components/Inline'
import NotFound from '@kition-websites/ui/routed/NotFound'
import { useDocsPath, useDocsText } from '../dev/docs-text'

const json = (value: unknown) => JSON.stringify(value, null, 2)

/**
 * Runs when the page is prerendered (and is left out of the browser's bundle): this command and the
 * ids of its neighbours, not the kit's whole list.
 */
export function loader({ params }: { params: { kit?: string; command?: string } }) {
  const kit = commandKit(params.kit ?? '')
  return { page: kit ? commandPage(kit.kit, params.command ?? '') : null }
}

function CommandPage({ kit, command, prev, next }: { kit: PublishedCommandKit; command: DevCommand; prev: string | null; next: string | null }) {
  const optional = Object.keys(command.params.properties ?? {}).filter((name) => !(command.params.required ?? []).includes(name))
  const hasParams = Object.keys(command.params.properties ?? {}).length > 0
  const href = commandHref(kit.kit, command.id)
  const t = useDocsText()
  const here = useDocsPath()
  const description = command.description ?? command.title ?? command.id
  return (
    <>
      <Seo
        ogImage={ogImage('dev-docs')}
        title={`${command.id}${command.title ? `: ${command.title}` : ''} — ${t(`${kit.name} kit command`, `${kit.name} kit 命令`)}`}
        description={inlineText(description)}
        canonical={here(href)}
        ogType="article"
        jsonLd={breadcrumbJsonLd([
          { name: 'Developers', url: SITE_URL + '/' },
          { name: t('Docs', '文档'), url: SITE_URL + '/docs' },
          { name: t('Kit commands', 'Kit 命令'), url: SITE_URL + here(REFERENCE_HREF) },
          { name: `${kit.name} kit`, url: SITE_URL + here(kitReferenceHref(kit.kit)) },
          { name: command.id, url: SITE_URL + here(href) },
        ])}
      />
      <ReferenceShell
        active={kit.kit}
        command={command.id}
        crumbs={[{ label: t('Docs', '文档'), to: '/docs' }, { label: t('Kit commands', 'Kit 命令'), to: REFERENCE_HREF }, { label: `${kit.name} kit`, to: kitReferenceHref(kit.kit) }, { label: command.id }]}
      >
        <header className="border-b border-hairline pb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">{t(`${kit.name} kit command`, `${kit.name} kit 命令`)}</p>
          <h1 className="mt-3 break-words font-mono text-h3 text-ink md:text-h2">{command.id}</h1>
          {command.title && <p className="mt-3 text-xl text-ink">{command.title}</p>}
          {command.description && <p className="mt-4 text-lg leading-relaxed text-white/70"><Inline text={command.description} codeClassName="dref-inline" /></p>}
          <dl className="dref-facts">
            <dt>Kit</dt>
            <dd>
              {kit.name} {kit.version} ({kit.fileTypes ?? kit.extensions.join(', ')})
            </dd>
            <dt>{t('Changes the document', '修改文档')}</dt>
            <dd>{command.mutates ? t('yes', '是') : t('no', '否')}</dd>
            {command.targets && (
              <>
                <dt>{t('Acts on', '作用对象')}</dt>
                <dd>
                  <code className="dref-inline">{command.targets.param}</code> ({command.targets.takes}){t(', which a run step’s ', '，由 run 步骤的 ')}<code className="dref-inline">on</code>{t(' fills', ' 填入')}
                </dd>
              </>
            )}
          </dl>
        </header>

        <ReferenceSection id="parameters" title={t('Parameters', '参数')}>
          {hasParams ? (
            <SchemaTable schema={command.params} caption={t(`Parameters of ${command.id}`, `${command.id} 的参数`)} />
          ) : (
            <p className="mt-4 text-base leading-relaxed text-white/70">{t('None.', '无。')}</p>
          )}
        </ReferenceSection>

        <ReferenceSection id="call" title={t(`Call through ${kit.prefix}_run`, `通过 ${kit.prefix}_run 调用`)}>
          <ReferenceCode code={command.call} lang="text" />
          <p className="mt-3 text-sm leading-relaxed text-white/55">
            {t('The required parameters, with placeholders for their types: not a tested example.', '必需参数，用类型占位符表示：不是经过测试的示例。')}
            {optional.length ? (
              <>
                {' '}{t('Optional: ', '可选：')}{optional.map((name, n) => (
                  <span key={name}>
                    {n > 0 && ', '}
                    <code className="dref-inline">{name}</code>
                  </span>
                ))}
                .
              </>
            ) : null}{' '}
            {kit.prefix}_run{t(' answers the step’s result in ', ' 在 ')}<code className="dref-inline">completed[i].result</code>{t('.', ' 中给出该步骤的结果。')}
          </p>
        </ReferenceSection>

        <ReferenceSection id="result" title={t('Result', '结果')}>
          {command.result ? (
            <>
              <SchemaTable schema={command.result} caption={t(`Result of ${command.id}`, `${command.id} 的结果`)} />
              <details className="dref-details">
                <summary>{t('Result JSON Schema', '结果的 JSON Schema')}</summary>
                <ReferenceCode code={json(command.result)} lang="json" />
              </details>
            </>
          ) : (
            <p className="mt-4 text-base leading-relaxed text-white/70">{t('The kit gives no result schema for this command.', '该 kit 没有为这个命令给出结果 schema。')}</p>
          )}
        </ReferenceSection>

        {hasParams && (
          <ReferenceSection id="schema" title={t('Parameter schema', '参数 schema')}>
            <ReferenceCode code={json(command.params)} lang="json" />
          </ReferenceSection>
        )}

        <nav aria-label="More commands" className="mt-12 flex flex-wrap justify-between gap-4 border-t border-hairline pt-6 text-sm">
          {prev ? (
            <Link to={commandHref(kit.kit, prev)} className="text-white/60 hover:text-primary">
              ← <code className="dref-inline">{prev}</code>
            </Link>
          ) : (
            <span />
          )}
          <Link to={kitReferenceHref(kit.kit)} className="text-white/60 hover:text-primary">
            {t(`All ${kit.name} kit commands`, `全部 ${kit.name} kit 命令`)}
          </Link>
          {next ? (
            <Link to={commandHref(kit.kit, next)} className="text-white/60 hover:text-primary">
              <code className="dref-inline">{next}</code> →
            </Link>
          ) : (
            <span />
          )}
        </nav>
        <p className="mt-8 text-xs leading-relaxed text-white/45">
          {t('Generated from ', '生成自 ')}{kit.source.catalogue}{t(' and the kit itself (', ' 和 kit 本身（')}{kit.source.kit}{t('). As data: ', '）。数据形式：')}
          <a href={MACHINE_FILES.commands} className="underline underline-offset-4 hover:text-primary">commands.jsonl</a>.
        </p>
      </ReferenceShell>
    </>
  )
}

/**
 * A command of the kit's catalogue that Kition keeps from agents: the editor runs it (its menu and
 * shortcut, as the kit lists them); an agent is not offered it, so the page shows no call and says
 * what the kit's manifest gives an agent instead.
 */
function EditorCommandPage({ kit, command, prev, next }: { kit: PublishedCommandKit; command: EditorCommand; prev: string | null; next: string | null }) {
  const hasParams = Object.keys(command.params.properties ?? {}).length > 0
  const href = commandHref(kit.kit, command.id)
  const t = useDocsText()
  const here = useDocsPath()
  const description = command.description ?? command.title ?? command.id
  return (
    <>
      <Seo
        ogImage={ogImage('dev-docs')}
        title={`${command.id}${command.title ? `: ${command.title}` : ''} — ${t(`${kit.name} kit editor command`, `${kit.name} kit 编辑器命令`)}`}
        description={`${inlineText(description)} ${t(`An editor command of the ${kit.name} kit, not offered to agents.`, `${kit.name} kit 的编辑器命令，不提供给 agent。`)}`}
        canonical={here(href)}
        ogType="article"
        jsonLd={breadcrumbJsonLd([
          { name: 'Developers', url: SITE_URL + '/' },
          { name: t('Docs', '文档'), url: SITE_URL + '/docs' },
          { name: t('Kit commands', 'Kit 命令'), url: SITE_URL + here(REFERENCE_HREF) },
          { name: `${kit.name} kit`, url: SITE_URL + here(kitReferenceHref(kit.kit)) },
          { name: command.id, url: SITE_URL + here(href) },
        ])}
      />
      <ReferenceShell
        active={kit.kit}
        command={command.id}
        crumbs={[{ label: t('Docs', '文档'), to: '/docs' }, { label: t('Kit commands', 'Kit 命令'), to: REFERENCE_HREF }, { label: `${kit.name} kit`, to: kitReferenceHref(kit.kit) }, { label: command.id }]}
      >
        <header className="border-b border-hairline pb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">{t(`${kit.name} kit editor command`, `${kit.name} kit 编辑器命令`)}</p>
          <h1 className="mt-3 break-words font-mono text-h3 text-ink md:text-h2">{command.id}</h1>
          {command.title && <p className="mt-3 text-xl text-ink">{command.title}</p>}
          {command.description && <p className="mt-4 text-lg leading-relaxed text-white/70"><Inline text={command.description} codeClassName="dref-inline" /></p>}
          <dl className="dref-facts">
            <dt>Kit</dt>
            <dd>
              {kit.name} {kit.version} ({kit.fileTypes ?? kit.extensions.join(', ')})
            </dd>
            <dt>{t('Changes the document', '修改文档')}</dt>
            <dd>{command.mutates ? t('yes', '是') : t('no', '否')}</dd>
            {command.menu?.length ? (
              <>
                <dt>{t('In the editor', '在编辑器中')}</dt>
                <dd>
                  {command.menu.join(' › ')}
                  {command.shortcut ? <> (<kbd className="dref-inline">{command.shortcut}</kbd>)</> : null}
                </dd>
              </>
            ) : null}
            <dt>Agent</dt>
            <dd>{t('Not offered', '不提供')}</dd>
          </dl>
        </header>

        <ReferenceSection id="agents" title={t('Not offered to agents', '不提供给 agent')}>
          <p className="mt-4 text-base leading-relaxed text-white/70">
            {command.instead ? (
              <>
                {t('The kit’s manifest keeps this command for the editor (', 'kit 的清单把这个命令留给编辑器（')}<code className="dref-inline">agent.editorOnly</code>{t(' in ', '，位于 ')}<code className="dref-inline">kit.json</code>{t('), so ', '），所以 ')}
                <code className="dref-inline">{kit.prefix}_commands</code>{t(' does not list it and ', ' 不列出它，')}<code className="dref-inline">{kit.prefix}_run</code>{t(' does not run it. An agent uses instead: ', ' 也不执行它。agent 改用：')}<Inline text={command.instead} codeClassName="dref-inline" />
              </>
            ) : (
              <>
                {t('Kition keeps this command from agents in every kit, so ', 'Kition 在每个 kit 中都不把这个命令提供给 agent，所以 ')}<code className="dref-inline">{kit.prefix}_commands</code>{t(' does not list it and ', ' 不列出它，')}
                <code className="dref-inline">{kit.prefix}_run</code>{t(' does not run it. A host application can still run it through the editor.', ' 也不执行它。宿主应用仍可以通过编辑器执行它。')}
              </>
            )}
          </p>
        </ReferenceSection>

        <ReferenceSection id="parameters" title={t('Parameters', '参数')}>
          {hasParams ? (
            <SchemaTable schema={command.params} caption={t(`Parameters of ${command.id}`, `${command.id} 的参数`)} />
          ) : (
            <p className="mt-4 text-base leading-relaxed text-white/70">{t('None.', '无。')}</p>
          )}
        </ReferenceSection>

        <ReferenceSection id="result" title={t('Result', '结果')}>
          {command.result ? (
            <SchemaTable schema={command.result} caption={t(`Result of ${command.id}`, `${command.id} 的结果`)} />
          ) : (
            <p className="mt-4 text-base leading-relaxed text-white/70">{t('The kit gives no result schema for this command.', '该 kit 没有为这个命令给出结果 schema。')}</p>
          )}
        </ReferenceSection>

        <nav aria-label="More editor commands" className="mt-12 flex flex-wrap justify-between gap-4 border-t border-hairline pt-6 text-sm">
          {prev ? (
            <Link to={commandHref(kit.kit, prev)} className="text-white/60 hover:text-primary">
              ← <code className="dref-inline">{prev}</code>
            </Link>
          ) : (
            <span />
          )}
          <Link to={kitReferenceHref(kit.kit)} className="text-white/60 hover:text-primary">
            {t(`All ${kit.name} kit commands`, `全部 ${kit.name} kit 命令`)}
          </Link>
          {next ? (
            <Link to={commandHref(kit.kit, next)} className="text-white/60 hover:text-primary">
              <code className="dref-inline">{next}</code> →
            </Link>
          ) : (
            <span />
          )}
        </nav>
        <p className="mt-8 text-xs leading-relaxed text-white/45">{t('Generated from ', '生成自 ')}{kit.source.catalogue}{t(' and ', ' 和 ')}{kit.source.manifest}{t('.', '。')}</p>
      </ReferenceShell>
    </>
  )
}

export default function ReferenceCommand() {
  const { kit = '' } = useParams()
  const { page } = useLoaderData<typeof loader>()
  const found = commandKit(kit)
  if (!found || !page) return <NotFound />
  if (page.editor) return <EditorCommandPage kit={found} command={page.command} prev={page.prev} next={page.next} />
  return <CommandPage kit={found} command={page.command} prev={page.prev} next={page.next} />
}
