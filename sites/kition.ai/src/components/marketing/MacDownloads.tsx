import { DESKTOP_INSTALLERS } from '@kition-websites/content/site/desktop-release'
import EN from '@kition-websites/content/locales/en/chrome.json'
import type { DownloadWords } from '@kition-websites/ui/lib/download'
import { rich } from '@kition-websites/ui/i18n/rich'

/**
 * Both Mac installers, side by side, for a Mac whose processor the browser does not tell (Safari and
 * Firefox: os-detect.ts detectMacArch). Hidden in the static HTML; on a page the download script shows
 * it (`data-mac-downloads`), in an island the component does (`show`, useWhichMac).
 */
export function MacDownloads({ placement, words = EN.download, show = false, className }: { placement: string; words?: DownloadWords; show?: boolean; className?: string }) {
  const link = (id: 'mac' | 'macIntel') => (text: React.ReactNode) => (
    <a className="underline underline-offset-4" href={DESKTOP_INSTALLERS.find((i) => i.id === id)!.url} data-download-asset={id} data-download-placement={placement}>{text}</a>
  )
  return (
    <p className={className} data-mac-downloads="" hidden={!show}>
      {rich(words.whichMac, { a1: link('mac'), a2: link('macIntel') })}
    </p>
  )
}
