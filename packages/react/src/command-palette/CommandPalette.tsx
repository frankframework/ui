'use client';

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Search } from 'lucide-react';
import { Dialog, Modal as AriaModal, ModalOverlay } from 'react-aria-components';
import {
  commandPalette,
  filterCommands,
  firstCommand,
  flattenCommands,
  hasModifier,
  isCommandPaletteKey,
  isComposing,
  nextCommand,
  type Command,
  domId,
} from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';

export interface CommandPaletteProps<T extends Command> {
  commands: readonly T[];
  /** A command was chosen; the palette closes. */
  onAction: (command: T) => void;
  /** Open (controlled). Ctrl+K or Cmd+K toggles it, unless `shortcut` is false. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Listen for Ctrl+K and Cmd+K on the page. Default: true. */
  shortcut?: boolean;
  /** Default: "Type a command or search". */
  placeholder?: string;
}

/**
 * Every action of the app behind one key: Ctrl+K (Cmd+K) opens a dialog with a search field; typing filters the
 * commands, Up and Down move through them (wrapping), Enter or a click runs one, Escape closes and focus goes back.
 * The field is a combobox that keeps focus while the active command is shown with `aria-activedescendant`. Our own
 * code in both frameworks on the shared model in @frankframework/ui-styles (ADR 0003); React Aria's modal.
 *
 * ```tsx
 * <CommandPalette commands={commands} onAction={(command) => run(command.id)} />
 * ```
 */
export function CommandPalette<T extends Command>({
  commands,
  onAction,
  open: openProp,
  onOpenChange,
  shortcut = true,
  placeholder,
}: CommandPaletteProps<T>) {
  const messages = useMessages();
  const [ownOpen, setOwnOpen] = useState(false);
  const open = openProp ?? ownOpen;
  const setOpen = (next: boolean) => {
    setOwnOpen(next);
    onOpenChange?.(next);
  };

  // The latest open state and setter, for the page-wide key listener.
  const latest = useRef({ open, setOpen });
  useEffect(() => {
    latest.current = { open, setOpen };
  });
  useEffect(() => {
    if (!shortcut) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (!isCommandPaletteKey(event)) return;
      event.preventDefault();
      latest.current.setOpen(!latest.current.open);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [shortcut]);

  const styles = commandPalette();
  return (
    <ModalOverlay isOpen={open} onOpenChange={setOpen} isDismissable className={styles.overlay()}>
      <AriaModal className="max-w-full outline-none">
        <Dialog aria-label={messages.commandPalette} className={styles.dialog()}>
          <Palette
            commands={commands}
            placeholder={placeholder ?? messages.commandPlaceholder}
            onAction={(command) => {
              setOpen(false);
              onAction(command);
            }}
          />
        </Dialog>
      </AriaModal>
    </ModalOverlay>
  );
}

/** The content, mounted on open, so the search starts empty every time. */
function Palette<T extends Command>({
  commands,
  placeholder,
  onAction,
}: {
  commands: readonly T[];
  placeholder: string;
  onAction: (command: T) => void;
}) {
  const id = useId();
  const messages = useMessages();
  const [query, setQuery] = useState('');
  const groups = useMemo(() => filterCommands(commands, query), [commands, query]);
  const flat = useMemo(() => flattenCommands(groups), [groups]);
  const [active, setActive] = useState(() => firstCommand(flat));
  const styles = commandPalette();
  const optionId = (command: Command) => `${id}-option-${domId(command.id)}`;
  const activeCommand = flat[active] as T | undefined;

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (isComposing(event.nativeEvent) || hasModifier(event)) return;
    const next = nextCommand(event.key, active, flat);
    if (next !== undefined) {
      event.preventDefault();
      setActive(next);
      document.getElementById(optionId(flat[next]))?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter' && activeCommand && !activeCommand.disabled) {
      event.preventDefault();
      onAction(activeCommand);
    }
  };

  return (
    <>
      <div className={styles.search()}>
        <Search aria-hidden="true" />
        <input
          // eslint-disable-next-line jsx-a11y/no-autofocus -- the dialog opened for typing in this field
          autoFocus
          role="combobox"
          aria-label={messages.command}
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={activeCommand ? optionId(activeCommand) : undefined}
          autoComplete="off"
          spellCheck="false"
          placeholder={placeholder}
          className={styles.input()}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(firstCommand(flattenCommands(filterCommands(commands, event.target.value))));
          }}
          onKeyDown={onKeyDown}
        />
      </div>
      <div id={`${id}-list`} role="listbox" aria-label={messages.commands} className={styles.list()}>
        {groups.map((group, index) => (
          <div
            key={group.name}
            role="group"
            aria-labelledby={group.name ? `${id}-group-${index}` : undefined}
            className={styles.group()}
          >
            {group.name && (
              <div id={`${id}-group-${index}`} role="presentation" className={styles.groupLabel()}>
                {group.name}
              </div>
            )}
            {group.commands.map((command) => (
              // The keys are the search field's: it keeps focus and points here with aria-activedescendant.
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
              <div
                key={command.id}
                id={optionId(command)}
                role="option"
                aria-selected={command === activeCommand}
                aria-disabled={command.disabled || undefined}
                className={styles.option()}
                onPointerMove={() => !command.disabled && setActive(flat.indexOf(command))}
                onClick={() => !command.disabled && onAction(command)}
              >
                {command.label}
                {command.shortcut && <kbd className={styles.shortcut()}>{command.shortcut}</kbd>}
              </div>
            ))}
          </div>
        ))}
      </div>
      {groups.length === 0 && (
        <p role="status" className={styles.empty()}>
          {messages.noCommands}
        </p>
      )}
    </>
  );
}
