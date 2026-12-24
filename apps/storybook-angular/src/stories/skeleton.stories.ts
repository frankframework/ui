import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfSkeleton } from '@frankframework/ui-angular';
import { skeleton } from '@frankframework/ui-styles/internal';
import { choose } from '../../../storybook-shared/controls';

const meta: Meta = {
  title: 'Feedback/Skeleton',
  component: FfSkeleton,
  decorators: [moduleMetadata({ imports: [FfSkeleton] })],
  argTypes: {
    shape: choose(skeleton.variants.shape),
  },
  args: { shape: 'text' },
  render: (args) => ({ props: args, template: `<div class="w-80"><ff-skeleton [shape]="shape" /></div>` }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const Shapes: Story = {
  render: () => ({
    template: `<div class="w-80"><div class="flex flex-col gap-4" aria-busy="true"><ff-skeleton shape="circle" /><ff-skeleton class="w-40" /><ff-skeleton shape="block" /></div></div>`,
  }),
};
