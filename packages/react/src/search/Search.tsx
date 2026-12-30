'use client';

import { useEffect, useImperativeHandle, useRef, type ComponentProps, type KeyboardEvent } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import { ariaKeyShortcuts, focusOnShortcut, isComposing, search } from '@frankframework/ui-styles/internal';
import { useFieldControlProps, useFormField } from '../form-field/FormField.js';
import { useFormReset } from '../form-field/useFormReset.js';
import { focusHandlers } from '../form-field/focus-handlers.js';
import { useMessages } from '../messages/Messages.js';
import { useControlled } from '../use-controlled.js';

export interface SearchProps extends Omit<ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange' | 'type'> {
  /** Text (controlled). */
  value?: string;
  /** Initial text (uncontrolled). */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Accessible name, for when there is no visible label. Default: "Search", or the label of its FormField. */
  'aria-label'?: string;
  /**
   * Key that focuses the search from anywhere on the page: "/", or with Ctrl (Cmd on a Mac) or Shift, like "Ctrl+K".
   * Default: none. Let users change or turn off a key without Ctrl (WCAG 2.1.4); Ctrl+K is the command palette's.
   */
  shortcut?: string;
}

/**
 * Search input with a clear button. Escape clears it too. Spec: design-system/components/search.md
 *
 * ```tsx
 * <Search placeholder="Search applications…" shortcut="/" value={query} onChange={setQuery} />
 * ```
 */
export function Search({
  value,
  defaultValue = '',
  onChange,
  className,
  onKeyDown,
  onFocus,
  onBlur,
  'aria-label': ariaLabel,
  shortcut,
  ref,
  ...props
}: SearchProps) {
  const messages = useMessages();
  const labelled = useFormField() !== null || props['aria-labelledby'] !== undefined;
  const [current, change] = useControlled(value, defaultValue, onChange);
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);
  const readOnly = !!props.readOnly;
  const styles = search();

  // A value of the app is left to the app.
  useFormReset(input, props.form, () => value === undefined && current !== defaultValue && change(defaultValue));

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (event: globalThis.KeyboardEvent) => focusOnShortcut(event, shortcut, input.current!);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [shortcut]);

  function clear() {
    change('');
    input.current?.focus();
  }

  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    // Escape clears the text; with no text it is left to the page (to close a dialog, for example).
    if (event.key === 'Escape' && current && !readOnly && !isComposing(event.nativeEvent)) {
      event.preventDefault();
      event.stopPropagation();
      change('');
    }
  }

  return (
    <div className={styles.root({ class: className })} {...focusHandlers({ onFocus, onBlur })}>
      <SearchIcon className={styles.icon()} aria-hidden />
      <input
        aria-keyshortcuts={ariaKeyShortcuts(shortcut)}
        {...useFieldControlProps(props)}
        ref={input}
        type="search"
        aria-label={ariaLabel ?? (labelled ? undefined : messages.search)}
        className={styles.input()}
        value={current}
        onChange={(event) => change(event.target.value)}
        onKeyDown={keyDown}
      />
      {current && !props.disabled && !readOnly && (
        // Not in the tab order: Escape does the same from the keyboard.
        <button
          type="button"
          tabIndex={-1}
          aria-label={messages.clearSearch}
          className={styles.clear()}
          onClick={clear}
        >
          <X aria-hidden />
        </button>
      )}
    </div>
  );
}
