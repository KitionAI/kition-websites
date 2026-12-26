import commandIndex from '../generated/commands/index.json'

/** The day the kit index the commands were read from was published (`asOf` of the synced index). */
export const KIT_COMMANDS_AS_OF: string = commandIndex.asOf

export const KIT_COMMANDS: Record<string, number> = Object.fromEntries(
  (commandIndex.kits as Array<{ kit: string; catalogueCommands: number }>).map((k) => [k.kit, k.catalogueCommands]),
)

/**
 * Commands each kit offers to agents (`<prefix>_commands` through `kition mcp`, the `commands` of
 * the same index): a kit may hold some of its catalogue back from agents, so this is the smaller sum.
 */
export const KIT_AGENT_COMMANDS: Record<string, number> = Object.fromEntries(
  (commandIndex.kits as Array<{ kit: string; commands: number }>).map((k) => [k.kit, k.commands]),
)
