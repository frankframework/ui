import type { Preview } from '@storybook/angular';
import * as library from '@frankframework/ui-angular';
// Written by scripts/api.mjs, before Storybook starts.
import api from './api.json';
import {
  applyTheme,
  defaultGlobals,
  docsStoryClass,
  themeToolbar,
  type ThemeGlobals,
} from '../../storybook-shared/theme';

// Inside the composed showcase the React manager's toolbar decides (see storybook-shared/theme.ts).
let fromShowcase: ThemeGlobals | undefined;
if (window.parent !== window) {
  window.addEventListener('message', ({ data }) => {
    if (data?.type !== 'frank:globals') return;
    fromShowcase = data.globals;
    applyTheme(data.globals);
  });
  window.parent.postMessage({ type: 'frank:hello' }, '*');
}

interface ApiRow {
  name: string;
  required: boolean;
  kind: string;
  type: string;
  twoWay: boolean;
  text: string;
  default?: string;
}

const names = new Map(Object.entries(library).map(([name, value]) => [value as unknown, name]));

/** The inputs and outputs of a component, for the table on its docs page. The controls are those of the story. */
function extractArgTypes(component: unknown) {
  const rows = (api as Record<string, ApiRow[]>)[names.get(component) ?? ''] ?? [];
  return Object.fromEntries(
    rows.map((row) => [
      row.name,
      {
        name: row.name,
        description: row.text,
        type: { required: row.required },
        // The stories say which ones can be changed on the page.
        control: false,
        table: {
          category: row.kind,
          type: { summary: row.twoWay ? `${row.type} (two-way)` : row.type },
          defaultValue: row.default === undefined ? undefined : { summary: row.default },
        },
      },
    ]),
  );
}

const preview: Preview = {
  globalTypes: themeToolbar,
  initialGlobals: defaultGlobals,
  decorators: [
    (story, { globals, viewMode }) => {
      applyTheme(fromShowcase ?? globals);
      const result = story();
      return viewMode === 'docs' && result.template
        ? { ...result, template: `<div class="${docsStoryClass}">${result.template}</div>` }
        : result;
    },
  ],
  parameters: {
    layout: 'padded',
    controls: { expanded: true, sort: 'requiredFirst' },
    docs: { extractArgTypes },
  },
  tags: ['autodocs'],
};

export default preview;
