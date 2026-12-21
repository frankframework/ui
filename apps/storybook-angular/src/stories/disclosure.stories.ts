import { type Meta, type StoryObj } from '@storybook/angular';
import { FfDisclosure } from '@frankframework/ui-angular';
import { flag, text } from '../../../storybook-shared/controls';

interface Args {
  title: string;
  disabled: boolean;
}

const meta: Meta<Args> = {
  title: 'Data display/Disclosure',
  component: FfDisclosure,
  argTypes: { title: text(), disabled: flag() },
  args: { title: 'Advanced settings', disabled: false },
  render: (args) => ({
    props: args,
    template: `
      <ff-disclosure [title]="title" [disabled]="disabled">
        <p>Timeouts, retries and the size of the thread pool.</p>
      </ff-disclosure>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
