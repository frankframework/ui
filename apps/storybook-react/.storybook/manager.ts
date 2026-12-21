import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'Frank! UI components',
    brandUrl: 'https://github.com/frankframework/ui-components',
  }),
});
