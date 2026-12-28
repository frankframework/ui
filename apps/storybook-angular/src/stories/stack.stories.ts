import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfButton, FfDivider, FfStack } from '@frankframework/ui-angular';
import { stack } from '@frankframework/ui-styles/internal';
import { choose, flag } from '../../../storybook-shared/controls';

interface Args {
  direction: string;
  gap: string;
  alignItems: string;
  justifyContent: string;
  wrap: boolean;
}

const meta: Meta<Args> = {
  title: 'Layout/Stack',
  component: FfStack,
  decorators: [moduleMetadata({ imports: [FfButton, FfDivider] })],
  argTypes: {
    direction: choose(stack.variants.direction),
    gap: choose(stack.variants.gap, '`section` follows the density: 24 compact, 40 comfortable.'),
    alignItems: choose(stack.variants.align),
    justifyContent: choose(stack.variants.justify),
    wrap: flag(),
  },
  args: { direction: 'horizontal', gap: 'sm', alignItems: 'center', wrap: true },
  render: (args) => ({
    props: args,
    template: `
      <div ff-stack [direction]="direction" [gap]="gap" [alignItems]="alignItems" [justifyContent]="justifyContent" [wrap]="wrap">
        <button ff-button>Deploy</button>
        <button ff-button variant="secondary">Restart</button>
        <hr ff-divider orientation="vertical" />
        <button ff-button variant="danger-outline">Delete</button>
      </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
