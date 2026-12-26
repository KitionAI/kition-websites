// Shared dark glassmorphism card styling for marketing tiles, so pastel
// accents read as small colored highlights on the dark landing theme instead
// of full light cards. Utility class strings are written in full so Tailwind
// can statically detect them.

export const GLASS_CARD =
  'group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.05]'

export type CardAccent = { dot: string; arrow: string; glow: string }

export const ACCENTS = {
  pink: { dot: 'bg-brand-pink', arrow: 'text-brand-pink', glow: 'bg-brand-pink' },
  sky: { dot: 'bg-link', arrow: 'text-link', glow: 'bg-link' },
  purple: { dot: 'bg-brand-purple', arrow: 'text-brand-purple', glow: 'bg-brand-purple' },
  teal: { dot: 'bg-brand-teal', arrow: 'text-brand-teal', glow: 'bg-brand-teal' },
  orange: { dot: 'bg-brand-orange', arrow: 'text-brand-orange', glow: 'bg-brand-orange' },
  yellow: { dot: 'bg-brand-yellow', arrow: 'text-brand-yellow', glow: 'bg-brand-yellow' },
  gray: { dot: 'bg-white/40', arrow: 'text-white/70', glow: 'bg-white/30' },
} as const satisfies Record<string, CardAccent>

export type AccentName = keyof typeof ACCENTS

const TINT_TO_ACCENT: Record<string, AccentName> = {
  'bg-tint-rose': 'pink',
  'bg-tint-sky': 'sky',
  'bg-tint-lavender': 'purple',
  'bg-tint-mint': 'teal',
  'bg-tint-peach': 'orange',
  'bg-tint-yellow': 'yellow',
  'bg-tint-cream': 'yellow',
  'bg-tint-gray': 'gray',
}

export function tintAccent(tint: string): CardAccent {
  return ACCENTS[TINT_TO_ACCENT[tint] ?? 'purple']
}

export function CardGlow({ accent }: { accent: CardAccent }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-30 ${accent.glow}`}
    />
  )
}

export function CardDot({ accent }: { accent: CardAccent }) {
  return <span className={`mb-4 inline-block h-2.5 w-2.5 rounded-full ${accent.dot}`} />
}
