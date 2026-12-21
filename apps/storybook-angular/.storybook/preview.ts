import type { Preview } from '@storybook/angular';

/** Theme and density are attributes on <html>, as in an app. The toolbar sets them. */
const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Theme',
      toolbar: { title: 'Theme', icon: 'mirror', items: ['light', 'dark'], dynamicTitle: true },
    },
    density: {
      description: 'Density',
      toolbar: { title: 'Density', icon: 'component', items: ['compact', 'comfortable'], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: 'light', density: 'compact' },
  decorators: [
    (story, { globals }) => {
      document.documentElement.dataset['theme'] = globals['theme'];
      document.documentElement.dataset['density'] = globals['density'];
      return story();
    },
  ],
  parameters: {
    layout: 'padded',
    controls: { expanded: true, sort: 'requiredFirst' },
  },
  tags: ['autodocs'],
};

export default preview;
