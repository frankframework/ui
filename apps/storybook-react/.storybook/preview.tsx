import type { Preview } from '@storybook/react-vite';
import { applyTheme, defaultGlobals, docsStoryClass, themeToolbar } from '../../storybook-shared/theme';
import '../src/styles.css';

const preview: Preview = {
  globalTypes: themeToolbar,
  initialGlobals: defaultGlobals,
  decorators: [
    (Story, { globals, viewMode }) => {
      applyTheme(globals);
      return viewMode === 'docs' ? (
        <div className={docsStoryClass}>
          <Story />
        </div>
      ) : (
        <Story />
      );
    },
  ],
  parameters: {
    layout: 'padded',
    controls: { expanded: true, sort: 'requiredFirst' },
  },
  tags: ['autodocs'],
};

export default preview;
