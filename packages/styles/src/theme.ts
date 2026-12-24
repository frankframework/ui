/**
 * Theme and density for an app: follows the OS (dark mode) until the user chooses, and remembers the choice.
 * The Angular service (`FfTheme`) and the React hook (`useTheme`) are thin wrappers around this store, so
 * both frameworks behave the same.
 *
 * It sets `data-theme` and `data-density` on <html>. Put `themeScript` in the page's <head> too: it sets
 * the theme before the page is drawn, so a dark page does not flash light while the app loads.
 */

export type Theme = 'light' | 'dark';
/** What the user chose; `system` follows the OS. */
export type ThemePreference = Theme | 'system';
export type Density = 'compact' | 'comfortable';

export interface ThemeState {
  preference: ThemePreference;
  /** The theme in use: the preference, or the OS setting when that is `system`. */
  theme: Theme;
  density: Density;
}

export interface ThemeStore {
  get: () => ThemeState;
  subscribe: (listener: () => void) => () => void;
  setPreference: (preference: ThemePreference) => void;
  setDensity: (density: Density) => void;
}

const keys = { theme: 'ff-theme', density: 'ff-density' };
const darkQuery = '(prefers-color-scheme: dark)';

/**
 * For the page's <head>, before the styles: `<script>{themeScript}</script>`. Does what the store does at
 * start, but before the first paint.
 */
export const themeScript = `(function(){try{var d=document.documentElement,t=localStorage.getItem('${keys.theme}'),n=localStorage.getItem('${keys.density}');d.dataset.theme=t==='light'||t==='dark'?t:matchMedia('${darkQuery}').matches?'dark':'light';if(n==='compact'||n==='comfortable')d.dataset.density=n}catch(e){}})()`;

/**
 * The hash of `themeScript`, for a Content Security Policy that does not allow inline scripts:
 * `script-src 'self' ${themeScriptHash}`. A test keeps it right.
 */
export const themeScriptHash = "'sha256-LVnuxdGj2rgJD4ri3hgByc1vt9l6a1y8UwH6qrrGZXo='";

/** Reads and writes localStorage, which can throw (privacy settings, a full quota). */
function storage(window: Window) {
  return {
    get(key: string): string | null {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key: string, value: string | null): void {
      try {
        if (value === null) window.localStorage.removeItem(key);
        else window.localStorage.setItem(key, value);
      } catch {
        // The choice then lasts until the page is closed.
      }
    },
  };
}

/**
 * A store on `window`. The density starts from the `data-density` the app put on <html> (default
 * `compact`), unless the user chose one before.
 */
export function createThemeStore(window: Window): ThemeStore {
  const root = window.document.documentElement;
  const saved = storage(window);
  const media = window.matchMedia(darkQuery);
  const listeners = new Set<() => void>();

  const storedTheme = saved.get(keys.theme);
  const storedDensity = saved.get(keys.density);
  let preference: ThemePreference = storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : 'system';
  let density: Density =
    storedDensity === 'compact' || storedDensity === 'comfortable'
      ? storedDensity
      : root.dataset['density'] === 'comfortable'
        ? 'comfortable'
        : 'compact';
  let state = compute();

  function compute(): ThemeState {
    const theme = preference === 'system' ? (media.matches ? 'dark' : 'light') : preference;
    return { preference, theme, density };
  }

  function update(): void {
    state = compute();
    root.dataset['theme'] = state.theme;
    root.dataset['density'] = state.density;
    for (const listener of listeners) listener();
  }

  media.addEventListener('change', () => preference === 'system' && update());
  update();

  return {
    get: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setPreference(next) {
      preference = next;
      saved.set(keys.theme, next === 'system' ? null : next);
      update();
    },
    setDensity(next) {
      density = next;
      saved.set(keys.density, next);
      update();
    },
  };
}

/** Before the browser (server rendering, tests): the defaults, and setting does nothing. */
export const serverThemeState: ThemeState = { preference: 'system', theme: 'light', density: 'compact' };
const serverStore: ThemeStore = {
  get: () => serverThemeState,
  subscribe: () => () => undefined,
  setPreference: () => undefined,
  setDensity: () => undefined,
};

let shared: ThemeStore | undefined;

/** The page's store, made on first use. On the server it returns a store that changes nothing. */
export function themeStore(): ThemeStore {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return serverStore;
  return (shared ??= createThemeStore(window));
}
