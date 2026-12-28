'use client';

import type { FocusEvent, FocusEventHandler } from 'react';
import { leavesGroup } from '@frankframework/ui-styles/internal';

/** For the form controls that are more than one element, or not an `<input>` themselves. */
export interface ControlFocusProps {
  /** The focus comes into the control; not when it moves between its parts. */
  onFocus?: FocusEventHandler;
  /** The focus leaves the control as a whole, its popup included. */
  onBlur?: FocusEventHandler;
}

/**
 * The handlers for the outer element of a control with several parts (radios, a field with a button): called when the
 * focus comes in or leaves as a whole, not when it moves inside, or to the popup that opened from it.
 */
export function focusHandlers({ onFocus, onBlur }: ControlFocusProps): ControlFocusProps {
  const crosses = (event: FocusEvent) => leavesGroup(event.currentTarget, event.relatedTarget);
  return {
    onFocus: (event) => crosses(event) && onFocus?.(event),
    onBlur: (event) => crosses(event) && onBlur?.(event),
  };
}
