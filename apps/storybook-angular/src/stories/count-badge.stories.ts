import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfCountBadge } from '@frankframework/ui-angular';
import { countBadge } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

const meta: Meta = {
  title: 'Feedback/Count badge',
  component: FfCountBadge,
  decorators: [moduleMetadata({ imports: [FfCountBadge] })],
  argTypes: {
    count: { control: 'number' },
    max: { control: 'number' },
    label: text('For screen readers.'),
    tone: choose(countBadge.variants.tone),
  },
  args: { count: 3, max: 99, label: '3 unread messages', tone: 'neutral' },
  render: (args) => ({
    props: args,
    template: `<ff-count-badge [count]="count" [max]="max" [label]="label" [tone]="tone" />`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const Tones: Story = {
  render: () => ({
    template: `<div class="flex gap-2"><ff-count-badge [count]="3" label="3 messages" /><ff-count-badge [count]="12" label="12 new" tone="action" /><ff-count-badge [count]="128" label="128 errors" tone="error" /></div>`,
  }),
};
