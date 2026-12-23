import { argsToTemplate, type Meta, type StoryObj } from '@storybook/angular';
import { FfSpinner } from '@frankframework/ui-angular';
import { spinner } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

type Args = FfSpinner;

const meta: Meta<Args> = {
  title: 'Feedback/Spinner',
  component: FfSpinner,
  argTypes: { size: choose(spinner.variants.size), label: text('Name for screen readers.') },
  args: { size: 'md', label: 'Loading' },
  render: (args) => ({ props: args, template: `<ff-spinner ${argsToTemplate(args)} />` }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => ({
    props: { sizes: Object.keys(spinner.variants.size) },
    template: `
      <div class="flex items-center gap-3">
        @for (size of sizes; track size) {
          <ff-spinner [size]="size" />
        }
      </div>`,
  }),
};
