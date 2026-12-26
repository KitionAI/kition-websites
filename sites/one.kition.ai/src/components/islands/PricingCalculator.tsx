import { oneBuyFor, type OneBuyCopy } from '../one-buy'
import { ConnectionCalculator, type ConnectionCalculatorCopy } from './ConnectionCalculator'

/** The island's words in the page's language (its props; docs/i18n.md), and the early-access page's address in it. */
export interface PricingCalculatorCopy {
  calculator: ConnectionCalculatorCopy
  buy: OneBuyCopy
  earlyAccess: string
}

/** /pricing's connection calculator, with the call to action for a paid number of connections (one-buy.ts). */
export default function PricingCalculator({ copy }: { copy?: PricingCalculatorCopy }) {
  return <ConnectionCalculator buy={copy ? oneBuyFor(copy.buy, copy.earlyAccess) : oneBuyFor()} copy={copy?.calculator} />
}
