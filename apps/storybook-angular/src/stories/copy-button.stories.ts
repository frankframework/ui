import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfCopyButton } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Text & code/Copy button',
  component: FfCopyButton,
  decorators: [moduleMetadata({ imports: [FfCopyButton] })],
  render: () => ({ template: `<ff-copy-button value="7f3a-91" label="Copy client id" />` }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
