import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfCode } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Text & code/Code',
  component: FfCode,
  decorators: [moduleMetadata({ imports: [FfCode] })],
  render: () => ({ template: `<code ff-code>keystoreAlias</code>` }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
