import type { Meta, StoryObj } from '@storybook/react-vite';
import { PageBanner } from '@frankframework/ui-react';
import { pageBanner } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';

const meta = {
  title: 'React/Feedback/Page banner',
  component: PageBanner,
  argTypes: { status: choose(pageBanner.variants.tone), title: text(), children: text() },
  args: {
    status: 'warning',
    title: 'Needs attention',
    children: 'Two replicas are not ready and RAM is near its limit.',
  },
  decorators: [inBox('w-[800px]')],
} satisfies Meta<typeof PageBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <PageBanner status="warning" title="Needs attention">
        Two replicas are not ready and RAM is near its limit.
      </PageBanner>
      <PageBanner status="error" title="Certificate expired">
        Renew it before the next deployment.
      </PageBanner>
      <PageBanner status="info" title="Maintenance window">
        Saturday 02:00–04:00, deployments are paused.
      </PageBanner>
      <PageBanner status="success" title="Configuration applied">
        Version 1.1.0 is now running on Test.
      </PageBanner>
    </div>
  ),
};
