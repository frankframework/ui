import { type Meta, type StoryObj } from '@storybook/angular';
import { FfPageBanner } from '@frankframework/ui-angular';
import { pageBanner } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

interface Args {
  tone: string;
  title: string;
  message: string;
}

const meta: Meta<Args> = {
  title: 'Feedback/Page banner',
  component: FfPageBanner,
  argTypes: { tone: choose(pageBanner.variants.tone), title: text(), message: text() },
  args: { tone: 'warning', title: 'Needs attention', message: 'Two replicas are not ready and RAM is near its limit.' },
  render: (args) => ({
    props: args,
    template: `<ff-page-banner class="w-200" [tone]="tone" [title]="title">{{ message }}</ff-page-banner>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Tones: Story = {
  render: () => ({
    template: `
      <div class="flex w-200 flex-col gap-3">
        <ff-page-banner tone="warning" title="Needs attention">Two replicas are not ready and RAM is near its limit.</ff-page-banner>
        <ff-page-banner tone="error" title="Certificate expired">Renew it before the next deployment.</ff-page-banner>
        <ff-page-banner tone="info" title="Maintenance window">Saturday 02:00–04:00, deployments are paused.</ff-page-banner>
        <ff-page-banner tone="success" title="Configuration applied">Version 1.1.0 is now running on Test.</ff-page-banner>
      </div>`,
  }),
};
