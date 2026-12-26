import { memo, type CSSProperties } from 'react'
import { useCopy } from '@kition-websites/ui/i18n/server'
import { rich } from '@kition-websites/ui/i18n/rich'

const LAYERS = [
  ['Sky', '#ff7aa8'],
  ['Sun', '#fff3c9'],
  ['Ridge', '#3b1f7a'],
  ['Hills', '#1a1240'],
  ['Adjust', '#4ccbf0'],
] as const

/** The SDK facts beside the `KitionEmbed.mount` snippet and a host app showing the photo kit. */
export function SdkBody() {
  const c = useCopy('home').sdk
  return (
    <div className="grid sdk">
      <div className="sdk-copy" data-rv="">
        <p className="big">{c.big}</p>
        <ol>
          {c.points.map((p, i) => <li key={p}><span>{String(i + 1).padStart(2, '0')}</span>{p}</li>)}
        </ol>
      </div>
      <div className="sdk-demo" data-rv="">
        <div className="code" role="group" aria-label={c.example}>
          <span className="file">embed.ts</span>
          <pre>
            <span className="kw">import</span> <span className="pn">{'{'}</span> KitionEmbed <span className="pn">{'}'}</span>{' '}
            <span className="kw">from</span> <span className="str">&apos;@kition/sdk/embed&apos;</span>
            {'\n\n'}
            <span className="kw">const</span> editor <span className="pn">=</span> <span className="kw">await</span>{' '}
            <span className="tg">KitionEmbed</span><span className="pn">.</span><span className="tg">mount</span>
            <span className="pn">(</span>element<span className="pn">, {'{'}</span>
            {'\n  '}
            <span className="at">kit</span><span className="pn">: {'{'}</span> <span className="at">id</span><span className="pn">:</span>{' '}
            <span className="str">&apos;kit.photo&apos;</span><span className="pn">,</span> <span className="at">url</span><span className="pn">:</span>{' '}
            <span className="str">&apos;https://cdn.example.com/kition/photo-ui/&apos;</span> <span className="pn">{'},'}</span>
            {'\n  '}
            <span className="at">file</span><span className="pn">: {'{'}</span> <span className="at">id</span><span className="pn">:</span>{' '}
            <span className="str">&apos;f_123&apos;</span><span className="pn">,</span> <span className="at">name</span><span className="pn">:</span>{' '}
            <span className="str">&apos;cover.psd&apos;</span> <span className="pn">{'},'}</span>
            {'\n  '}
            <span className="at">storage</span><span className="pn">,</span> <span className="pn">{'// your read, stamp and write'}</span>
            {'\n'}
            <span className="pn">{'})'}</span>
            {'\n'}
            editor<span className="pn">.</span><span className="tg">on</span><span className="pn">(</span>
            <span className="str">&apos;saved&apos;</span><span className="pn">, ({'{'}</span> version <span className="pn">{'})'}</span>{' '}
            <span className="pn">=&gt;</span> console<span className="pn">.</span><span className="tg">log</span>
            <span className="pn">(</span><span className="str">&apos;saved as&apos;</span><span className="pn">,</span> version
            <span className="pn">))</span>
          </pre>
        </div>
        <div className="host" aria-hidden="true">
          <div className="host-bar"><span className="label">your-app</span><span className="url">your-product.com/editor</span></div>
          <div className="host-in">
            <div className="host-side"><i /><i /><i /><i style={{ width: '70%' }} /><i /><i style={{ width: '50%' }} /></div>
            <div className="frame">
              <span className="frame-tag">KitionEmbed · photo</span>
              <div className="ph-tools"><i className="on" /><i /><i /><i /><i /></div>
              <div className="ph-canvas"><div className="photo"><span className="sun" /><span className="m1" /><span className="m2" /><span className="sel" /></div></div>
              <div className="ph-layers">
                {LAYERS.map(([name, c]) => <div key={name}><b style={{ '--c': c } as CSSProperties} />{name}</div>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/** The SDK section: a section header over the SDK body. */
export const SdkSection = memo(function SdkSection() {
  const c = useCopy('home').sdk
  return (
    <section id="sdk" className="pad-y wrap" aria-labelledby="sdk-title">
      <div className="grid sec-head" data-rv="">
        <div className="label">{c.label}</div>
        <h2 className="d" id="sdk-title">{rich(c.title)}</h2>
      </div>
      <SdkBody />
    </section>
  )
})
