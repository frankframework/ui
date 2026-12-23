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
