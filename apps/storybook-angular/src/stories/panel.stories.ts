import { type Meta, type StoryObj } from '@storybook/angular';
import { FfPanel } from '@frankframework/ui-angular';
import { panel } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

interface Args {
  padding: string;
  background: string;
  label: string;
}

const meta: Meta<Args> = {
  title: 'Layout/Panel',
  component: FfPanel,
  argTypes: { padding: choose(panel.variants.padding), background: choose(panel.variants.background), label: text() },
  args: { padding: 'md', background: 'surface', label: 'Test, Acceptance and Production.' },
  render: (args) => ({
    props: args,
    template: `<div ff-panel class="w-110" [padding]="padding" [background]="background">{{ label }}</div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Backgrounds: Story = {
  render: () => ({
    template: `
      <div class="grid w-200 grid-cols-3 gap-4">
        <div ff-panel padding="sm">Surface, small padding</div>
        <div ff-panel background="subtle">Subtle, medium padding</div>
        <div ff-panel background="canvas" padding="lg">Canvas, large padding</div>
      </div>`,
  }),
};
