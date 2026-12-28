'use client';

import { useEffect, useImperativeHandle, useRef, type ComponentProps, type ReactNode } from 'react';
import { Check, Minus } from 'lucide-react';
import { checkbox, toggle } from '@frankframework/ui-styles/internal';

export interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type' | 'children' | 'onChange'> {
  /** Shows a dash: some but not all of a group is checked. */
  indeterminate?: boolean;
  /** Called with the new state. */
  onChange?: (checked: boolean) => void;
  /** The label. */
  children?: ReactNode;
}

/**
 * A native checkbox with its label. Spec: design-system/components/checkbox.md
 * All native props (`checked`, `defaultChecked`, `name`, `disabled` …) go to the `<input>`.
 *
 * ```tsx
 * <Checkbox checked={acceptance} onChange={setAcceptance}>Acceptance</Checkbox>
 * ```
 */
export function Checkbox({ indeterminate = false, className, children, ref, onChange, ...props }: CheckboxProps) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);
  // Indeterminate is a property only, there is no HTML attribute for it. After every render and click: a click clears
  // it, also when the app does not change the prop.
  const showIndeterminate = () => {
    if (input.current) input.current.indeterminate = indeterminate;
  };
  useEffect(showIndeterminate);

  const styles = checkbox();
  return (
    <label className={styles.root({ class: className })}>
      <input
        {...props}
        ref={input}
        type="checkbox"
        className={styles.input()}
        onChange={(event) => {
          onChange?.(event.target.checked);
          showIndeterminate();
        }}
      />
      <span className={styles.box()} aria-hidden="true">
        <Check className={styles.check()} />
        <Minus className={styles.dash()} />
      </span>
      {children}
    </label>
  );
}

export interface ToggleProps extends Omit<ComponentProps<'input'>, 'type' | 'role' | 'children' | 'onChange'> {
  /** Called with the new state. */
  onChange?: (checked: boolean) => void;
  /** The label. */
  children?: ReactNode;
}

/**
 * An on/off switch: a native checkbox with `role="switch"`. Spec: design-system/components/toggle.md
 * Use it for settings that apply at once; use a Checkbox for choices that are submitted later.
 *
 * ```tsx
 * <Toggle checked={autoRestart} onChange={setAutoRestart}>Auto-restart</Toggle>
 * ```
 */
export function Toggle({ className, children, onChange, ...props }: ToggleProps) {
  const styles = toggle();
  return (
    <label className={styles.root({ class: className })}>
      <input
        {...props}
        type="checkbox"
        role="switch"
        className={styles.input()}
        onChange={(event) => onChange?.(event.target.checked)}
      />
      <span className={styles.track()} aria-hidden="true">
        <span className={styles.knob()} />
      </span>
      {children}
    </label>
  );
}
