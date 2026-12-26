import { memo } from 'react'
import { useCopy } from '@kition-websites/ui/i18n/server'
import { rich } from '@kition-websites/ui/i18n/rich'

/**
 * The one command shown three ways, from the Sheet kit's catalogue (content/generated/commands/sheet.json,
 * checked by landing.test.tsx): its title in the editor's menu, an agent's `sheet_run` step and a
 * page's `editor.commands.run` (kition-sdk docs/sdk/kca.md).
 */
export const USERS_COMMAND = { kit: 'sheet', id: 'row.insert', title: 'Insert Sheet Rows', params: { rows: '3:5' } } as const
const { kit, id, title, params } = USERS_COMMAND
const USERS = [
  { user: 'you', call: title },
  { user: 'agent', call: `${kit}_run ${id} {rows: "${params.rows}"}` },
  { user: 'code', call: `editor.commands.run('${id}', {rows: '${params.rows}'})` },
] as const

/** One kit, three users: a person, an agent and a program run the same command on the same file. */
export const UsersSection = memo(function UsersSection() {
  const c = useCopy('home').users
  return (
    <section id="users" className="pad-y wrap" aria-labelledby="users-title">
      <div className="grid sec-head" data-rv="">
        <div className="label">{c.label}</div>
        <h2 className="d" id="users-title">{rich(c.title)}</h2>
        <p className="lede">{c.lede}</p>
      </div>
      <ul className="kit-facts sec-facts users-facts">
        {USERS.map(({ user, call }) => (
          <li key={user} className="kit-fact" data-rv="">
            <p className="label">{c.cards[user].who}</p>
            <h3>{c.cards[user].title}</h3>
            <p>{c.cards[user].body}</p>
            <code translate="no">{call}</code>
          </li>
        ))}
      </ul>
      <p className="sec-cap" data-rv="">{c.example}</p>
    </section>
  )
})
