/**
 * Command palette model, shared by the React and Angular CommandPalette so the same text finds the same commands
 * in the same order, and the keys do the same (ADR 0003).
 */

export interface Command {
  id: string;
  label: string;
  /** Heading the command is listed under, like "Navigation" or "Adapters". */
  group?: string;
  /** More words that find it: "settings" for "Preferences". */
  keywords?: readonly string[];
  /** Shown on the right, like "Ctrl+S"; the app handles the shortcut itself. */
  shortcut?: string;
  disabled?: boolean;
}

export interface CommandGroup<T extends Command = Command> {
  /** Empty for commands without a group. */
  name: string;
  commands: T[];
}

/**
 * The commands that match every word of `query` (in the label or keywords, case and accents ignored), in groups in
 * their first order. Labels that start with the query come first within a group. An empty query lists them all.
 */
export function filterCommands<T extends Command>(commands: readonly T[], query: string): CommandGroup<T>[] {
  const fold = (text: string) =>
    text
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase();
  const words = fold(query).split(/\s+/).filter(Boolean);
  const start = fold(query.trim());
  const matches = commands.filter((command) => {
    const text = fold([command.label, ...(command.keywords ?? [])].join(' '));
    return words.every((word) => text.includes(word));
  });
  const groups: CommandGroup<T>[] = [];
  for (const command of matches) {
    const name = command.group ?? '';
    let group = groups.find((g) => g.name === name);
    if (!group) groups.push((group = { name, commands: [] }));
    group.commands.push(command);
  }
  if (start)
    for (const group of groups) {
      // A stable sort: prefix matches first, otherwise the app's order.
      group.commands.sort((a, b) => Number(fold(b.label).startsWith(start)) - Number(fold(a.label).startsWith(start)));
    }
  return groups;
}

/** The commands in the order they are listed, for moving through them with the arrow keys. */
export function flattenCommands<T extends Command>(groups: readonly CommandGroup<T>[]): T[] {
  return groups.flatMap((group) => group.commands);
}

/**
 * The next active command for Up or Down from `active` (an index in the flat list), wrapping and skipping disabled
 * ones; `undefined` for other keys or when nothing can be active.
 */
export function nextCommand(key: string, active: number, commands: readonly Command[]): number | undefined {
  const step = key === 'ArrowDown' ? 1 : key === 'ArrowUp' ? -1 : 0;
  if (!step || !commands.some((command) => !command.disabled)) return undefined;
  // There is an enabled one, so this ends.
  let index = (active + step + commands.length) % commands.length;
  while (commands[index].disabled) index = (index + step + commands.length) % commands.length;
  return index;
}

/** The first command that can run, or -1. */
export function firstCommand(commands: readonly Command[]): number {
  return commands.findIndex((command) => !command.disabled);
}

/** Ctrl+K, or Cmd+K on a Mac: the key that opens the palette. */
export function isCommandPaletteKey(event: { key: string; ctrlKey?: boolean; metaKey?: boolean }): boolean {
  return (event.ctrlKey || event.metaKey) === true && event.key.toLowerCase() === 'k';
}
