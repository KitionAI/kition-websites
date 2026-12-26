/** Where the visitor's replay effect is kept (localStorage): the boot script and lib/fx.ts read it. */
export const FX_KEY = 'kition:stage-skin'

/** The replay effects: which actors play a replay, or `off` (no actors, no replay, the plain picture). */
export const FX_VALUES = ['cursors', 'spider', 'squid', 'off'] as const
export type Fx = (typeof FX_VALUES)[number]
