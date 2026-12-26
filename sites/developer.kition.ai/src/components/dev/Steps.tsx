import type { PathStep } from '@kition-websites/content/pages/dev/dev-home'
import { CopyCommand } from '@kition-websites/ui/components/sites/CopyCommand'
import { Code } from './DevSite'

/** The first steps of a way in: at most three, each with a command or a snippet to copy. */
export function Steps({ steps, placement }: { steps: PathStep[]; placement: string }) {
  return (
    <ol className="dv-path-steps">
      {steps.map((s) => (
        <li key={s.title}>
          <div className="dv-step-h"><span><b>{s.title}</b>{s.text}</span></div>
          {s.command ? <CopyCommand command={s.command} placement={placement} /> : null}
          {s.code ? <Code file={s.code.file} code={s.code.text} copy /> : null}
        </li>
      ))}
    </ol>
  )
}
