import type { CSSProperties } from 'react'
import { Link } from '@kition-websites/ui/routed/router'
import { KitArt } from './KitArt'
import { findKit } from '@kition-websites/content/kits/kits'
import { mediaSize } from '../../lib/media-size'
import {
  CATEGORY_KIT,
  TEMPLATE_ASSETS,
  skillCount,
  skillName,
  templatePath,
  type TemplateAsset,
} from '@kition-websites/content/pages/template-catalog'

/** Which drawn scene stands in for a Skill without a real preview image. */
function artScene(asset: TemplateAsset): string {
  if (asset.slug === 'flowchart') return 'flowchart'
  return CATEGORY_KIT[asset.category]
}

/**
 * The Skill preview wall (首发宣发 §2): every published Skill as one tile — kit colour, name, one
 * line, and the real preview image when the Skill has one, otherwise the drawn kit illustration
 * (never a made-up screenshot). Must render inside `.kl`. The count is the catalogue's (D33).
 */
export function SkillWall({ path = (p: string) => p }: { path?: (p: string) => string }) {
  const count = skillCount()
  const kits = new Set(TEMPLATE_ASSETS.map((a) => CATEGORY_KIT[a.category]))
  return (
    <section id="skill-wall" className="pg-sec wrap skill-wall-sec" aria-labelledby="skill-wall-title">
      <div className="pg-sec-head">
        <h2 className="d" id="skill-wall-title">See it, then run it</h2>
        <span className="label" data-skill-count={count}>
          {count} Skills · {kits.size} {kits.size === 1 ? 'kit' : 'kits'}
        </span>
      </div>
      <ul className="kit-facts skill-wall">
        {TEMPLATE_ASSETS.map((asset, i) => {
          const kit = CATEGORY_KIT[asset.category]
          const color = findKit(kit)?.color ?? '#8b7cf0'
          const name = skillName(asset)
          return (
            <li key={asset.category + '/' + asset.slug} className="kit-fact skill-tile" style={{ ['--c' as string]: color } as CSSProperties}>
              <Link to={path(templatePath(asset))} className="skill-tile-link">
                <span className="skill-tile-media">
                  {asset.image ? (
                    <img src={asset.image} alt={asset.imageAlt ?? ''} {...mediaSize(asset.image)} loading="lazy" decoding="async" />
                  ) : (
                    <KitArt kit={kit} scene={artScene(asset)} seed={i} label={`Illustration of the ${kit} kit for ${name}`} />
                  )}
                </span>
                <span className="skill-tile-kit">{kit} kit</span>
                <h3>{name}</h3>
                <p>{asset.line}</p>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
