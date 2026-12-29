export type Platform = 'mac' | 'windows' | 'linux' | 'unknown'

/** Classify an OS from a user-agent string. Mobile OSes return 'unknown'. */
export function detectPlatform(ua: string): Platform {
  const s = ua.toLowerCase()
  if (/iphone|ipad|android/.test(s)) return 'unknown'
  if (/mac os x|macintosh/.test(s)) return 'mac'
  if (/windows|win64|win32/.test(s)) return 'windows'
  if (/linux|x11|ubuntu/.test(s)) return 'linux'
  return 'unknown'
}

/**
 * Detect the current visitor's platform in the browser (SSR-safe). An iPad asks for desktop sites
 * with a Mac's user agent; its touch screen gives it away (no Mac has one), and it gets no Mac installer.
 */
export function detectCurrentPlatform(): Platform {
  if (typeof navigator === 'undefined') return 'unknown'
  const platform = detectPlatform(navigator.userAgent)
  if (platform === 'mac' && (navigator.maxTouchPoints ?? 0) > 0) return 'unknown'
  return platform
}

/** A Mac's processor: Apple silicon, Intel, or not known. */
export type MacArch = 'arm' | 'intel' | null

interface UserAgentDataLike {
  getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string }>
}

/**
 * The Mac's processor where the browser tells it: Chromium browsers (Chrome, Edge, Brave, Opera)
 * answer `navigator.userAgentData`'s architecture hint ('arm' or 'x86'). Safari and Firefox do
 * not, and their user agent says "Intel Mac OS X" on every Mac, so there it is null: the buttons
 * then download the Apple silicon build, with links to both Mac builds side by side below the main
 * buttons and on /download/thanks (`data-mac-downloads`).
 */
export async function detectMacArch(nav: { userAgentData?: UserAgentDataLike } | undefined = typeof navigator === 'undefined' ? undefined : (navigator as { userAgentData?: UserAgentDataLike })): Promise<MacArch> {
  const uad = nav?.userAgentData
  if (!uad?.getHighEntropyValues) return null
  try {
    const { architecture } = await uad.getHighEntropyValues(['architecture'])
    if (architecture === 'arm') return 'arm'
    if (architecture === 'x86') return 'intel'
    return null
  } catch {
    return null
  }
}

export const PLATFORM_LABELS: Record<Platform, string> = {
  mac: 'macOS',
  windows: 'Windows',
  linux: 'Linux',
  unknown: 'your platform',
}
