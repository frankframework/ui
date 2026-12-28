import type { Ref, RefCallback } from 'react';

type Props = Record<string, unknown>;

/** Whether a prop is an event handler: `onClick`. */
const isHandler = (name: string, value: unknown): value is (...args: unknown[]) => void =>
  /^on[A-Z]/.test(name) && typeof value === 'function';

/**
 * `own` over `given`, like a spread, but both event handlers run (the own one first) and both refs get the element.
 * For props that another component gives an element, like those of a menu for its trigger.
 */
export function mergeProps(given: Props, own: Props): Props {
  const merged: Props = { ...given, ...own };
  for (const [name, value] of Object.entries(given)) {
    const ownValue = own[name];
    if (ownValue === undefined) merged[name] = value;
    else if (isHandler(name, value) && isHandler(name, ownValue))
      merged[name] = (...args: unknown[]) => {
        ownValue(...args);
        value(...args);
      };
  }
  if (given['ref'] && own['ref']) merged['ref'] = mergeRefs(own['ref'] as Ref<unknown>, given['ref'] as Ref<unknown>);
  return merged;
}

/** One ref that passes the element on to all of them. */
export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (element) => {
    const cleanups = refs.map((ref) => {
      if (typeof ref === 'function') return ref(element) ?? (() => ref(null));
      if (!ref) return undefined;
      ref.current = element;
      return () => (ref.current = null);
    });
    return () => cleanups.forEach((cleanup) => cleanup?.());
  };
}
