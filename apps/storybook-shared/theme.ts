/**
 * Theme and density for both Storybooks. They are attributes on <html>, as in an app, so overlays (menus,
 * modals) that render at the end of <body> get them too.
 *
 * The toolbar belongs to the React Storybook. Storybook does not pass its settings on to the composed
 * Angular Storybook, so the React manager posts them to the Angular frames (`frank:globals`, see
 * storybook-react/.storybook/manager.ts). An Angular frame asks for them when it loads (`frank:hello`).
 */
export interface ThemeGlobals {
  theme?: string;
  density?: string;
}

export const themeToolbar = {
  theme: {
    description: 'Theme',
    toolbar: { title: 'Theme', icon: 'mirror' as const, items: ['light', 'dark'], dynamicTitle: true },
  },
  density: {
    description: 'Density',
    toolbar: { title: 'Density', icon: 'component' as const, items: ['compact', 'comfortable'], dynamicTitle: true },
  },
};

export const defaultGlobals = { theme: 'light', density: 'compact' };

export function applyTheme({ theme, density }: ThemeGlobals): void {
  const root = document.documentElement;
  root.dataset['theme'] = theme ?? defaultGlobals.theme;
  root.dataset['density'] = density ?? defaultGlobals.density;
}

/** On a docs page a story sits in a white frame; this gives it the page background of the theme. */
export const docsStoryClass = 'bg-canvas p-4 text-primary';
