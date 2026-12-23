'use client';

import { useImperativeHandle, useRef, useState, type ComponentProps, type KeyboardEvent } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import { isComposing, search } from '@frankframework/ui-styles/internal';
import { useFieldControlProps, useFormField } from '../form-field/FormField.js';
import { useMessages } from '../messages/Messages.js';

export interface SearchProps extends Omit<ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange' | 'type'> {
  /** Text (controlled). */
  value?: string;
  /** Initial text (uncontrolled). */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Accessible name, for when there is no visible label. Default: "Search", or the label of its FormField. */
  'aria-label'?: string;
}

/**
 * Search input with a clear button. Escape clears it too. Spec: design-system/components/search.md
 *
 * ```tsx
 * <Search placeholder="Search applications…" value={query} onChange={setQuery} />
 * ```
 */
export function Search({
  value,
  defaultValue = '',
  onChange,
  className,
  onKeyDown,
  'aria-label': ariaLabel,
  ref,
  ...props
}: SearchProps) {
  const messages = useMessages();
  const labelled = useFormField() !== null || props['aria-labelledby'] !== undefined;
  const [ownValue, setOwnValue] = useState(defaultValue);
  const current = value ?? ownValue;
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);
  const styles = search();

  function change(next: string) {
    setOwnValue(next);
    onChange?.(next);
  }

  function clear() {
    change('');
    input.current?.focus();
  }

  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    // Escape clears the text; with no text it is left to the page (to close a dialog, for example).
    if (event.key === 'Escape' && current && !isComposing(event.nativeEvent)) {
      event.preventDefault();
      event.stopPropagation();
      change('');
    }
  }

  return (
    <div className={styles.root({ class: className })}>
      <SearchIcon className={styles.icon()} aria-hidden />
      <input
        ref={input}
        type="search"
        aria-label={ariaLabel ?? (labelled ? undefined : messages.search)}
        className={styles.input()}
        value={current}
        onChange={(event) => change(event.target.value)}
        onKeyDown={keyDown}
        {...useFieldControlProps(props)}
      />
      {current && !props.disabled && (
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
