import tailwindcss from '@tailwindcss/vite';
import type { StorybookConfig } from '@storybook/react-vite';
import remarkGfm from 'remark-gfm';

/**
 * The React Storybook is the host of the showcase: the docs pages, the React stories and, composed in,
 * the Angular Storybook (https://storybook.js.org/docs/sharing/storybook-composition). In development
 * the Angular one runs on port 6007; in the built site it sits in the `angular` folder next to this one.
 */
const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/docs/*.mdx', '../src/stories/*.stories.tsx'],
  addons: [
    // Tables in the docs pages are GitHub-flavoured Markdown.
    {
      name: '@storybook/addon-docs',
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    '@storybook/addon-a11y',
  ],
  core: { disableTelemetry: true, disableWhatsNewNotifications: true },
  storySorts: [
    {
      order: [
        'Docs',
        ['Introduction', 'Getting started', 'Which component', 'Theming', 'Tokens', 'Icons', 'Contributing'],
        'React',
      ],
    },
  ],
  features: { sidebarOnboardingChecklist: false, menuOnboardingChecklist: false },
  refs: (_config, { configType }) => ({
    angular: { title: 'Angular', url: configType === 'DEVELOPMENT' ? 'http://localhost:6007' : './angular' },
  }),
  viteFinal: (viteConfig) => ({ ...viteConfig, plugins: [...(viteConfig.plugins ?? []), tailwindcss()] }),
};

export default config;
