'use client';

import { useEffect, useReducer, useRef, type RefObject } from 'react';

/**
 * Puts a control with a state of its own back when its form is reset, like a native input. `onReset` sets the state;
 * a value that the app holds is left to the app (its form's `onReset`). `element` is an element of the control, `form`
 * the id of its form when it is not inside it.
 *
 * It also renders once more after the reset. The browser then has put what it thinks is the first value in the inputs:
 * React Aria's hidden select is empty, for example. Rendering gives them the value of the state again.
 */
export function useFormReset(element: RefObject<Element | null>, form: string | undefined, onReset?: () => void) {
  const [, renderAgain] = useReducer((count: number) => count + 1, 0);
  const latest = useRef(onReset);
  useEffect(() => {
    latest.current = onReset;
  });
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const listen = (event: Event) => {
      const own = form ? document.getElementById(form) : element.current?.closest('form');
      if (event.target !== own || event.defaultPrevented) return;
      latest.current?.();
      timer = setTimeout(renderAgain);
    };
    // On the document, so after the app's own handlers: those may still cancel the reset.
    document.addEventListener('reset', listen);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('reset', listen);
    };
  }, [element, form]);
}
