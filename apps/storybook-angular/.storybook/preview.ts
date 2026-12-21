import type { Preview } from '@storybook/angular';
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
  },
  tags: ['autodocs'],
};

export default preview;
