import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfPanel, FfStack } from '@frankframework/ui-angular';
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
  decorators: [moduleMetadata({ imports: [FfPanel] })],
  argTypes: {
    direction: choose(stack.variants.direction),
    gap: choose(stack.variants.gap, '`section` follows the density: 24 compact, 40 comfortable.'),
    alignItems: choose(stack.variants.align),
    justifyContent: choose(stack.variants.justify),
    wrap: flag(),
  },
  args: { direction: 'vertical', gap: 'md', wrap: false },
  render: (args) => ({
    props: args,
    template: `
      <div ff-stack [direction]="direction" [gap]="gap" [alignItems]="alignItems" [justifyContent]="justifyContent" [wrap]="wrap">
        <div ff-panel padding="sm">Test</div>
        <div ff-panel padding="sm">Acceptance</div>
        <div ff-panel padding="sm">Production</div>
      </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
