import type { StorybookConfig } from '@storybook/angular';

/** The Angular stories. The React Storybook composes them into the showcase (see its main.ts). */
const config: StorybookConfig = {
  framework: '@storybook/angular',
  stories: ['../src/stories/*.stories.ts'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  core: { disableTelemetry: true, disableWhatsNewNotifications: true },
  features: { sidebarOnboardingChecklist: false, menuOnboardingChecklist: false },
};

export default config;
