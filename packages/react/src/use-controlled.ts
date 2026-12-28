'use client';

import { useState } from 'react';

/**
 * A value that the app may hold itself (`value`), or leave to the component (`defaultValue`). Gives the value and a
 * function that sets it and tells the app. That one also tells when the value is the same: a component that should not
 * do that, checks it first. The last one sets it without telling the app.
 */
export function useControlled<Value, Next extends Value = Value>(
  value: Value | undefined,
  defaultValue: Value | (() => Value),
  onChange?: (next: Next) => void,
): [Value, (next: Next) => void, (next: Value) => void] {
  const [own, setOwn] = useState(defaultValue);
  const set = (next: Next) => {
    setOwn(next);
    onChange?.(next);
  };
  return [value === undefined ? own : value, set, setOwn];
}
