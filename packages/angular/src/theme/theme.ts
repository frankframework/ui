import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { themeStore, type Density, type ThemePreference } from '@frankframework/ui-styles/internal';

/**
 * Theme and density of the app: follows the OS (dark mode) until the user chooses, and remembers the
 * choice. Sets `data-theme` and `data-density` on <html>. Put `themeScript` (from
 * `@frankframework/ui-styles`) in index.html too, so a dark page does not flash light while the app loads.
 *
 * ```ts
 * readonly theme = inject(FfTheme);
 * ```
 * ```html
 * <button ff-button variant="ghost" (click)="theme.setPreference(theme.theme() === 'dark' ? 'light' : 'dark')">
 *   {{ theme.theme() === 'dark' ? 'Light' : 'Dark' }} mode
 * </button>
 * ```
 */
@Injectable({ providedIn: 'root' })
export class FfTheme {
  private readonly store = themeStore();
  private readonly state = signal(this.store.get());

  /** What the user chose: `light`, `dark`, or `system` (follow the OS). */
  readonly preference = computed(() => this.state().preference);
  /** The theme in use. */
  readonly theme = computed(() => this.state().theme);
  readonly density = computed(() => this.state().density);

  constructor() {
    const stop = this.store.subscribe(() => this.state.set(this.store.get()));
    inject(DestroyRef).onDestroy(stop);
  }

  setPreference(preference: ThemePreference): void {
    this.store.setPreference(preference);
  }

  setDensity(density: Density): void {
    this.store.setDensity(density);
  }
}
