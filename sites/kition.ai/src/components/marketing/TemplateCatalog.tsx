import { ArrowRightIcon as ArrowRight, NetworkIcon as Network, Table2Icon as Table2 } from '@kition/tessera/icons/react'
import { Link } from '@kition-websites/ui/routed/router'
import type { TemplateAsset, TemplateCategory } from '@kition-websites/content/pages/template-catalog'
import { templatePath } from '@kition-websites/content/pages/template-catalog'
import { mediaSize } from '../../lib/media-size'

const CATEGORY_ICON = {
  tables: Table2,
  whiteboards: Network,
} satisfies Record<TemplateCategory, typeof Table2>

const CATEGORY_LABEL: Record<TemplateCategory, string> = {
  tables: 'Table',
  whiteboards: 'Whiteboard',
}

export function TemplateCard({ asset, path }: { asset: TemplateAsset; path: (value: string) => string }) {
  const Icon = CATEGORY_ICON[asset.category]
  const href = templatePath(asset)
  const title = asset.title
  const description = asset.description

  return (
    <Link
      to={path(href)}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-white/[0.035] transition duration-300 hover:-translate-y-0.5 hover:border-white/20"
    >
      {asset.image ? (
        <div className="aspect-[16/9] overflow-hidden border-b border-white/10 bg-[#171920]">
          <img
            src={asset.image}
            alt={asset.imageAlt ?? ''}
            {...mediaSize(asset.image)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.01]"
            loading="lazy"
          />
        </div>
      ) : (
        <div className="relative aspect-[16/9] overflow-hidden border-b border-white/10 bg-canvas-soft p-5">
          <div className="absolute inset-0 bg-aurora opacity-35" />
          <div className="relative h-full overflow-hidden rounded-lg border border-white/10 bg-canvas/80 p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">
                Kition starter
              </span>
            </div>
            <div className="mt-5 space-y-2">
              {asset.preview.headers.slice(0, 4).map((header, index) => (
                <div key={header} className="flex items-center gap-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary/70" />
                  <span className="text-xs text-white/55">{header}</span>
                  <span
                    className="ml-auto h-1.5 rounded-full bg-white/10"
                    style={{ width: 38 + index * 11 }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
          {CATEGORY_LABEL[asset.category]} Skill
        </p>
        <h2 className="mt-3 text-h4 text-white">{title}</h2>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-white/55">{description}</p>
        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
          <span className="text-xs text-white/40">Verified {asset.verifiedOn}</span>
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
            View Skill
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              aria-hidden
            />
          </span>
        </div>
      </div>
    </Link>
  )
}

export function TemplateDataPreview({
  asset,
  caption,
}: {
  asset: TemplateAsset
  caption?: string
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-canvas">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div>
          <p className="text-sm font-medium text-ink">{caption ?? asset.title}</p>
          <p className="mt-1 text-xs text-white/40">Real fields and representative values</p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-white/45">
          {CATEGORY_LABEL[asset.category]}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/10">
              {asset.preview.headers.map((header) => (
                <th
                  key={header}
                  scope="col"
                  className="whitespace-nowrap px-5 py-3 text-xs font-medium text-white/45"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {asset.preview.rows.map((row, rowIndex) => (
              <tr key={rowIndex} className={rowIndex > 0 ? 'border-t border-white/[0.07]' : ''}>
                {row.map((value, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="max-w-[280px] px-5 py-4 text-sm leading-relaxed text-white/70"
                  >
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
