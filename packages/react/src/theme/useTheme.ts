'use client';

import { useSyncExternalStore } from 'react';
import {
  themeStore,
  type Density,
  type ThemePreference,
  type ThemeState,
  serverThemeState,
} from '@frankframework/ui-styles/internal';

export interface UseTheme extends ThemeState {
  setPreference(preference: ThemePreference): void;
  setDensity(density: Density): void;
}

/**
 * Theme and density of the app: follows the OS (dark mode) until the user chooses, and remembers the
 * choice. Sets `data-theme` and `data-density` on <html>. Put `themeScript` (from
 * `@frankframework/ui-styles`) in index.html too, so a dark page does not flash light while the app loads.
 *
 * ```tsx
 * const { theme, setPreference } = useTheme();
 * <Button variant="ghost" onClick={() => setPreference(theme === 'dark' ? 'light' : 'dark')}>
 *   {theme === 'dark' ? 'Light' : 'Dark'} mode
 * </Button>
 * ```
 */
export function useTheme(): UseTheme {
  const store = themeStore();
  // The server's state also for the first render in the browser, so that hydration matches.
  const state = useSyncExternalStore(store.subscribe, store.get, () => serverThemeState);
  return { ...state, setPreference: store.setPreference, setDensity: store.setDensity };
}
