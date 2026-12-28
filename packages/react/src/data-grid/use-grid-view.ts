'use client';

import { useLayoutEffect, useState, type RefObject } from 'react';
import { initialGridView, measureGridView } from '@frankframework/ui-styles/internal';

/** The part of a virtual grid that shows: how far it is scrolled, and the height of a row and of the grid. */
export function useGridView(table: RefObject<HTMLTableElement | null>, virtual: boolean) {
  const [view, setView] = useState(initialGridView);
  // The height of a row and of the grid, now and when they change (a theme, the window).
  useLayoutEffect(() => {
    const scroller = table.current?.parentElement;
    if (!virtual || !scroller) return;
    const measure = () => setView((current) => measureGridView(scroller, current));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    if (table.current) observer.observe(table.current);
    return () => observer.disconnect();
  }, [table, virtual]);

  return [view, setView] as const;
}
