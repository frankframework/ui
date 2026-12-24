import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfKbd } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Text & code/Keyboard key',
  component: FfKbd,
  decorators: [moduleMetadata({ imports: [FfKbd] })],
  render: () => ({
    template: `<span class="inline-flex items-center gap-1"><kbd ff-kbd>Ctrl</kbd><kbd ff-kbd>K</kbd></span>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
