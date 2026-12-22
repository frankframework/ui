import { addons } from 'storybook/manager-api';
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { create } from 'storybook/theming';
import '@frankframework/ui-styles/fonts.css';

addons.setConfig({
  // The design's own colours and fonts (design-system/tokens.css): neutral greys, indigo for actions, and brand
  // yellow only as the accent on the logo, as the design rules say.
  theme: create({
    base: 'light',
    brandTitle:
      '<span style="font: 600 18px Poppins, Inter, sans-serif; color: #17191D">Frank!Framework <span style="color: #4F46E5">UI</span></span>',
    brandUrl: 'https://github.com/frankframework/ui',
    brandTarget: '_blank',
    colorPrimary: '#4F46E5',
    colorSecondary: '#4F46E5',
    appBg: '#F8F9FA',
    appContentBg: '#FFFFFF',
    appPreviewBg: '#FFFFFF',
    appBorderColor: '#E7EAEE',
    appBorderRadius: 6,
    barBg: '#FFFFFF',
    barTextColor: '#656B74',
    barSelectedColor: '#4F46E5',
    barHoverColor: '#17191D',
    textColor: '#17191D',
    textMutedColor: '#656B74',
    inputBg: '#FFFFFF',
    inputBorder: '#D3D8DE',
    inputTextColor: '#17191D',
    inputBorderRadius: 6,
    fontBase: 'Inter, "Segoe UI", sans-serif',
    fontCode: '"JetBrains Mono", monospace',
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
