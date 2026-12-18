import type { DOMAttributes, ReactElement } from 'react';

/**
 * React Aria's Pressable and Focusable add event handlers and a ref to their child. Their types ask for a
 * plain DOM element, but any component that passes all props (ref included) to its element works, like
 * Button and IconButton.
 */
export function asDomElement(element: ReactElement): ReactElement<DOMAttributes<HTMLElement>, string> {
  return element as ReactElement<DOMAttributes<HTMLElement>, string>;
}
