import { addons } from 'storybook/manager-api';
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { create } from 'storybook/theming';

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'Frank!Framework',
    brandUrl: 'https://github.com/frankframework/ui-components',
  }),
});

// Storybook does not pass the toolbar's theme and density to the composed Angular Storybook, so post them to
// its frames ourselves (see apps/storybook-shared/theme.ts).
addons.register('frank/theme-sync', (api) => {
  const send = () => {
    const { theme, density } = api.getGlobals();
    for (const frame of document.querySelectorAll('iframe')) {
      frame.contentWindow?.postMessage({ type: 'frank:globals', globals: { theme, density } }, '*');
    }
  };
  const channel = addons.getChannel();
  channel.on(GLOBALS_UPDATED, send);
  channel.on(SET_GLOBALS, send);
  window.addEventListener('message', ({ data }) => data?.type === 'frank:hello' && send());
});
