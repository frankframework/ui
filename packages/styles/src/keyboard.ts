/** Small keyboard rules shared by every component, so both frameworks answer a key press the same way (ADR 0003). */

interface Modifiers {
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
}

/** Ctrl, Cmd or Alt is down: a browser or app shortcut (Alt+Left is Back), not a key for the component. */
export function hasModifier(event: Modifiers): boolean {
  return !!(event.ctrlKey || event.metaKey || event.altKey);
}

/**
 * The key belongs to an input method (Japanese, Chinese, Korean): Enter accepts the suggested word, it does not
 * commit the field. Safari ends the composition just before that Enter, but still reports it as key code 229.
 */
export function isComposing(event: { isComposing?: boolean; keyCode?: number }): boolean {
  return !!event.isComposing || event.keyCode === 229;
}

/** Splits "Ctrl+Shift+K" in its modifiers and its key. The key can be a plus itself: "Ctrl++". */
function parseShortcut(shortcut: string): { modifiers: string[]; key: string } {
  const plus = shortcut.lastIndexOf('+', shortcut.length - 2);
  return {
    modifiers: plus < 0 ? [] : shortcut.slice(0, plus).toLowerCase().split('+'),
    key: shortcut.slice(plus + 1),
  };
}

/**
 * The key press is this shortcut: a key like "/", with "Ctrl" (also Cmd, for a Mac) or "Shift" before it if needed, like
 * "Ctrl+K". Shift only has to be named with a letter: many keyboards need it to type a character like "/".
 */
export function matchesShortcut(event: Modifiers & { key: string; shiftKey?: boolean }, shortcut: string): boolean {
  const { modifiers, key } = parseShortcut(shortcut);
  const shift = modifiers.includes('shift');
  const isLetter = /^\p{L}$/u.test(key);
  return (
    modifiers.every((modifier) => modifier === 'ctrl' || modifier === 'shift') &&
    event.key.toLowerCase() === key.toLowerCase() &&
    !!(event.ctrlKey || event.metaKey) === modifiers.includes('ctrl') &&
    !event.altKey &&
    (shift || isLetter ? !!event.shiftKey === shift : true)
  );
}

/** The shortcut as `aria-keyshortcuts` wants it: "Ctrl+K" is "Control+K Meta+K". */
export function ariaKeyShortcuts(shortcut: string | undefined): string | undefined {
  if (!shortcut) return undefined;
  const { modifiers, key } = parseShortcut(shortcut);
  const shift = modifiers.includes('shift') ? 'Shift+' : '';
  return modifiers.includes('ctrl') ? `Control+${shift}${key} Meta+${shift}${key}` : shift + key;
}

const textFields = [
  'input:not([type=checkbox], [type=radio], [type=button], [type=submit], [type=reset], [type=range], [type=file])',
  'textarea',
  'select',
  '[contenteditable]:not([contenteditable=false])',
  '[role=textbox]',
  '[role=spinbutton]',
].join();

/**
 * For a key press anywhere on the page: focuses `input` when it is the shortcut. Not when something else used the key,
 * when it types a character in a field, or when a dialog covers the input. The first of two inputs with one shortcut wins.
 */
export function focusOnShortcut(event: KeyboardEvent, shortcut: string, input: HTMLElement): void {
  if (event.defaultPrevented || isComposing(event) || !matchesShortcut(event, shortcut)) return;
  // The element inside a web component, where `target` is the web component itself.
  const target = event.composedPath()[0] as Partial<Element>;
  if (!hasModifier(event) && target.closest?.(textFields)) return;
  if (input.closest('[inert], [aria-hidden=true]') || input.matches(':disabled')) return;
  event.preventDefault();
  input.focus();
}
