/** KITION1 signs the total editing capacity. Both peaks size this single purchase. */
export const ONE_FREE_CONNECTIONS = 10
export const ONE_FREE_LIVE_READERS = 10
export const ONE_READERS_PER_PAID = 10
export const ONE_MAX_SELF_SERVE_CONNECTIONS = 10_000

export function liveReadersFor(connections: number, free = ONE_FREE_CONNECTIONS) {
  return ONE_FREE_LIVE_READERS + Math.max(0, connections - free) * ONE_READERS_PER_PAID
}

export function oneCapacity(editors: number, readers: number, free = ONE_FREE_CONNECTIONS) {
  if (![editors, readers].every((n) => Number.isSafeInteger(n) && n >= 0)) return null
  const paid = Math.max(0, editors - free, Math.ceil((readers - ONE_FREE_LIVE_READERS) / ONE_READERS_PER_PAID))
  const connections = free + paid
  if (connections > ONE_MAX_SELF_SERVE_CONNECTIONS) return null
  return { connections, paid, readers: liveReadersFor(connections, free) }
}
